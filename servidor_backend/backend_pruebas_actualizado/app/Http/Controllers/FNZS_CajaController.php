<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use App\Models\CajaModelo;
use App\Models\MovimientosBancariosModelo;
use App\Services\CajaService;

class FNZS_CajaController extends Controller{
  protected $cajaService;

  public function __construct(CajaService $cajaService) {
    $this->cajaService = $cajaService;
  }

  private function generaCuentaClaveContableCaja($cuenta_contable_homologada,$JwtAuth){
    $cuenta_clave_completa = "";
    $getCuentaContable = DB::table("cont_cuentas_contables_auxiliares_acumulados")
    ->where([
      "id" => $cuenta_contable_homologada,
      "tipo_acumulado" => "caja"
    ])
    ->first();

    if ($getCuentaContable) {
      $query_cuenta_clave_nivel_anterior = DB::table("cont_cuentas_contables_catalogo")->where("id",$getCuentaContable->nivel_dos_id)->value("cuenta_clave");
      $cuenta_clave_nivel_anterior = substr($query_cuenta_clave_nivel_anterior, 0, -4);
      $cuenta_clave_consecutivo = $JwtAuth->generar($getCuentaContable->consecutivo_auxiliar);
      $cuenta_clave_completa = $cuenta_clave_nivel_anterior.$cuenta_clave_consecutivo;
    }

    return $cuenta_clave_completa;
  }

  public function cuentaContableCajaPreliminarRegistro(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $JwtAuth = new \App\Helpers\JwtAuth();
    $cCon2Nivel = "1000-001-0000";
    $prefijoClave = "1000-001-";
      
    $vEmp = DB::table("main_empresas")->where('empresa_token',$empresa)->first();
    $bd_c_contable = DB::table("cont_cuentas_contables_catalogo")->where("cuenta_clave",$cCon2Nivel)->first();
    $maxAuxiliar = DB::table('cont_cuentas_contables_auxiliares_acumulados')
    ->where([
      "tipo_acumulado" => "caja",
      "empresa" => $vEmp->id,
      "nivel_uno_id" => $bd_c_contable->nivel_uno_id,
      "nivel_dos_id" => $bd_c_contable->id,
    ])
    ->lockForUpdate()->max('consecutivo_auxiliar');
    $folioAuxiliar = $maxAuxiliar ? $maxAuxiliar + 1 : 1;
    $cuenta_clave_consecutivo = $JwtAuth->generar($folioAuxiliar);
    $cuenta_clave_preliminar = $prefijoClave.$cuenta_clave_consecutivo;
      
    $dataMensaje = array(
      'status' => 'success',
      'code' => 200,
      'cuenta_contable_preliminar' => $cuenta_clave_preliminar
    );
    return response()->json($dataMensaje, $dataMensaje['code']);
  }
  
  public function folioCaja(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $JwtAuth = new \App\Helpers\JwtAuth();
    $folioCaja = DB::select("SELECT 
      IF (max(no_caja) IS NOT NULL,(max(no_caja)+1),1) AS folio
      FROM fnzs_catalogos_caja AS caj JOIN main_empresas AS emp JOIN main_empresa_usuario AS empuser
      JOIN vhum_empleados_catalogo AS pers JOIN teci_usuarios_catalogo AS users
      WHERE caj.empresa = emp.id AND emp.empresa_token = ?
      AND emp.id = empuser.empresa AND empuser.personal = pers.id
      AND pers.usuario = users.id AND users.usuario_token = ?", [$empresa, $usuario]);

    return response()->json(['caja' => $JwtAuth->generar($folioCaja[0]->folio), 'codigo' => 200, 'status' => 'success']);
  }
  
  public function catalogoCajasActual(Request $request){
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
          $lunes = date('Y-m-d', strtotime('monday this week'));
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
      
      $queryCaja = CajaModelo::join("in_egr_establecimientos_catalogo AS alm", "fnzs_catalogos_caja.almacen", "alm.id")
      ->join("main_empresas AS emp", "fnzs_catalogos_caja.empresa", "emp.id")
      ->join("main_empresa_usuario AS empusers", "emp.id", "empusers.empresa")
      ->join("teci_usuarios_catalogo AS users", "empusers.usuario", "users.id")
      ->where([
        'fnzs_catalogos_caja.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("fnzs_catalogos_caja.fecha_alta_caja", [$fechaInicio, $fechaFin]);
      })
      ->orderby('fnzs_catalogos_caja.id', 'desc')
      ->get();

      if ($queryCaja->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron cajas registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $listaCajas = array();

        foreach ($queryCaja as $resCaja) {
          $caja_folio = "CAJ-".$JwtAuth->generarFolio($resCaja->no_caja);
          $caja_alias = $JwtAuth->desencriptar($resCaja->alias_caja);
          $moneda_decimales = $JwtAuth->getMonedaAPI($resCaja->e_moneda_code);

          $caja_result_saldo = $this->saldoCajaByToken($resCaja->token_caja, $empresa);

          $cuenta_contable = !is_null($resCaja->caja_cuenta_contable_homologada) ? $this->generaCuentaClaveContableCaja($resCaja->caja_cuenta_contable_homologada,$JwtAuth) : 'por definir';
          $row = array(
            "token_caja" => $resCaja->token_caja,
            "caja_folio" => $caja_folio,
            "caja_alias" => $caja_alias,
            "establecimiento" => $JwtAuth->desencriptar($resCaja->alias_establecimiento),
            //"usuario" => $JwtAuth->desencriptar('N2FXYXMwR0syOEVZNTZSV2svMHhvZz09OjoxMjM0NTY3ODEyMzQ1Njc4')
            "saldofloat" => $caja_result_saldo,
            "salDoCaja" => "$".number_format($caja_result_saldo,$moneda_decimales, '.', ',')." $resCaja->moneda_caja",
            "cuenta_contable" => $cuenta_contable,
            "aplicable_disabled" => true,
            "select_for_pagos" => false,
            //"disponible" => $vSal->disponible ? true : false,
            "monto_aplicar" => 0,
            "_filtro_busqueda" => "$caja_folio $caja_alias",
          );
          $listaCajas[] = $row;
        }

        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'caja' => $listaCajas,
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function catalogoCajasDeleted(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }
    
    $queryCaja = CajaModelo::join("in_egr_establecimientos_catalogo AS alm", "fnzs_catalogos_caja.almacen", "alm.id")
    ->join("main_empresas AS emp", "fnzs_catalogos_caja.empresa", "emp.id")
    ->join("main_empresa_usuario AS empusers", "emp.id", "empusers.empresa")
    ->join("teci_usuarios_catalogo AS users", "empusers.usuario", "users.id")
    ->where([
      'fnzs_catalogos_caja.status' => FALSE,
      'emp.empresa_token' => $empresa,
      'users.usuario_token' => $usuario
    ])->orderby('fnzs_catalogos_caja.fecha_delete_caja', 'DESC')
    ->get();

    if ($queryCaja->isEmpty()) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron cajas registradas'
      );
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $listaCajas = array();

      foreach ($queryCaja as $resCaja) {
        //da_te_default_timezone_set('America/Mexico_City');
        $row = array(
          "token_caja" => $resCaja->token_caja,
          "caja_folio" => "CAJ-" . $JwtAuth->generarFolio($resCaja->no_caja),
          "caja_alias" => $JwtAuth->desencriptar($resCaja->alias_caja),
          "establecimiento" => $JwtAuth->desencriptar($resCaja->alias_establecimiento),
          "fecha_delete" => gmdate('Y-m-d H:i:s', $resCaja->fecha_delete_caja)
        );
        $listaCajas[] = $row;
      }

      $dataMensaje = array(
        'status' => 'success',
        'code' => 200,
        'caja' => $listaCajas,
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function detalleCajaVig(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_caja' => 'required|string'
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
      $token_caja = $request->input('token_caja');

      $queryCaja = CajaModelo::join("in_egr_establecimientos_catalogo AS alm", "fnzs_catalogos_caja.almacen", "alm.id")
      ->join("teci_direcciones AS dir", "alm.id", "dir.establecimiento")
      ->join("main_empresas AS emp", "fnzs_catalogos_caja.empresa", "emp.id")
      ->join("main_empresa_usuario AS empusers", "emp.id", "empusers.empresa")
      ->join("teci_usuarios_catalogo AS users", "empusers.usuario", "users.id")
      ->where([
        'fnzs_catalogos_caja.token_caja' => $token_caja,
        'fnzs_catalogos_caja.status' => TRUE,
        'dir.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])->get();

      if ($queryCaja->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'La caja no existe'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $detalleCaja = array();
        $arrayResponsable = array();
        $arrayCorteCaja = array();
        
        foreach ($queryCaja as $resCaja) {
          $tknEstablecimiento = $resCaja->token_establecimiento;
          $cajEstab = DB::table('in_egr_establecimientos_catalogo')->where('token_establecimiento',$tknEstablecimiento)->get();
          $establecimiento_folio = 'ESTAB-'.$JwtAuth->generarFolio($cajEstab[0]->folio_establecimiento).($cajEstab[0]->post_folio != NULL ? '-'.$cajEstab[0]->post_folio : '');
          $establecimiento_alias = $JwtAuth->desencriptar($cajEstab[0]->alias_establecimiento);
          //Direccion de almacen seleccionada en el alta
          if ($resCaja->pais_code == 'MEX') {
            $dir_completa = "Colonia " . $JwtAuth->desencriptar($resCaja->colonia_edit).", C.P. ".$resCaja->c_postal_edit.", ".$JwtAuth->desencriptar($resCaja->municipio_edit).", ".$JwtAuth->desencriptar($resCaja->estado_edit).", Mexico/México";
          } else {
            $pais_en = "";
            $pais_es = "";
            $response = Http::get('https://insideapis.sos-mexico.com.mx/api/listaPaises');
            if ($response->successful()) {
              $datos = $response->json();
              $cantidadRegistros = is_array($datos) ? count($datos) : 0;
              $indice = array_search($resCaja->pais_code, array_column($datos["paises"], "code"));
              $pais_en = $datos["paises"][$indice]["langEN"];
              $pais_es = $datos["paises"][$indice]["langES"];
              //return response()->json(['message' => 'pais5'.$moneda_decimales,'codigo' => 200,'status' => 'error']);
            }
            $dir_completa = "Address " . $JwtAuth->desencriptar($resCaja->calle)
              . ", C.P. " . $JwtAuth->desencriptar($resCaja->cod_postalext) . ", $pais_en/$pais_es";
          }

          //Personal seleccionado en el alta
          $responsable = DB::select(
            "SELECT caj.token_caja,respAlm.token_responsables,respAlm.ocupacion,respAlm.turno_inicio,respAlm.turno_fin,people.paterno,people.materno,people.nombre,
            people.img_perfil,pers.folio_pers,pers.fecha_alta_pers,pers.empleado_token FROM in_egr_establecimientos_responsables AS respAlm JOIN fnzs_catalogos_caja AS caj JOIN in_egr_establecimientos_catalogo AS alm 
            JOIN main_empresas AS emp JOIN main_empresa_usuario AS empusers JOIN vhum_empleados_catalogo AS pers
            JOIN sos_personas AS people JOIN teci_usuarios_catalogo AS users
            WHERE respAlm.almacen = alm.id AND alm.token_establecimiento = ? AND respAlm.caja = caj.id AND caj.token_caja = ? 
            AND respAlm.responsable = pers.id AND pers.empleado_name = people.id
            AND respAlm.administrador = emp.id AND emp.empresa_token = ?
            AND emp.id = empusers.empresa AND empusers.usuario = users.id AND users.usuario_token = ?",
            [$tknEstablecimiento, $token_caja, $empresa, $usuario]
          );

          foreach ($responsable as $vResp) {
            $statusAsigned = $token_caja == $vResp->token_caja ? true : false;
            $user_logo_text = $JwtAuth->desencriptar($vResp->img_perfil);
            $user_logo_path = 'public/root/main_users/' . $JwtAuth->generar($vResp->folio_pers) . '-' . $vResp->fecha_alta_pers . '/';
            $avatar = $JwtAuth->encriptaBase64(Storage::path($user_logo_text != 'default-profile.png' ? $user_logo_path . $user_logo_text . '-profile.png' : 'public/settings/default-profile.png'));

            $arrayRes = array(
              "token_responsables" => $vResp->token_responsables,
              "empleado_token" => $vResp->empleado_token,
              "ocupacion" => $vResp->ocupacion,
              "turno_inicio" => $vResp->turno_inicio,
              "turno_fin" => $vResp->turno_fin,
              "nombre_completo" => $JwtAuth->desencriptar($vResp->paterno) . " " . $JwtAuth->desencriptar($vResp->materno) . " " . $JwtAuth->desencriptar($vResp->nombre),
              "img_perfil" => $avatar,
              "statusAsigned" => $statusAsigned
            );
            $arrayResponsable[] = $arrayRes;
          }

          //Corte de caja seleccionada en el alta
          $corteCaja = DB::table('fnzs_catalogos_caja_corte_catalogo AS cort')
            ->join("fnzs_catalogos_caja AS caj", "cort.caja", "caj.id")
            ->join("main_empresas AS emp", "caj.empresa", "emp.id")
            ->join("main_empresa_usuario AS empusers", "emp.id", "empusers.empresa")
            ->join("teci_usuarios_catalogo AS users", "empusers.usuario", "users.id")
            ->where([
              'caj.token_caja' => $resCaja->token_caja,
              'emp.empresa_token' => $empresa,
              'users.usuario_token' => $usuario
            ])->get();

          foreach ($corteCaja as $resCorteCaja) {
            $arrayCorte = array(
              "token_cortecaja" => $resCorteCaja->token_cortecaja,
              "horario_corte" => $JwtAuth->desencriptar($resCorteCaja->horario_corte)
            );
            $arrayCorteCaja[] = $arrayCorte;
          }

          //Detalle de caja
          $arrayCaja = array(
            "token_caja" => $resCaja->token_caja,
            "caja_folio" => "CAJ-" . $JwtAuth->generarFolio($resCaja->no_caja),
            "alias" => $JwtAuth->desencriptar($resCaja->alias_caja),
            "moneda" => $resCaja->moneda_caja,
            "cuenta_contable" => !is_null($resCaja->cuenta_contable_caja) && $resCaja->cuenta_contable_caja != '' ? $resCaja->cuenta_contable_caja : '',
            "serv_egresos" => $resCaja->serv_egresos ? true : false,
            "serv_ingresos" => $resCaja->serv_ingresos ? true : false,
            "serv_interno" => $resCaja->serv_interno ? true : false,
            "capt_cliente" => $resCaja->capt_cliente ? true : false,
            "capt_precio_x_articulo" => $resCaja->capt_precio_x_articulo ? true : false,
            "capt_primero_cantidad" => $resCaja->capt_primero_cantidad ? true : false,
            "responsable" => !is_null($resCaja->encargado_principal) && $resCaja->encargado_principal != '' ? $JwtAuth->desencriptar($resCaja->encargado_principal) : '',
            "establecimiento_token" => $tknEstablecimiento,
            "establecimiento_folio" => $establecimiento_folio,
            "establecimiento_alias" => $establecimiento_alias,
            "establecimiento_direccion" => $dir_completa,
            "corte_caja" => $arrayCorteCaja
          );
          $detalleCaja[] = $arrayCaja;
        }

        $dataMensaje = array(
          'caja' => $detalleCaja,
          'code' => 200,
          'status' => 'success'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function respCaja(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $vEmp = DB::table("main_empresas AS emp")
    ->join("sos_personas AS people", "emp.persona", "people.id")
    ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
    ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
    ->where([
      'emp.empresa_token' => $empresa,
      'users.usuario_token' => $usuario
    ])
    ->select('emp.id','emp.zona_horaria','emp.e_moneda_code','emp.root_tkn','people.nacionalidad','users.id AS userr','users.jerarquia_main')
    ->first();

    if (!$vEmp) {
      return response()->json([
        'status' => 'error',
        'message' => 'No se encontraron datos relacionados a la empresa activa.'
      ], 404);
    }

    $queryCaja = CajaModelo::join("in_egr_establecimientos_catalogo AS alm", "fnzs_catalogos_caja.almacen", "alm.id")
    ->join("teci_direcciones AS dirubica","alm.id","dirubica.establecimiento")
    //->join("in_egr_establecimientos_responsables AS respons", "fnzs_catalogos_caja.id", "respons.caja")
    //->join("vhum_empleados_catalogo AS persnl", "respons.responsable", "persnl.id")
    //->join("sos_personas AS people", "persnl.empleado_name", "people.id")
    //->join("teci_usuarios_catalogo AS users", "persnl.id", "users.empleado")
    ->where([
      "fnzs_catalogos_caja.serv_ingresos" => TRUE,
      "fnzs_catalogos_caja.empresa" => $vEmp->id,
      'users.usuario_token' => $usuario
    ])
    ->select('fnzs_catalogos_caja.*','alm.*','dirubica.*')//,'persnl.*','people.*'
    ->get();

    if ($queryCaja->isEmpty()) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron cajas registradas'
      );
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $direccion = array();
      $caja = array();
      
      foreach ($queryCaja as $resCaja) {
        $token_direccion = $resCaja->token_direccion;
        $estab_folio = 'ESTAB-'.$JwtAuth->generarFolio($resCaja->folio_establecimiento).($resCaja->post_folio != NULL ? '-'.$resCaja->post_folio : '');
        $aliasEstablecimiento = $estab_folio." - ".$JwtAuth->desencriptar($resCaja->alias_establecimiento);
        $tipoDireccion = $JwtAuth->desencriptar($resCaja->tipo_establecimiento);
        $tknDireccion = "";
        $clasifDireccion = "";
        $dir_completa = "";

        //echo $selectEmp[0]->nacionalidad." ".$resCaja->token_direccion;
        if ($vEmp->nacionalidad == 118) {
          $direccionAlmacen = DB::table('teci_direcciones AS diralm')
          ->join('teci_pais AS detpais', 'diralm.pais', 'detpais.id')
          ->where([
            'diralm.status' => TRUE,
            'diralm.token_direccion' => $token_direccion,
            'diralm.administrador' => $vEmp->id
          ])->first();

          if ($direccionAlmacen) {
            $tknDireccion = $direccionAlmacen->token_direccion;
            $clasifDireccion = $direccionAlmacen->clase;
  
            $estado = $JwtAuth->desencriptar($direccionAlmacen->estado_edit);
            $municipio = $JwtAuth->desencriptar($direccionAlmacen->municipio_edit);
            $codigo_postal = $direccionAlmacen->c_postal_edit;
            $colonia = $JwtAuth->desencriptar($direccionAlmacen->colonia_edit);
  
            $dir_completa = "Col. $colonia, C.P. $codigo_postal, $municipio, $estado ($clasifDireccion)";
          }

        } else {
          $queryDirAlmacenExt = DB::table('teci_direcciones AS diralm')
          ->join('teci_pais AS detpais', 'diralm.pais', 'detpais.id')
          ->where([
            'diralm.status' => TRUE,
            'diralm.tipo_direccion' => 'establecimiento',
            'diralm.token_direccion' => $token_direccion,
            'diralm.administrador' => $vEmp->id
          ])
          ->first();

          if ($queryDirAlmacenExt) {
            $tknDireccion = $queryDirAlmacenExt->token_direccion;
            $clasifDireccion = $queryDirAlmacenExt->clase;
  
            $dir_completa = $JwtAuth->desencriptar($queryDirAlmacenExt->cod_postalext)." ".$queryDirAlmacenExt->pais." ($clasifDireccion)";
          }
        }

        $decimalesMoneda = $JwtAuth->getMonedaAPI($vEmp->e_moneda_code);

        $salDoCaja = $this->cajaService->movimientosFinancierosCaja($resCaja->token_caja,$empresa);

        $arrayCaja = array(
          "token_establecimiento" => $resCaja->token_establecimiento,
          "alias_establecimiento" => $aliasEstablecimiento,
          "token_direccion" => $tknDireccion,
          "tipoDireccion" => $tipoDireccion,
          "clasifDireccion" => $clasifDireccion,
          "dir_completa" => $dir_completa,
          "pers_token" => $resCaja->token_responsables,
          "nombre" => $JwtAuth->desencriptar($resCaja->paterno) . " " . $JwtAuth->desencriptar($resCaja->materno) . " " . $JwtAuth->desencriptar($resCaja->nombre),
          "token_caja" => $resCaja->token_caja,
          "alias_caja" => $JwtAuth->desencriptar($resCaja->alias_caja),
          "caja" => $JwtAuth->generar($resCaja->no_caja),
          "saldofloat" => $salDoCaja,
          "salDoCaja" => "$" . $salDoCaja,
        );

        $caja[] = $arrayCaja;
      }

      $dataMensaje = array(
        'caja' => $caja,
        'code' => 200,
        'status' => 'success'
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function registraCaja(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'moneda' => 'required|string',
      'establecimiento_token' => 'required|string',
      'descripcion' => 'required|string',
      'cuenta_contable' => 'required|string',
      'servegresos' => 'required|boolean',
      'servingresos' => 'required|boolean',
      'servpropias' => 'required|boolean',
      'capt_cliente' => 'required|boolean',
      'capt_precio_x_articulo' => 'required|boolean',
      'capt_primero_cantidad' => 'required|boolean',
      'vendedor' => 'string',
      //'turnos' => 'string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Existen errores en los datos que desea registrar',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $moneda = $request->input('moneda');
      $establecimiento_token = $request->input('establecimiento_token');
      $descripcion = $request->input('descripcion');
      $cuenta_contable = $request->input('cuenta_contable');
      $servegresos = $request->input('servegresos');
      $servingresos = $request->input('servingresos');
      $servpropias = $request->input('servpropias');
      $capt_cliente = $request->input('capt_cliente');
      $capt_precio_x_articulo = $request->input('capt_precio_x_articulo');
      $capt_primero_cantidad = $request->input('capt_primero_cantidad');
      $vendedor = $request->input('vendedor');

      $queryEmp = DB::table('main_empresas AS emp')
      ->join('main_empresa_usuario AS empuser', 'emp.id', '=', 'empuser.empresa')
      ->join('teci_usuarios_catalogo AS users', 'empuser.usuario', '=', 'users.id')
      ->where([
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])
      ->select('emp.id','emp.zona_horaria')
      ->get();
        
      if ($queryEmp->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontro la empresa seleccionada'
        );
      } else {
        foreach ($queryEmp as $vEmp) {
          $fecha_registro = time();
          //da_te_default_timezone_set($vEmp->zona_horaria);

          $listaDirAlmacen = DB::select("SELECT alm.id FROM in_egr_establecimientos_catalogo AS alm JOIN main_empresas AS emp JOIN main_empresa_usuario AS empusers 
            JOIN teci_usuarios_catalogo AS users WHERE alm.token_establecimiento = ? AND alm.empresa = emp.id AND emp.empresa_token = ?
            AND emp.id = empusers.empresa AND empusers.usuario = users.id AND users.usuario_token = ?",
            [$establecimiento_token, $empresa, $usuario]);
          //echo $listaDirAlmacen[0]->id;

          $folioCaja = DB::selectOne("SELECT COALESCE(MAX(fold.folder) + 1, 1) AS folio FROM sos_last_folders AS fold JOIN main_empresas AS emp ON fold.empresa = emp.id
            JOIN main_empresa_usuario AS empuser ON emp.id = empuser.empresa JOIN teci_usuarios_catalogo AS users ON empuser.usuario = users.id
            WHERE fold.fnzs_caja = TRUE AND emp.empresa_token = ? AND users.usuario_token = ?",
          [$empresa,$usuario]);
          $new_caja_folio = "CAJ-".$JwtAuth->generarFolio($folioCaja->folio);
          $tokenCaja = $JwtAuth->encriptarToken(time(), $listaDirAlmacen[0]->id, $descripcion);
          
          $cCon2Nivel = "1000-001-0000";
          $prefijoClave = "1000-001-";
          $bd_c_contable = DB::table("cont_cuentas_contables_catalogo")->where("cuenta_clave",$cCon2Nivel)->first();
          $maxAuxiliar = DB::table('cont_cuentas_contables_auxiliares_acumulados')
          ->where([
            "tipo_acumulado" => "caja",
            "empresa" => $vEmp->id,
            "nivel_uno_id" => $bd_c_contable->nivel_uno_id,
            "nivel_dos_id" => $bd_c_contable->id,
          ])
          ->lockForUpdate()->max('consecutivo_auxiliar');
          $folioAuxiliar = $maxAuxiliar ? $maxAuxiliar + 1 : 1;
          $cuenta_clave_consecutivo = $JwtAuth->generar($folioAuxiliar);
          $cuenta_clave_registrada = $prefijoClave.$cuenta_clave_consecutivo;
          
          $id_cuenta_contable_caja = DB::table('cont_cuentas_contables_auxiliares_acumulados')
          ->insertGetId([
            'token_cuenta_acumulativa' => Str::uuid()->toString(),
            'nivel_uno_id'             => $bd_c_contable->nivel_uno_id,
            'nivel_dos_id'             => $bd_c_contable->id,
            "tipo_acumulado"           => "caja",
            'consecutivo_auxiliar'     => $folioAuxiliar,
            'asses_estado_validacion'  => 'APROBADA',
            'observaciones'            => "cuenta contable para la caja con folio $new_caja_folio",
            'empresa'                  => $vEmp->id,
            'evaluado_por'             => 'ADMIN_SISTEMA'
          ]);

          $caja = new CajaModelo();
          $caja->fecha_alta_caja = $fecha_registro;
          $caja->token_caja = $tokenCaja;
          $caja->no_caja = $folioCaja->folio;
          $caja->alias_caja = $JwtAuth->encriptar($descripcion);
          $caja->moneda_caja = $moneda;
          $caja->cuenta_contable_caja = $cuenta_contable;
          $caja->caja_cuenta_contable_homologada = $id_cuenta_contable_caja;
          $caja->serv_egresos = $servegresos ? TRUE : FALSE;
          $caja->serv_ingresos = $servingresos ? TRUE : FALSE;
          $caja->serv_interno = $servpropias ? TRUE : FALSE;
          $caja->capt_cliente = $capt_cliente ? TRUE : FALSE;
          $caja->capt_precio_x_articulo = $capt_precio_x_articulo ? TRUE : FALSE;
          $caja->capt_primero_cantidad = $capt_primero_cantidad ? TRUE : FALSE;
          $caja->saldo_actual = '0.00';
          $caja->almacen = $listaDirAlmacen[0]->id;
          $caja->encargado_principal = !empty($vendedor) ? $JwtAuth->encriptar($vendedor) : NULL;
          $caja->fecha_delete_caja = '';
          $caja->status = TRUE;
          $caja->empresa = $vEmp->id;
          $savedCaja = $caja->save();
          if ($savedCaja) {
            $obtenCaja = $caja->id;

            if ($folioCaja->folio == 1) {
              $insertSistema = DB::table('sos_last_folders')
              ->insert(
                  array(
                    "fnzs_caja" => TRUE, 
                    "folder" => 1, 
                    "empresa" => $vEmp->id,
                  )
              );
            } else {
              $regFolder = DB::table('sos_last_folders')->join("main_empresas AS emp","sos_last_folders.empresa","=","emp.id")
              ->join("main_empresa_usuario AS empuser","emp.id","empuser.empresa")
              ->join("teci_usuarios_catalogo AS users","empuser.usuario","users.id")
              ->where([
                'sos_last_folders.fnzs_caja' => TRUE,
                'emp.empresa_token' => $empresa,
                'users.usuario_token' => $usuario,
              ])
              ->limit(1)->update(
                array(
                  'sos_last_folders.folder' => $folioCaja->folio,
                )
              );
            }

            $dataMensaje = array(
              'status' => 'success',
              'code' => 200,
              'message' => "Esta caja ha sido registrada satisfactoriamente con el folio $new_caja_folio"
            );
          } else {
            $dataMensaje = array(
              'status' => 'error',
              'code' => 400,
              'message' => 'Caja no registrada, intente nuevamente o comuniquese a soporte'
            );
          }
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function updateAlmacenCaja(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_diralmacen' => 'required|string',
      'token_responsable' => 'required|string',
      'token_caja' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'La infomación que ha intantado actualizar es inválida',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      //da_te_default_timezone_set('America/Mexico_City');
      $token_diralmacen = $request->input('token_diralmacen');
      $token_responsable = $request->input('token_responsable');
      $token_caja = $request->input('token_caja');
      
      $selectValidCajaRespons = DB::select("SELECT caja FROM responsables_almacen WHERE token_responsables = ?",[$token_responsable]);

      if ($selectValidCajaRespons[0]->caja != '' && $selectValidCajaRespons[0]->caja != NULL) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'Este empleado ya esta vinculado con la caja ' . $selectValidCajaRespons[0]->caja
        );
      } else {
        $selectTknCaja = DB::select("SELECT id FROM fnzs_catalogos_caja WHERE token_caja = ?", [$token_caja]);

        $selectTknDirAlm = DB::select("SELECT id FROM almacen WHERE token_almacen = ?", [$token_diralmacen]);

        $selectTknRespons = DB::select(
          "SELECT id FROM responsables_almacen WHERE token_responsables = ?",
          [$token_responsable]
        );

        $updateRepons = DB::table('responsables_almacen')
          ->where(
            [
              'token_responsables' => $token_responsable,
              'almacen' => $selectTknDirAlm[0]->id
            ]
          )
          ->limit(1)
          ->update(array('caja' => $selectTknCaja[0]->id));

        if ($updateRepons) {
          $dataMensaje = array(
            'status' => 'success',
            'code' => 200,
            'message' => 'Actualización completada satisfactoriamente'
          );
        } else {
          $dataMensaje = array(
            'status' => 'error',
            'code' => 200,
            'message' => 'Actualización incorrecta'
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function updateAlmacenNewCaja(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_caja' => 'required|string',
      'token_almacenOld' => 'required|string',
      'token_almacenNew' => 'required|string',
      'token_responsables' => 'required'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $token_caja = $request->input('token_caja');
      $token_almacenOld = $request->input('token_almacenOld');
      $token_almacenNew = $request->input('token_almacenNew');
      $token_responsables = $request->input('token_responsables');
      
      $selectAlmacenOld = DB::select("SELECT id FROM almacen WHERE token_almacen = ?", [$token_almacenOld]);
      $selectAlmacenNew = DB::select("SELECT id,alias_almacen FROM almacen WHERE token_almacen = ?", [$token_almacenNew]);
      $selectTknCaja = DB::select("SELECT id,alias_caja FROM caja WHERE token_caja = ?", [$token_caja]);

      $contadorValidacion = 0;
      for ($i = 0; $i < count($token_responsables); $i++) {
        $countResponCaja = DB::table('responsables_almacen AS respAlm')
        ->join("fnzs_catalogos_caja AS caj", "respAlm.caja", "caj.id")
        ->where([
          'respAlm.responsable' => $token_responsables[$i],
          'caj.token_caja' => $token_caja
        ])
        ->count();

        if ($countResponCaja == 0) {
          $contadorValidacion++;
        }
      }

      if ($contadorValidacion == count($token_responsables) && count($selectAlmacenOld) == 1 && count($selectAlmacenNew) == 1 && count($selectTknCaja) == 1) {
        $updatCajalmOld = DB::table('caja')
        ->where([
          'almacen' => $selectAlmacenOld[0]->id,
          'token_caja' => $token_caja
        ])
        ->limit(1)
        ->update(array('almacen' => NULL));

        if ($updatCajalmOld) {
          $updateRespalmOld = DB::table('responsables_almacen')
          ->where([
            'almacen' => $selectAlmacenOld[0]->id,
            'caja' => $selectTknCaja[0]->id
          ])
          //->limit(1)
          ->update(array('caja' => NULL));

          if ($updateRespalmOld) {
            $updateCajalmNew = DB::table('caja')
              ->where(
                [
                  'token_caja' => $parametrosArray['token_caja']
                ]
              )
              ->limit(1)
              ->update(array('almacen' => $selectAlmacenNew[0]->id));

            if ($updateCajalmNew) {
              $contadorAlmacen = 0;
              for ($i = 0; $i < count($token_responsables); $i++) {
                $updateRespalmNew = DB::table('responsables_almacen')
                ->where([
                  'token_responsables' => $token_responsables[$i],
                  'caja' => NULL
                ])
                //->limit(1)
                ->update(array('caja' => $selectTknCaja[0]->id));
                if ($updateRespalmNew) {
                  $contadorAlmacen++;
                }
              }

              if ($contadorAlmacen == count($token_responsables)) {
                $dataMensaje = array(
                  'status' => 'success',
                  'code' => 200,
                  'message' => 'La caja ' . $selectTknCaja[0]->alias_caja . ' ha sido vinculada al almacen ' . $JwtAuth->desencriptar($selectAlmacenNew[0]->alias_almacen) . '    satisfactoriamente'
                );
              } else {
                $dataMensaje = array(
                  'status' => 'error',
                  'code' => 400,
                  'message' => 'Personal de almacen no valido'
                );
              }
            } else {
              $dataMensaje = array(
                'status' => 'error',
                'code' => 400,
                'message' => 'Actualización incorrecta1'
              );
            }
          } else {
            $dataMensaje = array(
              'status' => 'error',
              'code' => 400,
              'message' => 'Actualización incorrecta2'
            );
          }
        } else {
          $dataMensaje = array(
            'status' => 'error',
            'code' => 400,
            'message' => 'Actualización incorrecta3'
          );
        }
      } else {
        if ($contadorValidacion < count($token_responsables)) {
          $dataMensaje = array(
            'status' => 'error',
            'code' => 400,
            'errorConfig' => 'INF-001',
            'message' => 'La información que intenta modificar presenta errores de configuración ó no se encuentra registrada'
          );
        }
        if (count($selectAlmacenOld) != 1 || count($selectAlmacenNew) != 1 || count($selectTknCaja) != 1) {
          $dataMensaje = array(
            'status' => 'error',
            'code' => 400,
            'errorConfig' => 'INF-002',
            'message' => 'La información que intenta modificar presenta errores de configuración ó no se encuentra registrada'
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function desvincRespCaja(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_diralmacen' => 'required|string',
      'token_responsable' => 'required|string',
      'token_caja' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'La infomación que ha intantado actualizar es inválida',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $token_diralmacen = $request->input('token_diralmacen');
      $token_caja = $request->input('token_caja');
      $token_responsable = $request->input('token_responsable');
      
      $selectTknDirAlm = DB::select("SELECT id FROM almacen WHERE token_almacen = ?", [$token_diralmacen]);
      //echo $selectTknDirAlm[0]->id; exit;

      $countRespon = DB::table('responsables_almacen AS respAlm')
      ->join("fnzs_catalogos_caja AS caj", "respAlm.caja", "caj.id")
      ->where('caj.token_caja',$token_caja)
      ->count();
      if ($countRespon == 1) {
        $dataMensaje = array(
          'code' => 400,
          'status' => 'error',
          'message' => 'No se puede desvincular, porqué no existe otro personal asignado'
        );
      } else if ($countRespon > 1) {
        $updateCajaRepons = DB::table('responsables_almacen')
        ->where([
          'token_responsables' => $token_responsable,
          'almacen' => $selectTknDirAlm[0]->id
        ])
        ->limit(1)
        ->update(array('caja' => NULL));

        if ($updateCajaRepons) {
          $dataMensaje = array(
            'status' => 'success',
            'code' => 200,
            'message' => 'Actualización completada satisfactoriamente'
          );
        } else {
          $dataMensaje = array(
            'status' => 'error',
            'code' => 400,
            'message' => 'Actualización incorrecta'
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function vinculaRespCaja(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_diralmacen' => 'required|string',
      'token_responsable' => 'required|string',
      'token_caja' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'La infomación que ha intantado actualizar es inválida',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $token_diralmacen = $request->input('token_diralmacen');
      $token_responsable = $request->input('token_responsable');
      $token_caja = $request->input('token_caja');
      
      $selectTknCaja = DB::select("SELECT id FROM fnzs_catalogos_caja WHERE token_caja = ?", [$token_caja]);

      $countRespon = DB::table('responsables_almacen AS respAlm')
      ->join("in_egr_establecimientos_catalogo AS alm", "respAlm.almacen", "alm.id")
      ->where([
        'alm.token_almacen' => $token_diralmacen,
        'respAlm.token_responsables' => $token_responsable,
        'respAlm.caja' => NULL
      ])->count();
      //echo $countRespon; exit;
      if ($countRespon == 0) {
        $updateCajaRepons = DB::table('responsables_almacen AS respAlm')
        ->join("in_egr_establecimientos_catalogo AS alm", "respAlm.almacen", "alm.id")
        ->where([
          'respAlm.token_responsables' => $token_responsable,
          'alm.token_almacen' => $token_diralmacen
        ])
        ->limit(1)
        ->update(array('respAlm.caja' => $selectTknCaja[0]->id));
        //echo $updateCajaRepons; exit;

        if ($updateCajaRepons) {
          $dataMensaje = array(
            'status' => 'success',
            'code' => 200,
            'message' => 'Actualización completada satisfactoriamente'
          );
        } else {
          $dataMensaje = array(
            'status' => 'error',
            'code' => 400,
            'message' => 'Actualización no realizada'
          );
        }
      } else {
        $personal = DB::select("SELECT caj.no_caja FROM responsables_almacen AS resp JOIN fnzs_catalogos_caja AS caj WHERE resp.caja = caj.id");

        $dataMensaje = array(
          'status' => 'error',
          'code' => 400,
          'message' => 'El personal que intenta vincular a esta caja ya se encuentra vinculado a la caja' .
            $JwtAuth->generar($personal[0]->no_caja)
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function updateCaja(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_caja' => 'required|string',
      'moneda' => 'required|string',
      'establecimiento_token' => 'required|string',
      'descripcion' => 'required|string',
      'cuenta_contable' => 'required|string',
      'servegresos' => 'required|boolean',
      'servingresos' => 'required|boolean',
      'servpropias' => 'required|boolean',
      'capt_cliente' => 'required|boolean',
      'capt_precio_x_articulo' => 'required|boolean',
      'capt_primero_cantidad' => 'required|boolean',
      'vendedor' => 'required|string',
      //'turnos' => 'string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'La infomación que ha intantado actualizar es inválida',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $token_caja = $request->input('token_caja');
      $monedaCaja = $request->input('moneda');
      $establecimiento_token = $request->input('establecimiento_token');
      $descripcion = $request->input('descripcion');
      $cuenta_contable = $request->input('cuenta_contable');
      $servegresos = $request->input('servegresos');
      $servingresos = $request->input('servingresos');
      $servpropias = $request->input('servpropias');
      $capt_cliente = $request->input('capt_cliente');
      $capt_precio_x_articulo = $request->input('capt_precio_x_articulo');
      $capt_primero_cantidad = $request->input('capt_primero_cantidad');
      $vendedor = $request->input('vendedor');

      $queryCaja = CajaModelo::join("in_egr_establecimientos_catalogo AS alm", "fnzs_catalogos_caja.almacen", "alm.id")
      ->join("teci_direcciones AS dir", "alm.id", "dir.establecimiento")
      ->join("main_empresas AS emp", "fnzs_catalogos_caja.empresa", "emp.id")
      ->join("main_empresa_usuario AS empusers", "emp.id", "empusers.empresa")
      ->join("teci_usuarios_catalogo AS users", "empusers.usuario", "users.id")
      ->where([
        'fnzs_catalogos_caja.token_caja' => $token_caja,
        'fnzs_catalogos_caja.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])->get();

      foreach ($queryCaja as $vCaja) {
        $obten_vendedor = DB::table("vhum_empleados_catalogo")->where("empleado_token", $vendedor)->value("id");

        //$listaDirAlmacen = DB::select("SELECT alm.id FROM in_egr_establecimientos_catalogo AS alm JOIN main_empresas AS emp JOIN main_empresa_usuario AS empusers 
        //              JOIN teci_usuarios_catalogo AS users WHERE alm.token_establecimiento = ? AND alm.empresa = emp.id AND emp.empresa_token = ?
        //              AND emp.id = empusers.empresa AND empusers.usuario = users.id AND users.usuario_token = ?",
        //  [$establecimiento_token, $empresa, $usuario]
        //);

        $listaDirAlmacen = DB::table("in_egr_establecimientos_catalogo AS alm")
        ->join("main_empresas AS emp", "alm.empresa", "emp.id")
        ->join("main_empresa_usuario AS empusers", "emp.id", "empusers.empresa")
        ->join("teci_usuarios_catalogo AS users", "empusers.usuario", "users.id")
        ->where([
          'alm.token_establecimiento' => $establecimiento_token,
          'emp.empresa_token' => $empresa,
          'users.usuario_token' => $usuario
        ])->value("alm.id");

        $updatCaja = DB::table('fnzs_catalogos_caja')
        ->where('token_caja',$vCaja->token_caja)->limit(1)
        ->update(
          array(
            'alias_caja' => $JwtAuth->encriptar($descripcion),
            'moneda_caja' => $monedaCaja,
            'cuenta_contable_caja' => $cuenta_contable,
            'serv_egresos' => $servegresos ? TRUE : FALSE,
            'serv_ingresos' => $servingresos ? TRUE : FALSE,
            'serv_interno' => $servpropias ? TRUE : FALSE,
            'capt_cliente' => $capt_cliente ? TRUE : FALSE,
            'capt_precio_x_articulo' => $capt_precio_x_articulo ? TRUE : FALSE,
            'capt_primero_cantidad' => $capt_primero_cantidad ? TRUE : FALSE,
            'almacen' => $listaDirAlmacen,
            'encargado_principal' => !empty($vendedor) ? $JwtAuth->encriptar($vendedor) : NULL,
          )
        );
        if ($updatCaja) {
          $dataMensaje = array(
            'status' => 'success',
            'code' => 200,
            'message' => 'Actualización de caja completada satisfactoriamente'
          );
        } else {
          $dataMensaje = array(
            'status' => 'error',
            'code' => 200,
            'message' => 'Actualización no realizada'
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function editaCorteCaja(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_caja' => 'required|string',
      'token_cortecaja' => 'required|string',
      'horario_cortecaja' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'La infomación que ha intantado actualizar es inválida',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $horario_cortecaja = $request->input('horario_cortecaja');
      $token_cortecaja = $request->input('token_cortecaja');
      $token_caja = $request->input('token_caja');
      
      $horario_corte = $JwtAuth->encriptar($horario_cortecaja);

      $updateHorCrtCaja = DB::table('corte_caja')
      ->join("fnzs_catalogos_caja AS caj", "corte_caja.caja", "caj.id")
      ->where([
        "corte_caja.token_cortecaja" => $token_cortecaja,
        "caj.token_caja" => $token_caja
      ])
      ->limit(1)
      ->update(array('corte_caja.horario_corte' => $horario_corte));

      if ($updateHorCrtCaja) {
        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'message' => 'El corte caja se ha actualizado correctamente'
        );
      } else {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 400,
          'message' => 'Error al actualizado el corte caja, comuniquese a soporte'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function deleteCorteCaja(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_caja' => 'required|string',
      'token_cortecaja' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'La infomación que ha intantado actualizar es inválida',
				'errors' => $validate->errors()
			);
    } else {
      $token_caja = $request->input('token_caja');
      $token_cortecaja = $request->input('token_cortecaja');
      
      $cajaID = DB::table("fnzs_catalogos_caja")->where("token_caja",$token_caja)->value("id");

      $insertNewCorte = DB::table('corte_caja')
      ->where([
        "token_cortecaja" => $token_cortecaja,
        "caja" => $cajaID
      ])
      ->delete();

      if ($insertNewCorte) {
        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'message' => 'El corte caja se ha eliminado correctamente'
        );
      } else {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 400,
          'message' => 'Error al eliminado el corte caja, comuniquese a soporte'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function agregaNewCorteCaja(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_caja' => 'required|string',
      'horario_cortecaja' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'La infomación que ha intantado actualizar es inválida',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $token_caja = $request->input('token_caja');
      $horario_cortecaja = $request->input('horario_cortecaja');
      
      $cajaID = DB::table("fnzs_catalogos_caja")->where("token_caja",$token_caja)->value("id");
      $empresaID = DB::table("main_empresas")->where("empresa_token",$empresa)->value("id");
      $token_cortecaja = $JwtAuth->encriptarToken(time(), $cajaID, $horario_cortecaja, $empresaID);

      $insertNewCorte = DB::table('corte_caja')
      ->insert(array(
        "token_cortecaja" => $token_cortecaja,
        "caja" => $cajaID,
        "horario_corte" => $horario_cortecaja,
        "empresa" => $empresaID
      ));

      if ($insertNewCorte) {
        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'message' => 'El corte caja se ha guardado correctamente'
        );
      } else {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 400,
          'message' => 'Error al guardar el corte caja, comuniquese a soporte'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function deleteCaja(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_caja' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'La infomación que ha intantado actualizar es inválida',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $token_caja = $request->input('token_caja');
      
      $consultCaja = CajaModelo::join("main_empresas AS emp", "fnzs_catalogos_caja.empresa", "emp.id")
      ->join("main_empresa_usuario AS empusers", "emp.id", "empusers.empresa")
      ->join("teci_usuarios_catalogo AS users", "empusers.usuario", "users.id")
      ->where([
        'fnzs_catalogos_caja.token_caja' => $token_caja,
        'fnzs_catalogos_caja.status' => TRUE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])->count();

      if ($consultCaja == 1) {
        $consultCajaCompr = CajaModelo::join("eegr_compras AS comp", "fnzs_catalogos_caja.id", "comp.caja_paga")
        ->where('fnzs_catalogos_caja.token_caja', $token_caja)
        ->count();
        
        $consultCajaVentas = CajaModelo::join("ingr_ventas AS vent", "fnzs_catalogos_caja.id", "vent.caja")
        ->where('fnzs_catalogos_caja.token_caja', $token_caja)
        ->count();

        $consultCajaDisp = CajaModelo::join("teci_dispositivos AS disp", "fnzs_catalogos_caja.id", "disp.caja")
        ->where('fnzs_catalogos_caja.token_caja', $token_caja)
        ->count();

        //echo $consultCajaVentas;
        if ($consultCajaCompr == 0 && $consultCajaVentas == 0 && $consultCajaDisp == 0) {
          $updateStatusCaja = DB::table('fnzs_catalogos_caja')
          ->where(['token_caja' => $token_caja])
          ->limit(1)->update(array(
            'fecha_delete_caja' => time(), 
            'status' => FALSE
          ));

          if ($updateStatusCaja) {
            $dataMensaje = array(
              'status' => 'success',
              'code' => 200,
              'message' => 'La caja se ha eliminado correctamente'
            );
          } else {
            $dataMensaje = array(
              'status' => 'error',
              'code' => 500,
              'message' => 'Error al eliminar caja, comuniquese a soporte'
            );
          }
        } else {
          $dataMensaje = array(
            'status' => 'error',
            'code' => 409,
            'message' => 'La caja que intenta eliminar esta vinvulada a compras o ventas realizadas'
          );
        }
      } else {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 404,
          'message' => 'La caja que intenta eliminar no existe'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function restaurarCaja(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_caja' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'La infomación que ha intantado actualizar es inválida',
				'errors' => $validate->errors()
			);
    } else {
      $token_caja = $request->input('token_caja');
      
      $consultCaja = CajaModelo::join("main_empresas AS emp", "fnzs_catalogos_caja.empresa", "emp.id")
      ->join("main_empresa_usuario AS empusers", "emp.id", "empusers.empresa")
      ->join("teci_usuarios_catalogo AS users", "empusers.usuario", "users.id")
      ->where([
        'fnzs_catalogos_caja.token_caja' => $token_caja,
        'fnzs_catalogos_caja.status' => FALSE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])
      ->count();

      if ($consultCaja == 1) {
        $updateStatusCaja = DB::table('fnzs_catalogos_caja')
        ->where('token_caja',$token_caja)
        ->limit(1)->update(array(
          'fecha_delete_caja' => NULL,
          'status' => TRUE
        ));

        if ($updateStatusCaja) {
          $dataMensaje = array(
            'status' => 'success',
            'code' => 200,
            'message' => 'La caja se ha restaurado correctamente'
          );
        } else {
          $dataMensaje = array(
            'status' => 'error',
            'code' => 400,
            'message' => 'La caja que intenta restaurar es incorrecta'
          );
        }
      } else {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 400,
          'message' => 'La caja que intenta restaurar no existe'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function eliminaPrmannteCaja(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_caja' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_caja = $request->input('token_caja');
      
      $consultCaja = CajaModelo::join("main_empresas AS emp", "fnzs_catalogos_caja.empresa", "emp.id")
      ->join("main_empresa_usuario AS empusers", "emp.id", "empusers.empresa")
      ->join("teci_usuarios_catalogo AS users", "empusers.usuario", "users.id")
      ->where([
        'fnzs_catalogos_caja.token_caja' => $token_caja,
        'fnzs_catalogos_caja.status' => FALSE,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])->count();

      if ($consultCaja == 1) {
        $consultCajaRepALm = DB::table('in_egr_establecimientos_responsables AS resp')
        ->join("fnzs_catalogos_caja AS caj", "resp.caja", "caj.id")
        ->where("caj.token_caja",$token_caja)->count();

        if ($consultCajaRepALm >= 1) {
          $updateCajaRepons = DB::table('in_egr_establecimientos_responsables AS resp')
            ->join("fnzs_catalogos_caja AS caj", "resp.caja", "caj.id")
            ->where("caj.token_caja",$token_caja)
            ->update(array('resp.caja' => NULL));

          if (!$updateCajaRepons) {
            $dataMensaje = array(
              'status' => 'error',
              'code' => 400,
              'message' => 'La caja que intenta eliminar esta vinculada con algun personal'
            );
          }
        }

        $deleteCaja = DB::table('fnzs_catalogos_caja')->where('token_caja',$token_caja)->limit(1)->delete();

        if ($deleteCaja) {
          $dataMensaje = array(
            'status' => 'success',
            'code' => 200,
            'message' => 'La caja se ha eliminado permanentemente'
          );
        } else {
          $dataMensaje = array(
            'status' => 'error',
            'code' => 400,
            'message' => 'La caja que intenta eliminar es incorrecta'
          );
        }
      } else {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 400,
          'message' => 'La caja que intenta eliminar no existe'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function saldoCajaByToken($token_caja, $empresa){
    $queryMovimientos = MovimientosBancariosModelo::join("main_empresas AS emp", "fnzs_actividad_movimientos.empresa", "=", "emp.id")
    ->join("fnzs_catalogos_caja AS caj_cat", "fnzs_actividad_movimientos.caja", "=", "caj_cat.id")
    ->where([
      "caj_cat.token_caja" => $token_caja,
      "emp.empresa_token" => $empresa
    ])
    ->orderBy('fnzs_actividad_movimientos.fecha_contabilizacion_movimiento', 'ASC')
    ->get();
    $empresaData = DB::table("main_empresas")->where("empresa_token",$empresa)->first();
    $codeMoneda = $empresaData->e_moneda_code;
    $decimalesMoneda = $empresaData->e_moneda_decimales;
    $saldo_total_acumulado = 0;

    foreach ($queryMovimientos as $cMov) {
      $monto_applc = (float)$cMov->monto_aplicado * ($cMov->tipo_cambio_movimiento ? $cMov->tipo_cambio_movimiento : 1);
      $movimiento_debe = $cMov->tipo_movimiento == 'S' ? $monto_applc : 0;
      $movimiento_haber = $cMov->tipo_movimiento == 'R' ? $monto_applc : 0;
      
      if (!is_null($cMov->pago)) {
        $idPagoByMovAcreedor = DB::table("fnzs_catalogo_acreedores_movimientos AS acrMov")
        ->join("fnzs_catalogo_acreedores_movimientos_pagos_vinculados AS ampv", "acrMov.id", "=", "ampv.mov_realizado")
        ->where("ampv.pago_vinculado",$cMov->pago)
        ->exists();

        $idPagoByMovDeudor = DB::table("fnzs_catalogo_deudores_movimientos AS deuMov")
        ->join("fnzs_catalogo_deudores_movimientos_pagos_vinculados AS dmpv", "deuMov.id", "=", "dmpv.mov_realizado")
        ->where("dmpv.pago_vinculado",$cMov->pago)
        ->exists();

        if ($idPagoByMovAcreedor || $idPagoByMovDeudor) {
          continue;
        }
      }
      
      if (!is_null($cMov->acreedor_movimiento)) {
        $movimiento_debe = $cMov->tipo_movimiento == 'R' ? $cMov->monto_aplicado : 0;
        $movimiento_haber = $cMov->tipo_movimiento == 'S' ? $cMov->monto_aplicado : 0;
      }

      $saldo_total_acumulado += ($movimiento_debe - $movimiento_haber);
    }
    return $saldo_total_acumulado;
  }

  /*public function cajaCatGeneralCContableReg(Request $request){
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$usuario) {
      return response()->json(['status' => 'error', 'message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(), [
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
      $JwtAuth = new \App\Helpers\JwtAuth();
      $periodo = $request->input('periodo');

      $listaCajas = DB::table("fnzs_catalogos_caja")
      ->where("status", TRUE)
      ->orderBy("id")
      ->get();
      //->orderBy("empresa") // Ordenar por empresa garantiza iteración limpia

      if ($listaCajas->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron proveedores registrados'
        );
      } else {
        $cCon2Nivel = "1000-001-0000";
        $bd_c_contable = DB::table("cont_cuentas_contables_catalogo")->where("cuenta_clave",$cCon2Nivel)->first();
        $cCon2NivelCode = 1;
        foreach ($listaCajas as $vCaja) {
          $empresaId = $vCaja->empresa;
          $caja_folio = "CAJ-".$JwtAuth->generarFolio($vCaja->no_caja);

          $id_cuenta_contable_caja = DB::table('cont_cuentas_contables_auxiliares_acumulados')
          ->insertGetId([
            'token_cuenta_acumulativa'    => Str::uuid()->toString(),
            'nivel_uno_id'                => $bd_c_contable->nivel_uno_id,
            'nivel_dos_id'                => $bd_c_contable->id,
            'consecutivo_auxiliar'        => $cCon2NivelCode,
            'asses_estado_validacion'     => 'APROBADA',
            'tipo_acumulado'              => "caja",
            'observaciones'               => "cuenta contable para la caja con folio $caja_folio",
            'empresa'                     => $empresaId,
            'evaluado_por'                => 'ADMIN_SISTEMA'
          ]);
          
          DB::table("vhum_empleados_catalogo")
          ->where("id",$vCaja->id)
          ->limit(1)->update([
            "empleado_cuenta_contable" => $id_cuenta_contable_caja
          ]);
        }

        $dataMensaje = array(
          'status' => 'error',
          'code' => 200,
          'message' => 'cuentas contables registradas',
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }*/
}
