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

class FNZS_PagosMovimientoFinancieroController extends Controller{
  protected $ordenPagoService;

  public function __construct(OrdenPagoService $ordenPagoService) {
    $this->ordenPagoService = $ordenPagoService;
  }

	public function registraMovimientoAcreedor(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
			'token_cat_acreedores' => 'required|string',
			'fecha_contabilizacion' => 'required|string',
			'pay_moneda' => 'required|string',
			'pay_tipo_cambio' => 'required|numeric',
			'pay_forma_pago' => 'required|string',
      'deudor_vinculado_token' => 'nullable|string',
      'movi_debe_haber' => 'nullable|string',
			'pay_importe' => 'required|numeric',
			'pay_caja' => 'nullable|array',
			'pay_cuenta_bancaria' => 'nullable|array',
			'pay_monedero_electronico' => 'nullable|array',
			'lista_movimientos' => 'nullable|array',
      'deu_total_saldo_aplicar' => 'nullable|string',
			'pay_observacion' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Los datos recibidos son inválidos'.$validate->errors(),
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $token_cat_acreedores = $request->input('token_cat_acreedores');
      $fecha_contabilizacion = $request->input('fecha_contabilizacion');
      $pay_moneda = $request->input('pay_moneda');
      $pay_tipo_cambio = $request->input('pay_tipo_cambio');
      $pay_forma_pago = $request->input('pay_forma_pago');
      $deudor_vinculado_token = $request->input('deudor_vinculado_token');
      $movi_debe_haber = $request->input('movi_debe_haber');
      $pay_importe = $request->input('pay_importe');
      $pay_caja = $request->input('pay_caja');
      $pay_cuenta_bancaria = $request->input('pay_cuenta_bancaria');
      $pay_monedero_electronico = $request->input('pay_monedero_electronico');
      $lista_movimientos = $request->input('lista_movimientos');
      $deu_total_saldo_aplicar = $request->input('deu_total_saldo_aplicar');
      $pay_observacion = $request->input('pay_observacion');
      //return response()->json(['codigo' => 200,'status' => 'error','message' => 'pais5'.$deu_total_saldo_aplicar]);
      //exit;

      $valide_order_token_cat_acreedores = isset($token_cat_acreedores) && !empty($token_cat_acreedores);
      $valide_fecha_contabilizacion = isset($fecha_contabilizacion) && !empty($fecha_contabilizacion) && preg_match($JwtAuth->filtroFecha(),$fecha_contabilizacion);
      $valide_pay_moneda = isset($pay_moneda) && !empty($pay_moneda) && preg_match($JwtAuth->filtroAlfaNumerico(),$pay_moneda);
      $valide_pay_tipo_cambio = isset($pay_tipo_cambio) && !empty($pay_tipo_cambio) && preg_match($JwtAuth->filtroCostoPrecio(),$pay_tipo_cambio);
      $valide_pay_forma_pago = isset($pay_forma_pago) && !empty($pay_forma_pago) && preg_match($JwtAuth->filtroAlfaNumerico(),$pay_forma_pago);
      $valide_deudor_vinculado_token = isset($deudor_vinculado_token) && !empty($deudor_vinculado_token);
      $valide_movi_debe_haber = isset($movi_debe_haber) && !empty($movi_debe_haber) && preg_match($JwtAuth->filtroAlfaNumerico(),$movi_debe_haber);
      $valide_pay_importe = isset($pay_importe) && !empty($pay_importe) && preg_match($JwtAuth->filtroCostoPrecio(),$pay_importe);
      $valide_pay_caja = isset($pay_caja) && !empty($pay_caja);
      $valide_pay_cuenta_bancaria = isset($pay_cuenta_bancaria) && !empty($pay_cuenta_bancaria);
      $valide_pay_monedero_electronico = isset($pay_monedero_electronico) && !empty($pay_monedero_electronico);
      $valide_debe_haber = $movi_debe_haber == "haber" || $movi_debe_haber == "debe";
      $valide_lista_movimientos = isset($lista_movimientos) && !empty($lista_movimientos) && count($lista_movimientos) > 0;
      $valide_deu_saldo = $pay_forma_pago == "por-compensacion" && (isset($deu_total_saldo_aplicar) && !empty($deu_total_saldo_aplicar) && preg_match($JwtAuth->filtroCostoPrecio(),$deu_total_saldo_aplicar)) || $pay_forma_pago != "por-compensacion";
      $valide_pay_observacion = isset($pay_observacion) && !empty($pay_observacion) && preg_match($JwtAuth->filtroAlfaNumerico(), $pay_observacion);
      $acre_fecha_registro = time();

      if (!$valide_order_token_cat_acreedores) {
        return response()->json([
          'status' => 'error',
          'message' => 'Error en acreedor seleccionado, verifique su información.',
        ], 422);
      }
      if (!$valide_fecha_contabilizacion) {
        return response()->json([
          'status' => 'error',
          'message' => 'Error en fecha de contabilización de pago, verifique su información.',
        ], 422);
      }
      if (!$valide_pay_moneda) {
        return response()->json([
          'status' => 'error',
          'message' => 'Error en moneda seleccionada, verifique su información.',
        ], 422);
      }
      if (!$valide_pay_tipo_cambio) {
        return response()->json([
          'status' => 'error',
          'message' => 'Error en tipo de cambio, verifique su información.',
        ], 422);
      }
      if (!$valide_pay_forma_pago) {
        return response()->json([
          'status' => 'error',
          'message' => 'Error en forma de pago seleccionada, verifique su información.',
        ], 422);
      }
      if (!$valide_movi_debe_haber) {
        return response()->json([
          'status' => 'error',
          'message' => 'Error en tipo de movimiento seleccionado, verifique su información.',
        ], 422);
      }
      if (!$valide_debe_haber) {
        return response()->json([
          'status' => 'error',
          'message' => 'Error en tipo de movimiento seleccionado, verifique su información.',
        ], 422);
      }
      if (!$valide_pay_importe) {
        return response()->json([
          'status' => 'error',
          'message' => 'Error en importe de pago, verifique su información.',
        ], 422);
      }
      if (!$valide_deu_saldo) {
        return response()->json([
          'status' => 'error',
          'message' => 'Error en saldo aplicado al deudor, verifique su información.',
        ], 422);
      }
      if (!$valide_pay_observacion) {
        return response()->json([
          'status' => 'error',
          'message' => 'Error en observaciones finales, verifique su información.',
        ], 422);
      }

      $vEmp = DB::table("main_empresas AS emp")
      ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
      //->join("vhum_empleados_catalogo AS pers", "empuser.empleado", "pers.id")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
      ->where([
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])
      ->select('emp.id','emp.zona_horaria','emp.root_tkn','users.id AS userr','users.jerarquia_main')
      ->first();

      if (!$vEmp) {
        return response()->json([
          'status' => 'error',
          'message' => 'No se encontraron datos relacionados a la empresa activa.'
        ], 404);
      }
      
      DB::beginTransaction();
      try {
        $vinc_acreedor = DB::table("fnzs_catalogo_acreedores")->where("token_cat_acreedores",$token_cat_acreedores)->value("id");
        $maxFolioAcreeMovimientos = DB::table('fnzs_catalogo_acreedores_movimientos')->where('acre_empresa',$vEmp->id)->lockForUpdate()->max('folio_acre_mov');
        $folioAcreeMovimientos = $maxFolioAcreeMovimientos ? $maxFolioAcreeMovimientos + 1 : 1;
        $folio_mov_acree_large = "ACRMOV-".$JwtAuth->generarFolio($folioAcreeMovimientos);
        
        $id_mov_acree_realizado = DB::table('fnzs_catalogo_acreedores_movimientos')
        ->insertGetId([
          "token_acre_mov" => Str::uuid()->toString(),
          "folio_acre_mov" => $folioAcreeMovimientos,
          "acre_fecha_registro" => $acre_fecha_registro,
          "acre_fecha_contabilizacion" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
          "acre_monto_mov" => $pay_importe,
          "condicion_acree_mov" => $movi_debe_haber == "debe" ? "R" : "S",
          "acre_observaciones_mov" => $JwtAuth->encriptar($pay_observacion),
          "acre_tipo_cambio" => $pay_tipo_cambio,
          "acre_mov_moneda" => $pay_moneda,
          "vinc_acreedor" => $vinc_acreedor,
          "acre_personal_mov" => $vEmp->userr,
          "acre_mov_autorizado" => TRUE,
          "acre_fecha_mov_auth" => $acre_fecha_registro,
          "acre_personal_autoriza" => $vEmp->userr,
          "acre_empresa" => $vEmp->id,
          "acre_status_mov" => TRUE
        ]);
        if (!$id_mov_acree_realizado) {
          $dataMensaje = array(
            "status" => "error",
            "code" => 200,
            "message" => "Los datos generales de este movimiento al acreedor no fueron guardados debido a problemas internos, comuniquese a soporte para más información."
          );
          throw new \Exception("Los datos generales de este movimiento al acreedor no fueron guardados debido a problemas internos, comuniquese a soporte para más información.");
        }
  
        if ($pay_forma_pago == "por-compensacion") {
          $identDeudor = $valide_deudor_vinculado_token ? DB::table('fnzs_catalogo_deudores')->where("token_cat_deudores",$deudor_vinculado_token)->value("id") : NULL;
          $maxFolioDeuCompensaMov = DB::table('fnzs_catalogo_deudores_movimientos')->where('deu_empresa',$vEmp->id)->lockForUpdate()->max('folio_deu_mov');
          $folioDeuCompensaMov = $maxFolioDeuCompensaMov ? $maxFolioDeuCompensaMov + 1 : 1;

          $deudor_movimiento_id = DB::table("fnzs_catalogo_deudores_movimientos")
          ->insertGetId([
            "token_deu_mov" => Str::uuid()->toString(),
            "folio_deu_mov" => $folioDeuCompensaMov,
            "deu_fecha_registro" => $acre_fecha_registro,
            "deu_fecha_contabilizacion" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
            //"orden_pago_vinculada" => DB::table("fnzs_pagos_orden")->where("token_ordenPago",$orden_de_pago_vinculada)->value("id"),
            "condicion_deu_mov" => $movi_debe_haber == "haber" ? "R" : "S",
            "deu_monto_mov" => $deu_total_saldo_aplicar,
            "deu_observaciones_mov" => $JwtAuth->encriptar($pay_observacion),
            "deu_tipo_cambio" => $pay_tipo_cambio,
            "deu_mov_moneda" => $pay_moneda,
            "vinc_deudor" => $identDeudor,
            "deu_personal_mov" => $vEmp->userr,
            "deu_mov_autorizado" => TRUE,
            "deu_fecha_mov_auth" => $acre_fecha_registro,
            "deu_personal_autoriza" => $vEmp->userr,
            "deu_empresa" => $vEmp->id,
            "deu_status_mov" => TRUE,
          ]);
          if (!$deudor_movimiento_id) {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "message" => "El movimiento por compensación no fue guardado debido a problemas internos, comuniquese a soporte para más información."
            );
            throw new \Exception("El movimiento por compensación no fue guardado debido a problemas internos, comuniquese a soporte para más información.");
          }
  
          $maxFolioDeuActMovimCompensa = DB::table('fnzs_actividad_movimientos')->where('empresa',$vEmp->id)->lockForUpdate()->max('folio_movimiento');
          $folioDeuActMovimCompensa = $maxFolioDeuActMovimCompensa ? $maxFolioDeuActMovimCompensa + 1 : 1;
  
          $compensa_acree_mov_row = DB::table("fnzs_actividad_movimientos")
          ->insert(
            array(
              "token_movimiento" => Str::uuid()->toString(),
              "folio_movimiento" => $folioDeuActMovimCompensa,
              "fecha_sistema" => $acre_fecha_registro,
              "seccion_movimiento" => "deudores",
              "fecha_contabilizacion_movimiento" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
              "tipo_movimiento" => $movi_debe_haber == "haber" ? "R" : "S",
              "subtipo_movimiento" => "C",
              "responsable" => $vEmp->userr,
              "monto_aplicado" => $deu_total_saldo_aplicar,
              "tipo_cambio_movimiento" => $pay_tipo_cambio,
              "moneda_movimiento" => $pay_moneda,
              "observaciones_movimiento" => $JwtAuth->encriptar($pay_observacion),
              "deudor_movimiento" => $deudor_movimiento_id,
              "empresa" => $vEmp->id
            )
          );
          if (!$compensa_acree_mov_row) {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "message" => "El registro de movimiento por compensación no fue guardado debido a problemas internos, comuniquese a soporte para más información."
            );
            throw new \Exception("El registro de movimiento por compensación no fue guardado debido a problemas internos, comuniquese a soporte para más información.");
          }
        }
  
        if ($valide_pay_caja && count($pay_caja) > 0) {
          for ($i=0; $i < count($pay_caja); $i++) { 
            $token_caja = $pay_caja[$i]["token_caja"];
            $monto_aplicar = $pay_caja[$i]["monto_aplicar"];
            $sql_caja = DB::table("fnzs_catalogos_caja")->where("token_caja",$token_caja)->value("id");
            $mov_acree_vinc_caja = DB::table("fnzs_catalogo_acreedores_movimientos_cajas")
            ->insert(array(
              "mov_realizado" => $id_mov_acree_realizado,
              "caja_relacionada" => $sql_caja
            ));
            if (!$mov_acree_vinc_caja) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "El vinculo del movimiento con la caja seleccionada no fue guardado debido a problemas internos, comuniquese a soporte para más información."
              );
              throw new \Exception("El vinculo del movimiento con la caja seleccionada no fue guardado debido a problemas internos, comuniquese a soporte para más información.");
            }
  
            $maxFolioAcreeActMovimCaja = DB::table('fnzs_actividad_movimientos')->where('empresa',$vEmp->id)->lockForUpdate()->max('folio_movimiento');
            $folioAcreeActMovimCaja = $maxFolioAcreeActMovimCaja ? $maxFolioAcreeActMovimCaja + 1 : 1;
  
            $caja_acree_mov_row = DB::table("fnzs_actividad_movimientos")
            ->insert(
              array(
                "token_movimiento" => Str::uuid()->toString(),
                "folio_movimiento" => $folioAcreeActMovimCaja,
                "fecha_sistema" => $acre_fecha_registro,
                "seccion_movimiento" => "acreedores",
                "fecha_contabilizacion_movimiento" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
                "tipo_movimiento" => $movi_debe_haber == "debe" ? "R" : "S",
                "subtipo_movimiento" => "C",
                "responsable" => $vEmp->userr,
                "caja" => $sql_caja,
                "monto_aplicado" => $monto_aplicar,
                "tipo_cambio_movimiento" => $pay_tipo_cambio,
                "moneda_movimiento" => $pay_moneda,
                "observaciones_movimiento" => $JwtAuth->encriptar($pay_observacion),
                "acreedor_movimiento" => $id_mov_acree_realizado,
                "empresa" => $vEmp->id
              )
            );            
            if (!$caja_acree_mov_row) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "El registro de movimiento en caja no fue guardado debido a problemas internos, comuniquese a soporte para más información."
              );
              throw new \Exception("El registro de movimiento en caja no fue guardado debido a problemas internos, comuniquese a soporte para más información.");
            }
          }
        }
  
        if ($valide_pay_cuenta_bancaria && count($pay_cuenta_bancaria) > 0) {
          for ($i=0; $i < count($pay_cuenta_bancaria); $i++) { 
            $token_cuenta = $pay_cuenta_bancaria[$i]["token_cuenta"];
            $monto_aplicar = $pay_cuenta_bancaria[$i]["monto_aplicar"];
            $sql_cuenta_bancaria = DB::table("fnzs_catalogos_cuentas")->where("token_cuenta",$token_cuenta)->value("id");
            $mov_acree_vinc_cBank = DB::table("fnzs_catalogo_acreedores_movimientos_cuentas")
            ->insert(
              array(
                "mov_realizado" => $id_mov_acree_realizado,
                "cuenta_relacionada" => $sql_cuenta_bancaria
              )
            );
            if (!$mov_acree_vinc_cBank) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "El vinculo del movimiento con la cuenta bancaria seleccionada no fue guardado debido a problemas internos, comuniquese a soporte para más información."
              );
              throw new \Exception("El vinculo del movimiento con la cuenta bancaria seleccionada no fue guardado debido a problemas internos, comuniquese a soporte para más información.");
            }
  
            $maxFolioAcreeActMovimCBank = DB::table('fnzs_actividad_movimientos')->where('empresa',$vEmp->id)->lockForUpdate()->max('folio_movimiento');
            $folioAcreeActMovimCBank = $maxFolioAcreeActMovimCBank ? $maxFolioAcreeActMovimCBank + 1 : 1;
  
            $cbank_acree_mov_row = DB::table("fnzs_actividad_movimientos")
            ->insert(
              array(
                "token_movimiento" => Str::uuid()->toString(),
                "folio_movimiento" => $folioAcreeActMovimCBank,
                "fecha_sistema" => $acre_fecha_registro,
                "seccion_movimiento" => "acreedores",
                "fecha_contabilizacion_movimiento" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
                "tipo_movimiento" => $movi_debe_haber == "debe" ? "R" : "S",
                "subtipo_movimiento" => "C",
                "responsable" => $vEmp->userr,
                "cuenta_bancaria" => $sql_cuenta_bancaria,
                "monto_aplicado" => $monto_aplicar,
                "tipo_cambio_movimiento" => $pay_tipo_cambio,
                "moneda_movimiento" => $pay_moneda,
                "observaciones_movimiento" => $JwtAuth->encriptar($pay_observacion),
                "acreedor_movimiento" => $id_mov_acree_realizado,
                "empresa" => $vEmp->id
              )
            );
            if (!$cbank_acree_mov_row) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "El registro de movimiento en cuenta bancaria no fue guardado debido a problemas internos, comuniquese a soporte para más información."
              );
              throw new \Exception("El registro de movimiento en cuenta bancaria no fue guardado debido a problemas internos, comuniquese a soporte para más información.");
            }
          }
        }
  
        if ($valide_pay_monedero_electronico && count($pay_monedero_electronico) > 0) {
          for ($i=0; $i < count($pay_monedero_electronico); $i++) { 
            $token_cuentaMon = $pay_monedero_electronico[$i]["token_cuentaMon"];
            $monto_aplicar = $pay_monedero_electronico[$i]["monto_aplicar"];
            $sql_cuenta_monedero = DB::table("fnzs_catalogos_cuentas_monedero")->where("token_cuentamonedero",$token_cuentaMon)->value("id");
  
            $mov_acree_vinc_moned = DB::table("fnzs_catalogo_acreedores_movimientos_monederos")
            ->insert(
              array(
                "mov_realizado" => $id_mov_acree_realizado,
                "moned_relacionado" => $sql_cuenta_monedero
              )
            );
            if (!$mov_acree_vinc_moned) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "El vinculo del movimiento con el monedero electrónico seleccionado no fue guardado debido a problemas internos, comuniquese a soporte para más información."
              );
              throw new \Exception("El vinculo del movimiento con el monedero electrónico seleccionado no fue guardado debido a problemas internos, comuniquese a soporte para más información.");
            }
  
            $maxFolioAcreeActMovimMoned = DB::table('fnzs_actividad_movimientos')->where('empresa',$vEmp->id)->lockForUpdate()->max('folio_movimiento');
            $folioAcreeActMovimMoned = $maxFolioAcreeActMovimMoned ? $maxFolioAcreeActMovimMoned + 1 : 1;
  
            $moned_acree_mov_row = DB::table("fnzs_actividad_movimientos")
            ->insert(
              array(
                "token_movimiento" => Str::uuid()->toString(),
                "folio_movimiento" => $folioAcreeActMovimMoned,
                "fecha_sistema" => $acre_fecha_registro,
                "seccion_movimiento" => "acreedores",
                "fecha_contabilizacion_movimiento" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
                "tipo_movimiento" => $movi_debe_haber == "debe" ? "R" : "S",
                "subtipo_movimiento" => "C",
                "responsable" => $vEmp->userr,
                "cuenta_monedero" => $sql_cuenta_monedero,
                "monto_aplicado" => $monto_aplicar,
                "tipo_cambio_movimiento" => $pay_tipo_cambio,
                "moneda_movimiento" => $pay_moneda,
                "observaciones_movimiento" => $JwtAuth->encriptar($pay_observacion),
                "acreedor_movimiento" => $id_mov_acree_realizado,
                "empresa" => $vEmp->id
              )
            );
            if (!$moned_acree_mov_row) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "El registro de movimiento en monederos electrónicos no fue guardado debido a problemas internos, comuniquese a soporte para más información."
              );
              throw new \Exception("El registro de movimiento en monederos electrónicos no fue guardado debido a problemas internos, comuniquese a soporte para más información.");
            }
          }
        }
        
        if ($movi_debe_haber == "haber" && count($lista_movimientos) > 0) {
          for ($i=0; $i < count($lista_movimientos); $i++) {
            $token_pagos = $lista_movimientos[$i]["token_pagos"];
            $importe_por_pagar = $lista_movimientos[$i]["importe_por_pagar"];
            //echo "importe_por_pagar $i ";
            $importe_restante = $lista_movimientos[$i]["debe_simple"];
            $insertPagoAcreeMovVinc = DB::table("fnzs_catalogo_acreedores_movimientos_pagos_vinculados")
            ->insert(array(
              "mov_realizado" => $id_mov_acree_realizado,
              "pago_vinculado" => DB::table("fnzs_pagos_pago")->where("token_pagos",$token_pagos)->value("id"),
              "mov_pago_monto" => $importe_por_pagar
            ));
            if (!$insertPagoAcreeMovVinc) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "El registro de vinculación de pagos con este movimiento no fue guardado debido a problemas internos, comuniquese a soporte para más información."
              );
              throw new \Exception("El registro de vinculación de pagos con este movimiento no fue guardado debido a problemas internos, comuniquese a soporte para más información.");
            }

            //if ($importe_restante == "0.00") {
            //	DB::table("fnzs_pagos_pago")->where("token_pagos",$token_pagos)->limit(1)->update(array("orden_terminada_bool" => TRUE, "orden_terminada_fecha" => time()));
            //}
  
            //if ($tipo_factura_relacionada == "reembolsos") {
            //  $mensaje_user = "Recibiste un pago del reembolso con folio $factura_relacionada_string por un total de: $$importe_por_pagar $pay_moneda";
            //  //$JwtAuth->insertGeneralNotif($asunt,$titulo_alert,$typo ,$area,$sub,$empresa         ,$emisor             ,$receptor)
            //	$query_ord_reem = DB::table("fnzs_pagos_orden AS order")
            //  ->join("terc_reembolso_main AS reem_main", "order.reembolso_main", "=", "reem_main.id")
            //  ->join("vhum_empleados_catalogo AS pers", "reem_main.user_emisor", "=", "pers.id")
            //  ->join("teci_usuarios_catalogo AS users", "pers.id", "=", "users.empleado")
            //  ->where(["order.token_ordenPago" => $orden_pago, "reem_main.token_reem" => $factura_relacionada])->get();
            //	foreach ($query_ord_reem as $vOrd) {
            //    $JwtAuth->insertGeneralNotif("Pago de reembolso", $mensaje_user, "terem", NULL, NULL, $vEmp->id, $vEmp->userr, $vOrd->user_emisor);
            //	}
            //}
          }
        }
  
        $filepath = $vEmp->root_tkn . "/0003-fnzs/acreedores/movimientos/$acre_fecha_registro-$folio_mov_acree_large/pago_evidencias/";
        if (!file_exists(storage_path("/root/$filepath"))) {
          Storage::disk('root')->makeDirectory($filepath, 0777, true, true);
        }
        //"orden_pago" => $id_ord_pago,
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
              $insertAcreeDocSoli = DB::table("sos_documentos")->insert(
                array(
                  "token_documento" => Str::uuid()->toString(),
                  "fecha_carga" => $acre_fecha_registro,
                  "modulo" => "pagos",
                  "folio_modulo" => "PAY-EVID" . $select_folio_doc[0]->folio,
                  "tipo_documento" => "an",
                  "nombre_documento" => $JwtAuth->encriptar($doc_name),
                  "acreedor_movimiento" => $id_mov_acree_realizado,
                  "status_documento" => TRUE,
                )
              );
              
              if (!$insertAcreeDocSoli) {
                Storage::disk('root')->deleteDirectory($filepath);
                $dataMensaje = array(
                  "status" => "error",
                  "code" => 200,
                  "message" => "El registro de anexos no fue guardado debido a problemas internos, comuniquese a soporte para más información."
                );
                throw new \Exception("El registro de anexos no fue guardado debido a problemas internos, comuniquese a soporte para más información.");
              }
              //return response()->json(['message' => 'pais5'.$doc_name,'codigo' => 200,'status' => 'error']);
            }
          }
        }

        DB::commit();
        
        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'message' => '¡Pago realizado existosamente, revise su información y comuníquese con al área correspondiente al pago realizado!'
        );
      } catch (\Exception $e) {
        DB::rollBack();
        //Log::error('Error en carga/conciliación CFDI: ' . $e->getMessage());
  
        $dataMensaje = array(
          'status' => 'error',
          'code' => 500,
          'message' => 'Error al procesar el lote en el servidor.' . $e->getMessage(),
          'line' => $e->getLine()
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}

	public function registraMovimientoDeudor(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
			'token_cat_deudores' => 'required|string',
			'fecha_contabilizacion' => 'required|string',
			'pay_moneda' => 'required|string',
			'pay_tipo_cambio' => 'required|numeric',
			'pay_forma_pago' => 'required|string',
      'acreedor_vinculado_token' => 'string',
      'movi_debe_haber' => 'nullable|string',
			'pay_importe' => 'required|numeric',
			'pay_caja' => 'nullable|array',
			'pay_cuenta_bancaria' => 'nullable|array',
			'pay_monedero_electronico' => 'nullable|array',
			'lista_movimientos' => 'nullable|array',
      'acr_total_saldo_aplicar' => 'nullable|numeric',
			'pay_observacion' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Los datos recibidos son inválidos',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $token_cat_deudores = $request->input('token_cat_deudores');
      $fecha_contabilizacion = $request->input('fecha_contabilizacion');
      $pay_moneda = $request->input('pay_moneda');
      $pay_tipo_cambio = $request->input('pay_tipo_cambio');
      $pay_forma_pago = $request->input('pay_forma_pago');
      $acreedor_vinculado_token = $request->input('acreedor_vinculado_token');
      $movi_debe_haber = $request->input('movi_debe_haber');
      $pay_importe = $request->input('pay_importe');
      $pay_caja = $request->input('pay_caja');
      $pay_cuenta_bancaria = $request->input('pay_cuenta_bancaria');
      $pay_monedero_electronico = $request->input('pay_monedero_electronico');
      $lista_movimientos = $request->input('lista_movimientos');
      $acr_total_saldo_aplicar = $request->input('acr_total_saldo_aplicar');
      $pay_observacion = $request->input('pay_observacion');
      
      $valide_order_token_cat_deudores = isset($token_cat_deudores) && !empty($token_cat_deudores);
      $valide_fecha_contabilizacion = isset($fecha_contabilizacion) && !empty($fecha_contabilizacion) && preg_match($JwtAuth->filtroFecha(),$fecha_contabilizacion);
      $valide_pay_moneda = isset($pay_moneda) && !empty($pay_moneda) && preg_match($JwtAuth->filtroAlfaNumerico(),$pay_moneda);
      $valide_pay_tipo_cambio = isset($pay_tipo_cambio) && !empty($pay_tipo_cambio) && preg_match($JwtAuth->filtroCostoPrecio(),$pay_tipo_cambio);
      $valide_pay_forma_pago = isset($pay_forma_pago) && !empty($pay_forma_pago) && preg_match($JwtAuth->filtroAlfaNumerico(),$pay_forma_pago);
      $valide_acreedor_vinculado_token = isset($acreedor_vinculado_token) && !empty($acreedor_vinculado_token);
      $valide_movi_debe_haber = isset($movi_debe_haber) && !empty($movi_debe_haber) && preg_match($JwtAuth->filtroAlfaNumerico(),$movi_debe_haber);
      $valide_pay_importe = isset($pay_importe) && !empty($pay_importe) && preg_match($JwtAuth->filtroCostoPrecio(),$pay_importe);
      $valide_pay_caja = isset($pay_caja) && !empty($pay_caja);
      $valide_pay_cuenta_bancaria = isset($pay_cuenta_bancaria) && !empty($pay_cuenta_bancaria);
      $valide_pay_monedero_electronico = isset($pay_monedero_electronico) && !empty($pay_monedero_electronico);
      $valide_lista_movimientos = isset($lista_movimientos) && !empty($lista_movimientos) && count($lista_movimientos) > 0;
      $valide_deu_saldo = $pay_forma_pago == "por-compensacion" && (isset($acr_total_saldo_aplicar) && !empty($acr_total_saldo_aplicar) && preg_match($JwtAuth->filtroCostoPrecio(),$acr_total_saldo_aplicar)) || $pay_forma_pago != "por-compensacion";
      $valide_pay_observacion = isset($pay_observacion) && !empty($pay_observacion) && preg_match($JwtAuth->filtroAlfaNumerico(), $pay_observacion);
      $deu_fecha_registro = time();

      if (!$valide_order_token_cat_deudores) {
        return response()->json([
          'status' => 'error',
          'message' => 'Error en deudor seleccionado, verifique su información.',
        ], 422);
      }
      if (!$valide_fecha_contabilizacion) {
        return response()->json([
          'status' => 'error',
          'message' => 'Error en fecha de contabilización de pago, verifique su información.',
        ], 422);
      }
      if (!$valide_pay_moneda) {
        return response()->json([
          'status' => 'error',
          'message' => 'Error en moneda seleccionada, verifique su información.',
        ], 422);
      }
      if (!$valide_pay_tipo_cambio) {
        return response()->json([
          'status' => 'error',
          'message' => 'Error en tipo de cambio, verifique su información.',
        ], 422);
      }
      if (!$valide_pay_forma_pago) {
        return response()->json([
          'status' => 'error',
          'message' => 'Error en forma de pago seleccionada, verifique su información.',
        ], 422);
      }
      if (!$valide_movi_debe_haber) {
        return response()->json([
          'status' => 'error',
          'message' => 'Error en tipo de movimiento seleccionado, verifique su información.',
        ], 422);
      }
      if (!$valide_pay_importe) {
        return response()->json([
          'status' => 'error',
          'message' => 'Error en importe de pago, verifique su información.',
        ], 422);
      }
      //if (!$valide_lista_movimientos) {
      //  return response()->json([
      //    'status' => 'error',
      //    'message' => 'Error en facturas seleccionadas, verifique su información.',
      //  ], 422);
      //}
      if (!$valide_deu_saldo) {
        return response()->json([
          'status' => 'error',
          'message' => 'Error en saldo aplicado al deudor, verifique su información.',
        ], 422);
      }
      if (!$valide_pay_observacion) {
        return response()->json([
          'status' => 'error',
          'message' => 'Error en observaciones finales, verifique su información.',
        ], 422);
      }

      //$queryEmp = DB::select("SELECT emp.id,emp.zona_horaria,emp.root_tkn,pers.id AS userr FROM main_empresas AS emp JOIN main_empresa_usuario AS empuser JOIN vhum_empleados_catalogo AS pers 
      //JOIN teci_usuarios_catalogo AS users WHERE emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.empleado = pers.id AND pers.id = users.empleado AND users.usuario_token = ?", [$empresa, $usuario]);

      $vEmp = DB::table("main_empresas AS emp")
      ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
      //->join("vhum_empleados_catalogo AS pers", "empuser.empleado", "pers.id")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
      ->where([
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])
      ->select('emp.id','emp.zona_horaria','emp.root_tkn','users.id AS userr','users.jerarquia_main')
      ->first();

      if (!$vEmp) {
        return response()->json([
          'status' => 'error',
          'message' => 'No se encontraron datos relacionados a la empresa activa.'
        ], 404);
      }
      
      DB::beginTransaction();
      try {
        $maxFolioMovimientos = DB::table('fnzs_catalogo_deudores_movimientos')->where('deu_empresa',$vEmp->id)->lockForUpdate()->max('folio_deu_mov');
        $folioMovimientos = $maxFolioMovimientos ? $maxFolioMovimientos + 1 : 1;
        $folio_mov_generar = "DEUMOV-".$JwtAuth->generarFolio($folioMovimientos);
          
        $id_mov_realizado = DB::table('fnzs_catalogo_deudores_movimientos')
        ->insertGetId([
          "token_deu_mov" => Str::uuid()->toString(),
          "folio_deu_mov" => $folioMovimientos,
          "deu_fecha_registro" => $deu_fecha_registro,
          "deu_fecha_contabilizacion" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
          "deu_monto_mov" => $pay_importe,
          "condicion_deu_mov" => $movi_debe_haber == "haber" ? "R" : "S",
          "deu_observaciones_mov" => $JwtAuth->encriptar($pay_observacion),
          "deu_tipo_cambio" => $pay_tipo_cambio,
          "deu_mov_moneda" => $pay_moneda,
          "vinc_deudor" => DB::table("fnzs_catalogo_deudores")->where("token_cat_deudores",$token_cat_deudores)->value("id"),
          "deu_personal_mov" => $vEmp->userr,
          "deu_mov_autorizado" => TRUE,
          "deu_fecha_mov_auth" => $deu_fecha_registro,
          "deu_personal_autoriza" => $vEmp->userr,
          "deu_empresa" => $vEmp->id,
          "deu_status_mov" => TRUE
        ]);
        if (!$id_mov_realizado) {
          $dataMensaje = array(
            "status" => "error",
            "code" => 200,
            "message" => "Los datos generales de este movimiento no fueron guardados debido a problemas internos, comuniquese a soporte para más información."
          );
          throw new \Exception("Los datos generales de este movimiento no fueron guardados debido a problemas internos, comuniquese a soporte para más información.");
        }
        
        if ($pay_forma_pago == "por-compensacion") {
          $identAcreedor = $valide_acreedor_vinculado_token ? DB::table('fnzs_catalogo_acreedores')->where("token_cat_acreedores",$acreedor_vinculado_token)->value("id") : NULL;
          $maxFolioAcrCompensaMov = DB::table('fnzs_catalogo_acreedores_movimientos')->where('acre_empresa',$vEmp->id)->lockForUpdate()->max('folio_acre_mov');
          $folioAcrCompensaMov = $maxFolioAcrCompensaMov ? $maxFolioAcrCompensaMov + 1 : 1;
  
          $acreedor_movimiento_id = DB::table("fnzs_catalogo_acreedores_movimientos")
          ->insertGetId([
            "token_acre_mov" => Str::uuid()->toString(),
            "folio_acre_mov" => $folioAcrCompensaMov,
            "acre_fecha_registro" => $deu_fecha_registro,
            "acre_fecha_contabilizacion" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
            //"orden_pago_vinculada" => DB::table("fnzs_pagos_orden")->where("token_ordenPago",$orden_de_pago_vinculada)->value("id"),
            "condicion_acree_mov" => $movi_debe_haber == "debe" ? "R" : "S",
            "acre_monto_mov" => $acr_total_saldo_aplicar,

            "acre_observaciones_mov" => $JwtAuth->encriptar($pay_observacion),
            "acre_tipo_cambio" => $pay_tipo_cambio,
            "acre_mov_moneda" => $pay_moneda,
            "vinc_acreedor" => $identAcreedor,
            "acre_personal_mov" => $vEmp->userr,
            "acre_mov_autorizado" => TRUE,
            "acre_fecha_mov_auth" => $deu_fecha_registro,
            "acre_personal_autoriza" => $vEmp->userr,
            "acre_empresa" => $vEmp->id,
            "acre_status_mov" => TRUE,
          ]);
          if (!$acreedor_movimiento_id) {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "message" => "El movimiento por compensación no fue guardado debido a problemas internos, comuniquese a soporte para más información."
            );
            throw new \Exception("El movimiento por compensación no fue guardado debido a problemas internos, comuniquese a soporte para más información.");
          }
          
          $maxFolioActMovimCompensa = DB::table('fnzs_actividad_movimientos')->where('empresa',$vEmp->id)->lockForUpdate()->max('folio_movimiento');
          $folioActMovimCompensa = $maxFolioActMovimCompensa ? $maxFolioActMovimCompensa + 1 : 1;

          $compensa_mov_row = DB::table("fnzs_actividad_movimientos")
          ->insert(
            array(
              "token_movimiento" => Str::uuid()->toString(),
              "folio_movimiento" => $folioActMovimCompensa,
              "fecha_sistema" => $deu_fecha_registro,
              "seccion_movimiento" => "acreedores",
              "fecha_contabilizacion_movimiento" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
              "tipo_movimiento" => $movi_debe_haber == "debe" ? "R" : "S",
              "subtipo_movimiento" => "C",
              "responsable" => $vEmp->userr,
              "monto_aplicado" => $acr_total_saldo_aplicar,
              "tipo_cambio_movimiento" => $pay_tipo_cambio,
              "moneda_movimiento" => $pay_moneda,
              "observaciones_movimiento" => $JwtAuth->encriptar($pay_observacion),
  
              "acreedor_movimiento" => $acreedor_movimiento_id,
              "empresa" => $vEmp->id
            )
          );
          if (!$compensa_mov_row) {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "message" => "El registro de movimiento por compensación no fue guardado debido a problemas internos, comuniquese a soporte para más información."
            );
            throw new \Exception("El registro de movimiento por compensación no fue guardado debido a problemas internos, comuniquese a soporte para más información.");
          }
        }
  
        if ($valide_pay_caja && count($pay_caja) > 0) {
          for ($i=0; $i < count($pay_caja); $i++) { 
            $token_caja = $pay_caja[$i]["token_caja"];
            $monto_aplicar = $pay_caja[$i]["monto_aplicar"];
            $sql_caja = DB::table("fnzs_catalogos_caja")->where("token_caja",$token_caja)->value("id");
            $mov_vinc_caja = DB::table("fnzs_catalogo_deudores_movimientos_cajas")
            ->insert(array(
              "mov_realizado" => $id_mov_realizado,
              "caja_relacionada" => $sql_caja
            ));
            if (!$mov_vinc_caja) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "El vinculo del movimiento con la caja seleccionada no fue guardado debido a problemas internos, comuniquese a soporte para más información."
              );
              throw new \Exception("El vinculo del movimiento con la caja seleccionada no fue guardado debido a problemas internos, comuniquese a soporte para más información.");
            }
            
            $maxFolioActMovimCaja = DB::table('fnzs_actividad_movimientos')->where('empresa',$vEmp->id)->lockForUpdate()->max('folio_movimiento');
            $folioActMovimCaja = $maxFolioActMovimCaja ? $maxFolioActMovimCaja + 1 : 1;
  
            $caja_mov_row = DB::table("fnzs_actividad_movimientos")
            ->insert(
              array(
                "token_movimiento" => Str::uuid()->toString(),
                "folio_movimiento" => $folioActMovimCaja,
                "fecha_sistema" => $deu_fecha_registro,
                "seccion_movimiento" => "deudores",
                "fecha_contabilizacion_movimiento" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
                "tipo_movimiento" => $movi_debe_haber == "haber" ? "R" : "S",
                "subtipo_movimiento" => "C",
                "responsable" => $vEmp->userr,
                "caja" => $sql_caja,
                "monto_aplicado" => $monto_aplicar,
                "tipo_cambio_movimiento" => $pay_tipo_cambio,
                "moneda_movimiento" => $pay_moneda,
                "observaciones_movimiento" => $JwtAuth->encriptar($pay_observacion),
                "deudor_movimiento" => $id_mov_realizado,
                "empresa" => $vEmp->id
              )
            );            
            if (!$caja_mov_row) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "El registro de movimiento en caja no fue guardado debido a problemas internos, comuniquese a soporte para más información."
              );
              throw new \Exception("El registro de movimiento en caja no fue guardado debido a problemas internos, comuniquese a soporte para más información.");
            }
          }
        }
  
        if ($valide_pay_cuenta_bancaria && count($pay_cuenta_bancaria) > 0) {
          for ($i=0; $i < count($pay_cuenta_bancaria); $i++) { 
            $token_cuenta = $pay_cuenta_bancaria[$i]["token_cuenta"];
            $monto_aplicar = $pay_cuenta_bancaria[$i]["monto_aplicar"];
            $sql_cuenta_bancaria = DB::table("fnzs_catalogos_cuentas")->where("token_cuenta",$token_cuenta)->value("id");
            $mov_vinc_cBank = DB::table("fnzs_catalogo_deudores_movimientos_cuentas")
            ->insert(
              array(
                "mov_realizado" => $id_mov_realizado,
                "cuenta_relacionada" => $sql_cuenta_bancaria
              )
            );
            if (!$mov_vinc_cBank) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "El vinculo del movimiento con la cuenta bancaria seleccionada no fue guardado debido a problemas internos, comuniquese a soporte para más información."
              );
              throw new \Exception("El vinculo del movimiento con la cuenta bancaria seleccionada no fue guardado debido a problemas internos, comuniquese a soporte para más información.");
            }
  
            $maxFolioActMovimCBank = DB::table('fnzs_actividad_movimientos')->where('empresa',$vEmp->id)->lockForUpdate()->max('folio_movimiento');
            $folioActMovimCBank = $maxFolioActMovimCBank ? $maxFolioActMovimCBank + 1 : 1;
            
            $cbank_mov_row = DB::table("fnzs_actividad_movimientos")
            ->insert(
              array(
                "token_movimiento" => Str::uuid()->toString(),
                "folio_movimiento" => $folioActMovimCBank,
                "fecha_sistema" => $deu_fecha_registro,
                "seccion_movimiento" => "deudores",
                "fecha_contabilizacion_movimiento" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
                "tipo_movimiento" => $movi_debe_haber == "debe" ? "R" : "S",
                "subtipo_movimiento" => "C",
                "responsable" => $vEmp->userr,
                "cuenta_bancaria" => $sql_cuenta_bancaria,
                "monto_aplicado" => $monto_aplicar,
                "tipo_cambio_movimiento" => $pay_tipo_cambio,
                "moneda_movimiento" => $pay_moneda,
                "observaciones_movimiento" => $JwtAuth->encriptar($pay_observacion),
                "deudor_movimiento" => $id_mov_realizado,
                "empresa" => $vEmp->id
              )
            );
            //return response()->json(['codigo' => 200,'status' => 'error','message' => 'pais6 '.$acr_total_saldo_aplicar]);
            if (!$cbank_mov_row) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "El registro de movimiento en cuenta bancaria no fue guardado debido a problemas internos, comuniquese a soporte para más información."
              );
              throw new \Exception("El registro de movimiento en cuenta bancaria no fue guardado debido a problemas internos, comuniquese a soporte para más información.");
            }
          }
        }
        
        if ($valide_pay_monedero_electronico && count($pay_monedero_electronico) > 0) {
          for ($i=0; $i < count($pay_monedero_electronico); $i++) { 
            $token_cuentaMon = $pay_monedero_electronico[$i]["token_cuentaMon"];
            $monto_aplicar = $pay_monedero_electronico[$i]["monto_aplicar"];
            $sql_cuenta_monedero = DB::table("fnzs_catalogos_cuentas_monedero")->where("token_cuentamonedero",$token_cuentaMon)->value("id");
  
            $mov_vinc_moned = DB::table("fnzs_catalogo_deudores_movimientos_monederos")
            ->insert(
              array(
                "mov_realizado" => $id_mov_realizado,
                "moned_relacionado" => $sql_cuenta_monedero
              )
            );
            if (!$mov_vinc_moned) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "El vinculo del movimiento con el monedero electrónico seleccionado no fue guardado debido a problemas internos, comuniquese a soporte para más información."
              );
              throw new \Exception("El vinculo del movimiento con el monedero electrónico seleccionado no fue guardado debido a problemas internos, comuniquese a soporte para más información.");
            }
  
            $maxFolioActMovimMoned = DB::table('fnzs_actividad_movimientos')->where('empresa',$vEmp->id)->lockForUpdate()->max('folio_movimiento');
            $folioActMovimMoned = $maxFolioActMovimMoned ? $maxFolioActMovimMoned + 1 : 1;
  
            $moned_mov_row = DB::table("fnzs_actividad_movimientos")
            ->insert(
              array(
                "token_movimiento" => Str::uuid()->toString(),
                "folio_movimiento" => $folioActMovimMoned,
                "fecha_sistema" => $deu_fecha_registro,
                "seccion_movimiento" => "deudores",
                "fecha_contabilizacion_movimiento" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
                "tipo_movimiento" => $movi_debe_haber == "debe" ? "R" : "S",
                "subtipo_movimiento" => "C",
                "responsable" => $vEmp->userr,
                "cuenta_monedero" => $sql_cuenta_monedero,
                "monto_aplicado" => $monto_aplicar,
                "tipo_cambio_movimiento" => $pay_tipo_cambio,
                "moneda_movimiento" => $pay_moneda,
                "observaciones_movimiento" => $JwtAuth->encriptar($pay_observacion),
                "deudor_movimiento" => $id_mov_realizado,
                "empresa" => $vEmp->id
              )
            );
            if (!$moned_mov_row) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "El registro de movimiento en monederos electrónicos no fue guardado debido a problemas internos, comuniquese a soporte para más información."
              );
              throw new \Exception("El registro de movimiento en monederos electrónicos no fue guardado debido a problemas internos, comuniquese a soporte para más información.");
            }
          }
        }
        
        if ($movi_debe_haber == "debe" && $valide_lista_movimientos) {
          for ($i=0; $i < count($lista_movimientos); $i++) {
            $token_pagos = $lista_movimientos[$i]["token_pagos"];
            $importe_por_pagar = $lista_movimientos[$i]["importe_por_pagar"];
            //echo "importe_por_pagar $i ";
            $importe_restante = $lista_movimientos[$i]["debe_simple"];
            $insertPagoMovVinc = DB::table("fnzs_catalogo_deudores_movimientos_pagos_vinculados")
            ->insert(array(
              "mov_realizado" => $id_mov_realizado,
              "pago_vinculado" => DB::table("fnzs_pagos_pago")->where("token_pagos",$token_pagos)->value("id"),
              "mov_pago_monto" => $importe_por_pagar
            ));
            if (!$insertPagoMovVinc) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "El registro de vinculación de pagos con este movimiento no fue guardado debido a problemas internos, comuniquese a soporte para más información."
              );
              throw new \Exception("El registro de vinculación de pagos con este movimiento no fue guardado debido a problemas internos, comuniquese a soporte para más información.");
            }

            //if ($importe_restante == "0.00") {
            //	DB::table("fnzs_pagos_pago")->where("token_pagos",$token_pagos)->limit(1)->update(array("orden_terminada_bool" => TRUE, "orden_terminada_fecha" => $deu_fecha_registro));
            //}
  
            //if ($tipo_factura_relacionada == "reembolsos") {
            //  $mensaje_user = "Recibiste un pago del reembolso con folio $factura_relacionada_string por un total de: $$importe_por_pagar $pay_moneda";
            //  //$JwtAuth->insertGeneralNotif($asunt,$titulo_alert,$typo ,$area,$sub,$empresa         ,$emisor             ,$receptor)
            //	$query_ord_reem = DB::table("fnzs_pagos_orden AS order")
            //  ->join("terc_reembolso_main AS reem_main", "order.reembolso_main", "=", "reem_main.id")
            //  ->join("vhum_empleados_catalogo AS pers", "reem_main.user_emisor", "=", "pers.id")
            //  ->join("teci_usuarios_catalogo AS users", "pers.id", "=", "users.empleado")
            //  ->where(["order.token_ordenPago" => $orden_pago, "reem_main.token_reem" => $factura_relacionada])->get();
            //	foreach ($query_ord_reem as $vOrd) {
            //    $JwtAuth->insertGeneralNotif("Pago de reembolso", $mensaje_user, "terem", NULL, NULL, $vEmp->id, $vEmp->userr, $vOrd->user_emisor);
            //	}
            //}
          }
        }
  
        //$fecha_sistema_mov = DB::table("fnzs_catalogo_deudores_movimientos")->where("token_deu_mov",$tokenMov)->value("deu_fecha_registro");

        $filepath = $vEmp->root_tkn . "/0003-fnzs/deudores/movimientos/$deu_fecha_registro-$folio_mov_generar/pago_evidencias/";
        if (!file_exists(storage_path("/root/$filepath"))) {
          Storage::disk('root')->makeDirectory($filepath, 0777, true, true);
        }
        //"orden_pago" => $id_ord_pago,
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
              $insertDocSoli = DB::table("sos_documentos")->insert(
                array(
                  "token_documento" => Str::uuid()->toString(),
                  "fecha_carga" => $deu_fecha_registro,
                  "modulo" => "pagos",
                  "folio_modulo" => "PAY-EVID" . $select_folio_doc[0]->folio,
                  "tipo_documento" => "an",
                  "nombre_documento" => $JwtAuth->encriptar($doc_name),
                  "deudor_movimiento" => $id_mov_realizado,
                  "status_documento" => TRUE,
                )
              );
              
              if (!$insertDocSoli) {
                Storage::disk('root')->deleteDirectory($filepath);
                $dataMensaje = array(
                  "status" => "error",
                  "code" => 200,
                  "message" => "El registro de anexos no fue guardado debido a problemas internos, comuniquese a soporte para más información."
                );
                throw new \Exception("El registro de anexos no fue guardado debido a problemas internos, comuniquese a soporte para más información.");
              }
              //return response()->json(['message' => 'pais5'.$doc_name,'codigo' => 200,'status' => 'error']);
            }
          }
        }

        DB::commit();
        //return response()->json(['codigo' => 200,'status' => 'error','message' => 'pais5'.$acr_total_saldo_aplicar]);

        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'message' => '¡Pago realizado existosamente, revise su información y comuníquese con al área correspondiente al pago realizado!'
        );
      } catch (\Exception $e) {
        DB::rollBack();
  
        $dataMensaje = array(
          'status' => 'error',
          'code' => 500,
          'message' => 'Error al procesar el registro en el servidor.' . $e->getMessage(),
          'line' => $e->getLine()
        );
      }

    }
    return response()->json($dataMensaje, $dataMensaje['code']);
	}
}