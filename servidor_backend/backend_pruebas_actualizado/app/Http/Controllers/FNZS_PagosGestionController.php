<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use App\Models\CuentaMonederoModelo;
use App\Models\CuentBancModelo;
use App\Models\CajaModelo;
use App\Services\OrdenPagoService;
use App\Services\AsientosContablesService;

class FNZS_PagosGestionController extends Controller{
  protected $ordenPagoService;
  protected $asientosService;

  public function __construct(
    OrdenPagoService $ordenPagoService,
    AsientosContablesService $asientosService
  ) {
    $this->ordenPagoService = $ordenPagoService;
    $this->asientosService = $asientosService;
  }

  private function registrarAsientoPagoProveedor(
    int $empresaId,
    int $usuarioId,
    int $pagoId,
    string $tokenPago,
    string $fechaContabilizacion
  ): void {
    $pago = DB::table('fnzs_pagos_pago')
      ->where('id', $pagoId)
      ->where('empresa', $empresaId)
      ->first([
        'vinc_proveedor',
        'monto_pago',
        'tipo_cambio',
        'p_moneda',
      ]);

    if (!$pago || !$pago->vinc_proveedor) {
      return;
    }

    $ordenes = DB::table('fnzs_pagos_pago_ordenes_vinculadas AS vinculacion')
      ->join(
        'fnzs_pagos_orden AS orden',
        'orden.id',
        '=',
        'vinculacion.orden_pago_vinculada'
      )
      ->where('vinculacion.pago_realizado', $pagoId)
      ->get([
        'orden.ord_proveedor',
        'orden.empresa',
        'vinculacion.orden_pago_monto',
      ]);

    foreach ($ordenes as $orden) {
      if ((int) $orden->ord_proveedor !== (int) $pago->vinc_proveedor
        || (int) $orden->empresa !== $empresaId) {
        throw new \RuntimeException('El pago contiene una orden de otro proveedor o empresa.');
      }
    }

    $factorCambio = $pago->tipo_cambio === null || $pago->tipo_cambio === ''
      ? '1'
      : (string) $pago->tipo_cambio;
    if (!is_numeric($factorCambio) || bccomp($factorCambio, '0', 8) <= 0) {
      throw new \RuntimeException('El tipo de cambio del pago no es válido para contabilizar.');
    }
    $convertir = static function ($importe) use ($factorCambio): string {
      $importe = $importe === null || $importe === '' ? '0' : (string) $importe;
      return bcmul($importe, $factorCambio, 4);
    };

    $importeBancoCaja = DB::table('fnzs_actividad_movimientos')
      ->where('pago', $pagoId)
      ->where('empresa', $empresaId)
      ->where('tipo_movimiento', 'R')
      ->where('subtipo_movimiento', 'C')
      ->sum(DB::raw(
        'monto_aplicado * COALESCE(NULLIF(tipo_cambio_movimiento, 0), 1)'
      ));

    $importeProveedor = '0.0000';
    foreach ($ordenes as $orden) {
      $importeProveedor = bcadd(
        $importeProveedor,
        $convertir($orden->orden_pago_monto),
        4
      );
    }

    $movimientosAnticipo = DB::table('fnzs_catalogo_deudores_movimientos_pagos_vinculados AS vinculacion')
        ->join(
          'fnzs_catalogo_deudores_movimientos AS movimiento',
          'movimiento.id',
          '=',
          'vinculacion.mov_realizado'
        )
        ->join(
          'fnzs_catalogo_deudores AS deudor',
          'deudor.id',
          '=',
          'movimiento.vinc_deudor'
        )
        ->where('vinculacion.pago_vinculado', $pagoId)
        ->where('movimiento.deu_empresa', $empresaId)
        ->where('deudor.proveedor_deudor', $pago->vinc_proveedor)
        ->get([
          'vinculacion.mov_pago_monto',
          'movimiento.deu_mov_moneda',
          'movimiento.deu_tipo_cambio',
        ]);
    $anticiposVinculados = DB::table('fnzs_catalogo_deudores_movimientos_pagos_vinculados')
      ->where('pago_vinculado', $pagoId)
      ->count();
    if ($movimientosAnticipo->count() !== $anticiposVinculados) {
      throw new \RuntimeException('El pago contiene un anticipo que no pertenece a esta empresa/proveedor.');
    }

    $importeAnticipo = '0.0000';
    foreach ($movimientosAnticipo as $movimiento) {
      if ($movimiento->deu_mov_moneda !== $pago->p_moneda) {
        throw new \RuntimeException('La moneda del anticipo aplicado no coincide con la del pago.');
      }
      $tipoCambioAnticipo = $movimiento->deu_tipo_cambio === null
        || $movimiento->deu_tipo_cambio === ''
        ? $factorCambio
        : (string) $movimiento->deu_tipo_cambio;
      if (!is_numeric($tipoCambioAnticipo) || bccomp($tipoCambioAnticipo, '0', 8) <= 0) {
        throw new \RuntimeException('El tipo de cambio del anticipo aplicado no es válido.');
      }
      $importeAnticipo = bcadd(
        $importeAnticipo,
        bcmul(
          (string) $movimiento->mov_pago_monto,
          $tipoCambioAnticipo,
          4
        ),
        4
      );
    }

    $saldosAplicados = DB::table('fnzs_pagos_saldo_a_favor_aplicaciones AS aplicacion')
      ->join(
        'fnzs_pagos_saldo_a_favor AS saldo',
        'saldo.uuid_saldo',
        '=',
        'aplicacion.saldo_registrado'
      )
      ->join(
        'fnzs_pagos_pago AS origen',
        'origen.id',
        '=',
        'saldo.pago_realizado'
      )
      ->where('aplicacion.pago_realizado', $pagoId)
      ->where('aplicacion.proveedor', $pago->vinc_proveedor)
      ->where('origen.empresa', $empresaId)
      ->where('saldo.proveedor', $pago->vinc_proveedor)
      ->get([
        'aplicacion.saldo_monto',
        'origen.tipo_cambio',
      ]);
    $saldosVinculados = DB::table('fnzs_pagos_saldo_a_favor_aplicaciones')
      ->where('pago_realizado', $pagoId)
      ->count();
    if ($saldosAplicados->count() !== $saldosVinculados) {
      throw new \RuntimeException('El pago contiene un saldo a favor que no pertenece a esta empresa/proveedor.');
    }
    $importeSaldoAplicado = '0.0000';
    foreach ($saldosAplicados as $saldo) {
      $tipoCambioSaldo = $saldo->tipo_cambio === null || $saldo->tipo_cambio === ''
        ? '1'
        : (string) $saldo->tipo_cambio;
      if (!is_numeric($tipoCambioSaldo) || bccomp($tipoCambioSaldo, '0', 8) <= 0) {
        throw new \RuntimeException('El tipo de cambio del saldo a favor aplicado no es válido.');
      }
      $importeSaldoAplicado = bcadd(
        $importeSaldoAplicado,
        bcmul(
          (string) $saldo->saldo_monto,
          $tipoCambioSaldo,
          4
        ),
        4
      );
    }

    $importeSaldoGenerado = $convertir(
      DB::table('fnzs_pagos_saldo_a_favor')
        ->where('pago_realizado', $pagoId)
        ->where('proveedor', $pago->vinc_proveedor)
        ->sum('saldo_monto')
    );

    $importeBancoCaja = $importeBancoCaja === null || $importeBancoCaja === ''
      ? '0.0000'
      : (string) $importeBancoCaja;
    if (bccomp($importeBancoCaja, $convertir($pago->monto_pago), 4) !== 0) {
      throw new \RuntimeException('El monto del pago no coincide con sus movimientos de caja/banco/monedero.');
    }

    $importeDebitos = bcadd(
      bcadd($importeProveedor, $importeAnticipo, 4),
      $importeSaldoGenerado,
      4
    );
    $importeCreditos = bcadd(
      bcadd($importeBancoCaja, $importeSaldoAplicado, 4),
      '0',
      4
    );

    if (bccomp($importeDebitos, $importeCreditos, 4) !== 0) {
      throw new \RuntimeException(
        'Los importes aplicados al proveedor no coinciden con el pago y sus saldos; no se generó el asiento.'
      );
    }

    $lineas = [];
    foreach ([
      'proveedor' => $importeProveedor,
      'anticipo_proveedor' => $importeAnticipo,
      'saldo_favor_generado' => $importeSaldoGenerado,
      'banco_caja' => $importeBancoCaja,
      'saldo_favor_aplicado' => $importeSaldoAplicado,
    ] as $clave => $importe) {
      if (bccomp($importe, '0', 4) > 0) {
        $lineas[] = ['clave_regla' => $clave, 'monto' => $importe];
      }
    }

    $this->asientosService->registrarAutomatico(
      $empresaId,
      $usuarioId,
      'pagos',
      'pago_proveedor',
      $tokenPago,
      [
        'fecha' => $fechaContabilizacion,
        'tipo_poliza' => 'EGRESO',
        'concepto' => 'Pago a proveedor',
        'lineas' => $lineas,
      ]
    );
  }

	private function eachCatalogoPagos($queryPagos,$JwtAuth){
		$lista_pagos = array();
    $idPay = $queryPagos->pluck('id_pago')->filter()->unique()->toArray();

    $docAnteriorMap = DB::table("fnzs_pagos_orden AS order")
    ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "order.id", "=", "vinc.orden_pago_vinculada")
    ->whereIn("vinc.pago_realizado", $idPay)
    ->select("vinc.pago_realizado AS id_pago","order.folio_ordenPago","order.fecha_contabilizacion_ordenPago")
    ->get()->keyBy('id_pago');
    
    foreach ($queryPagos as $pay) {
      $queryDocAnterior = $docAnteriorMap->get($pay->id_pago);
      $doc_anterior_folio = $queryDocAnterior ? "ORDP-".$JwtAuth->generarFolio($queryDocAnterior->folio_ordenPago) : '';
      $doc_anterior_fecha_contabilizacion = $queryDocAnterior ? $JwtAuth->mostrarUnixAFechaMexico($queryDocAnterior->fecha_contabilizacion_ordenPago) : '';

      $tercero_token = "";
      $tercero_folio = "";
      $tercero_name = "";
      $tercero_comercial_name = "";
      
      $prov_token = "";
      $prov_folio = "";
      $prov_name = "";
      $prov_comercial_name = "";

      $financeadoa_token = "";
      $financeadoa_folio = "";
      $financeadoa_name = "";
      $financeadoa_comercial_name = "";
      if (!is_null($pay->vinc_proveedor)) {
        //proveedor
        $queryOrvVincReembolsosPago = DB::table("fnzs_pagos_pago AS payment")
        ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "payment.id", "vinc.pago_realizado")
        ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "order.id")
        ->join("eegr_compras AS buy", "order.factura_compra", "=", "buy.id")
        ->join("terc_reembolso_main AS reem", "buy.reembolso_vinculado_main", "=", "reem.id")
        ->join("terc_reembolso_solicitud AS soli", "buy.reembolso_vinculado_soli", "=", "soli.id")
        ->join("eegr_catalogo_proveedores AS catprov", "soli.proveedor", "catprov.id")
        ->where("payment.token_pagos", $pay->token_pagos)
        ->get();
        //echo count($queryOrvVincReembolsosPago);
        if (count($queryOrvVincReembolsosPago) > 0) {
          $queryProveedor = DB::table("fnzs_pagos_pago AS payment")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "payment.id", "vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "order.id")
          ->join("eegr_compras AS buy", "order.factura_compra", "=", "buy.id")
          ->join("terc_reembolso_main AS reem", "buy.reembolso_vinculado_main", "=", "reem.id")
          ->join("terc_reembolso_solicitud AS soli", "buy.reembolso_vinculado_soli", "=", "soli.id")
          ->join("eegr_catalogo_proveedores AS catprov", "soli.proveedor", "catprov.id")
          ->join("sos_personas AS people", "catprov.proveedor", "people.id")
          ->where("payment.token_pagos",$pay->token_pagos)
          ->select('catprov.token_cat_proveedores','catprov.folio','catprov.post_folio','people.nombre_extendido','people.nombre_com')
          ->first();
          $tercero_token = $queryProveedor ? $queryProveedor->token_cat_proveedores : "";
          $tercero_folio = $queryProveedor ? ('PRV-'.$JwtAuth->generarFolio($queryProveedor->folio).(!is_null($queryProveedor->post_folio) ? '-'.$queryProveedor->post_folio : '')) : "";
          $tercero_name = $queryProveedor ? $JwtAuth->desencriptar($queryProveedor->nombre_extendido) : "";
          $tercero_comercial_name = !is_null($queryProveedor->nombre_com) ? $JwtAuth->desencriptar($queryProveedor->nombre_com) : '';
        } else {
          $queryProveedor = DB::table("fnzs_pagos_pago AS payment")
          ->join("eegr_catalogo_proveedores AS catprov", "payment.vinc_proveedor", "catprov.id")
          ->join("sos_personas AS people", "catprov.proveedor", "people.id")
          ->where("payment.token_pagos",$pay->token_pagos)
          ->select('catprov.token_cat_proveedores','catprov.folio','catprov.post_folio','people.nombre_extendido','people.nombre_com')
          ->first();
          $tercero_token = $queryProveedor ? $queryProveedor->token_cat_proveedores : "";
          $tercero_folio = $queryProveedor ? ('PRV-'.$JwtAuth->generarFolio($queryProveedor->folio).(!is_null($queryProveedor->post_folio) ? '-'.$queryProveedor->post_folio : '')) : "";
          $tercero_name = $queryProveedor ? $JwtAuth->desencriptar($queryProveedor->nombre_extendido) : "";
          $tercero_comercial_name = !is_null($queryProveedor->nombre_com) ? $JwtAuth->desencriptar($queryProveedor->nombre_com) : '';
        }
      } elseif (!is_null($pay->vinc_cliente)) {
        //cliente
        $queryCliente = DB::table("fnzs_pagos_pago AS payment")
        ->join("ingr_catalogo_clientes AS catclient", "payment.vinc_cliente", "catclient.id")
        ->join("sos_personas AS people", "catclient.cliente", "people.id")
        ->where("payment.token_pagos",$pay->token_pagos)
        ->select('catclient.token_cat_clientes','catclient.folio','catclient.post_folio','people.nombre_extendido','people.nombre_com')
        ->first();
        $tercero_token = $queryCliente ? $queryCliente->token_cat_clientes : "";
        $tercero_folio = $queryCliente ? ('CLI-'.$JwtAuth->generarFolio($queryCliente->folio).(!is_null($queryCliente->post_folio) ? '-'.$queryCliente->post_folio : '')) : "";
        $tercero_name = $queryCliente ? $JwtAuth->desencriptar($queryCliente->nombre_extendido) : "";
        $tercero_comercial_name = !is_null($queryCliente->nombre_com) ? $JwtAuth->desencriptar($queryCliente->nombre_com) : '';
      } elseif (!is_null($pay->vinc_empleado)) {
        //empleado
        $queryEmpleado = DB::table("fnzs_pagos_pago AS payment")
        ->join("vhum_empleados_catalogo AS pers", "payment.vinc_empleado", "pers.id")
        ->join("sos_personas AS people", "pers.empleado_name", "people.id")
        ->where("payment.token_pagos",$pay->token_pagos)
        ->select('pers.empleado_token','pers.folio_pers','people.paterno','people.materno','people.nombre')
        ->first();
        $tercero_token = $queryEmpleado ? $queryEmpleado->empleado_token : "";
        $tercero_folio = $queryEmpleado ? "TRB-".$JwtAuth->generarFolio($queryEmpleado->folio_pers) : "";
        $tercero_name = $queryEmpleado ? $JwtAuth->desencriptarNombres($queryEmpleado->paterno,$queryEmpleado->materno,$queryEmpleado->nombre) : "";
      } elseif (!is_null($pay->vinc_acreedor)) {
        //acreedor
        $queryAcreedor = DB::table("fnzs_pagos_pago AS payment")
        ->join("fnzs_catalogo_acreedores AS acr", "payment.vinc_acreedor", "acr.id")
        //->join("sos_personas AS people", "acr.acreedor", "people.id")
        ->where("payment.token_pagos",$pay->token_pagos)
        ->select('acr.token_cat_acreedores','acr.acr_folio','acr.acr_post_folio','acr.acr_titular')
        ->first();
        $tercero_token = $queryAcreedor ? $queryAcreedor->token_cat_acreedores : "";
        $tercero_folio = $queryAcreedor ? ('ACREE-'.$JwtAuth->generarFolio($queryAcreedor->acr_folio).(!is_null($queryAcreedor->acr_post_folio) ? '-'.$queryAcreedor->acr_post_folio : '')) : "";
        $tercero_name = $queryAcreedor ? $JwtAuth->desencriptar($queryAcreedor->acr_titular) : "";
      } elseif (!is_null($pay->vinc_deudor)) {
        $queryDeudor = DB::table("fnzs_pagos_pago AS payment")
        ->join("fnzs_catalogo_deudores AS deu", "payment.vinc_deudor", "deu.id")
        ->where("payment.token_pagos",$pay->token_pagos)
        ->select('deu.token_cat_deudores','deu.deu_folio','deu.deu_post_folio','deu.deu_titular','deu.deu_nombre_comercial')
        ->get();
        foreach ($queryDeudor as $vDeuP) {
          $tercero_token = $vDeuP->token_cat_deudores;
          $tercero_folio = 'DEU-'.$JwtAuth->generarFolio($vDeuP->deu_folio).(!is_null($vDeuP->deu_post_folio) ? '-'.$vDeuP->deu_post_folio : '');
          $tercero_name = !is_null($vDeuP->deu_titular) && $vDeuP->deu_titular != '' ? $JwtAuth->desencriptar($vDeuP->deu_titular) : 'N/A';
          $tercero_comercial_name = !is_null($vDeuP->deu_nombre_comercial) && $vDeuP->deu_nombre_comercial != '' ? $JwtAuth->desencriptar($vDeuP->deu_nombre_comercial) : 'N/A';

          $financeadoa_token = $vDeuP->token_cat_deudores;
          $financeadoa_folio = 'DEU-'.$JwtAuth->generarFolio($vDeuP->deu_folio).(!is_null($vDeuP->deu_post_folio) ? '-'.$vDeuP->deu_post_folio : '');
          $financeadoa_name = !is_null($vDeuP->deu_titular) && $vDeuP->deu_titular != '' ? $JwtAuth->desencriptar($vDeuP->deu_titular) : 'N/A';
          $financeadoa_comercial_name = !is_null($vDeuP->deu_nombre_comercial) && $vDeuP->deu_nombre_comercial != '' ? $JwtAuth->desencriptar($vDeuP->deu_nombre_comercial) : 'N/A';
        }
      }

      //personal_pago
      $queryPersPaga = DB::table("fnzs_pagos_pago AS payment")
      ->join("vhum_empleados_catalogo AS pers", "payment.personal_pago", "pers.id")
      ->join("sos_personas AS people", "pers.empleado_name", "people.id")
      ->where('payment.token_pagos',$pay->token_pagos)
      ->select('pers.empleado_token','pers.folio_pers','people.paterno','people.materno','people.nombre')
      ->first();
      $p_paga_token = $queryPersPaga ? $queryPersPaga->empleado_token : "";
      $p_paga_folio = $queryPersPaga ? "TRB-".$JwtAuth->generarFolio($queryPersPaga->folio_pers) : "";
      $p_paga_paterno = $queryPersPaga ? ucwords($JwtAuth->desencriptar($queryPersPaga->paterno)) : "";
      $p_paga_materno = $queryPersPaga ? ucwords($JwtAuth->desencriptar($queryPersPaga->materno)) : "";
      $p_paga_nombre = $queryPersPaga ? ucwords($JwtAuth->desencriptar($queryPersPaga->nombre)) : "";
      $p_paga_name = $queryPersPaga ? "$p_paga_paterno $p_paga_materno $p_paga_nombre" : "";

      $queryPersAuth = DB::table("fnzs_pagos_pago AS payment")
      ->join("vhum_empleados_catalogo AS pers", "payment.personal_autoriza", "pers.id")
      ->join("sos_personas AS people", "pers.empleado_name", "people.id")
      ->where('payment.token_pagos',$pay->token_pagos)
      ->select('pers.empleado_token','pers.folio_pers','people.paterno','people.materno','people.nombre')
      ->first();
      $p_autoriza_token = $queryPersAuth ? $queryPersAuth->empleado_token : "";
      $p_autoriza_folio = $queryPersAuth ? "TRB-".$JwtAuth->generarFolio($queryPersAuth->folio_pers) : "";
      $p_autoriza_paterno = $queryPersAuth ? ucwords($JwtAuth->desencriptar($queryPersAuth->paterno)) : "";
      $p_autoriza_materno = $queryPersAuth ? ucwords($JwtAuth->desencriptar($queryPersAuth->materno)) : "";
      $p_autoriza_nombre = $queryPersAuth ? ucwords($JwtAuth->desencriptar($queryPersAuth->nombre)) : "";
      $p_autoriza_name = $queryPersAuth ? "$p_autoriza_paterno $p_autoriza_materno $p_autoriza_nombre" : "";

      $ordenes_relacionadas_lista = array();
      $factura_relacionada_typo = "---";
      $factura_relacionada_token = "---";
      $factura_relacionada_string = "---";
      $pago_rr_forma_metodo_pago_cfdi = "";
      $queryOrdenesPago = DB::table("fnzs_pagos_pago AS payment")
      ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "payment.id", "vinc.pago_realizado")
      ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "order.id")
      ->leftJoin("eegr_compras AS buy", "order.factura_compra", "=", "buy.id")
      ->leftJoin("ingr_ventas AS sell", "order.factura_venta", "=", "sell.id")
      ->leftJoin("terc_reembolso_main AS reem", "order.reembolso_main", "=", "reem.id")
      ->leftJoin("eegr_catalogo_proveedores_anticipo AS ant", "order.ord_anticipo", "=", "ant.uuid_anticipo")
      ->where("payment.token_pagos", $pay->token_pagos)
      ->select("order.*","vinc.*","buy.token_compras","buy.folio_compra","sell.token_ventas",
      "sell.folio_venta","reem.token_reem","reem.folio_reem","reem.post_folio_reem","ant.uuid_anticipo","ant.folio_anticipo")->get();

      foreach ($queryOrdenesPago as $vOrdp) {
        $orden_pago_monto = $vOrdp->orden_pago_monto;

        if ($vOrdp->token_compras !== null) {
          $queryFormaPago = DB::table("cfdi_comprobantes_fiscales AS cfdi")
          ->join("cfdi_vinculacion_compras AS vinc_buy", "cfdi.id", "vinc_buy.comprobante_fiscal")
          ->join("eegr_compras AS buy", "vinc_buy.compra_vinculada", "buy.id")
          ->join("fnzs_pagos_orden AS order", "buy.id", "order.factura_compra")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "order.id", "=", "vinc.orden_pago_vinculada")
          ->join("fnzs_pagos_pago AS payment", "vinc.pago_realizado", "=", "payment.id")
          ->where("payment.token_pagos", $pay->token_pagos)
          ->select("cfdi.cfdi_comprobante_forma_de_pago","cfdi.cfdi_comprobante_metodo_de_pago")->first();
          $pago_rr_forma_metodo_pago_cfdi = $queryFormaPago ? $queryFormaPago->cfdi_comprobante_forma_de_pago." - ".$JwtAuth->getFormasPagoAPI($queryFormaPago->cfdi_comprobante_forma_de_pago)." / ".$queryFormaPago->cfdi_comprobante_metodo_de_pago : '';

          $factura_relacionada_typo = "compras";
          $factura_relacionada_token = $vOrdp->token_compras;
          $factura_relacionada_string = "COMP-" . $JwtAuth->generarFolio($vOrdp->folio_compra);
        } elseif ($vOrdp->token_ventas !== null) {
          $factura_relacionada_typo = "ventas";
          $factura_relacionada_token = $vOrdp->token_ventas;
          $factura_relacionada_string = "VENT-" . $JwtAuth->generarFolio($vOrdp->numero_venta);
        } elseif ($vOrdp->token_reem !== null) {
          $factura_relacionada_typo = "reembolsos";
          $factura_relacionada_token = $vOrdp->token_reem;
          $factura_relacionada_string = 'REEM-'.$JwtAuth->generarFolio($vOrdp->folio_reem).($vOrdp->post_folio_reem == NULL ? '-'.$vOrdp->post_folio_reem : '');
        } elseif ($vOrdp->ord_anticipo != NULL) {
          $factura_relacionada_typo = "anticipos";
          $factura_relacionada_token = $vOrdp->uuid_anticipo;
          $factura_relacionada_string = 'ANT-'.$JwtAuth->generarFolio($vOrdp->folio_anticipo);

          $query_deu_anticipo = DB::table("eegr_catalogo_proveedores_anticipo AS ant")
          ->join("eegr_catalogo_proveedores AS catprov", "ant.proveedor", "catprov.id")
          ->join("sos_personas AS people", "catprov.proveedor", "people.id")
          ->where("ant.uuid_anticipo",$vOrdp->ord_anticipo)->get();

          foreach ($query_deu_anticipo as $oDeu) {
            $prov_token = $oDeu->token_cat_proveedores;
            $prov_folio = 'PRV-'.$JwtAuth->generarFolio($oDeu->folio).(!is_null($oDeu->post_folio) ? '-'.$oDeu->post_folio : '');
            $prov_name = $JwtAuth->desencriptar($oDeu->nombre_extendido);
            $prov_comercial_name = !is_null($oDeu->nombre_com) ? $JwtAuth->desencriptar($oDeu->nombre_com) : '';
          }
        }
        
        $row_ord = array(
          "token_ordenPago" => $vOrdp->token_ordenPago,
          "orden_pago_monto" => "$".number_format($orden_pago_monto * $pay->tipo_cambio,$JwtAuth->getMonedaAPI($pay->p_moneda),'.',','),
          "folio_ordenPago" => "ORDP-".$JwtAuth->generarFolio($vOrdp->folio_ordenPago),
          "fecha_contabilizacion_ordenPago" => $JwtAuth->mostrarUnixAFechaMexico($vOrdp->fecha_contabilizacion_ordenPago),
          "fecha_registro" => $JwtAuth->mostrarUnixAFechaMexico($vOrdp->fecha_sistema_ordenp),
          "autorizacion_pay" => $vOrdp->autorizacion_pay ? true : false,
          "pago_cancelado" => $pay->pago_cancelado ? true : false,
          //"autorizacion_pay" => $vOrdp->autorizacion_pay ? true : false,pago_folio_cancelacion
          //"autorizacion_pay" => $vOrdp->autorizacion_pay ? true : false,pago_fecha_cancelacion
          //"autorizacion_pay" => $vOrdp->autorizacion_pay ? true : false,pago_fecha_contabilizacion_cancelacion

          "fecha_autorizacion_pay" => $vOrdp->autorizacion_pay ? $JwtAuth->mostrarUnixAFechaMexico($vOrdp->fecha_autorizacion_pay) : "---",
          "factura_relacionada_typo" => $factura_relacionada_typo,
          "factura_relacionada_token" => $factura_relacionada_token,
          "factura_relacionada_string" => $factura_relacionada_string,
        );
        $ordenes_relacionadas_lista[] = $row_ord;
      }

      $desglose_pagos_medio = array();
      $queryPagoMovimiento = DB::table("fnzs_actividad_movimientos AS movim")
      ->join("fnzs_pagos_pago AS payment","movim.pago","payment.id")
      ->where("payment.token_pagos", $pay->token_pagos)
      ->get();
      foreach ($queryPagoMovimiento as $vMov) {

        $queryPersResponsable = DB::table("fnzs_actividad_movimientos AS movim")
        ->join("vhum_empleados_catalogo AS pers", "movim.responsable", "pers.id")
        ->join("sos_personas AS people", "pers.empleado_name", "people.id")
        ->where('movim.token_movimiento',$vMov->token_movimiento)
        ->select('pers.empleado_token','pers.folio_pers','people.paterno','people.materno','people.nombre')
        ->first();
        $pers_responsmov_token = $queryPersResponsable ? $queryPersResponsable->empleado_token : "";
        $pers_responsmov_folio = $queryPersResponsable ? "TRB-".$JwtAuth->generarFolio($queryPersResponsable->folio_pers) : "";
        //$pers_responsmov_name = $queryPersResponsable ? $JwtAuth->desencriptarNombres($queryPersResponsable->paterno,$queryPersResponsable->materno,$queryPersResponsable->nombre) : "";

      	$p_responsmov_paterno = $queryPersResponsable ? ucwords($JwtAuth->desencriptar($queryPersResponsable->paterno)) : "";
      	$p_responsmov_materno = $queryPersResponsable ? ucwords($JwtAuth->desencriptar($queryPersResponsable->materno)) : "";
      	$p_responsmov_nombre = $queryPersResponsable ? ucwords($JwtAuth->desencriptar($queryPersResponsable->nombre)) : "";
      	$pers_responsmov_name = $queryPersResponsable ? "$p_responsmov_paterno $p_responsmov_materno $p_responsmov_nombre" : "";

        $queryCaja = CajaModelo::join("fnzs_actividad_movimientos AS movim", "fnzs_catalogos_caja.id", "movim.caja")
        ->select('fnzs_catalogos_caja.token_caja','fnzs_catalogos_caja.no_caja','fnzs_catalogos_caja.alias_caja')
        ->where('movim.token_movimiento',$vMov->token_movimiento)
        ->first();
        
        $queryCuenta = CuentBancModelo::join("teci_bancos AS bank", "fnzs_catalogos_cuentas.banco", "bank.id")
        ->join("fnzs_actividad_movimientos AS movim", "fnzs_catalogos_cuentas.id", "movim.cuenta_bancaria")
        ->select('fnzs_catalogos_cuentas.token_cuenta','fnzs_catalogos_cuentas.folio_cuenta','fnzs_catalogos_cuentas.cuenta')
        ->where('movim.token_movimiento',$vMov->token_movimiento)
        ->first();
        
        $queryMonedero = CuentaMonederoModelo::join("fnzs_actividad_movimientos AS movim", "fnzs_catalogos_cuentas_monedero.id", "movim.cuenta_monedero")
        ->select('fnzs_catalogos_cuentas_monedero.token_cuentamonedero','fnzs_catalogos_cuentas_monedero.folio_cuentmon','fnzs_catalogos_cuentas_monedero.cuenta')
        ->where('movim.token_movimiento',$vMov->token_movimiento)
        ->first();
        
        if ($queryCaja) {
          $movimiento_tipo = "caja";
          $movimiento_token = $queryCaja->token_caja;
          $movimiento_folio = "CAJ-" . $JwtAuth->generarFolio($queryCaja->no_caja);
          $movimiento_name = $JwtAuth->desencriptar($queryCaja->alias_caja);
        } elseif ($queryCuenta) {
          $movimiento_tipo = "banco";
          $movimiento_token = $queryCuenta->token_cuenta;
          $movimiento_folio = 'CUENT-'.$JwtAuth->generarFolio($queryCuenta->folio_cuenta);
          $cuenta_descifrada = $JwtAuth->decryptBankAccount($queryCuenta->cuenta);
          $cuenta_descifrada_substr = substr($cuenta_descifrada, -4);
          $movimiento_name = "**** **** **** $cuenta_descifrada_substr";
        } elseif ($queryMonedero) {
          $movimiento_tipo = "monedero";
          $movimiento_token = $queryMonedero->token_cuentamonedero;
          $movimiento_folio = "CUENTM-" . $JwtAuth->generarFolio($queryMonedero->folio_cuentmon);
          $movimiento_name = $queryMonedero->cuenta;
        } else {
          $movimiento_tipo = "N/A";
          $movimiento_token = "N/A";
          $movimiento_folio = "N/A";
          $movimiento_name = "N/A";
        }

        $row_mov = array(
          "token_movimiento" => $vMov->token_movimiento,
          "folio_movimiento" => $JwtAuth->generarFolio($vMov->folio_movimiento),
          "fecha_sistema" => $JwtAuth->mostrarUnixAFechaMexico($vMov->fecha_sistema),
          "tipo_movimiento" => $vMov->tipo_movimiento,
          "subtipo_movimiento" => $vMov->subtipo_movimiento,
          //"responsable" => $vEmp->userr,
          "responsable_token" => $pers_responsmov_token,
          "responsable_folio" => $pers_responsmov_folio,
          "responsable_name" => $pers_responsmov_name,
          //"cuenta_monedero" => $sql_cuenta_monedero,
          "movimiento_tipo" => $movimiento_tipo,
          "movimiento_token" => $movimiento_token,
          "movimiento_folio" => $movimiento_folio,
          "movimiento_name" => $movimiento_name,
          "monto_aplicado" => "$".number_format($vMov->monto_aplicado,$JwtAuth->getMonedaAPI($pay->p_moneda),'.', ',')." $pay->p_moneda",
        );
        $desglose_pagos_medio[] = $row_mov;
      }

      $medio_pago_vinculado = "";
      $queryFormasDePago = DB::table("fnzs_pagos_pago AS payment")
      ->leftJoin("fnzs_pagos_cajas_pago AS p_caj", "payment.id", "=", "p_caj.pago_realizado")
      ->leftJoin("fnzs_catalogos_caja AS r_caj", "p_caj.caja_relacionada", "=", "r_caj.id")
      ->leftJoin("fnzs_pagos_cuentas_pago AS p_cuent", "payment.id", "=", "p_cuent.pago_realizado")
      ->leftJoin("fnzs_catalogos_cuentas AS r_cuent", "p_cuent.cuenta_relacionada", "=", "r_cuent.id")
      ->leftJoin("fnzs_pagos_monederos_pago AS p_moned", "payment.id", "=", "p_moned.pago_realizado")
      ->leftJoin("fnzs_catalogos_cuentas_monedero AS r_moned", "p_moned.cuenta_relacionada", "=", "r_moned.id")
      ->where("payment.token_pagos", $pay->token_pagos)
      ->select("r_caj.*","r_cuent.*","r_moned.*")->get();
      //echo count($queryFormasDePago);
      //var_dump($queryFormasDePago);
      foreach ($queryFormasDePago as $vFPagoVinc) {
        if ($vFPagoVinc->token_caja !== null) {
          $medio_pago_vinculado = "Caja CAJ-".$JwtAuth->generarFolio($vFPagoVinc->no_caja);
        } elseif ($vFPagoVinc->token_cuenta !== null) {
          $medio_pago_vinculado = "Banco CUENT-".$JwtAuth->generarFolio($vFPagoVinc->folio_cuenta);
          //echo "Banco CUENT-".$JwtAuth->generarFolio($vFPagoVinc->folio_cuenta);
        } elseif ($vFPagoVinc->token_cuentamonedero !== null) {
          $medio_pago_vinculado = "Monedero CUENTM-" . $JwtAuth->generarFolio($vFPagoVinc->folio_cuentmon);
        }
      }
      //echo $medio_pago_vinculado;
      //if ($forma_pago_registrada != '' && $cfdi_comprobante_metodo_de_pago != '') {
      //  $pago_rr_forma_metodo_pago_cfdi = $forma_pago_registrada." / ".$cfdi_comprobante_metodo_de_pago;
      //} elseif ($forma_pago_registrada != '' && $cfdi_comprobante_metodo_de_pago == '') {
      //  $pago_rr_forma_metodo_pago_cfdi = $forma_pago_registrada;
      //} elseif ($forma_pago_registrada == '' && $cfdi_comprobante_metodo_de_pago != '') {
      //  $pago_rr_forma_metodo_pago_cfdi = $cfdi_comprobante_metodo_de_pago;
      //} else {
      //  $pago_rr_forma_metodo_pago_cfdi = '';
      //}
      
      $row = array(
        "token_pagos" => $pay->token_pagos,
        "folio_pagos" => "PAGO-".$JwtAuth->generarFolio($pay->folio_pagos),
        //"folio_operacion" => $pay->folio_operacion,
        "fecha_pago" => $JwtAuth->mostrarUnixAFechaMexico($pay->fecha_pago),
        "fecha_contabilizacion" => !empty($pay->fecha_contabilizacion) ? $JwtAuth->mostrarUnixAFechaMexico($pay->fecha_contabilizacion) : "",
        //cancelado
        "pago_cancelado" => $pay->pago_cancelado ? true : false,	
        "pago_cancelado_translate" => $pay->pago_cancelado ? 'canceled_reg' : 'approved_reg',
        "pago_folio_cancelacion" => $pay->pago_cancelado ? "PCAN-".$JwtAuth->generarFolio($pay->pago_folio_cancelacion) : "",
        "pago_fecha_cancelacion" => $pay->pago_cancelado ? $JwtAuth->mostrarUnixAFechaMexico($pay->pago_fecha_cancelacion) : "",
        "pago_fecha_contabilizacion_cancelacion" => $pay->pago_cancelado ? $JwtAuth->mostrarUnixAFechaMexico($pay->pago_fecha_contabilizacion_cancelacion) : "",
        "monto_pago" => $pay->monto_pago,
        "monto_pago_format" => "$".number_format($pay->monto_pago,$JwtAuth->getMonedaAPI($pay->p_moneda),'.', ',')." $pay->p_moneda",
        "monto_pago_resultant" => "$".number_format($pay->monto_pago * $pay->tipo_cambio,$JwtAuth->getMonedaAPI($pay->p_moneda),'.', ',')." $pay->p_moneda",
        "observacionesPago" => !is_null($pay->observacionesPago) ? $JwtAuth->desencriptar($pay->observacionesPago) : '',
        "tipo_cambio" => $pay->tipo_cambio,
        "tipo_cambio_format" => "$".number_format($pay->tipo_cambio,$JwtAuth->getMonedaAPI($pay->p_moneda),'.',',')." $pay->p_moneda",
        "p_moneda" => $pay->p_moneda,
        //forma_pago
        "forma_pago_pago" => !is_null($pay->forma_pago_pago) ? $pay->forma_pago_pago." - ".$JwtAuth->getFormasPagoAPI($pay->forma_pago_pago) : '',
        "forma_metodo_pago_cfdi" => $pago_rr_forma_metodo_pago_cfdi,
        ////tercero
        //"destino" => $destino,

        "tercero_token" => $factura_relacionada_typo == 'anticipos' ? $prov_token : $tercero_token,
        "tercero_folio" => $factura_relacionada_typo == 'anticipos' ? $prov_folio : $tercero_folio,
        "tercero_name" => $factura_relacionada_typo == 'anticipos' ? $prov_name : $tercero_name,
        "tercero_comercial_name" => $factura_relacionada_typo == 'anticipos' ? $prov_comercial_name : $tercero_comercial_name,

        //"ant_prov_folio" => $prov_folio,
        //"ant_prov_token" => $prov_token,
        //"ant_prov_name" => $prov_name,
        //"ant_prov_comercial_name" => $prov_comercial_name,

        "financeadoa_token" => $financeadoa_token,
        "financeadoa_folio" => $financeadoa_folio,
        "financeadoa_name" => $financeadoa_name,
        "financeadoa_comercial_name" => $financeadoa_comercial_name,

        "concepto" => !empty($pay->concepto) ? $JwtAuth->desencriptar($pay->concepto) : '',
        //personal_pago
        "personal_pago_token" => $p_paga_token,
        "personal_pago_folio" => $p_paga_folio,
        "personal_pago_name" => $p_paga_name,
        "pago_autorizado" => $pay->pago_autorizado ? true : false,
        "fecha_pago_auth" => $JwtAuth->mostrarUnixAFechaMexico($pay->fecha_pago_auth),
        //personal_autoriza
        "personal_autoriza_token" => $p_autoriza_token,
        "personal_autoriza_folio" => $p_autoriza_folio,
        "personal_autoriza_name" => $p_autoriza_name,
        //ordenes_relacionadas
        "ordenes_relacionadas_lista" => $ordenes_relacionadas_lista,
        //desglose_pagos_medio

        "orden_factura_relacionada_typo" => $factura_relacionada_typo,
        "orden_factura_relacionada_token" => $factura_relacionada_token,
        "orden_factura_relacionada_string" => $factura_relacionada_string,

        "desglose_pagos_medio" => $desglose_pagos_medio,
        "medio_pago_vinculado" => $medio_pago_vinculado,
        "doc_anterior_folio" => $doc_anterior_folio,
        "doc_anterior_fecha_contabilizacion" => $doc_anterior_fecha_contabilizacion,
      );
      $lista_pagos[] = $row;
    }

		return $lista_pagos;
	}

	public function catalogoPagosDone(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'periodo' => 'required|string',
      'periodo_inicio' => 'nullable|string',
      'periodo_fin' => 'nullable|string',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      //da_te_default_timezone_set('America/Mexico_City');
      $periodo = $request->input('periodo');

      switch ($periodo) {
        case 'hoy':
          $fechaInicio = strtotime(date('Y-m-d 00:00:00'));
          $fechaFin = strtotime(date('Y-m-d 23:59:59'));
          break;
        case 'esta_semana':
          $lunes = gmdate('Y-m-d H:i:s',  strtotime('monday this week'));
          $fechaInicio = strtotime(date($lunes.' 00:00:00'));
          $fechaFin = strtotime(date('Y-m-d 23:59:59'));
          break;
        case 'este_mes':
          $fechaInicio = strtotime(date('Y-m-01 00:00:00'));
          $fechaFin = strtotime(date('Y-m-t 23:59:59'));
          break;
        case 'mes_anterior':
          $fechaInicio = strtotime("first day of last month 00:00:00");
          $fechaFin = strtotime("last day of last month 23:59:59");
          break;
        case 'otras_fechas':
          $periodo_inicio = $request->input('periodo_inicio');
          $periodo_fin = $request->input('periodo_fin');
          $fechaInicio = strtotime($periodo_inicio . " 00:00:00");
          $fechaFin = strtotime($periodo_fin . " 23:59:59");
          break;
        case 'all_partidas':
          $fechaInicio = NULL;
          $fechaFin = NULL;
          break;
        default:
          $fechaInicio = NULL;
          $fechaFin = NULL;
          break;
      }
			
			$queryPagos = DB::table("fnzs_pagos_pago AS payment")
			->join("main_empresas AS emp", "payment.empresa", "emp.id")
			->join("main_empresa_usuario AS empusers", "emp.id", "empusers.empresa")
			->join("teci_usuarios_catalogo AS users", "empusers.usuario", "users.id")
			->where([
				"payment.status_pagos" => TRUE,
				"emp.empresa_token" => $empresa,
				"users.usuario_token" => $usuario
			])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("payment.fecha_contabilizacion", [$fechaInicio, $fechaFin]);
      })
      ->select('payment.id As id_pago','payment.*','emp.*')
			->orderBy("payment.folio_pagos", "DESC")->get();

      if ($queryPagos->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron pagos registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();

        $lista_pagos = $this->eachCatalogoPagos($queryPagos,$JwtAuth);

				$dataMensaje = array(
					"status" => "success",
					"code" => 200,
					'lista_pagos' => collect($lista_pagos)->sortBy('id')->values(),
				);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function catalogoPagosDesglose(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'pago_realizado' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Error en los datos seleccionados',
				'errors' => $validate->errors()
			);
    } else {
      $pago_realizado = $request->input('pago_realizado');
      
			$queryPago = DB::table("fnzs_pagos_pago AS payment")
			->join("main_empresas AS emp", "payment.empresa", "emp.id")
      ->join("main_empresa_usuario AS empusers", "emp.id", "empusers.empresa")
      ->join("teci_usuarios_catalogo AS users", "empusers.usuario", "users.id")
			->where([
        "payment.token_pagos" => $pago_realizado,
			  "payment.pago_autorizado" => TRUE,
			  "payment.status_pagos" => TRUE,
			  "emp.empresa_token" => $empresa,
			  "users.usuario_token" => $usuario
      ])
      ->orderBy("payment.folio_pagos", "DESC")
      ->get();
			//echo "count(query_pagos_realizados) ".count($query_pagos_realizados);

      if ($queryPago->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron pagos registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $lista_pagos_realizados = array();
        foreach ($queryPago as $vPago) {
          $pago_folio = "PAGO-".$JwtAuth->generarFolio($vPago->folio_pagos);
          $forma_pago_registrada = $vPago->forma_pago_pago;
          //proveedor
					$queryOrvVincReembolsosPago = DB::table("fnzs_pagos_pago AS payment")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "payment.id", "vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "order.id")
          ->join("eegr_compras AS buy", "order.factura_compra", "=", "buy.id")
          ->join("terc_reembolso_main AS reem", "buy.reembolso_vinculado_main", "=", "reem.id")
          ->join("terc_reembolso_solicitud AS soli", "buy.reembolso_vinculado_soli", "=", "soli.id")
					->join("eegr_catalogo_proveedores AS catprov", "soli.proveedor", "catprov.id")
          ->where("payment.token_pagos", $vPago->token_pagos)
          ->get();
          //echo count($queryOrvVincReembolsosPago);
          if (count($queryOrvVincReembolsosPago) > 0) {
            $forma_pago_registrada = $vPago->forma_pago_pago;
					  $queryProveedor = DB::table("fnzs_pagos_pago AS payment")
            ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "payment.id", "vinc.pago_realizado")
            ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "order.id")
            ->join("eegr_compras AS buy", "order.factura_compra", "=", "buy.id")
            ->join("terc_reembolso_main AS reem", "buy.reembolso_vinculado_main", "=", "reem.id")
            ->join("terc_reembolso_solicitud AS soli", "buy.reembolso_vinculado_soli", "=", "soli.id")
					  ->join("eegr_catalogo_proveedores AS catprov", "soli.proveedor", "catprov.id")
            ->join("sos_personas AS people", "catprov.proveedor", "people.id")
					  ->where(["payment.token_pagos" => $vPago->token_pagos])
					  ->select('catprov.token_cat_proveedores','catprov.folio','catprov.post_folio','people.nombre_extendido')
					  ->first();
					  $proveedor_token = $queryProveedor ? $queryProveedor->token_cat_proveedores : "";
            $proveedor_folio = $queryProveedor ? ('PRV-'.$JwtAuth->generarFolio($queryProveedor->folio).(!is_null($queryProveedor->post_folio) ? '-'.$queryProveedor->post_folio : '')) : "";
					  $proveedor_name = $queryProveedor ? $JwtAuth->desencriptar($queryProveedor->nombre_extendido) : "";
          } else {
            $queryProveedor = DB::table("fnzs_pagos_pago AS payment")
					  ->join("eegr_catalogo_proveedores AS catprov", "payment.vinc_proveedor", "catprov.id")
					  ->join("sos_personas AS people", "catprov.proveedor", "people.id")
					  ->where(["payment.token_pagos" => $vPago->token_pagos])
					  ->select('catprov.token_cat_proveedores','catprov.folio','catprov.post_folio','people.nombre_extendido')
					  ->first();
					  $proveedor_token = $queryProveedor ? $queryProveedor->token_cat_proveedores : "";
            $proveedor_folio = $queryProveedor ? ('PRV-'.$JwtAuth->generarFolio($queryProveedor->folio).(!is_null($queryProveedor->post_folio) ? '-'.$queryProveedor->post_folio : '')) : "";
					  $proveedor_name = $queryProveedor ? $JwtAuth->desencriptar($queryProveedor->nombre_extendido) : "";
          }

          //cliente
					$queryCliente = DB::table("fnzs_pagos_pago AS payment")
					->join("ingr_catalogo_clientes AS catclient", "payment.vinc_cliente", "catclient.id")
					->join("sos_personas AS people", "catclient.cliente", "people.id")
					->where(["payment.token_pagos" => $vPago->token_pagos])
					->select('catclient.token_cat_clientes','catclient.folio','catclient.post_folio','people.nombre_extendido')
					->first();
					$cliente_token = $queryCliente ? $queryCliente->token_cat_clientes : "";
          $cliente_folio = $queryCliente ? ('CLI-'.$JwtAuth->generarFolio($queryCliente->folio).(!is_null($queryCliente->post_folio) ? '-'.$queryCliente->post_folio : '')) : "";
					$cliente_name = $queryCliente ? $JwtAuth->desencriptar($queryCliente->nombre_extendido) : "";
          //empleado
					$queryEmpleado = DB::table("fnzs_pagos_pago AS payment")
					->join("vhum_empleados_catalogo AS pers", "payment.vinc_empleado", "pers.id")
					->join("sos_personas AS people", "pers.empleado_name", "people.id")
					->where(["payment.token_pagos" => $vPago->token_pagos])
					->select('pers.empleado_token','pers.folio_pers','people.paterno','people.materno','people.nombre')
					->first();
					$empleado_token = $queryEmpleado ? $queryEmpleado->empleado_token : "";
          $empleado_folio = $queryEmpleado ? "TRB-".$JwtAuth->generarFolio($queryEmpleado->folio_pers) : "";
					$empleado_name = $queryEmpleado ? $JwtAuth->desencriptarNombres($queryEmpleado->paterno,$queryEmpleado->materno,$queryEmpleado->nombre) : "";
          //acreedor
					$queryAcreedor = DB::table("fnzs_pagos_pago AS payment")
					->join("fnzs_catalogo_acreedores AS acr", "payment.vinc_acreedor", "acr.id")
					//->join("sos_personas AS people", "acr.acreedor", "people.id")
					->where(["payment.token_pagos" => $vPago->token_pagos])
					->select('acr.token_cat_acreedores','acr.acr_folio','acr.acr_post_folio','acr.acr_titular')
					->first();
  				$acreedor_token = $queryAcreedor ? $queryAcreedor->token_cat_acreedores : "";
          $acreedor_folio = $queryAcreedor ? ('ACREE-'.$JwtAuth->generarFolio($queryAcreedor->acr_folio).(!is_null($queryAcreedor->acr_post_folio) ? '-'.$queryAcreedor->acr_post_folio : '')) : "";
  				$acreedor_name = $queryAcreedor ? $JwtAuth->desencriptar($queryAcreedor->acr_titular) : "";
          //deudor
					$queryDeudor = DB::table("fnzs_pagos_pago AS payment")
					->join("fnzs_catalogo_deudores AS deu", "payment.vinc_deudor", "deu.id")
					->join("sos_personas AS people", "deu.deudor", "people.id")
					->where(["payment.token_pagos" => $vPago->token_pagos])
					->select('deu.token_cat_deudores','deu.deu_folio','deu.deu_post_folio','deu.deu_titular')
					->first();
					$deudor_token = $queryDeudor ? $queryDeudor->token_cat_deudores : "";
          $deudor_folio = $queryDeudor ? ('DEU-'.$JwtAuth->generarFolio($queryDeudor->folio).(!is_null($queryDeudor->post_folio) ? '-'.$queryDeudor->post_folio : '')) : "";
					$deudor_name = $queryDeudor ? $JwtAuth->desencriptar($queryDeudor->deu_titular) : "";

          //personal_pago
					$queryPersPaga = DB::table("fnzs_pagos_pago AS payment")
					->join("vhum_empleados_catalogo AS pers", "payment.personal_pago", "pers.id")
					->join("sos_personas AS people", "pers.empleado_name", "people.id")
					->where('payment.token_pagos',$vPago->token_pagos)
					->select('pers.empleado_token','pers.folio_pers','people.paterno','people.materno','people.nombre')
					->first();
					$p_paga_token = $queryPersPaga ? $queryPersPaga->empleado_token : "";
          $p_paga_folio = $queryPersPaga ? "TRB-".$JwtAuth->generarFolio($queryPersPaga->folio_pers) : "";
					$p_paga_name = $queryPersPaga ? $JwtAuth->desencriptarNombres($queryPersPaga->paterno,$queryPersPaga->materno,$queryPersPaga->nombre) : "";

					$queryPersAuth = DB::table("fnzs_pagos_pago AS payment")
					->join("vhum_empleados_catalogo AS pers", "payment.personal_autoriza", "pers.id")
					->join("sos_personas AS people", "pers.empleado_name", "people.id")
					->where('payment.token_pagos',$vPago->token_pagos)
					->select('pers.empleado_token','pers.folio_pers','people.paterno','people.materno','people.nombre')
					->first();
					$p_autoriza_token = $queryPersAuth ? $queryPersAuth->empleado_token : "";
          $p_autoriza_folio = $queryPersAuth ? "TRB-".$JwtAuth->generarFolio($queryPersAuth->folio_pers) : "";
					$p_autoriza_name = $queryPersAuth ? $JwtAuth->desencriptarNombres($queryPersAuth->paterno,$queryPersAuth->materno,$queryPersAuth->nombre) : "";

          $ordenes_relacionadas_lista = array();
					$queryOrdenesPago = DB::table("fnzs_pagos_pago AS payment")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "payment.id", "vinc.pago_realizado")
          ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "order.id")
          ->leftJoin("eegr_compras AS buy", "order.factura_compra", "=", "buy.id")
          ->leftJoin("ingr_ventas AS sell", "order.factura_venta", "=", "sell.id")
          ->leftJoin("terc_reembolso_main AS reem", "order.reembolso_main", "=", "reem.id")
          ->where("payment.token_pagos", $vPago->token_pagos)
          ->select("order.*","vinc.*","buy.token_compras","buy.folio_compra","sell.token_ventas","sell.folio_venta","reem.token_reem","reem.folio_reem","reem.post_folio_reem")->get();

          foreach ($queryOrdenesPago as $vOrdp) {
            $orden_pago_monto = $vOrdp->orden_pago_monto;
					  $factura_relacionada_typo = "---";
					  $factura_relacionada_token = "---";
					  $factura_relacionada_string = "---";

  					$importe_total_inicial = 0;
  					$orden_moneda_inicial_name = "---";
  					$orden_moneda_inicial_decimales = 0;

  					$importe_autorizado_inicial = 0;
  					$orden_moneda_autorizado_inicial_tkn = "---";
  					$orden_moneda_autorizado_inicial_name = "---";
  					$orden_moneda_autorizado_inicial_decimales = 0;

  					$importe_autorizado_final = 0;
  					$orden_moneda_autorizado_final_name = "---";
  					$orden_moneda_autorizado_final_decimales = 0;

            if ($vOrdp->token_compras !== null) {
					    $queryFormaPago = DB::table("cfdi_comprobantes_fiscales AS cfdi")
              ->join("cfdi_vinculacion_compras AS vinc_buy", "cfdi.id", "vinc_buy.comprobante_fiscal")
              ->join("eegr_compras AS buy", "vinc_buy.compra_vinculada", "buy.id")
              ->join("fnzs_pagos_orden AS order", "buy.id", "order.factura_compra")
              ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "order.id", "=", "vinc.orden_pago_vinculada")
              ->join("fnzs_pagos_pago AS payment", "vinc.pago_realizado", "=", "payment.id")
              ->where("payment.token_pagos", $vPago->token_pagos)
              ->select("cfdi.cfdi_comprobante_forma_de_pago")->first();
              $forma_pago_registrada = $queryFormaPago ? $queryFormaPago->cfdi_comprobante_forma_de_pago : '';

              $factura_relacionada_typo = "compras";
							$factura_relacionada_token = $vOrdp->token_compras;
							$factura_relacionada_string = "COMP-" . $JwtAuth->generarFolio($vOrdp->folio_compra);

							$orden_moneda_inicial_name = DB::table("eegr_compras")->where("token_compras",$vOrdp->token_compras)->value("moneda");
							$orden_moneda_inicial_decimales = $JwtAuth->getMonedaAPI($orden_moneda_inicial_name);
							$orden_moneda_autorizado_inicial_name = DB::table("eegr_compras")->where("token_compras",$vOrdp->token_compras)->value("moneda");
							$orden_moneda_autorizado_inicial_decimales = $JwtAuth->getMonedaAPI($orden_moneda_autorizado_inicial_name);
							$orden_moneda_autorizado_final_name = DB::table("eegr_compras")->where("token_compras",$vOrdp->token_compras)->value("moneda");
							$orden_moneda_autorizado_final_decimales = $JwtAuth->getMonedaAPI($orden_moneda_autorizado_final_name);

							$detalleCompraLista = DB::table("eegr_compras_detalle AS detcomp")
							->join("eegr_compras AS comp", "detcomp.numero_compra", "=", "comp.id")
							->join("main_empresas AS emp", "comp.comprador", "=", "emp.id")
							->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
							->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
							->where([
								'comp.token_compras' => $vOrdp->token_compras,
								'emp.empresa_token' => $empresa,
								'users.usuario_token' => $usuario,
							])->get();

							foreach ($detalleCompraLista as $vDetBuy) {
								$subtotal_simple = floatval($vDetBuy->precio_unitario) * $vDetBuy->cantidad;
								
                $importe_concepto_simple = $subtotal_simple - floatval($vDetBuy->descuento) + floatval($vDetBuy->traslados_total) - floatval($vDetBuy->retenciones_total);
								$importe_total_inicial = $importe_total_inicial + $importe_concepto_simple;
								$importe_autorizado_inicial = $importe_autorizado_inicial + $importe_concepto_simple;

								$subtotal_convert = (floatval($vDetBuy->precio_unitario) * floatval($vDetBuy->tipo_de_cambio_detalle_compra)) * $vDetBuy->cantidad;
								$importe_concepto_convert = $subtotal_convert - floatval($vDetBuy->descuento) + floatval($vDetBuy->traslados_total) - floatval($vDetBuy->retenciones_total);
								$importe_autorizado_final = $importe_autorizado_final + $importe_concepto_convert;

								//$totalDetComp = number_format($subtotal,$moneda_decimales,'.', ',');
								//$totalDetCompFormat = number_format($subtotal,$moneda_decimales,'.', ',');
								//$format_precio_unitario = number_format($vDetBuy->precio_unitario,$moneda_decimales,'.', ',');
								//$format_descuento = number_format($vDetBuy->descuento,$moneda_decimales,'.', ',');
								//$format_retenciones = number_format($vDetBuy->retenciones_total,$moneda_decimales,'.', ',');
								//$format_traslados = number_format($vDetBuy->traslados_total,$moneda_decimales,'.', ',');
							}

            } elseif ($vOrdp->token_ventas !== null) {
              $factura_relacionada_typo = "ventas";
							$factura_relacionada_token = $vOrdp->token_ventas;
							$factura_relacionada_string = "VENT-" . $JwtAuth->generarFolio($vOrdp->numero_venta);
            } elseif ($vOrdp->token_reem !== null) {
              $factura_relacionada_typo = "reembolsos";
							$factura_relacionada_token = $vOrdp->token_reem;
              $factura_relacionada_string = 'REEM-'.$JwtAuth->generarFolio($vOrdp->folio_reem).($vOrdp->post_folio_reem == NULL ? '-'.$vOrdp->post_folio_reem : '');

							$soli_reem = DB::table("terc_reembolso_main AS reem_main")
								->join("terc_reembolso_solicitud AS reem_soli", "reem_main.id", "=", "reem_soli.reembolso_main")
								//->join("fnzs_pagos_orden AS pay_orden","reem_soli.id","=","pay_orden.reembolso_solicitud")
								->join("teci_forma_pago AS fpago", "reem_soli.forma_pago", "=", "fpago.id")
								->where(["reem_main.token_reem" => $vOrdp->token_reem])
								->orderBy('reem_soli.folio_solicitud', 'DESC')->get();

							foreach ($soli_reem as $vSoliR) {
                $orden_moneda_inicial_name = $vSoliR->moneda_entrante;
                $orden_moneda_inicial_decimales = $JwtAuth->getMonedaAPI($vSoliR->moneda_entrante);
								$importe_total_inicial = $importe_total_inicial + $vSoliR->importe_entrante;
							}

							$soli_reem_auth = DB::table("terc_reembolso_main AS reem_main")
								->join("terc_reembolso_solicitud AS reem_soli", "reem_main.id", "=", "reem_soli.reembolso_main")
								//->join("fnzs_pagos_orden AS pay_orden","reem_soli.id","=","pay_orden.reembolso_solicitud")
								->join("teci_forma_pago AS fpago", "reem_soli.forma_pago", "=", "fpago.id")
								->where(["reem_soli.autorizacion_egr" => "A", "reem_main.token_reem" => $vOrdp->token_reem])
								->orderBy('reem_soli.folio_solicitud', 'DESC')->get();

							foreach ($soli_reem_auth as $vSoliA) {
                $orden_moneda_autorizado_inicial_tkn = $vSoliA->moneda_entrante;
                $orden_moneda_autorizado_inicial_name = $vSoliA->moneda_entrante;
                $orden_moneda_autorizado_inicial_decimales = $JwtAuth->getMonedaAPI($vSoliA->moneda_entrante);

								$importe_autorizado_inicial = $importe_autorizado_inicial + $vSoliA->importe_entrante;
								$importe_autorizado_final = $importe_autorizado_inicial * $vSoliA->tipo_cambio;

								$orden_moneda_autorizado_final_name = $vSoliA->moneda_entrante;
                $orden_moneda_autorizado_final_decimales = $JwtAuth->getMonedaAPI($vSoliA->moneda_entrante);
							}
            }

					  $importe_total_inicial = 0;
					  $orden_moneda_inicial_name = "---";
					  $orden_moneda_inicial_decimales = 0;
            
  					$importe_autorizado_inicial = 0;
  					$orden_moneda_autorizado_inicial_tkn = "---";
  					$orden_moneda_autorizado_inicial_name = "---";
  					$orden_moneda_autorizado_inicial_decimales = 0;

            //pagos_realizados
            $pagos_realizados = 0;
            $lista_pagos_realizados = [];
            $queryPagosDone = DB::table("fnzs_pagos_pago AS pay")
            ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "pay.id", "=","vinc.pago_realizado")
            ->join("fnzs_pagos_orden AS order", "vinc.orden_pago_vinculada", "=", "order.id")
            ->where(["order.token_ordenPago" => $vOrdp->token_ordenPago])->get();
  
            //foreach ($queryPagosDone as $vPayDone) {
            //  $pagos_realizados += $vPayDone->orden_pago_monto;
            //}

            $pago_restante = count($queryPagosDone) > 0 ? $importe_autorizado_final - $pagos_realizados : $importe_autorizado_final;

            $row_ord = array(
              "token_ordenPago" => $vOrdp->token_ordenPago,
              "orden_pago_monto" => "$".number_format($orden_pago_monto * $vPago->tipo_cambio,$JwtAuth->getMonedaAPI($vPago->p_moneda),'.',','),
              "folio_ordenPago" => "ORDP-".$JwtAuth->generarFolio($vOrdp->folio_ordenPago),
							"fecha_contabilizacion_ordenPago" => $JwtAuth->mostrarUnixAFechaMexico($vOrdp->fecha_contabilizacion_ordenPago),
              "fecha_registro" => $JwtAuth->mostrarUnixAFechaMexico($vOrdp->fecha_sistema_ordenp),
              "autorizacion_pay" => $vOrdp->autorizacion_pay ? true : false,
              "fecha_autorizacion_pay" => $vOrdp->autorizacion_pay ? $JwtAuth->mostrarUnixAFechaMexico($vOrdp->fecha_autorizacion_pay) : "---",
							"factura_relacionada_typo" => $factura_relacionada_typo,
							"factura_relacionada_token" => $factura_relacionada_token,
							"factura_relacionada_string" => $factura_relacionada_string,

							//"orden_emisor_emp" => $orden_emisor_emp,
							//"orden_emisor_personal" => $orden_emisor_personal,
							"importe_total_inicial_simple" => $importe_total_inicial,
							"orden_moneda_inicial_name" => $orden_moneda_inicial_name,
							"importe_total_inicial" => $this->ordenPagoService->muestraCantidadesConMoneda($importe_total_inicial,$orden_moneda_inicial_name,$orden_moneda_inicial_decimales),
							"importe_autorizado_inicial_simple" => number_format($importe_autorizado_inicial, $orden_moneda_autorizado_inicial_decimales, '.', ''),
							"orden_moneda_inicial_autorizada_tkn" => $orden_moneda_autorizado_inicial_tkn,
							"orden_moneda_inicial_autorizada_name" => $orden_moneda_autorizado_inicial_name,
							"importe_autorizado_inicial_format" => $this->ordenPagoService->muestraCantidadesConMoneda($importe_autorizado_inicial,$orden_moneda_autorizado_inicial_name,$orden_moneda_autorizado_inicial_decimales),
							//$orden_moneda_inicial_decimales = 0;
							"importe_autorizado_final_simple" => number_format($importe_autorizado_final, $orden_moneda_autorizado_final_decimales, '.', ''),
							"importe_autorizado_final" => $this->ordenPagoService->muestraCantidadesConMoneda($importe_autorizado_final,$orden_moneda_autorizado_final_name,$orden_moneda_autorizado_final_decimales),
							"orden_moneda_final_autorizada_name" => $orden_moneda_autorizado_final_name,
              "importe_restante" => number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ''),
              "importe_restante_format" => number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ',')." $orden_moneda_autorizado_final_name",
							"importe_por_pagar" => "0.00",

              "debe_simple" => number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ''),
              "debe_format" => "$".number_format($pago_restante, $orden_moneda_autorizado_final_decimales, '.', ',')." $orden_moneda_autorizado_final_name",
            );
            $ordenes_relacionadas_lista[] = $row_ord;
          }

          $desglose_pagos_medio = array();
					$queryPagoMovimiento = DB::table("fnzs_actividad_movimientos AS movim")
          ->join("fnzs_pagos_pago AS payment","movim.pago","payment.id")
          ->where("payment.token_pagos", $vPago->token_pagos)
          ->get();
          foreach ($queryPagoMovimiento as $vMov) {

					  $queryPersResponsable = DB::table("fnzs_actividad_movimientos AS movim")
					  ->join("vhum_empleados_catalogo AS pers", "movim.responsable", "pers.id")
					  ->join("sos_personas AS people", "pers.empleado_name", "people.id")
					  ->where('movim.token_movimiento',$vMov->token_movimiento)
					  ->select('pers.empleado_token','pers.folio_pers','people.paterno','people.materno','people.nombre')
					  ->first();
					  $pers_responsmov_token = $queryPersResponsable ? $queryPersResponsable->empleado_token : "";
            $pers_responsmov_folio = $queryPersResponsable ? "TRB-".$JwtAuth->generarFolio($queryPersResponsable->folio_pers) : "";
					  $pers_responsmov_name = $queryPersResponsable ? $JwtAuth->desencriptarNombres($queryPersResponsable->paterno,$queryPersResponsable->materno,$queryPersResponsable->nombre) : "";

            $queryCaja = CajaModelo::join("fnzs_actividad_movimientos AS movim", "fnzs_catalogos_caja.id", "movim.caja")
            ->select('fnzs_catalogos_caja.token_caja','fnzs_catalogos_caja.no_caja','fnzs_catalogos_caja.alias_caja')
            ->where('movim.token_movimiento',$vMov->token_movimiento)
            ->first();

            $queryCuenta = CuentBancModelo::join("teci_bancos AS bank", "fnzs_catalogos_cuentas.banco", "bank.id")
            ->join("fnzs_actividad_movimientos AS movim", "fnzs_catalogos_cuentas.id", "movim.cuenta_bancaria")
            ->select('fnzs_catalogos_cuentas.token_cuenta','fnzs_catalogos_cuentas.folio_cuenta','fnzs_catalogos_cuentas.cuenta')
            ->where('movim.token_movimiento',$vMov->token_movimiento)
            ->first();

            $queryMonedero = CuentaMonederoModelo::join("fnzs_actividad_movimientos AS movim", "fnzs_catalogos_cuentas_monedero.id", "movim.cuenta_monedero")
            ->select('fnzs_catalogos_cuentas_monedero.token_cuentamonedero','fnzs_catalogos_cuentas_monedero.folio_cuentmon','fnzs_catalogos_cuentas_monedero.cuenta')
            ->where('movim.token_movimiento',$vMov->token_movimiento)
            ->first();

            if ($queryCaja) {
              $movimiento_tipo = "caja";
              $movimiento_token = $queryCaja->token_caja;
              $movimiento_folio = "CAJ-" . $JwtAuth->generarFolio($queryCaja->no_caja);
              $movimiento_name = $JwtAuth->desencriptar($queryCaja->alias_caja);
            } elseif ($queryCuenta) {
              $movimiento_tipo = "banco";
              $movimiento_token = $queryCuenta->token_cuenta;
              $movimiento_folio = 'CUENT-'.$JwtAuth->generarFolio($queryCuenta->folio_cuenta);
              $cuenta_descifrada = $JwtAuth->decryptBankAccount($queryCuenta->cuenta);
              $cuenta_descifrada_substr = substr($cuenta_descifrada, -4);
              $movimiento_name = "**** **** **** $cuenta_descifrada_substr";
            } elseif ($queryMonedero) {
              $movimiento_tipo = "monedero";
              $movimiento_token = $queryMonedero->token_cuentamonedero;
              $movimiento_folio = "CUENTM-" . $JwtAuth->generarFolio($queryMonedero->folio_cuentmon);
              $movimiento_name = $queryMonedero->cuenta;
            } else {
              $movimiento_tipo = "N/A";
              $movimiento_token = "N/A";
              $movimiento_folio = "N/A";
              $movimiento_name = "N/A";
            }
            
            $row_mov = array(
              "token_movimiento" => $vMov->token_movimiento,
              "folio_movimiento" => $JwtAuth->generarFolio($vMov->folio_movimiento),
              "fecha_sistema" => $JwtAuth->mostrarUnixAFechaMexico($vMov->fecha_sistema),
              "tipo_movimiento" => $vMov->tipo_movimiento,
              "subtipo_movimiento" => $vMov->subtipo_movimiento,
              //"responsable" => $vEmp->userr,
              "responsable_token" => $pers_responsmov_token,
						  "responsable_folio" => $pers_responsmov_folio,
						  "responsable_name" => $pers_responsmov_name,
              //"cuenta_monedero" => $sql_cuenta_monedero,
              "movimiento_tipo" => $movimiento_tipo,
              "movimiento_token" => $movimiento_token,
              "movimiento_folio" => $movimiento_folio,
              "movimiento_name" => $movimiento_name,
              "monto_aplicado" => "$".number_format($vMov->monto_aplicado,$JwtAuth->getMonedaAPI($vPago->p_moneda),'.', ',')." $vPago->p_moneda",
            );
            $desglose_pagos_medio[] = $row_mov;
          }

          $cfdi_comprobante_metodo_de_pago = "";
					$queryMetodoPago = DB::table("cfdi_comprobantes_fiscales AS cfdi")
          ->join("cfdi_vinculacion_compras AS vinc_buy", "cfdi.id", "vinc_buy.comprobante_fiscal")
          ->join("eegr_compras AS buy", "vinc_buy.compra_vinculada", "buy.id")
          ->join("fnzs_pagos_orden AS order", "buy.id", "order.factura_compra")
          ->join("fnzs_pagos_pago_ordenes_vinculadas AS vinc", "order.id", "=", "vinc.orden_pago_vinculada")
          ->join("fnzs_pagos_pago AS payment", "vinc.pago_realizado", "=", "payment.id")
          ->where("payment.token_pagos", $vPago->token_pagos)
          ->select("cfdi.cfdi_comprobante_metodo_de_pago")->first();

          $cfdi_comprobante_metodo_de_pago = $queryMetodoPago ? $queryMetodoPago->cfdi_comprobante_metodo_de_pago : "";

          $forma_pago_vinculada = "";
          $queryFormasDePago = DB::table("fnzs_pagos_pago AS payment")
          ->leftJoin("fnzs_pagos_cajas_pago AS p_caj", "payment.id", "=", "p_caj.pago_realizado")
          ->leftJoin("fnzs_catalogos_caja AS r_caj", "p_caj.caja_relacionada", "=", "r_caj.id")
          ->leftJoin("fnzs_pagos_cuentas_pago AS p_cuent", "payment.id", "=", "p_cuent.pago_realizado")
          ->leftJoin("fnzs_catalogos_cuentas AS r_cuent", "p_cuent.cuenta_relacionada", "=", "r_cuent.id")
          ->leftJoin("fnzs_pagos_monederos_pago AS p_moned", "payment.id", "=", "p_moned.pago_realizado")
          ->leftJoin("fnzs_catalogos_cuentas_monedero AS r_moned", "p_moned.cuenta_relacionada", "=", "r_moned.id")
          ->where("payment.token_pagos", $vPago->token_pagos)
          ->select("r_caj.*","r_cuent.*","r_moned.*")->get();
          //->select("r_caj.token_caja","r_cuent.token_cuenta","r_moned.token_cuentamonedero")->get();

          foreach ($queryFormasDePago as $vFPagoVinc) {
            if ($vFPagoVinc->token_caja !== null) {
					    $forma_pago_vinculada = "Caja CAJ-".$JwtAuth->generarFolio($vFPagoVinc->no_caja);
						} elseif ($vFPagoVinc->token_cuenta !== null) {
              $forma_pago_vinculada = "Banco CUENT-".$JwtAuth->generarFolio($vFPagoVinc->folio_cuenta);
						} elseif ($vFPagoVinc->token_cuentamonedero !== null) {
              $forma_pago_vinculada = "Monedero CUENTM-" . $JwtAuth->generarFolio($vFPagoVinc->folio_cuentmon);
						}
          }

          $row_pay = array(
            "token_pagos" => $vPago->token_pagos,
            "folio_pagos" => $pago_folio,
            
            "folio_operacion" => $vPago->folio_operacion,
            "fecha_sistema" => $JwtAuth->mostrarUnixAFechaMexico($vPago->fecha_sistema),
            "fecha_pago" => $JwtAuth->mostrarUnixAFechaMexico($vPago->fecha_pago),
            "fecha_contabilizacion" => $vPago->fecha_contabilizacion ? $JwtAuth->mostrarUnixAFechaMexico($vPago->fecha_contabilizacion) : '',
            "monto_pago" => "$".number_format($vPago->monto_pago * $vPago->tipo_cambio,$JwtAuth->getMonedaAPI($vPago->p_moneda), '.', ','),
            "observacionesPago" => $vPago->observacionesPago ? $JwtAuth->desencriptar($vPago->observacionesPago) : '',
            "tipo_cambio" => "$".number_format($vPago->tipo_cambio,$JwtAuth->getMonedaAPI($vPago->p_moneda), '.', ','),
            "p_moneda" => $vPago->p_moneda,
            "forma_pago_vinculada" => $forma_pago_vinculada,
            "forma_pago_cfdi" => $forma_pago_registrada ? $forma_pago_registrada." - ".$JwtAuth->getFormasPagoAPI($forma_pago_registrada) : '',
            "metodo_pago_cfdi" => $cfdi_comprobante_metodo_de_pago,
            //proveedor
						"proveedor_token" => $queryProveedor ? $proveedor_token : '',
						"proveedor_name" => $queryProveedor ? "$proveedor_folio - $proveedor_name" : '',
            //cliente
						"cliente_token" => $queryCliente ? $cliente_token : '',
						"cliente_name" => $queryCliente ? "$cliente_folio - $cliente_name" : '',
            //empleado
						"empleado_token" => $queryEmpleado ? $empleado_token : '',
						"empleado_name" => $queryEmpleado ? "$empleado_folio - $empleado_name" : '',
            //acreedor
						"acreedor_token" => $queryAcreedor ? $acreedor_token : '',
						"acreedor_name" => $queryAcreedor ? "$acreedor_folio - $acreedor_name" : '',
            //deudor
						"deudor_token" => $queryDeudor ? $deudor_token : '',
						"deudor_name" => $queryDeudor ? "$deudor_folio - $deudor_name" : '',
            "compra" => $vPago->compra,
            "venta" => $vPago->venta,
            "reembolso_main" => $vPago->reembolso_main,
            "reembolso_solicitud" => $vPago->reembolso_solicitud,
            "concepto" => $vPago->concepto ? $JwtAuth->desencriptar($vPago->concepto) : '',
            "almacen" => $vPago->almacen,
            //personal_pago
            "personal_pago_token" => $p_paga_token,
            "personal_pago_folio" => $p_paga_folio,
            "personal_pago_name" => $p_paga_name,

            "pago_autorizado" => $vPago->pago_autorizado ? true : false,
            "fecha_pago_auth" => $vPago->fecha_pago_auth ? $JwtAuth->mostrarUnixAFechaMexico($vPago->fecha_pago_auth) : '',
            //personal_autoriza
            "personal_autoriza_token" => $p_autoriza_token,
            "personal_autoriza_folio" => $p_autoriza_folio,
            "personal_autoriza_name" => $p_autoriza_name,
            //ordenes_relacionadas
            "ordenes_relacionadas_lista" => $ordenes_relacionadas_lista,
            //desglose_pagos_medio
            "desglose_pagos_medio" => $desglose_pagos_medio,
          );
          $lista_pagos_realizados[] = $row_pay;
        }
        $dataMensaje = array("status" => "success", "code" => 200, "pagos_realizados" => $lista_pagos_realizados);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function generaPagoSimple(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
			'order_importe' => 'required|numeric',
			'fecha_contabilizacion' => 'required|string',
			'order_caja' => 'nullable|array',
			'order_cuenta_bancaria' => 'nullable|array',
			'order_monedero_electronico' => 'nullable|array',
			'anticipos' => 'nullable|numeric',
			'saldos' => 'nullable|array',
			'prv_token' => 'nullable|string',
			'saldo_a_favor' => 'required|string',
			'order_moneda' => 'required|string',
			'order_tipo_cambio' => 'required|numeric',
			'order_forma_pago' => 'required|string',
			'order_ordenes_pago' => 'required|array',
			'order_observacion' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Error en los datos seleccionados'.$validate->errors(),
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $order_importe = $request->input('order_importe');
      $fecha_contabilizacion = $request->input('fecha_contabilizacion');
      $order_caja = $request->input('order_caja') ?? [];
      $order_cuenta_bancaria = $request->input('order_cuenta_bancaria') ?? [];
      $order_cuenta_monedero = $request->input('order_monedero_electronico') ?? [];
      $anticipos_aplicados = $request->input('anticipos');
      $saldos_aplicados = $request->input('saldos') ?? [];
      $saldo_a_favor = $request->input('saldo_a_favor');
      $prv_token = $request->input('prv_token');
      //echo "saldo_a_favor $saldo_a_favor"; exit;
      $order_moneda = $request->input('order_moneda');
      $order_tipo_cambio = $request->input('order_tipo_cambio');
      $order_forma_pago = $request->input('order_forma_pago');
      $order_ordenes_pago = $request->input('order_ordenes_pago') ?? [];
      $order_observacion = $request->input('order_observacion');

      $valide_order_importe = isset($order_importe) && !empty($order_importe) && preg_match($JwtAuth->filtroCostoPrecio(),$order_importe);
      $valide_fecha_contabilizacion = isset($fecha_contabilizacion) && !empty($fecha_contabilizacion) && preg_match($JwtAuth->filtroFecha(),$fecha_contabilizacion);
      $valide_order_prv_token = isset($prv_token) && !empty($prv_token);
      $valide_order_caja = isset($order_caja) && !empty($order_caja);
      $valide_order_cuenta_bancaria = isset($order_cuenta_bancaria) && !empty($order_cuenta_bancaria);
      $valide_order_cuenta_monedero = isset($order_cuenta_monedero) && !empty($order_cuenta_monedero);
      //return response()->json(['status' => 'error','code' => 200,'message' => 'true5.1r'.$saldo_a_favor]);
      $valide_saldo_a_favor = isset($saldo_a_favor) && !empty($saldo_a_favor) && preg_match($JwtAuth->filtroAlfaNumerico(),$saldo_a_favor);
      $valide_order_moneda = isset($order_moneda) && !empty($order_moneda) && preg_match($JwtAuth->filtroAlfaNumerico(),$order_moneda);
      $valide_order_tipo_cambio = isset($order_tipo_cambio) && !empty($order_tipo_cambio) && preg_match($JwtAuth->filtroCostoPrecio(),$order_tipo_cambio);
      $valide_order_forma_pago = isset($order_forma_pago) && !empty($order_forma_pago) && preg_match($JwtAuth->filtroAlfaNumerico(),$order_forma_pago);
      $valide_order_ordenes_pago = isset($order_ordenes_pago) && !empty($order_ordenes_pago) && count($order_ordenes_pago) == 1;
      $valide_order_observacion = isset($order_observacion) && !empty($order_observacion) && preg_match($JwtAuth->filtroAlfaNumerico(), $order_observacion);
      $fechaSistema = time();

      if ($valide_order_importe && $valide_fecha_contabilizacion && $valide_saldo_a_favor && $valide_order_moneda && $valide_order_tipo_cambio && $valide_order_forma_pago && $valide_order_ordenes_pago && $valide_order_observacion) {
        $vEmp = DB::table("main_empresas AS emp")
        ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
        ->where([
          'emp.empresa_token' => $empresa,
          'users.usuario_token' => $usuario
        ])
        ->select('emp.id','emp.zona_horaria','emp.root_tkn','users.id AS userr')
        ->first();
        
        if ($vEmp) {
          DB::beginTransaction();
          try {
            //da_te_default_timezone_set($vEmp->zona_horaria);
            $maxFolioPagos = DB::table('fnzs_pagos_pago')->where('empresa',$vEmp->id)->lockForUpdate()->max('folio_pagos');
            $folioPagos = $maxFolioPagos ? $maxFolioPagos + 1 : 1;
            $folio_pago_generar = "PAY-".$JwtAuth->generarFolio($folioPagos);
            
            $idProveedor = $valide_order_prv_token ? DB::table("eegr_catalogo_proveedores")->where("token_cat_proveedores",$prv_token)->value("id") : NULL;
            $idCliente = $valide_order_prv_token ? DB::table("ingr_catalogo_clientes")->where("token_cat_clientes",$prv_token)->value("id") : NULL;
            $idEmpleado = $valide_order_prv_token ? DB::table("vhum_empleados_catalogo")->where("empleado_token",$prv_token)->value("id") : NULL;
  
            if ($idProveedor != "") {
              $concepto_pago = $JwtAuth->encriptar("Pago a proveedores");
            } elseif ($idCliente != "") {
              $concepto_pago = $JwtAuth->encriptar("Pago a clientes");
            } elseif ($idEmpleado != "") {
              $concepto_pago = $JwtAuth->encriptar("Reembolso a empleados");
            } else {
              $concepto_pago = NULL;
            }
            
            $token_pagos = Str::uuid()->toString();
            $id_pago_realizado = DB::table('fnzs_pagos_pago')
            ->insertGetId([
              "token_pagos"            => $token_pagos,
              "folio_pagos"            => $folioPagos,
              "folio_operacion"        => "",
              "fecha_sistema"          => $fechaSistema,
              "fecha_pago"             => time(),
              "fecha_contabilizacion"  => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
              "monto_pago"             => $order_importe,
              "observacionesPago"      => $JwtAuth->encriptar($order_observacion),
              "tipo_cambio"            => $order_tipo_cambio,
              "p_moneda"               => $order_moneda,
              "vinc_proveedor"         => $idProveedor != "" ? $idProveedor : NULL, 
              "vinc_cliente"           => $idCliente != "" ? $idCliente : NULL,
              "vinc_empleado"          => $idEmpleado != "" ? $idEmpleado : NULL,
              "concepto"               => $concepto_pago,
              "personal_pago"          => $vEmp->userr,
              "pago_autorizado"        => TRUE,
              "fecha_pago_auth"        => time(),
              "personal_autoriza"      => $vEmp->userr,
              "empresa"                => $vEmp->id,
              "status_pagos"           => TRUE,
              "fecha_deletePagos"      => ''
            ]);
  
            if ($valide_order_caja && count($order_caja) > 0) {
              for ($i=0; $i < count($order_caja); $i++) { 
                $token_caja = $order_caja[$i]["token_caja"];
                $monto_aplicar = $order_caja[$i]["monto_aplicar"];
                $sql_caja = DB::table("fnzs_catalogos_caja")->where("token_caja",$token_caja)->value("id");
                $insertPagoCaja = DB::table("fnzs_pagos_cajas_pago")
                ->insert(
                  array(
                    "pago_realizado" => $id_pago_realizado,
                    "caja_relacionada" => $sql_caja
                  )
                );
  
                $maxFolioMovCaja = DB::table('fnzs_actividad_movimientos')->where('empresa',$vEmp->id)->lockForUpdate()->max('folio_movimiento');
                $folioMovCaja = $maxFolioMovCaja ? $maxFolioMovCaja + 1 : 1;
  
                DB::table("fnzs_actividad_movimientos")
                ->insert(
                  array(
                    "token_movimiento" => Str::uuid()->toString(),
                    "folio_movimiento" => $folioMovCaja,
                    "fecha_sistema" => time(),
                    "fecha_contabilizacion_movimiento" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
                    "tipo_movimiento" => "R",
                    "subtipo_movimiento" => "C",
                    "responsable" => $vEmp->userr,
                    "caja" => $sql_caja,
                    "monto_aplicado" => $monto_aplicar,
                    "tipo_cambio_movimiento" => $order_tipo_cambio,
                    "moneda_movimiento" => $order_moneda,
                    "observaciones_movimiento" => $JwtAuth->encriptar($order_observacion),
                    "pago" => $id_pago_realizado,
                    "empresa" => $vEmp->id
                  )
                );
  
              }
            }
  
            if ($valide_order_cuenta_bancaria && count($order_cuenta_bancaria) > 0) {
              for ($i=0; $i < count($order_cuenta_bancaria); $i++) { 
                $token_cuenta = $order_cuenta_bancaria[$i]["token_cuenta"];
                $monto_aplicar = $order_cuenta_bancaria[$i]["monto_aplicar"];
                $sql_cuenta_bancaria = DB::table("fnzs_catalogos_cuentas")->where("token_cuenta",$token_cuenta)->value("id");
                $insertPagoCuenta = DB::table("fnzs_pagos_cuentas_pago")
                ->insert(
                  array(
                    "pago_realizado" => $id_pago_realizado,
                    "cuenta_relacionada" => $sql_cuenta_bancaria
                  )
                );
  
                $maxFolioMovCBank = DB::table('fnzs_actividad_movimientos')->where('empresa',$vEmp->id)->lockForUpdate()->max('folio_movimiento');
                $folioMovCBank = $maxFolioMovCBank ? $maxFolioMovCBank + 1 : 1;
  
                DB::table("fnzs_actividad_movimientos")
                ->insert(
                  array(
                    "token_movimiento" => Str::uuid()->toString(),
                    "folio_movimiento" => $folioMovCBank,
                    "fecha_sistema" => time(),
                    "fecha_contabilizacion_movimiento" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
                    "tipo_movimiento" => "R",
                    "subtipo_movimiento" => "C",
                    "responsable" => $vEmp->userr,
                    "cuenta_bancaria" => $sql_cuenta_bancaria,
                    "monto_aplicado" => $monto_aplicar,
                    "tipo_cambio_movimiento" => $order_tipo_cambio,
                    "moneda_movimiento" => $order_moneda,
                    "observaciones_movimiento" => $JwtAuth->encriptar($order_observacion),
                    "pago" => $id_pago_realizado,
                    "empresa" => $vEmp->id
                  )
                );
              }
            }
  
            if ($valide_order_cuenta_monedero && count($order_cuenta_monedero) > 0) {
              for ($i=0; $i < count($order_cuenta_monedero); $i++) { 
                $token_cuentaMon = $order_cuenta_monedero[$i]["token_cuentaMon"];
                $monto_aplicar = $order_cuenta_monedero[$i]["monto_aplicar"];
                $sql_cuenta_monedero = DB::table("fnzs_catalogos_cuentas_monedero")->where("token_cuentamonedero",$token_cuentaMon)->value("id");
  
                $insertPagoCuenta = DB::table("fnzs_pagos_monederos_pago")
                ->insert(
                  array(
                    "pago_realizado" => $id_pago_realizado,
                    "cuenta_relacionada" => $sql_cuenta_monedero
                  )
                );
  
                $maxFolioMovMoned = DB::table('fnzs_actividad_movimientos')->where('empresa',$vEmp->id)->lockForUpdate()->max('folio_movimiento');
                $folioMovMoned = $maxFolioMovMoned ? $maxFolioMovMoned + 1 : 1;
  
                DB::table("fnzs_actividad_movimientos")
                ->insert(
                  array(
                    "token_movimiento" => Str::uuid()->toString(),
                    "folio_movimiento" => $folioMovMoned,
                    "fecha_sistema" => time(),
                    "fecha_contabilizacion_movimiento" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
                    "tipo_movimiento" => "R",
                    "subtipo_movimiento" => "C",
                    "responsable" => $vEmp->userr,
                    "cuenta_monedero" => $sql_cuenta_monedero,
                    "monto_aplicado" => $monto_aplicar,
                    "tipo_cambio_movimiento" => $order_tipo_cambio,
                    "moneda_movimiento" => $order_moneda,
                    "observaciones_movimiento" => $JwtAuth->encriptar($order_observacion),
                    "pago" => $id_pago_realizado,
                    "empresa" => $vEmp->id
                  )
                ); 
              }
            }
  
            if ($idProveedor != "") {
              //echo "saldo_a_favor $saldo_a_favor";exit;
              $id_mov_realizado = "";
  
              if ($anticipos_aplicados > 0) {
                $ident_deudor = DB::table("fnzs_catalogo_deudores AS catdeu")
                ->join("eegr_catalogo_proveedores AS catprov", "catdeu.proveedor_deudor", "=", "catprov.id")
                ->where("catprov.id",$idProveedor)->value("catdeu.id");
  
                $id_pago_ant_realizado = DB::table("fnzs_pagos_pago AS pag")
                ->join("fnzs_catalogo_deudores AS catdeu", "pag.vinc_deudor", "=", "catdeu.proveedor_deudor")
                ->join("eegr_catalogo_proveedores AS catprov", "catdeu.proveedor_deudor", "=", "catprov.id")
                ->where("catprov.id",$idProveedor)
                ->where("pag.concepto",$JwtAuth->encriptar("Pago por concepto de anticipo")) 
                ->orderBy("pag.fecha_sistema", "asc")
                ->select("pag.id")
                ->first();
  
                $maxFolioMovimientos = DB::table('fnzs_catalogo_deudores_movimientos')->where('deu_empresa',$vEmp->id)->lockForUpdate()->max('folio_deu_mov');
                $folioMovimientos = $maxFolioMovimientos ? $maxFolioMovimientos + 1 : 1;
                $folio_pago_generar = "DEUMOV-".$JwtAuth->generarFolio($folioMovimientos);
                
                $tokenMov = Str::uuid()->toString();
  
                $insertPagoMon = DB::table("fnzs_catalogo_deudores_movimientos")
                ->insert(
                  array(
                    "token_deu_mov" => $tokenMov,
                    "folio_deu_mov" => $folioMovimientos,
                    "deu_fecha_registro" => time(),
                    "deu_fecha_contabilizacion" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
                    //"orden_pago_vinculada" => DB::table("fnzs_pagos_orden")->where("token_ordenPago",$orden_de_pago_vinculada)->value("id"),
                    "condicion_deu_mov" => "R",
                    "deu_monto_mov" => $anticipos_aplicados,
                    "deu_observaciones_mov" => $JwtAuth->encriptar($order_observacion),
                    "deu_tipo_cambio" => $order_tipo_cambio,
                    "deu_mov_moneda" => $order_moneda,
                    "vinc_deudor" => $ident_deudor,
                    "deu_personal_mov" => $vEmp->userr,
                    "deu_mov_autorizado" => TRUE,
                    "deu_fecha_mov_auth" => time(),
                    "deu_personal_autoriza" => $vEmp->userr,
                    "deu_empresa" => $vEmp->id,
                    "deu_status_mov" => TRUE,
                  )
                );
  
                $id_mov_realizado = DB::table("fnzs_catalogo_deudores_movimientos")->where("token_deu_mov",$tokenMov)->value("id");
  
                $insertPagoVinc = DB::table("fnzs_catalogo_deudores_movimientos_pagos_vinculados")
                ->insert(array(
                  "mov_realizado" => $id_mov_realizado,
                  "pago_vinculado" => $id_pago_realizado,
                  "mov_pago_monto" => $anticipos_aplicados
                ));
  
                //echo "saldo_a_favor $saldo_a_favor";exit;
                /*for ($i=0; $i < count($anticipos_aplicados); $i++) {
                  $uuid_anticipo = $anticipos_aplicados[$i]["uuid_anticipo"];
                  $monto_real = $anticipos_aplicados[$i]["monto_real"];
                  $anticipo_aplicar = $anticipos_aplicados[$i]["monto_aplicar"];
                  $insertAnticipo = DB::table("eegr_catalogo_proveedores_anticipo_aplicacion")
                  ->insert(
                    array(
                      "uuid_anticipo_aplicacion" => Str::uuid()->toString(),
                      "proveedor" => $idProveedor,
                      "pago_realizado" => $id_pago_realizado,
                      "anticipo_fecha_aplicacion" => time(),
                      "monto_total_anticipo" => floatval(str_replace(',', '', $anticipo_aplicar)),
                      "anticipo_registrado" => $uuid_anticipo
                    )
                  );
                  $updateProvValid = DB::table("eegr_catalogo_proveedores_anticipo")->where("uuid_anticipo",$uuid_anticipo)->limit(1)->update(array("saldo_disponible" => floatval($monto_real - $anticipo_aplicar),"disponible" => $monto_real - $anticipo_aplicar == 0 ? FALSE : TRUE));
                }*/
              }
              
              if (count($saldos_aplicados) > 0) {
                for ($i=0; $i < count($saldos_aplicados); $i++) { 
                  $saldo_id = $saldos_aplicados[$i]["uuid_saldo"];
                  $saldo_real = $saldos_aplicados[$i]["monto_real"];
                  $saldo_aplicar = $saldos_aplicados[$i]["monto_aplicar"];
                  $insertSaldoFavor = DB::table("fnzs_pagos_saldo_a_favor_aplicaciones")
                  ->insert(
                    array(
                      "uuid_aplicacion" => Str::uuid()->toString(),
                      "proveedor" => $idProveedor,
                      "pago_realizado" => $id_pago_realizado,
                      "saldo_registrado" => $saldo_id,
                      "saldo_monto" => floatval(str_replace(',', '', $saldo_aplicar)),
                      "fecha_de_aplicacion" => time()
                    )
                  );
                  $updateProvValid = DB::table("fnzs_pagos_saldo_a_favor")->where("uuid_saldo",$saldo_id)->limit(1)->update(array("saldo_disponible" => floatval($saldo_real - $saldo_aplicar),"disponible" => $saldo_real - $saldo_aplicar == 0 ? FALSE : TRUE));
                }
              }

              if ($saldo_a_favor != "0.00") {
                DB::table("fnzs_pagos_saldo_a_favor")
                ->insert(
                  array(
                    "uuid_saldo" => Str::uuid()->toString(),
                    "proveedor" => $idProveedor,
                    "pago_realizado" => $id_pago_realizado,
                    "saldo_monto" => floatval(str_replace(',', '', $saldo_a_favor)),
                    "saldo_disponible" => floatval(str_replace(',', '', $saldo_a_favor)),
                    "disponible" => TRUE,
                    "fecha_de_registro" => time(),
                    "status_saldo" => TRUE
                  )
                );
                //return response()->json(['status' => 'error','code' => 200,'message' => 'validando saldo .. '.$saldo_a_favor]);
              }
            }
            
            if (count($order_ordenes_pago) > 0) {
              for ($i=0; $i < count($order_ordenes_pago); $i++) {
                $tipo_factura_relacionada = $order_ordenes_pago[$i]["factura_relacionada_typo"];
                $folio_orden_pago = $order_ordenes_pago[$i]["folio_ordenPago"];
                $orden_pago = $order_ordenes_pago[$i]["token_ordenPago"];
                $factura_relacionada = $order_ordenes_pago[$i]["factura_relacionada_token"];
                $factura_relacionada_string = $order_ordenes_pago[$i]["factura_relacionada_string"];
                $importe_por_pagar = $order_ordenes_pago[$i]["importe_por_pagar"];
                //echo "importe_por_pagar $i ";
                $importe_restante = $order_ordenes_pago[$i]["debe_simple"];
  
                $id_ord_pago = DB::table("fnzs_pagos_orden")->where("token_ordenPago",$orden_pago)->value("id");
                
                $insertPagoVinc = DB::table("fnzs_pagos_pago_ordenes_vinculadas")
                ->insert(array("pago_realizado" => $id_pago_realizado,"orden_pago_vinculada" => $id_ord_pago,"orden_pago_monto" => $importe_por_pagar));
                
                if ($anticipos_aplicados > 0) {
                  $insertMovVincPagosOrden = DB::table("fnzs_catalogo_deudores_movimientos_ordenpay_vinculo")
                  ->insert(array("mov_realizado" => $id_mov_realizado,"orden_pago" => $id_ord_pago));
                }
                
                if ($importe_restante == "0.00") {
                  $terminaReembolso = DB::table("fnzs_pagos_orden")->where("id",$id_ord_pago)->limit(1)->update(array(
                    "orden_terminada_bool" => TRUE,
                    "orden_terminada_fecha" => time(),
                    "fecha_contabilizacion_ordenPago" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
                  ));
                }
  
                if ($tipo_factura_relacionada == "compras") {
                  $query_ord_buy = DB::table("fnzs_pagos_orden AS order")
                  ->join("eegr_compras AS buy", "order.factura_compra", "=", "buy.id")
                  ->join("eegr_compras_orden_recepcion AS ordRec", "buy.id", "=", "ordRec.orden_compra")
                  ->where("order.token_ordenPago",$orden_pago)
                  ->where("buy.token_compras",$factura_relacionada)
                  ->where("ordRec.orden_bloqueada",TRUE)
                  ->get();
                  foreach ($query_ord_buy as $vOrdB) {
                    $orderUnLock = DB::table("eegr_compras_orden_recepcion")
                    ->where("uuid_orden_recepcion",$vOrdB->uuid_orden_recepcion)
                    ->limit(1)->update(
                      array("orden_bloqueada" => FALSE,"fecha_desbloqueo" => time())
                    );
                  }
                }
  
                if ($tipo_factura_relacionada == "reembolsos") {
                  $mensaje_user = "Recibiste un pago del reembolso con folio $factura_relacionada_string por un total de: $$importe_por_pagar $order_moneda";
                  //$JwtAuth->insertGeneralNotif($asunt,$titulo_alert,$typo ,$area,$sub,$empresa         ,$emisor             ,$receptor)
  
                  $query_ord_reem = DB::table("fnzs_pagos_orden AS order")
                  ->join("terc_reembolso_main AS reem_main", "order.reembolso_main", "=", "reem_main.id")
                  ->join("vhum_empleados_catalogo AS pers", "reem_main.user_emisor", "=", "pers.id")
                  ->join("teci_usuarios_catalogo AS users", "pers.id", "=", "users.empleado")
                  ->where(["order.token_ordenPago" => $orden_pago, "reem_main.token_reem" => $factura_relacionada])->get();
  
                  foreach ($query_ord_reem as $vOrd) {
                    $JwtAuth->insertGeneralNotif("Pago de reembolso", $mensaje_user, "terem", NULL, NULL, $vEmp->id, $vEmp->userr, $vOrd->user_emisor);
                  }
                }
              }
            }
            
            $this->registrarAsientoPagoProveedor(
              $vEmp->id,
              $vEmp->userr,
              $id_pago_realizado,
              $token_pagos,
              $fecha_contabilizacion
            );

            $fecha_sistema_ordenp = DB::table("fnzs_pagos_pago")->where("token_pagos",$token_pagos)->value("fecha_sistema");
            $filepath = $vEmp->root_tkn . "/0003-fnzs/ordenes_pagos/$fecha_sistema_ordenp-$folio_pago_generar/pago_evidencias/";
            if (!file_exists(storage_path("/root/$filepath"))) {
              Storage::disk('root')->makeDirectory($filepath, 0777, true, true);
            }
            
            if (!empty($_FILES['evidencias_pagos'])) {
              $evidencias = $_FILES["evidencias_pagos"];
              $string_name_evid = json_encode($_FILES["evidencias_pagos"]["name"]);
              if (count(json_decode($string_name_evid)) != 0) {
                $evidencia_nombre = json_decode($string_name_evid);
                for ($doc = 0; $doc < count($evidencia_nombre); $doc++) {
                  $temporal = $evidencias["tmp_name"][$doc];
                  $doc_name = $evidencias["name"][$doc];
                  Storage::putFileAs("/public/root/" . $filepath, $temporal, $evidencia_nombre[$doc]);
                  $select_folio_doc = DB::select("SELECT COUNT(id)+1 AS folio FROM sos_documentos WHERE folio_modulo LIKE '%PAY-EVID%'");
                  $token_documento = $JwtAuth->encriptarToken($id_pago_realizado,$empresa,$usuario,$doc_name,$select_folio_doc[0]->folio);
                  $insertDocSoli = DB::table("sos_documentos")->insert(
                    array(
                      "token_documento" => $token_documento,
                      "fecha_carga" => time(),
                      "modulo" => "pagos",
                      "folio_modulo" => "PAY-EVID" . $select_folio_doc[0]->folio,
                      "tipo_documento" => "an",
                      "nombre_documento" => $JwtAuth->encriptar($doc_name),
                      "pago" => $id_pago_realizado,
                      "status_documento" => TRUE,
                    )
                  );
                }
              }
            }

            DB::commit();
      
            return response()->json([
              'status'  => 'success',
              'code'    => 200,
              'message' => '¡Pago realizado existosamente, revise su información y comuníquese con al área correspondiente al pago realizado!'
            ]);
          } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
              'status'  => 'error',
              'code'    => 500,
              'message' => 'Error interno al procesar la actualización: ' . $e->getMessage()
            ], 500);
          }
        }
      } else {
        if (!$valide_order_importe) $mensaje_error = "Error en importe de pago, verifique su información";
        if (!$valide_fecha_contabilizacion) $mensaje_error = "Error en fecha de contabilización de pago, verifique su información";
        if (!$valide_saldo_a_favor) $mensaje_error = "Error en saldo a favor de pago, verifique su información";
        if (!$valide_order_moneda) $mensaje_error = "Error en moneda seleccionada, verifique su información";
        if (!$valide_order_tipo_cambio) $mensaje_error = "Error en tipo de cambio, verifique su información";
        if (!$valide_order_forma_pago) $mensaje_error = "Error en forma de pago seleccionada, verifique su información";
        if (!$valide_order_ordenes_pago) $mensaje_error = "Error en facturas seleccionadas, verifique su información";
        if (!$valide_order_observacion) $mensaje_error = "Error en observaciones finales, verifique su información";
        $dataMensaje = array('status' => 'error', 'code' => 200, 'message' => $mensaje_error);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function generaMultipago(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
			'order_importe' => 'required|numeric',
			'fecha_contabilizacion' => 'required|string',
			'order_caja' => 'nullable|array',
			'order_cuenta_bancaria' => 'nullable|array',
			'order_monedero_electronico' => 'nullable|array',
			'anticipos' => 'nullable|numeric',
			'saldos' => 'nullable|array',
			'prv_token' => 'nullable|string',
			'saldo_a_favor' => 'required|string',
			'order_moneda' => 'required|string',
			'order_tipo_cambio' => 'required|numeric',
			'order_forma_pago' => 'required|string',
			'order_ordenes_pago' => 'required|array',
			'order_observacion' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Error en los datos seleccionados'.$validate->errors(),
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $order_importe = $request->input('order_importe');
      $fecha_contabilizacion = $request->input('fecha_contabilizacion');
      $order_caja = $request->input('order_caja') ?? [];
      $order_cuenta_bancaria = $request->input('order_cuenta_bancaria') ?? [];
      $order_cuenta_monedero = $request->input('order_monedero_electronico') ?? [];
      $anticipos_aplicados = $request->input('anticipos');
      $saldos_aplicados = $request->input('saldos') ?? [];
      $saldo_a_favor = $request->input('saldo_a_favor');
      $prv_token = $request->input('prv_token');
      //echo "saldo_a_favor $saldo_a_favor"; exit;
      $order_moneda = $request->input('order_moneda');
      $order_tipo_cambio = $request->input('order_tipo_cambio');
      $order_forma_pago = $request->input('order_forma_pago');
      $order_ordenes_pago = $request->input('order_ordenes_pago') ?? [];
      $order_observacion = $request->input('order_observacion');

      $valide_order_importe = isset($order_importe) && !empty($order_importe) && preg_match($JwtAuth->filtroCostoPrecio(),$order_importe);
      $valide_fecha_contabilizacion = isset($fecha_contabilizacion) && !empty($fecha_contabilizacion) && preg_match($JwtAuth->filtroFecha(),$fecha_contabilizacion);
      $valide_order_prv_token = isset($prv_token) && !empty($prv_token);
      $valide_order_caja = isset($order_caja) && !empty($order_caja);
      $valide_order_cuenta_bancaria = isset($order_cuenta_bancaria) && !empty($order_cuenta_bancaria);
      $valide_order_cuenta_monedero = isset($order_cuenta_monedero) && !empty($order_cuenta_monedero);
      //return response()->json(['status' => 'error','code' => 200,'message' => 'true5.1r'.$saldo_a_favor]);
      $valide_saldo_a_favor = isset($saldo_a_favor) && !empty($saldo_a_favor) && preg_match($JwtAuth->filtroAlfaNumerico(),$saldo_a_favor);
      $valide_order_moneda = isset($order_moneda) && !empty($order_moneda) && preg_match($JwtAuth->filtroAlfaNumerico(),$order_moneda);
      $valide_order_tipo_cambio = isset($order_tipo_cambio) && !empty($order_tipo_cambio) && preg_match($JwtAuth->filtroCostoPrecio(),$order_tipo_cambio);
      $valide_order_forma_pago = isset($order_forma_pago) && !empty($order_forma_pago) && preg_match($JwtAuth->filtroAlfaNumerico(),$order_forma_pago);
      $valide_order_ordenes_pago = isset($order_ordenes_pago) && !empty($order_ordenes_pago) && count($order_ordenes_pago) > 1;
      $valide_order_observacion = isset($order_observacion) && !empty($order_observacion) && preg_match($JwtAuth->filtroAlfaNumerico(), $order_observacion);
      $fechaSistema = time();

      if ($valide_order_importe && $valide_fecha_contabilizacion && $valide_saldo_a_favor && $valide_order_moneda && $valide_order_tipo_cambio && $valide_order_forma_pago && $valide_order_ordenes_pago && $valide_order_observacion) {
        $vEmp = DB::table("main_empresas AS emp")
        ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
        ->where([
          'emp.empresa_token' => $empresa,
          'users.usuario_token' => $usuario
        ])
        ->select('emp.id','emp.zona_horaria','emp.root_tkn','users.id AS userr')
        ->first();
        
        if ($vEmp) {
          DB::beginTransaction();
          try {
            //da_te_default_timezone_set($vEmp->zona_horaria);
            $maxFolioPagos = DB::table('fnzs_pagos_pago')->where('empresa',$vEmp->id)->lockForUpdate()->max('folio_pagos');
            $folioPagos = $maxFolioPagos ? $maxFolioPagos + 1 : 1;
            $folio_pago_generar = "PAY-".$JwtAuth->generarFolio($folioPagos);
  
            $idProveedor = $valide_order_prv_token ? DB::table("eegr_catalogo_proveedores")->where("token_cat_proveedores",$prv_token)->value("id") : NULL;
            $idCliente = $valide_order_prv_token ? DB::table("ingr_catalogo_clientes")->where("token_cat_clientes",$prv_token)->value("id") : NULL;
            $idEmpleado = $valide_order_prv_token ? DB::table("vhum_empleados_catalogo")->where("empleado_token",$prv_token)->value("id") : NULL;
  
            if ($idProveedor != "") {
              $concepto_pago = $JwtAuth->encriptar("Pago a proveedores");
            } elseif ($idCliente != "") {
              $concepto_pago = $JwtAuth->encriptar("Pago a clientes");
            } elseif ($idEmpleado != "") {
              $concepto_pago = $JwtAuth->encriptar("Reembolso a empleados");
            } else {
              $concepto_pago = NULL;
            }
          
            $token_pagos = Str::uuid()->toString();
            $id_pago_realizado = DB::table('fnzs_pagos_pago')
            ->insertGetId([
              "token_pagos"             => $token_pagos,
              "folio_pagos"             => $folioPagos,
              "folio_operacion"         => "",
              "fecha_sistema"           => $fechaSistema,
              "fecha_pago"              => time(),
              "fecha_contabilizacion"   => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
              "monto_pago"              => $order_importe,
              "observacionesPago"       => $JwtAuth->encriptar($order_observacion),
              "tipo_cambio"             => $order_tipo_cambio,
              "p_moneda"                => $order_moneda,
              "vinc_proveedor"          => $idProveedor != "" ? $idProveedor : NULL, 
              "vinc_cliente"            => $idCliente != "" ? $idCliente : NULL,
              "vinc_empleado"           => $idEmpleado != "" ? $idEmpleado : NULL,
              "concepto"                => $concepto_pago,
              "personal_pago"           => $vEmp->userr,
              "pago_autorizado"         => TRUE,
              "fecha_pago_auth"         => time(),
              "personal_autoriza"       => $vEmp->userr,
              "empresa"                 => $vEmp->id,
              "status_pagos"            => TRUE,
              "fecha_deletePagos"       => ''
            ]);
  
            if ($valide_order_caja && count($order_caja) > 0) {
              for ($i=0; $i < count($order_caja); $i++) { 
                $token_caja = $order_caja[$i]["token_caja"];
                $monto_aplicar = $order_caja[$i]["monto_aplicar"];
                $sql_caja = DB::table("fnzs_catalogos_caja")->where("token_caja",$token_caja)->value("id");
                $insertPagoCaja = DB::table("fnzs_pagos_cajas_pago")
                ->insert(
                  array(
                    "pago_realizado" => $id_pago_realizado,
                    "caja_relacionada" => $sql_caja
                  )
                );
  
                $maxFolioMovCaja = DB::table('fnzs_actividad_movimientos')->where('empresa',$vEmp->id)->lockForUpdate()->max('folio_movimiento');
                $folioMovCaja = $maxFolioMovCaja ? $maxFolioMovCaja + 1 : 1;
  
                DB::table("fnzs_actividad_movimientos")
                ->insert(
                  array(
                    "token_movimiento" => Str::uuid()->toString(),
                    "folio_movimiento" => $folioMovCaja,
                    "fecha_sistema" => time(),
                    "fecha_contabilizacion_movimiento" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
                    "tipo_movimiento" => "R",
                    "subtipo_movimiento" => "C",
                    "responsable" => $vEmp->userr,
                    "caja" => $sql_caja,
                    "monto_aplicado" => $monto_aplicar,
                    "tipo_cambio_movimiento" => $order_tipo_cambio,
                    "moneda_movimiento" => $order_moneda,
                    "observaciones_movimiento" => $JwtAuth->encriptar($order_observacion),
                    "pago" => $id_pago_realizado,
                    "empresa" => $vEmp->id
                  )
                );
  
              }
            }
  
            if ($valide_order_cuenta_bancaria && count($order_cuenta_bancaria) > 0) {
              for ($i=0; $i < count($order_cuenta_bancaria); $i++) { 
                $token_cuenta = $order_cuenta_bancaria[$i]["token_cuenta"];
                $monto_aplicar = $order_cuenta_bancaria[$i]["monto_aplicar"];
                $sql_cuenta_bancaria = DB::table("fnzs_catalogos_cuentas")->where("token_cuenta",$token_cuenta)->value("id");
                $insertPagoCuenta = DB::table("fnzs_pagos_cuentas_pago")
                ->insert(
                  array(
                    "pago_realizado" => $id_pago_realizado,
                    "cuenta_relacionada" => $sql_cuenta_bancaria
                  )
                );
  
                $maxFolioMovCBank = DB::table('fnzs_actividad_movimientos')->where('empresa',$vEmp->id)->lockForUpdate()->max('folio_movimiento');
                $folioMovCBank = $maxFolioMovCBank ? $maxFolioMovCBank + 1 : 1;
  
                DB::table("fnzs_actividad_movimientos")
                ->insert(
                  array(
                    "token_movimiento" => Str::uuid()->toString(),
                    "folio_movimiento" => $folioMovCBank,
                    "fecha_sistema" => time(),
                    "fecha_contabilizacion_movimiento" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
                    "tipo_movimiento" => "R",
                    "subtipo_movimiento" => "C",
                    "responsable" => $vEmp->userr,
                    "cuenta_bancaria" => $sql_cuenta_bancaria,
                    "monto_aplicado" => $monto_aplicar,
                    "tipo_cambio_movimiento" => $order_tipo_cambio,
                    "moneda_movimiento" => $order_moneda,
                    "observaciones_movimiento" => $JwtAuth->encriptar($order_observacion),
                    "pago" => $id_pago_realizado,
                    "empresa" => $vEmp->id
                  )
                );
              }
            }
  
            if ($valide_order_cuenta_monedero && count($order_cuenta_monedero) > 0) {
              for ($i=0; $i < count($order_cuenta_monedero); $i++) { 
                $token_cuentaMon = $order_cuenta_monedero[$i]["token_cuentaMon"];
                $monto_aplicar = $order_cuenta_monedero[$i]["monto_aplicar"];
                $sql_cuenta_monedero = DB::table("fnzs_catalogos_cuentas_monedero")->where("token_cuentamonedero",$token_cuentaMon)->value("id");
  
                $insertPagoCuenta = DB::table("fnzs_pagos_monederos_pago")
                ->insert(
                  array(
                    "pago_realizado" => $id_pago_realizado,
                    "cuenta_relacionada" => $sql_cuenta_monedero
                  )
                );
  
                $maxFolioMovMoned = DB::table('fnzs_actividad_movimientos')->where('empresa',$vEmp->id)->lockForUpdate()->max('folio_movimiento');
                $folioMovMoned = $maxFolioMovMoned ? $maxFolioMovMoned + 1 : 1;
  
                DB::table("fnzs_actividad_movimientos")
                ->insert(
                  array(
                    "token_movimiento" => Str::uuid()->toString(),
                    "folio_movimiento" => $folioMovMoned,
                    "fecha_sistema" => time(),
                    "fecha_contabilizacion_movimiento" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
                    "tipo_movimiento" => "R",
                    "subtipo_movimiento" => "C",
                    "responsable" => $vEmp->userr,
                    "cuenta_monedero" => $sql_cuenta_monedero,
                    "monto_aplicado" => $monto_aplicar,
                    "tipo_cambio_movimiento" => $order_tipo_cambio,
                    "moneda_movimiento" => $order_moneda,
                    "observaciones_movimiento" => $JwtAuth->encriptar($order_observacion),
                    "pago" => $id_pago_realizado,
                    "empresa" => $vEmp->id
                  )
                ); 
              }
            }
  
            if ($idProveedor != "") {
              //echo "saldo_a_favor $saldo_a_favor";exit;
              $id_mov_realizado = "";
  
              if ($anticipos_aplicados > 0) {
                $ident_deudor = DB::table("fnzs_catalogo_deudores AS catdeu")
                ->join("eegr_catalogo_proveedores AS catprov", "catdeu.proveedor_deudor", "=", "catprov.id")
                ->where("catprov.id",$idProveedor)->value("catdeu.id");
  
                $id_pago_ant_realizado = DB::table("fnzs_pagos_pago AS pag")
                ->join("fnzs_catalogo_deudores AS catdeu", "pag.vinc_deudor", "=", "catdeu.proveedor_deudor")
                ->join("eegr_catalogo_proveedores AS catprov", "catdeu.proveedor_deudor", "=", "catprov.id")
                ->where("catprov.id",$idProveedor)
                ->where("pag.concepto",$JwtAuth->encriptar("Pago por concepto de anticipo")) 
                ->orderBy("pag.fecha_sistema", "asc")
                ->select("pag.id")
                ->first();
  
                $maxFolioMovimientos = DB::table('fnzs_catalogo_deudores_movimientos')->where('deu_empresa',$vEmp->id)->lockForUpdate()->max('folio_deu_mov');
                $folioMovimientos = $maxFolioMovimientos ? $maxFolioMovimientos + 1 : 1;
                $folio_pago_generar = "DEUMOV-".$JwtAuth->generarFolio($folioMovimientos);
                
                $tokenMov = Str::uuid()->toString();
  
                $insertPagoMon = DB::table("fnzs_catalogo_deudores_movimientos")
                ->insert(
                  array(
                    "token_deu_mov" => $tokenMov,
                    "folio_deu_mov" => $folioMovimientos,
                    "deu_fecha_registro" => time(),
                    "deu_fecha_contabilizacion" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
                    //"orden_pago_vinculada" => DB::table("fnzs_pagos_orden")->where("token_ordenPago",$orden_de_pago_vinculada)->value("id"),
                    "condicion_deu_mov" => "R",
                    "deu_monto_mov" => $anticipos_aplicados,
                    "deu_observaciones_mov" => $JwtAuth->encriptar($order_observacion),
                    "deu_tipo_cambio" => $order_tipo_cambio,
                    "deu_mov_moneda" => $order_moneda,
                    "vinc_deudor" => $ident_deudor,
                    "deu_personal_mov" => $vEmp->userr,
                    "deu_mov_autorizado" => TRUE,
                    "deu_fecha_mov_auth" => time(),
                    "deu_personal_autoriza" => $vEmp->userr,
                    "deu_empresa" => $vEmp->id,
                    "deu_status_mov" => TRUE,
                  )
                );
  
                $id_mov_realizado = DB::table("fnzs_catalogo_deudores_movimientos")->where("token_deu_mov",$tokenMov)->value("id");
  
                $insertPagoVinc = DB::table("fnzs_catalogo_deudores_movimientos_pagos_vinculados")
                ->insert(array(
                  "mov_realizado" => $id_mov_realizado,
                  "pago_vinculado" => $id_pago_realizado,
                  "mov_pago_monto" => $anticipos_aplicados
                ));
              }
  
              if (count($saldos_aplicados) > 0) {
                for ($i=0; $i < count($saldos_aplicados); $i++) { 
                  $saldo_id = $saldos_aplicados[$i]["uuid_saldo"];
                  $saldo_real = $saldos_aplicados[$i]["monto_real"];
                  $saldo_aplicar = $saldos_aplicados[$i]["monto_aplicar"];
                  $insertSaldoFavor = DB::table("fnzs_pagos_saldo_a_favor_aplicaciones")
                  ->insert(
                    array(
                      "uuid_aplicacion" => Str::uuid()->toString(),
                      "proveedor" => $idProveedor,
                      "pago_realizado" => $id_pago_realizado,
                      "saldo_registrado" => $saldo_id,
                      "saldo_monto" => floatval(str_replace(',', '', $saldo_aplicar)),
                      "fecha_de_aplicacion" => time()
                    )
                  );
                  $updateProvValid = DB::table("fnzs_pagos_saldo_a_favor")->where("uuid_saldo",$saldo_id)->limit(1)->update(array("saldo_disponible" => floatval($saldo_real - $saldo_aplicar),"disponible" => $saldo_real - $saldo_aplicar == 0 ? FALSE : TRUE));
                }
              }
               
              if ($saldo_a_favor != "0.00") {
                DB::table("fnzs_pagos_saldo_a_favor")
                ->insert(
                  array(
                    "uuid_saldo" => Str::uuid()->toString(),
                    "proveedor" => $idProveedor,
                    "pago_realizado" => $id_pago_realizado,
                    "saldo_monto" => floatval(str_replace(',', '', $saldo_a_favor)),
                    "saldo_disponible" => floatval(str_replace(',', '', $saldo_a_favor)),
                    "disponible" => TRUE,
                    "fecha_de_registro" => time(),
                    "status_saldo" => TRUE
                  )
                );
              }
            }
            
            if (count($order_ordenes_pago) > 0) {
              for ($i=0; $i < count($order_ordenes_pago); $i++) {
                $tipo_factura_relacionada = $order_ordenes_pago[$i]["factura_relacionada_typo"];
                $folio_orden_pago = $order_ordenes_pago[$i]["folio_ordenPago"];
                $orden_pago = $order_ordenes_pago[$i]["token_ordenPago"];
                $factura_relacionada = $order_ordenes_pago[$i]["factura_relacionada_token"];
                $factura_relacionada_string = $order_ordenes_pago[$i]["factura_relacionada_string"];
                $importe_por_pagar = $order_ordenes_pago[$i]["importe_por_pagar"];
                //echo "importe_por_pagar $i ";
                $importe_restante = $order_ordenes_pago[$i]["debe_simple"];
  
                $id_ord_pago = DB::table("fnzs_pagos_orden")->where("token_ordenPago",$orden_pago)->value("id");
                
                $insertPagoVinc = DB::table("fnzs_pagos_pago_ordenes_vinculadas")
                ->insert(array("pago_realizado" => $id_pago_realizado,"orden_pago_vinculada" => $id_ord_pago,"orden_pago_monto" => $importe_por_pagar));
                
                if ($anticipos_aplicados > 0) {
                  $insertMovVincPagosOrden = DB::table("fnzs_catalogo_deudores_movimientos_ordenpay_vinculo")
                  ->insert(array("mov_realizado" => $id_mov_realizado,"orden_pago" => $id_ord_pago));
                }
                
                if ($importe_restante == "0.00") {
                  $terminaReembolso = DB::table("fnzs_pagos_orden")->where("id",$id_ord_pago)->limit(1)->update(array(
                    "orden_terminada_bool" => TRUE,
                    "orden_terminada_fecha" => time(),
                    "fecha_contabilizacion_ordenPago" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
                  ));
                }
  
                if ($tipo_factura_relacionada == "compras") {
                  $query_ord_buy = DB::table("fnzs_pagos_orden AS order")
                  ->join("eegr_compras AS buy", "order.factura_compra", "=", "buy.id")
                  ->join("eegr_compras_orden_recepcion AS ordRec", "buy.id", "=", "ordRec.orden_compra")
                  ->where("order.token_ordenPago",$orden_pago)
                  ->where("buy.token_compras",$factura_relacionada)
                  ->where("ordRec.orden_bloqueada",TRUE)
                  ->get();
                  foreach ($query_ord_buy as $vOrdB) {
                    $orderUnLock = DB::table("eegr_compras_orden_recepcion")
                    ->where("uuid_orden_recepcion",$vOrdB->uuid_orden_recepcion)
                    ->limit(1)->update(
                      array("orden_bloqueada" => FALSE,"fecha_desbloqueo" => time())
                    );
                  }
                }
  
                if ($tipo_factura_relacionada == "reembolsos") {
                  $mensaje_user = "Recibiste un pago del reembolso con folio $factura_relacionada_string por un total de: $$importe_por_pagar $order_moneda";
                  //$JwtAuth->insertGeneralNotif($asunt,$titulo_alert,$typo ,$area,$sub,$empresa         ,$emisor             ,$receptor)
  
                  $query_ord_reem = DB::table("fnzs_pagos_orden AS order")
                  ->join("terc_reembolso_main AS reem_main", "order.reembolso_main", "=", "reem_main.id")
                  ->join("vhum_empleados_catalogo AS pers", "reem_main.user_emisor", "=", "pers.id")
                  ->join("teci_usuarios_catalogo AS users", "pers.id", "=", "users.empleado")
                  ->where(["order.token_ordenPago" => $orden_pago, "reem_main.token_reem" => $factura_relacionada])->get();
  
                  foreach ($query_ord_reem as $vOrd) {
                    $JwtAuth->insertGeneralNotif("Pago de reembolso", $mensaje_user, "terem", NULL, NULL, $vEmp->id, $vEmp->userr, $vOrd->user_emisor);
                  }
                }
              }
            }
            
            $this->registrarAsientoPagoProveedor(
              $vEmp->id,
              $vEmp->userr,
              $id_pago_realizado,
              $token_pagos,
              $fecha_contabilizacion
            );

            $fecha_sistema_ordenp = DB::table("fnzs_pagos_pago")->where("token_pagos",$token_pagos)->value("fecha_sistema");
            $filepath = $vEmp->root_tkn . "/0003-fnzs/ordenes_pagos/$fecha_sistema_ordenp-$folio_pago_generar/pago_evidencias/";
            if (!file_exists(storage_path("/root/$filepath"))) {
              Storage::disk('root')->makeDirectory($filepath, 0777, true, true);
            }
            
            if (!empty($_FILES['evidencias_pagos'])) {
              $evidencias = $_FILES["evidencias_pagos"];
              $string_name_evid = json_encode($_FILES["evidencias_pagos"]["name"]);
              if (count(json_decode($string_name_evid)) != 0) {
                $evidencia_nombre = json_decode($string_name_evid);
                for ($doc = 0; $doc < count($evidencia_nombre); $doc++) {
                  $temporal = $evidencias["tmp_name"][$doc];
                  $doc_name = $evidencias["name"][$doc];
                  Storage::putFileAs("/public/root/" . $filepath, $temporal, $evidencia_nombre[$doc]);
                  $select_folio_doc = DB::select("SELECT COUNT(id)+1 AS folio FROM sos_documentos WHERE folio_modulo LIKE '%PAY-EVID%'");
                  $token_documento = $JwtAuth->encriptarToken($id_pago_realizado,$empresa,$usuario,$doc_name,$select_folio_doc[0]->folio);
                  $insertDocSoli = DB::table("sos_documentos")->insert(
                    array(
                      "token_documento" => $token_documento,
                      "fecha_carga" => time(),
                      "modulo" => "pagos",
                      "folio_modulo" => "PAY-EVID" . $select_folio_doc[0]->folio,
                      "tipo_documento" => "an",
                      "nombre_documento" => $JwtAuth->encriptar($doc_name),
                      "pago" => $id_pago_realizado,
                      "status_documento" => TRUE,
                    )
                  );
                }
              }
            }

            DB::commit();
      
            return response()->json([
              'status'  => 'success',
              'code'    => 200,
              'message' => '¡Pago realizado existosamente, revise su información y comuníquese con al área correspondiente al pago realizado!'
            ]);
          } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
              'status'  => 'error',
              'code'    => 500,
              'message' => 'Error interno al procesar la actualización: ' . $e->getMessage()
            ], 500);
          }
        }
      } else {
        if (!$valide_order_importe) $mensaje_error = "Error en importe de pago, verifique su información";
        if (!$valide_fecha_contabilizacion) $mensaje_error = "Error en fecha de contabilización de pago, verifique su información";
        if (!$valide_saldo_a_favor) $mensaje_error = "Error en saldo a favor de pago, verifique su información";
        if (!$valide_order_moneda) $mensaje_error = "Error en moneda seleccionada, verifique su información";
        if (!$valide_order_tipo_cambio) $mensaje_error = "Error en tipo de cambio, verifique su información";
        if (!$valide_order_forma_pago) $mensaje_error = "Error en forma de pago seleccionada, verifique su información";
        if (!$valide_order_ordenes_pago) $mensaje_error = "Error en facturas seleccionadas, verifique su información";
        if (!$valide_order_observacion) $mensaje_error = "Error en observaciones finales, verifique su información";
        $dataMensaje = array('status' => 'error', 'code' => 200, 'message' => $mensaje_error);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}
}