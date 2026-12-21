<?php

namespace App\Http\Controllers;

/*header('Access-Control-Allow-Origin: *');
header("Access-Control-Allow-Headers: X-API-KEY, Origin, X-Requested-With, Content-Type, Accept, Access-Control-Request-Method");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
header("Allow: GET, POST, OPTIONS, PUT, DELETE");*/

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Response;
use Illuminate\Support\Str;
use App\Models\PuntoVentaModelo;
use App\Services\EstablecimientoService;
use PDF;
use QRCode;

class FNZS_PuntoVentaController extends Controller{
  protected $establecimientoService;

  public function __construct(EstablecimientoService $establecimientoService) {
    $this->establecimientoService = $establecimientoService;
  }

  public function registroPuntoVentaGral(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'punto_venta_alias' => 'required|string',
      'punto_venta_establecimiento' => 'required|string',
      'punto_venta_responsable' => 'required|string',
      'vinculado_con_fondo_caja' => 'required|boolean',
      'punto_venta_cajas_vinculadas' => 'nullable|array',
      'vinculado_con_cuentas_banc' => 'required|boolean',
      'punto_venta_cuentas_banc_vinculadas' => 'nullable|array',
      'vinculado_con_monederos_electr' => 'required|boolean',
      'punto_venta_monederos_electr_vinculados' => 'nullable|array',
      'vinculado_con_dispositivos' => 'required|boolean',
      'punto_venta_dispositivos_vinculados' => 'nullable|array',
      'punto_venta_observaciones' => 'required|string',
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
      $punto_venta_alias = $request->input('punto_venta_alias');
      $punto_venta_establecimiento = $request->input('punto_venta_establecimiento');
      $punto_venta_responsable = $request->input('punto_venta_responsable');
      $vinculado_con_fondo_caja = $request->input('vinculado_con_fondo_caja');
      $punto_venta_cajas_vinculadas = $request->input('punto_venta_cajas_vinculadas');
      $vinculado_con_cuentas_banc = $request->input('vinculado_con_cuentas_banc');
      $punto_venta_cuentas_banc_vinculadas = $request->input('punto_venta_cuentas_banc_vinculadas');
      $vinculado_con_monederos_electr = $request->input('vinculado_con_monederos_electr');
      $punto_venta_monederos_electr_vinculados = $request->input('punto_venta_monederos_electr_vinculados');
      $vinculado_con_dispositivos = $request->input('vinculado_con_dispositivos');
      $punto_venta_dispositivos_vinculados = $request->input('punto_venta_dispositivos_vinculados');
      $punto_venta_observaciones = $request->input('punto_venta_observaciones');
      
      $okPVentaAlias = isset($punto_venta_alias) && !empty($punto_venta_alias) && preg_match($JwtAuth->filtroAlfaNumerico(), $punto_venta_alias);
      $okPVentaEstablecimiento = isset($punto_venta_establecimiento) && !empty($punto_venta_establecimiento);
      $okPVentaResponsable = isset($punto_venta_responsable) && !empty($punto_venta_responsable);
      $okPVentaObservaciones = isset($punto_venta_observaciones) && !empty($punto_venta_observaciones) && preg_match($JwtAuth->filtroAlfaNumerico(), $punto_venta_observaciones);

      $vEmp = DB::table("main_empresas AS emp")
      ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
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

      if ($okPVentaAlias && $okPVentaEstablecimiento && $okPVentaResponsable && $okPVentaObservaciones) {
        $fecha_sistema = time();
        //return response()->json(["message" => "prueba25","code" => 200,"status" => "error"]);

        $maxFolioPVenta = DB::table('sos_puntodeventa_catalogos')->where('empresa',$vEmp->id)->lockForUpdate()->max('folio_puntodeventa');
        $folioPVenta = $maxFolioPVenta ? $maxFolioPVenta + 1 : 1;
        $folio_pv = 'PVEN-' . $JwtAuth->generarFolio($folioPVenta);

        $id_estab = DB::table("in_egr_establecimientos_catalogo")->where('token_establecimiento',$punto_venta_establecimiento)->value('id');
        $id_responsable_asignado = DB::table("vhum_empleados_catalogo")->where('empleado_token',$punto_venta_responsable)->value('id');

        $creaPV = new PuntoVentaModelo();
        $creaPV->token_puntodeventa = Str::uuid()->toString();
        $creaPV->modulo_aplica = 'finanzas';
        $creaPV->fecha_registro_pv = $fecha_sistema;
        $creaPV->folio_puntodeventa = $folioPVenta;
        //folio_puntodeventa 	post_folio 	temp_folio 	authorized 	authorized_fecha 	authorized_by 	
        $creaPV->pv_alias = $JwtAuth->encriptar($punto_venta_alias);
        $creaPV->pv_establecimiento = $id_estab;
        $creaPV->pv_responsable_asignado = $id_responsable_asignado;
        $creaPV->pv_observaciones = $JwtAuth->encriptar($punto_venta_observaciones);
        $creaPV->status_pv = TRUE;
        $creaPV->empresa = $vEmp->id;
        $saveNewPV = $creaPV->save();

        if (!$saveNewPV) {
          $dataMensaje = array(
            "status" => "error",
            "code" => 200,
            "message" => "Error en registro de punto de venta, por favor verifique su información o comuniquese a soporte"
          );
        }
        $id_punto_venta = $creaPV->id;

        if ($vinculado_con_fondo_caja) {
          foreach ($punto_venta_cajas_vinculadas as $nCajVinc) {
            $token_caja = $nCajVinc['token_caja'];  
            $id_caja = DB::table("fnzs_catalogos_caja")->where('token_caja',$token_caja)->value('id'); 
  
            DB::table("sos_puntodeventa_cajas_vinculadas")->insert([
              "punto_de_venta_vinculado" => $id_punto_venta,
              "caja_vinculada"           => $id_caja
            ]);
          }
        }

        if ($vinculado_con_cuentas_banc) {
          foreach ($punto_venta_cuentas_banc_vinculadas as $nCBankVinc) {
            $token_cuenta = $nCBankVinc['token_cuenta'];  
            $id_cuenta = DB::table("fnzs_catalogos_cuentas")->where('token_cuenta',$token_cuenta)->value('id'); 
  
            DB::table("sos_puntodeventa_cuentas_bancarias_vinculadas")->insert([
              "punto_de_venta_vinculado"   => $id_punto_venta,
              "cuenta_bancaria_vinculada"  => $id_cuenta
            ]);
          }
        }

        if ($vinculado_con_monederos_electr) {
          foreach ($punto_venta_monederos_electr_vinculados as $nMonedVinc) {
            $token_cuentaMon = $nMonedVinc['token_cuentaMon'];  
            $id_cuentaMon = DB::table("fnzs_catalogos_cuentas_monedero")->where('token_cuentamonedero',$token_cuentaMon)->value('id'); 
  
            DB::table("sos_puntodeventa_monederos_vinculados")->insert([
              "punto_de_venta_vinculado"       => $id_punto_venta,
              "monedero_electronico_vinculado" => $id_cuentaMon
            ]);
          }
        }

        if ($vinculado_con_dispositivos) {
          foreach ($punto_venta_dispositivos_vinculados as $nDeviceVinc) {
            $token_dispositivo = $nDeviceVinc['token_dispositivos'];
            $id_dispositivo = DB::table("teci_dispositivos")->where('token_dispositivos',$token_dispositivo)->value('id'); 
  
            DB::table("sos_puntodeventa_dispositivos_vinculados")->insert([
              "punto_de_venta_vinculado" => $id_punto_venta,
              "dispositivo_vinculado"    => $id_dispositivo
            ]);
          }
        }
        
        $dataMensaje = array(
          "status" => "success",
          "code" => 200,
          "message" => "Este punto de venta ha sido registrado satisfactoriamente con el folio " . $folio_pv
        );
      } else {
        $mensaje_error = "";
        if (!$okPVentaAlias) $mensaje_error = "Error en alias de punto de venta, por favor verifique su información o comuniquese a soporte";
        if (!$okPVentaEstablecimiento) $mensaje_error = "Error en nombre de punto de venta, por favor verifique su información o comuniquese a soporte";
        if (!$okPVentaResponsable) $mensaje_error = "Error en responsable de punto de venta, por favor verifique su información o comuniquese a soporte";
        if (!$okPVentaObservaciones) $mensaje_error = "Error en observaciones de punto de venta, por favor verifique su información o comuniquese a soporte";
        $dataMensaje = array(
          "status" => "error",
          "code" => 200,
          "message" => $mensaje_error
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function puntoVentaGralCatalogo(Request $request){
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
      
      $queryPuntoVenta = PuntoVentaModelo::join('in_egr_establecimientos_catalogo AS estabCat', 'sos_puntodeventa_catalogos.pv_establecimiento', 'estabCat.id')
      ->join('vhum_empleados_catalogo AS trab', 'sos_puntodeventa_catalogos.pv_responsable_asignado', 'trab.id')
      ->join('sos_personas AS people', 'trab.empleado_name', 'people.id')
      ->join('main_empresas AS emp', 'sos_puntodeventa_catalogos.empresa', 'emp.id')
      ->when($periodo != 'all_partidas', function ($query) use ($fechaInicio, $fechaFin) {
        return $query->whereBetween("sos_puntodeventa_catalogos.fecha_registro_pv", [$fechaInicio, $fechaFin]);
      })
      ->where([
        'sos_puntodeventa_catalogos.status_pv' => TRUE, 
        'modulo_aplica' => 'finanzas',
        'emp.empresa_token' => $empresa
      ])
      ->select(
        //puntos de venta
        'sos_puntodeventa_catalogos.token_puntodeventa',
        'sos_puntodeventa_catalogos.folio_puntodeventa',
        'sos_puntodeventa_catalogos.fecha_registro_pv',
        'sos_puntodeventa_catalogos.pv_alias',
        'sos_puntodeventa_catalogos.pv_observaciones',
        //establecimientos
        'estabCat.token_establecimiento',
        'estabCat.folio_establecimiento',
        'estabCat.post_folio',
        'estabCat.alias_establecimiento',
        //reponsable
        'trab.empleado_token',
        'trab.folio_pers',
        'trab.post_folio_pers',
        'people.paterno',
        'people.materno',
        'people.nombre'
      )
      ->get();

      if ($queryPuntoVenta->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron puntos de venta registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $puntoVentaList = [];
          
        foreach ($queryPuntoVenta as $vPV) {
          $pv_direccion_folio = 'ESTAB-'.$JwtAuth->generarFolio($vPV->folio_establecimiento).(!is_null($vPV->post_folio) ? '-'.$vPV->post_folio : '');
          $pv_direccion_alias = $JwtAuth->desencriptar($vPV->alias_establecimiento);
          
          $pv_responsable_folio = 'TRAB-'.$JwtAuth->generarFolio($vPV->folio_pers).(!is_null($vPV->post_folio_pers) ? '-'.$vPV->post_folio_pers : '');
          $pv_responsable_nombre = ucwords($JwtAuth->desencriptar($vPV->paterno)). " " .ucwords($JwtAuth->desencriptar($vPV->materno)). " " .ucwords($JwtAuth->desencriptar($vPV->nombre));

          $puntoVentaList[] = [
            "token_puntodeventa" => $vPV->token_puntodeventa,
            "folio_puntodeventa" => "PVEN-" . $JwtAuth->generarFolio($vPV->folio_puntodeventa),
            "fecha_registro" => $JwtAuth->mostrarUnixAFechaMexico($vPV->fecha_registro_pv),
            "pv_alias" => $JwtAuth->desencriptar($vPV->pv_alias),

            "pv_direccion_token" => $vPV->token_establecimiento,
            "pv_direccion_alias" => "$pv_direccion_folio $pv_direccion_alias",

            "pv_responsable_token" => $vPV->empleado_token,
            "pv_responsable_nombre" => "$pv_responsable_folio $pv_responsable_nombre",
            
            "pv_observaciones" => $JwtAuth->desencriptar($vPV->pv_observaciones),
            "pv_autorizado" => false
          ];
        }

        $dataMensaje = array(
          "status" => "success",
          "code" => 200,
          "catalogo" => $puntoVentaList,
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  private function cajasEach($queryCaja,$JwtAuth){
    $listaCajas = [];
    foreach ($queryCaja as $resCaja) {
      $caja_folio = "CAJ-".$JwtAuth->generarFolio($resCaja->no_caja);
      $caja_alias = $JwtAuth->desencriptar($resCaja->alias_caja);

      $listaCajas[] = [
        "token_caja" => $resCaja->token_caja,
        "caja_folio" => $caja_folio,
        "caja_alias" => $caja_alias,
      ];
    }
    return $listaCajas;
  }

  private function cuentaBanckEach($queryCuentaBancaria,$JwtAuth){
    $listaCuentas = [];
    foreach ($queryCuentaBancaria as $vCuent) {
      $folio_cuenta = 'CUENT-'.$JwtAuth->generarFolio($vCuent->folio_cuenta);
      //$banco_nombre_comercial = $vCuent->nombre_comercial;
      $cuenta_descifrada = $JwtAuth->decryptBankAccount($vCuent->cuenta);
      $cuenta_descifrada_substr = substr($cuenta_descifrada, -4);

      $banco_vinculado = $JwtAuth->getBancosAPI($vCuent->banco_vinculado_clave);
      $banco_vinculado_clave = $banco_vinculado ? $banco_vinculado->clave : '';
      $banco_vinculado_nombre_comercial = $banco_vinculado ? $banco_vinculado->nombre_comercial : '';
      
      $listaCuentas[] = [
        "token_cuenta" => $vCuent->token_cuenta,
        "folio_cuenta" => $folio_cuenta,
        "cuenta_bancaria" => "**** **** **** $cuenta_descifrada_substr",
        "cuenta_view" => false,
        "cuenta_time" => 0,
        "vigencia" => date('m-Y', $vCuent->vigencia),
        "egresos" => $vCuent->egresos ? true : false,
        "ingresos" => $vCuent->ingresos ? true : false,
        "v_humano" => $vCuent->v_humano ? true : false,
        //bancos
        "banco_clave" => $banco_vinculado_clave,//$vCuent->clave,
        "banco_nombre_comercial" => $banco_vinculado_nombre_comercial,//$banco_nombre_comercial,
        "cuenta_moneda" => $vCuent->moneda
      ];
    }

    return $listaCuentas;
  }

  public function cuentaMonederoEach($queryMonederos,$JwtAuth){
    $listaMonedero = [];
    
    foreach ($queryMonederos as $vMoned) {
      $folio_cuenta = "CUENTM-" . $JwtAuth->generarFolio($vMoned->folio_cuentmon);
      $cuenta_descifrada_substr = substr(substr($JwtAuth->decryptBankAccount($vMoned->cuenta), -4), -4);

      $listaMonedero[] = [
        "folio_cuenta" => $folio_cuenta,
        "token_cuentaMon" => $vMoned->token_cuentamonedero,
        "cuenta_monedero" => "**** **** **** $cuenta_descifrada_substr",
        "egresos" => $vMoned->egresos ? true : false,
        "ingresos" => $vMoned->ingresos ? true : false,
        "v_humano" => $vMoned->v_humano ? true : false,
        "plataforma_electronica" => $JwtAuth->desencriptar($vMoned->plataforma_electronica),
        "aplicable_disabled" => true,
        "select_for_pagos" => false,
        //"disponible" => $vSal->disponible ? true : false,
        "monto_aplicar" => 0,
        "_filtro_busqueda" => "$folio_cuenta **** **** **** $cuenta_descifrada_substr",
      ];
    }

    return $listaMonedero;
  }
  
  public function listaDispositivosVig($queryDispositivos,$JwtAuth){
    $listaDispositivos = [];
    foreach ($queryDispositivos as $resDispositivo) {
      $tipoDispositivo = DB::table("teci_dispositivos AS disp")
      ->join("teci_tipo_dispositivo AS tip","disp.tipo_dispositivo","tip.id")
      ->where('disp.token_dispositivos',$resDispositivo->token_dispositivos)->value("tip.tipo");

      $listaDispositivos[] = [
        "token_dispositivos" => $resDispositivo->token_dispositivos,
        "folio" => "DISP-".$JwtAuth->generarFolio($resDispositivo->folio_dispositivo),
        "alias" => $JwtAuth->desencriptar($resDispositivo->alias),
        "tipo" => $tipoDispositivo,
      ];
    }

    return $listaDispositivos; 
  }

  public function requestValidacionPventa(Request $request){
    $JwtAuth = new \JwtAuth();
    $jsonUser = $request->input('json');
    $parametros = json_decode($jsonUser);
    $parametrosArray = json_decode($jsonUser, true);
    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        "user_token" => "required|string",
        "token_puntodeventa" => "required|string",
      ]);

      if ($validate->fails()) {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 200,
          'message' => 'La infomación que ha intantado registrar es invalida',
          'errors' => $validate->errors()
        );
      } else {
        $usuario = $JwtAuth->checkToken($parametrosArray["user_token"], true);
        $token_puntodeventa = $parametrosArray["token_puntodeventa"];
        $observaciones = "permiso de prueba";

        if (isset($token_puntodeventa) && !empty($token_puntodeventa)) {
          $queryPV = PuntoVentaModelo::join('main_empresas AS emp', 'sos_puntodeventa_catalogos.empresa', 'emp.id')
            ->where(['sos_puntodeventa_catalogos.token_puntodeventa' => $token_puntodeventa, 'sos_puntodeventa_catalogos.status_pv' => TRUE, 'emp.empresa_token' => $usuario->empresa_token])->get();

          foreach ($queryPV as $vPv) {
            $pv_folio = "PVEN-" . $JwtAuth->generarFolio($vPv->folio_puntodeventa);

            $select_id_pv = DB::select("SELECT id FROM sos_puntodeventa_catalogos WHERE token_puntodeventa = ?", [$vPv->token_puntodeventa]);

            $select_empresa = DB::select("SELECT emp.id,people.abrev_nombre FROM sos_personas AS people JOIN main_empresas AS emp 
                            WHERE people.id = emp.persona AND emp.empresa_token = ?", [$usuario->empresa_token]);

            $select_usuario = DB::select("SELECT users.id,people.paterno,people.materno,people.nombre FROM sos_personas AS people 
                            JOIN vhum_empleados_catalogo AS pers JOIN teci_usuarios_catalogo AS users WHERE people.id = pers.empleado_name AND pers.id = users.empleado 
                            AND users.usuario_token = ?", [$usuario->user_token]);

            $nombre_user = $JwtAuth->desencriptarNombres(end($select_usuario)->paterno, end($select_usuario)->materno, end($select_usuario)->nombre);
            $folioSistema = DB::select("SELECT max(soli_auth.folio_puntodeventa_soli_auth) AS folio_permiso FROM sos_puntodeventa_soli_auth AS soli_auth 
                            JOIN main_empresas AS emp WHERE soli_auth.user_emp = emp.id AND emp.empresa_token = ?", [$usuario->empresa_token]);

            if (count($folioSistema) == 0) {
              $sql_folio = 1;
            } else {
              $sql_folio = end($folioSistema)->folio_permiso + 1;
            }

            $token_auth = $JwtAuth->encriptarToken(time(), end($select_empresa)->id . end($select_usuario)->id . $observaciones . time() - 500);

            $insertSoliPerm = DB::table("sos_puntodeventa_soli_auth")
              ->insert(
                array(
                  "token_puntodeventa_soli_auth" => $token_auth,
                  "folio_puntodeventa_soli_auth" => $sql_folio,
                  "fecha_puntodeventa_soli_auth" => time(),
                  "user_emp" => end($select_empresa)->id,
                  "user_user" => end($select_usuario)->id,
                  "puntodeventa" => end($select_id_pv)->id,
                  "observaciones" => $JwtAuth->encriptar($observaciones),
                  "receptor" => 3,
                  "solicitud_pv_status" => TRUE,
                )
              );

            if ($insertSoliPerm) {
              $titulo_ = "Validación de punto de venta";
              $mensaje_user = "El usuario " . $nombre_user . " de la empresa " . end($select_empresa)->abrev_nombre . " ha solicitado validación para el punto de venta con el folio " . $pv_folio;

              $receptorMovil = DB::select("SELECT device.dispositivo_token FROM teci_usuarios_dispositivos AS device JOIN teci_usuarios_catalogo AS users
                                WHERE device.dispositivo_tipo = 'movil' AND device.usuario = users.id AND users.usuario_token = ?", ["ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4TjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4TjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4TY3ODEyMzQ1Njc4TjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4TjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMWXJpMDJObHVlL1pYSS81RCttUk5SUGx6UWl1NjEvVG1YSlR1Y1puYWk5RFk1T3d3VjFMRExZN3hOTlBxcGE0U3p1ZUM2UTRHVWp4UkFuR241aUxKbHdLU1JLZmFMeXpvK1p3WmZRemkyendCZGY1M0UwM0h2OGhyclRDMytMMnJRRENUUXB4RlRpOWpZeEVpYVR6Nis4b01VaXV0WHpVZ3JzWGg1Q3pGa3lzY0E1VGE2MzM2TjdGU1U0azMvMXFwTVM3YmJMM3p3QTdvYlAxQ3FjUDJVWlRyd09xYWJhUFBLRm1BdXpaVVpXc1Z0UUcxVWtJNDVVTjBjcE1Lb2hIRGpMT2NjY"]);

              if (count($receptorMovil) > 0) {
                foreach ($receptorMovil as $devMov) {
                  //echo $devMov->dispositivo_token;
                  $JwtAuth->notificacionPushDevices($devMov->dispositivo_token, $titulo_, $mensaje_user);
                }
              }

              $receptorWeb = DB::table("teci_usuarios_dispositivos AS device")
                ->join("teci_usuarios_catalogo AS users", "device.usuario", "=", "users.id")
                ->where(["device.dispositivo_tipo" => "web", "users.usuario_token" => "ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4TjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4TjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4TY3ODEyMzQ1Njc4TjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4TjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMWXJpMDJObHVlL1pYSS81RCttUk5SUGx6UWl1NjEvVG1YSlR1Y1puYWk5RFk1T3d3VjFMRExZN3hOTlBxcGE0U3p1ZUM2UTRHVWp4UkFuR241aUxKbHdLU1JLZmFMeXpvK1p3WmZRemkyendCZGY1M0UwM0h2OGhyclRDMytMMnJRRENUUXB4RlRpOWpZeEVpYVR6Nis4b01VaXV0WHpVZ3JzWGg1Q3pGa3lzY0E1VGE2MzM2TjdGU1U0azMvMXFwTVM3YmJMM3p3QTdvYlAxQ3FjUDJVWlRyd09xYWJhUFBLRm1BdXpaVVpXc1Z0UUcxVWtJNDVVTjBjcE1Lb2hIRGpMT2NjY"])->get();

              if (count($receptorWeb) > 0) {
                foreach ($receptorWeb as $devWeb) {
                  //echo $devWeb->dispositivo_token;
                  $JwtAuth->notificacionPushDevices($devWeb->dispositivo_token, $titulo_, $mensaje_user);
                }
              }

              $dataMensaje = array(
                "status" => "success",
                "code" => 200,
                "message" => "Solicitud de permiso generada con el folio PERM-" . $JwtAuth->generarFolio($sql_folio),
              );
            } else {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "Solicitud de permiso no registrada, intentelo nuevamente o comuniquese a soporte",
              );
            }
          }
        } else {
          $dataMensaje = array(
            "status" => "error",
            "code" => 200,
            "message" => "Error en punto de venta registrado, por favor verifique su información o comuniquese a soporte"
          );
        }
      }
    } else {
      $dataMensaje = array(
        'status' => 'error',
        'code' => 200,
        'message' => 'La informacion que intenta registrar no es valida'
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function validacionProcesoPventa(Request $request){
    $JwtAuth = new \JwtAuth();
    $jsonUser = $request->input('json');
    $parametros = json_decode($jsonUser);
    $parametrosArray = json_decode($jsonUser, true);
    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        "user_token" => "required|string",
        "token_puntodeventa" => "required|string",
      ]);

      if ($validate->fails()) {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 200,
          'message' => 'La infomación que ha intantado registrar es invalida',
          'errors' => $validate->errors()
        );
      } else {
        $usuario = $JwtAuth->checkToken($parametrosArray["user_token"], true);
        $token_puntodeventa = $parametrosArray["token_puntodeventa"];
        $observaciones = "permiso de prueba";

        if (isset($token_puntodeventa) && !empty($token_puntodeventa)) {
          $queryPV = PuntoVentaModelo::join('main_empresas AS emp', 'sos_puntodeventa_catalogos.empresa', 'emp.id')
            ->where(['sos_puntodeventa_catalogos.token_puntodeventa' => $token_puntodeventa, 'sos_puntodeventa_catalogos.status_pv' => TRUE, 'emp.empresa_token' => $usuario->empresa_token])->get();

          foreach ($queryPV as $vPv) {
            $pv_folio = "PVEN-" . $JwtAuth->generarFolio($vPv->folio_puntodeventa);

            $select_id_pv = DB::select("SELECT id FROM sos_puntodeventa_catalogos WHERE token_puntodeventa = ?", [$vPv->token_puntodeventa]);

            $select_empresa = DB::select("SELECT emp.id,people.abrev_nombre FROM sos_personas AS people JOIN main_empresas AS emp 
                            WHERE people.id = emp.persona AND emp.empresa_token = ?", [$usuario->empresa_token]);

            $select_usuario = DB::select("SELECT users.id,people.paterno,people.materno,people.nombre FROM sos_personas AS people 
                            JOIN vhum_empleados_catalogo AS pers JOIN teci_usuarios_catalogo AS users WHERE people.id = pers.empleado_name AND pers.id = users.empleado 
                            AND users.usuario_token = ?", [$usuario->user_token]);

            $nombre_user = $JwtAuth->desencriptarNombres(end($select_usuario)->paterno, end($select_usuario)->materno, end($select_usuario)->nombre);

            $folioSistema = DB::select("SELECT fold.folder+1 AS folio,post_folder
                            FROM sos_last_folders AS fold JOIN main_empresas AS emp
                            WHERE fold.fnzs_puntodeventa = TRUE AND fold.empresa = emp.id 
                            AND emp.empresa_token = ?", [$usuario->empresa_token]);

            if (count($folioSistema) == 1) {
              if ($folioSistema[0]->folio == 1000000000) {
                $post_folio_db = DB::select("SELECT post_folio FROM sos_puntodeventa_catalogos WHERE id = (SELECT Max(pv.id) FROM sos_puntodeventa_catalogos AS pv 
                                    JOIN main_empresas AS emp WHERE pv.empresa = emp.id AND emp.empresa_token = ?)", [$usuario->empresa_token]);

                $post_folio = $JwtAuth->generarPostFolio($post_folio_db[0]->post_folio);
                $folio_nuevo = 1;
              } else {
                $post_folio = NULL;
                $folio_nuevo = $folioSistema[0]->folio;
              }
            } else {
              $post_folio = NULL;
              $folio_nuevo = 1;
            }

            $new_pv_folio = 'PVEN-' . ($post_folio == NULL ? $JwtAuth->generarFolio($folio_nuevo) : $JwtAuth->generarFolio($folio_nuevo) . '-' . $post_folio);

            $pvAuth = PuntoVentaModelo::find(1);
            $pvAuth->where("token_puntodeventa", $vPv->token_puntodeventa)->update([
              "folio_puntodeventa" => $folio_nuevo,
              "post_folio" => $post_folio,
              "authorized" => TRUE,
              "authorized_fecha" => time(),
              "authorized_by" => end($select_usuario)->id,
            ]);

            if ($pvAuth) {
              $soliValidate = DB::table("sos_puntodeventa_catalogos AS pv")
                ->join("sos_puntodeventa_soli_auth AS soli_auth", "pv.id", "=", "soli_auth.puntodeventa")
                ->join("teci_usuarios_catalogo AS users", "soli_auth.user_user", "=", "users.id")
                ->join("teci_usuarios_dispositivos AS device", "users.id", "=", "device.usuario")
                ->where(["soli_auth.soli_aprobada" => FALSE, "pv.token_puntodeventa" => $vPv->token_puntodeventa])->get();

              if (count($soliValidate) > 0) {
                $titulo_ = "Validación de punto de venta";
                $mensaje_user = "El punto de venta con folio temporal " . $pv_folio . " ha sido validado con el folio " . $new_pv_folio;
                foreach ($soliValidate as $mSoli) {

                  $soliValidAprob = DB::table("sos_puntodeventa_soli_auth")
                    ->where(["token_puntodeventa_soli_auth" => $mSoli->token_puntodeventa_soli_auth])
                    ->limit(1)->update(array("soli_aprobada" => TRUE));

                  if ($mSoli->dispositivo_tipo == "movil") {
                    $JwtAuth->notificacionPushDevices($mSoli->dispositivo_token, $titulo_, $mensaje_user);
                  }

                  if ($mSoli->dispositivo_tipo == "web") {
                    $JwtAuth->notificacionPushDevices($mSoli->dispositivo_token, $titulo_, $mensaje_user);
                  }
                }
              }
              if (count($folioSistema) == 0) {
                $insertSistema = DB::table("sos_last_folders")
                  ->insert(array("fnzs_puntodeventa" => TRUE, "folder" => 1, "post_folder" => $post_folio, "empresa" => $select_empresa[0]->id));
              } else {
                $regFolder = DB::table("sos_last_folders AS lastf")->join("main_empresas AS emp", "lastf.empresa", "=", "emp.id")
                  ->where(["lastf.fnzs_puntodeventa" => TRUE, "emp.empresa_token" => $usuario->empresa_token])
                  ->limit(1)->update(array("lastf.folder" => $folio_nuevo, "lastf.post_folder" => $post_folio));
              }

              $dataMensaje = array(
                "status" => "success",
                "code" => 200,
                "message" => "Punto de venta validado con el folio " . $new_pv_folio,
              );
            } else {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "Solicitud de permiso no registrada, intentelo nuevamente o comuniquese a soporte",
              );
            }
          }
        } else {
          $dataMensaje = array(
            "status" => "error",
            "code" => 200,
            "message" => "Error en punto de venta registrado, por favor verifique su información o comuniquese a soporte"
          );
        }
      }
    } else {
      $dataMensaje = array(
        'status' => 'error',
        'code' => 200,
        'message' => 'La informacion que intenta registrar no es valida'
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function puntoVentaDetalle(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_puntodeventa' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_puntodeventa = $request->input('token_puntodeventa');
      //DB::table("fnzs_catalogos_caja")->
      $infoPuntoVenta = PuntoVentaModelo::join('in_egr_establecimientos_catalogo AS estabCat', 'sos_puntodeventa_catalogos.pv_establecimiento', 'estabCat.id')
      ->join('vhum_empleados_catalogo AS trab', 'sos_puntodeventa_catalogos.pv_responsable_asignado', 'trab.id')
      ->join('sos_personas AS people', 'trab.empleado_name', 'people.id')
      ->join('main_empresas AS emp', 'sos_puntodeventa_catalogos.empresa', 'emp.id')
      ->where([
        'sos_puntodeventa_catalogos.token_puntodeventa' => $token_puntodeventa,
        'sos_puntodeventa_catalogos.status_pv' => TRUE, 
        'modulo_aplica' => 'finanzas',
        'emp.empresa_token' => $empresa
      ])
      ->select(
        'sos_puntodeventa_catalogos.id AS id_puntodeventa',
        //puntos de venta
        'sos_puntodeventa_catalogos.token_puntodeventa',
        'sos_puntodeventa_catalogos.folio_puntodeventa',
        'sos_puntodeventa_catalogos.fecha_registro_pv',
        'sos_puntodeventa_catalogos.pv_alias',
        'sos_puntodeventa_catalogos.pv_observaciones',
        //establecimientos
        'estabCat.token_establecimiento',
        'estabCat.folio_establecimiento',
        'estabCat.post_folio',
        'estabCat.alias_establecimiento',
        //reponsable
        'trab.empleado_token',
        'trab.folio_pers',
        'trab.post_folio_pers',
        'people.paterno',
        'people.materno',
        'people.nombre'
      )
      ->first();

      if (!$infoPuntoVenta) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron puntos de venta registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $id_puntodeventa = $infoPuntoVenta->id_puntodeventa;
        $puntoVentaList = [];

        $pv_direccion_folio = 'ESTAB-'.$JwtAuth->generarFolio($infoPuntoVenta->folio_establecimiento).(!is_null($infoPuntoVenta->post_folio) ? '-'.$infoPuntoVenta->post_folio : '');
        $pv_direccion_alias = $JwtAuth->desencriptar($infoPuntoVenta->alias_establecimiento);
        
        $pv_responsable_folio = 'TRAB-'.$JwtAuth->generarFolio($infoPuntoVenta->folio_pers).(!is_null($infoPuntoVenta->post_folio_pers) ? '-'.$infoPuntoVenta->post_folio_pers : '');
        $pv_responsable_nombre = ucwords($JwtAuth->desencriptar($infoPuntoVenta->paterno)). " " .ucwords($JwtAuth->desencriptar($infoPuntoVenta->materno)). " " .ucwords($JwtAuth->desencriptar($infoPuntoVenta->nombre));

        $vinculado_con_fondo_caja = false;
        $cajas_vinculadas = [];
        $queryCaja = DB::table("fnzs_catalogos_caja AS cja")
        ->join("sos_puntodeventa_cajas_vinculadas AS cjaVinc", "cja.id", "cjaVinc.caja_vinculada")
        ->join("in_egr_establecimientos_catalogo AS alm", "cja.almacen", "alm.id")
        ->join("main_empresas AS emp", "cja.empresa", "emp.id")
        ->join("main_empresa_usuario AS empusers", "emp.id", "empusers.empresa")
        ->join("teci_usuarios_catalogo AS users", "empusers.usuario", "users.id")
        ->where([
          "cja.status" => TRUE,
          "cjaVinc.punto_de_venta_vinculado" => $id_puntodeventa,
          "emp.empresa_token" => $empresa,
          "users.usuario_token" => $usuario
        ])
        ->orderby('cja.id', 'desc')
        ->get();

        if ($queryCaja->isNotEmpty()) {
          $vinculado_con_fondo_caja = true;
          $cajas_vinculadas = $this->cajasEach($queryCaja,$JwtAuth);
        }
        
        $vinculado_con_cuentas_banc = false;
        $cuentas_banc_vinculadas = [];
        $queryCuentaBancaria = DB::table("fnzs_catalogos_cuentas AS cBank")
        ->join("sos_puntodeventa_cuentas_bancarias_vinculadas AS ctaBVinc", "cBank.id", "ctaBVinc.cuenta_bancaria_vinculada")
        ->join("main_empresas AS emp", "cBank.empresa", "emp.id")
        ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
        ->where([
          'cBank.status' => TRUE,
          "ctaBVinc.punto_de_venta_vinculado" => $id_puntodeventa,
          'emp.empresa_token' => $empresa,
          'users.usuario_token' => $usuario
        ])
        ->orderBy('cBank.id', 'DESC')
        ->get();
        if ($queryCuentaBancaria->isNotEmpty()) {
          $vinculado_con_cuentas_banc = true;
          $cuentas_banc_vinculadas = $this->cuentaBanckEach($queryCuentaBancaria,$JwtAuth);
        }

        $vinculado_con_monederos_electr = false;
        $monederos_electr_vinculados = [];
        $queryMonederos = DB::table("fnzs_catalogos_cuentas_monedero AS monedElect")
        ->join("sos_puntodeventa_monederos_vinculados AS monedVinc", "monedElect.id", "monedVinc.monedero_electronico_vinculado")
        ->join("main_empresas AS emp", "monedElect.empresa", "emp.id")
        ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
        ->where([
          'monedElect.status' => TRUE,
          "monedVinc.punto_de_venta_vinculado" => $id_puntodeventa,
          'emp.empresa_token' => $empresa,
          'users.usuario_token' => $usuario
        ])
        ->orderBy('monedElect.id', 'DESC')
        ->get();
        if ($queryMonederos->isNotEmpty()) {
          $vinculado_con_monederos_electr = true;
          $monederos_electr_vinculados = $this->cuentaMonederoEach($queryMonederos,$JwtAuth);
        }

        $vinculado_con_dispositivos = false;
        $dispositivos_vinculados = [];
        $queryDispositivos = DB::table("teci_dispositivos AS device")
        ->join("sos_puntodeventa_dispositivos_vinculados AS vincDevice","device.id","vincDevice.dispositivo_vinculado")
        ->join("main_empresas AS emp","device.empresa","emp.id")
        ->join("main_empresa_usuario AS empuser","emp.id","empuser.empresa")
        ->join("teci_usuarios_catalogo AS users","empuser.usuario","users.id")
        ->where([
          'device.status' => TRUE,
          "vincDevice.punto_de_venta_vinculado" => $id_puntodeventa,
          'emp.empresa_token' => $empresa,
          'users.usuario_token' => $usuario
        ])
        ->get();
        if ($queryDispositivos->isNotEmpty()) {
          $vinculado_con_dispositivos = true;
          $dispositivos_vinculados = $this->listaDispositivosVig($queryDispositivos,$JwtAuth);
        }

        $puntoVentaList[] = [
          "token_puntodeventa" => $infoPuntoVenta->token_puntodeventa,
          "folio_puntodeventa" => "PVEN-" . $JwtAuth->generarFolio($infoPuntoVenta->folio_puntodeventa),
          "fecha_registro" => $JwtAuth->mostrarUnixAFechaMexico($infoPuntoVenta->fecha_registro_pv),
          "pv_alias" => $JwtAuth->desencriptar($infoPuntoVenta->pv_alias),

          "pv_direccion_token" => $infoPuntoVenta->token_establecimiento,
          "pv_direccion_alias" => $pv_direccion_alias,
          "pv_direccion_complete" => "$pv_direccion_folio $pv_direccion_alias",

          "pv_responsable_token" => $infoPuntoVenta->empleado_token,
          "pv_responsable_nombre" => $pv_responsable_nombre,
          "pv_responsable_complete" => "$pv_responsable_folio $pv_responsable_nombre",

          "vinculado_con_fondo_caja" => $vinculado_con_fondo_caja,
          "cajas_vinculadas" => $cajas_vinculadas,
          
          "vinculado_con_cuentas_banc" => $vinculado_con_cuentas_banc,
          "cuentas_banc_vinculadas" => $cuentas_banc_vinculadas,
          
          "vinculado_con_monederos_electr" => $vinculado_con_monederos_electr,
          "monederos_electr_vinculados" => $monederos_electr_vinculados,
          
          "vinculado_con_dispositivos" => $vinculado_con_dispositivos,
          "dispositivos_vinculados" => $dispositivos_vinculados,

          "pv_observaciones" => $JwtAuth->desencriptar($infoPuntoVenta->pv_observaciones),
        ];

        $dataMensaje = array(
          "status" => "success",
          "code" => 200,
          "puntoVenta" => $puntoVentaList,
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function miPuntoVenta(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }
    
    $infoPuntoVenta = PuntoVentaModelo::join('in_egr_establecimientos_catalogo AS estabCat', 'sos_puntodeventa_catalogos.pv_establecimiento', 'estabCat.id')
    ->join('vhum_empleados_catalogo AS trab', 'sos_puntodeventa_catalogos.pv_responsable_asignado', 'trab.id')
    ->join('sos_personas AS people', 'trab.empleado_name', 'people.id')
    ->join('teci_usuarios_catalogo AS users', 'trab.id', 'users.empleado')
    ->join('main_empresas AS emp', 'sos_puntodeventa_catalogos.empresa', 'emp.id')
    ->where([
      //'sos_puntodeventa_catalogos.token_puntodeventa' => $token_puntodeventa,
      'sos_puntodeventa_catalogos.status_pv' => TRUE, 
      'modulo_aplica' => 'finanzas',
      'emp.empresa_token' => $empresa,
      'users.usuario_token' => $usuario
    ])
    ->select(
      'sos_puntodeventa_catalogos.id AS id_puntodeventa',
      //puntos de venta
      'sos_puntodeventa_catalogos.token_puntodeventa',
      'sos_puntodeventa_catalogos.folio_puntodeventa',
      'sos_puntodeventa_catalogos.fecha_registro_pv',
      'sos_puntodeventa_catalogos.pv_alias',
      'sos_puntodeventa_catalogos.pv_observaciones',
      //establecimientos
      'estabCat.id AS id_establecimiento',
      'estabCat.token_establecimiento',
      'estabCat.folio_establecimiento',
      'estabCat.post_folio',
      'estabCat.alias_establecimiento',
      //reponsable
      'trab.empleado_token',
      'trab.folio_pers',
      'trab.post_folio_pers',
      'people.paterno',
      'people.materno',
      'people.nombre'
    )
    ->first();

    if (!$infoPuntoVenta) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron puntos de venta registrados'
      );
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $id_puntodeventa = $infoPuntoVenta->id_puntodeventa;

      $pv_direccion_folio = 'ESTAB-'.$JwtAuth->generarFolio($infoPuntoVenta->folio_establecimiento).(!is_null($infoPuntoVenta->post_folio) ? '-'.$infoPuntoVenta->post_folio : '');
      $pv_direccion_alias = $JwtAuth->desencriptar($infoPuntoVenta->alias_establecimiento);
      $pv_direccion_ubicacion = $this->establecimientoService->getEstabDirCompleta($infoPuntoVenta->id_establecimiento,$JwtAuth);
      
      $pv_responsable_folio = 'TRAB-'.$JwtAuth->generarFolio($infoPuntoVenta->folio_pers).(!is_null($infoPuntoVenta->post_folio_pers) ? '-'.$infoPuntoVenta->post_folio_pers : '');
      $pv_responsable_nombre = ucwords($JwtAuth->desencriptar($infoPuntoVenta->paterno)). " " .ucwords($JwtAuth->desencriptar($infoPuntoVenta->materno)). " " .ucwords($JwtAuth->desencriptar($infoPuntoVenta->nombre));

      $vinculado_con_fondo_caja = false;
      $cajas_vinculadas = [];
      $queryCaja = DB::table("fnzs_catalogos_caja AS cja")
      ->join("sos_puntodeventa_cajas_vinculadas AS cjaVinc", "cja.id", "cjaVinc.caja_vinculada")
      ->join("in_egr_establecimientos_catalogo AS alm", "cja.almacen", "alm.id")
      ->join("main_empresas AS emp", "cja.empresa", "emp.id")
      ->join("main_empresa_usuario AS empusers", "emp.id", "empusers.empresa")
      ->join("teci_usuarios_catalogo AS users", "empusers.usuario", "users.id")
      ->where([
        "cja.status" => TRUE,
        "cjaVinc.punto_de_venta_vinculado" => $id_puntodeventa,
        "emp.empresa_token" => $empresa,
        "users.usuario_token" => $usuario
      ])
      ->orderby('cja.id', 'desc')
      ->get();

      if ($queryCaja->isNotEmpty()) {
        $vinculado_con_fondo_caja = true;
        $cajas_vinculadas = $this->cajasEach($queryCaja,$JwtAuth);
      }
      
      $vinculado_con_cuentas_banc = false;
      $cuentas_banc_vinculadas = [];
      $queryCuentaBancaria = DB::table("fnzs_catalogos_cuentas AS cBank")
      ->join("sos_puntodeventa_cuentas_bancarias_vinculadas AS ctaBVinc", "cBank.id", "ctaBVinc.cuenta_bancaria_vinculada")
      ->join("main_empresas AS emp", "cBank.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
      ->where([
        'cBank.status' => TRUE,
        "ctaBVinc.punto_de_venta_vinculado" => $id_puntodeventa,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])
      ->orderBy('cBank.id', 'DESC')
      ->get();
      if ($queryCuentaBancaria->isNotEmpty()) {
        $vinculado_con_cuentas_banc = true;
        $cuentas_banc_vinculadas = $this->cuentaBanckEach($queryCuentaBancaria,$JwtAuth);
      }

      $vinculado_con_monederos_electr = false;
      $monederos_electr_vinculados = [];
      $queryMonederos = DB::table("fnzs_catalogos_cuentas_monedero AS monedElect")
      ->join("sos_puntodeventa_monederos_vinculados AS monedVinc", "monedElect.id", "monedVinc.monedero_electronico_vinculado")
      ->join("main_empresas AS emp", "monedElect.empresa", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
      ->where([
        'monedElect.status' => TRUE,
        "monedVinc.punto_de_venta_vinculado" => $id_puntodeventa,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])
      ->orderBy('monedElect.id', 'DESC')
      ->get();
      if ($queryMonederos->isNotEmpty()) {
        $vinculado_con_monederos_electr = true;
        $monederos_electr_vinculados = $this->cuentaMonederoEach($queryMonederos,$JwtAuth);
      }

      $vinculado_con_dispositivos = false;
      $dispositivos_vinculados = [];
      $queryDispositivos = DB::table("teci_dispositivos AS device")
      ->join("sos_puntodeventa_dispositivos_vinculados AS vincDevice","device.id","vincDevice.dispositivo_vinculado")
      ->join("main_empresas AS emp","device.empresa","emp.id")
      ->join("main_empresa_usuario AS empuser","emp.id","empuser.empresa")
      ->join("teci_usuarios_catalogo AS users","empuser.usuario","users.id")
      ->where([
        'device.status' => TRUE,
        "vincDevice.punto_de_venta_vinculado" => $id_puntodeventa,
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])
      ->get();
      if ($queryDispositivos->isNotEmpty()) {
        $vinculado_con_dispositivos = true;
        $dispositivos_vinculados = $this->listaDispositivosVig($queryDispositivos,$JwtAuth);
      }

      $dataMensaje = array(
        "status" => "success",
        "code" => 200,
        "tokenPuntoVenta" => $infoPuntoVenta->token_puntodeventa,
        "folioPuntoVenta" => "PVEN-" . $JwtAuth->generarFolio($infoPuntoVenta->folio_puntodeventa),
        "nombrePuntoVenta" => $JwtAuth->desencriptar($infoPuntoVenta->pv_alias),

        "establecimientoTokenPuntoVenta" => $infoPuntoVenta->token_establecimiento,
        "establecimientoAliasPuntoVenta" => $pv_direccion_alias,
        "establecimientoDireccionPuntoVenta" => "$pv_direccion_ubicacion",

        "pv_responsable_token" => $infoPuntoVenta->empleado_token,
        "pv_responsable_nombre" => $pv_responsable_nombre,
        "pv_responsable_complete" => "$pv_responsable_folio $pv_responsable_nombre",

        "cajasVinc" => $cajas_vinculadas,
        "cuentasBancvinc" => $cuentas_banc_vinculadas,
        "monederosElectronicos" => $monederos_electr_vinculados,
        "dispositivos" => $dispositivos_vinculados,
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function pventaActualizar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_puntodeventa' => 'required|string',
      'punto_venta_alias' => 'required|string',
      'punto_venta_establecimiento' => 'required|string',
      'punto_venta_responsable' => 'required|string',
      'vinculado_con_fondo_caja' => 'required|boolean',
      'cajas_eliminar' => 'nullable|array',
      'cajas_nuevas' => 'nullable|array',
      'vinculado_con_cuentas_banc' => 'required|boolean',
      'cuentas_banc_eliminar' => 'nullable|array',
      'cuentas_banc_nuevas' => 'nullable|array',
      'vinculado_con_monederos_electr' => 'required|boolean',
      'monederos_electr_eliminar' => 'nullable|array',
      'monederos_electr_nuevas' => 'nullable|array',
      'vinculado_con_dispositivos' => 'required|boolean',
      'dispositivos_eliminar' => 'nullable|array',
      'dispositivos_nuevas' => 'nullable|array',
      'punto_venta_observaciones' => 'required|string',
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
      $token_puntodeventa = $request->input('token_puntodeventa');
      $punto_venta_alias = $request->input('punto_venta_alias');
      $punto_venta_establecimiento = $request->input('punto_venta_establecimiento');
      $punto_venta_responsable = $request->input('punto_venta_responsable');
      $vinculado_con_fondo_caja = $request->input('vinculado_con_fondo_caja');
      $cajas_eliminar = $request->input('cajas_eliminar');
      $cajas_nuevas = $request->input('cajas_nuevas');
      $vinculado_con_cuentas_banc = $request->input('vinculado_con_cuentas_banc');
      $cuentas_banc_eliminar = $request->input('cuentas_banc_eliminar');
      $cuentas_banc_nuevas = $request->input('cuentas_banc_nuevas');
      $vinculado_con_monederos_electr = $request->input('vinculado_con_monederos_electr');
      $monederos_electr_eliminar = $request->input('monederos_electr_eliminar');
      $monederos_electr_nuevas = $request->input('monederos_electr_nuevas');
      $vinculado_con_dispositivos = $request->input('vinculado_con_dispositivos');
      $dispositivos_eliminar = $request->input('dispositivos_eliminar');
      $dispositivos_nuevas = $request->input('dispositivos_nuevas');
      $punto_venta_observaciones = $request->input('punto_venta_observaciones');
      
      $okPVentaAlias = isset($punto_venta_alias) && !empty($punto_venta_alias) && preg_match($JwtAuth->filtroAlfaNumerico(), $punto_venta_alias);
      $okPVentaEstablecimiento = isset($punto_venta_establecimiento) && !empty($punto_venta_establecimiento);
      $okPVentaResponsable = isset($punto_venta_responsable) && !empty($punto_venta_responsable);
      $okPVentaObservaciones = isset($punto_venta_observaciones) && !empty($punto_venta_observaciones) && preg_match($JwtAuth->filtroAlfaNumerico(), $punto_venta_observaciones);

      $vEmp = DB::table("main_empresas AS emp")
      ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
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

      $infoPuntoVenta = PuntoVentaModelo::join('in_egr_establecimientos_catalogo AS estabCat', 'sos_puntodeventa_catalogos.pv_establecimiento', 'estabCat.id')
      ->join('vhum_empleados_catalogo AS trab', 'sos_puntodeventa_catalogos.pv_responsable_asignado', 'trab.id')
      ->join('sos_personas AS people', 'trab.empleado_name', 'people.id')
      ->join('main_empresas AS emp', 'sos_puntodeventa_catalogos.empresa', 'emp.id')
      ->where([
        'sos_puntodeventa_catalogos.token_puntodeventa' => $token_puntodeventa,
        'sos_puntodeventa_catalogos.status_pv' => TRUE, 
        'modulo_aplica' => 'finanzas',
        'emp.empresa_token' => $empresa
      ])
      ->select(
        'sos_puntodeventa_catalogos.id AS id_puntodeventa',
        //puntos de venta
        'sos_puntodeventa_catalogos.token_puntodeventa',
        'sos_puntodeventa_catalogos.folio_puntodeventa',
        'sos_puntodeventa_catalogos.fecha_registro_pv',
        'sos_puntodeventa_catalogos.pv_alias',
        'sos_puntodeventa_catalogos.pv_observaciones',
        //establecimientos
        'estabCat.token_establecimiento',
        'estabCat.folio_establecimiento',
        'estabCat.post_folio',
        'estabCat.alias_establecimiento',
        //reponsable
        'trab.empleado_token',
        'trab.folio_pers',
        'trab.post_folio_pers',
        'people.paterno',
        'people.materno',
        'people.nombre'
      )
      ->first();

      if (!$infoPuntoVenta) {
        return response()->json([
          'status' => 'error',
          'message' => 'No se encontraron puntos de venta registrados.'
        ], 404);
      }

      if ($okPVentaAlias && $okPVentaEstablecimiento && $okPVentaResponsable && $okPVentaObservaciones) {
        $id_puntodeventa = $infoPuntoVenta->id_puntodeventa;
        $folio_puntodeventa = "PVEN-" . $JwtAuth->generarFolio($infoPuntoVenta->folio_puntodeventa);
        $id_estab = DB::table("in_egr_establecimientos_catalogo")->where('token_establecimiento',$punto_venta_establecimiento)->value('id');
        $id_responsable_asignado = DB::table("vhum_empleados_catalogo")->where('empleado_token',$punto_venta_responsable)->value('id');

        $pvUpdate = DB::table('sos_puntodeventa_catalogos')
        ->where('id',$id_puntodeventa)
        ->update([
          "pv_alias" => $JwtAuth->encriptar($punto_venta_alias),
          "pv_establecimiento" => $id_estab,
          "pv_responsable_asignado" => $id_responsable_asignado,
          "pv_observaciones" => $JwtAuth->encriptar($punto_venta_observaciones),
        ]);
        
        if ($vinculado_con_fondo_caja) {
          foreach ($cajas_eliminar as $lCajVinc) {
            $token_vinc_caja = $lCajVinc['token_caja'];  
            $id_vinc_caja = DB::table("fnzs_catalogos_caja")->where('token_caja',$token_vinc_caja)->value('id'); 
            DB::table("sos_puntodeventa_cajas_vinculadas")
            ->where([
              "punto_de_venta_vinculado" => $id_puntodeventa,
              "caja_vinculada"           => $id_vinc_caja
            ])
            ->delete();
          }

          foreach ($cajas_nuevas as $nCaj) {
            $token_new_caja = $nCaj['token_caja'];  
            $id_new_caja = DB::table("fnzs_catalogos_caja")->where('token_caja',$token_new_caja)->value('id'); 
        
            DB::table("sos_puntodeventa_cajas_vinculadas")->insert([
              "punto_de_venta_vinculado" => $id_puntodeventa,
              "caja_vinculada"           => $id_new_caja
            ]);
          }
        } else {
          DB::table("sos_puntodeventa_cajas_vinculadas")
          ->where('punto_de_venta_vinculado',$id_puntodeventa)
          ->delete();
        }
        
        if ($vinculado_con_cuentas_banc) {
          foreach ($cuentas_banc_eliminar as $lCBank) {
            $token_vinc_cuenta = $lCBank['token_cuenta'];  
            $id_vinc_cuenta = DB::table("fnzs_catalogos_cuentas")->where('token_cuenta',$token_vinc_cuenta)->value('id'); 
            DB::table("sos_puntodeventa_cuentas_bancarias_vinculadas")
            ->where([
              "punto_de_venta_vinculado"   => $id_puntodeventa,
              "cuenta_bancaria_vinculada"  => $id_vinc_cuenta
            ])
            ->delete();
          }

          foreach ($cuentas_banc_nuevas as $nCBank) {
            $token_new_cuenta = $nCBank['token_cuenta'];  
            $id_new_cuenta = DB::table("fnzs_catalogos_cuentas")->where('token_cuenta',$token_new_cuenta)->value('id'); 
        
            DB::table("sos_puntodeventa_cuentas_bancarias_vinculadas")->insert([
              "punto_de_venta_vinculado"   => $id_puntodeventa,
              "cuenta_bancaria_vinculada"  => $id_new_cuenta
            ]);
          }
        } else {
          DB::table("sos_puntodeventa_cuentas_bancarias_vinculadas")
          ->where('punto_de_venta_vinculado',$id_puntodeventa)
          ->delete();
        }

        if ($vinculado_con_monederos_electr) {
          foreach ($monederos_electr_eliminar as $lMonedVinc) {
            $token_vinc_cuentaMon = $lMonedVinc['token_cuentaMon'];  
            $id_vinc_cuentaMon = DB::table("fnzs_catalogos_cuentas_monedero")->where('token_cuentamonedero',$token_vinc_cuentaMon)->value('id'); 
            DB::table("sos_puntodeventa_monederos_vinculados")
            ->where([
              "punto_de_venta_vinculado"       => $id_puntodeventa,
              "monedero_electronico_vinculado" => $id_vinc_cuentaMon
            ])
            ->delete();
          }

          foreach ($monederos_electr_nuevas as $nMoned) {
            $token_new_cuentaMon = $nMoned['token_cuentaMon'];  
            $id_new_cuentaMon = DB::table("fnzs_catalogos_cuentas_monedero")->where('token_cuentamonedero',$token_new_cuentaMon)->value('id'); 
        
            DB::table("sos_puntodeventa_monederos_vinculados")->insert([
              "punto_de_venta_vinculado"       => $id_puntodeventa,
              "monedero_electronico_vinculado" => $id_new_cuentaMon
            ]);
          }
        } else {
          DB::table("sos_puntodeventa_monederos_vinculados")
          ->where('punto_de_venta_vinculado',$id_puntodeventa)
          ->delete();
        }

        if ($vinculado_con_dispositivos) {
          foreach ($dispositivos_eliminar as $lDeviceVinc) {
            $token_vinc_dispositivo = $lDeviceVinc['token_dispositivos'];
            $id_vinc_dispositivo = DB::table("teci_dispositivos")->where('token_dispositivos',$token_vinc_dispositivo)->value('id'); 
            DB::table("sos_puntodeventa_dispositivos_vinculados")
            ->where([
              "punto_de_venta_vinculado" => $id_puntodeventa,
              "dispositivo_vinculado"    => $id_vinc_dispositivo
            ])
            ->delete();
          }
          
          foreach ($dispositivos_nuevas as $nDevice) {
            $token_new_dispositivo = $nDevice['token_dispositivos'];
            $id_new_dispositivo = DB::table("teci_dispositivos")->where('token_dispositivos',$token_new_dispositivo)->value('id'); 
  
            DB::table("sos_puntodeventa_dispositivos_vinculados")->insert([
              "punto_de_venta_vinculado" => $id_puntodeventa,
              "dispositivo_vinculado"    => $id_new_dispositivo
            ]);
          }
        } else {
          DB::table("sos_puntodeventa_dispositivos_vinculados")
          ->where('punto_de_venta_vinculado',$id_puntodeventa)
          ->delete();
        }

        if ($pvUpdate) {
          $dataMensaje = array(
            "status" => "success",
            "code" => 200,
            "message" => "Punto de venta con folio $folio_puntodeventa ha sido actualizado satisfactoriamente"
          );
        } else {
          $dataMensaje = array(
            "status" => "error",
            "code" => 200,
            "message" => "Error en actualización de punto de venta, por favor verifique su información o comuniquese a soporte"
          );
        }

      } else {
        $mensaje_error = "";
        if (!$okPVentaAlias) $mensaje_error = "Error en alias de punto de venta, por favor verifique su información o comuniquese a soporte";
        if (!$okPVentaEstablecimiento) $mensaje_error = "Error en nombre de punto de venta, por favor verifique su información o comuniquese a soporte";
        if (!$okPVentaResponsable) $mensaje_error = "Error en responsable de punto de venta, por favor verifique su información o comuniquese a soporte";
        if (!$okPVentaObservaciones) $mensaje_error = "Error en observaciones de punto de venta, por favor verifique su información o comuniquese a soporte";
        $dataMensaje = array(
          "status" => "error",
          "code" => 200,
          "message" => $mensaje_error
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function pventaPapeleraSave(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_puntodeventa' => 'required|string'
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
      $token_puntodeventa = $request->input('token_puntodeventa');
      
      $infoPuntoVenta = PuntoVentaModelo::join('main_empresas AS emp', 'sos_puntodeventa_catalogos.empresa', 'emp.id')
      ->where([
        'sos_puntodeventa_catalogos.token_puntodeventa' => $token_puntodeventa,
        'sos_puntodeventa_catalogos.status_pv' => TRUE, 
        'modulo_aplica' => 'finanzas',
        'emp.empresa_token' => $empresa
      ])
      ->select(
        'sos_puntodeventa_catalogos.id AS id_puntodeventa',
        'sos_puntodeventa_catalogos.token_puntodeventa',
        'sos_puntodeventa_catalogos.folio_puntodeventa',
      )
      ->first();

      if (!$infoPuntoVenta) {
        return response()->json([
          'status' => 'error',
          'message' => 'No se encontraron puntos de venta registrados.'
        ], 404);
      }
      
      $id_puntodeventa = $infoPuntoVenta->id_puntodeventa;
      $pv_folio = "PVEN-" . $JwtAuth->generarFolio($infoPuntoVenta->folio_puntodeventa);

      $querySoli = PuntoVentaModelo::join("sos_puntodeventa_soli_auth AS soli", "sos_puntodeventa_catalogos.id", "soli.puntodeventa")
      ->where(["sos_puntodeventa_catalogos.token_puntodeventa" => $id_puntodeventa, "soli.soli_aprobada" => TRUE])
      ->get();

      if (count($querySoli) == 0) {
        $impDelete = PuntoVentaModelo::find(1);
        $impDelete->where("id", $id_puntodeventa)
        ->update([
          "status_pv" => FALSE, 
          "fecha_pv_delete" => time()
        ]);

        if ($impDelete) {
          $dataMensaje = array(
            "status" => "success",
            "code" => 200,
            "message" => "El punto de venta con folio " . $pv_folio . " ha sido eliminado satisfactoriamente"
          );
        } else {
          $dataMensaje = array(
            "status" => "error",
            "code" => 200,
            "message" => "Error en eliminación de punto de venta, por favor verifique su información o comuniquese a soporte"
          );
        }
      } else {
        $dataMensaje = array(
          "status" => "error",
          "code" => 200,
          "message" => "Eliminación de punto de venta no completada, está relacionado con otros catalogos y registros, por favor verifique su información o comuniquese a soporte"
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function puntoVentaGralCatalogoEliminados(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }
    
    $queryPuntoVenta = PuntoVentaModelo::join('in_egr_establecimientos_catalogo AS estabCat', 'sos_puntodeventa_catalogos.pv_establecimiento', 'estabCat.id')
    ->join('vhum_empleados_catalogo AS trab', 'sos_puntodeventa_catalogos.pv_responsable_asignado', 'trab.id')
    ->join('sos_personas AS people', 'trab.empleado_name', 'people.id')
    ->join('main_empresas AS emp', 'sos_puntodeventa_catalogos.empresa', 'emp.id')
    ->where([
      'sos_puntodeventa_catalogos.status_pv' => FALSE, 
      'modulo_aplica' => 'finanzas',
      'emp.empresa_token' => $empresa
    ])
    ->select(
      //puntos de venta
      'sos_puntodeventa_catalogos.token_puntodeventa',
      'sos_puntodeventa_catalogos.folio_puntodeventa',
      'sos_puntodeventa_catalogos.fecha_registro_pv',
      'sos_puntodeventa_catalogos.pv_alias',
      'sos_puntodeventa_catalogos.pv_observaciones',
      'sos_puntodeventa_catalogos.fecha_pv_delete',
      //establecimientos
      'estabCat.token_establecimiento',
      'estabCat.folio_establecimiento',
      'estabCat.post_folio',
      'estabCat.alias_establecimiento',
      //reponsable
      'trab.empleado_token',
      'trab.folio_pers',
      'trab.post_folio_pers',
      'people.paterno',
      'people.materno',
      'people.nombre'
    )
    ->get();

    if ($queryPuntoVenta->isEmpty()) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron puntos de venta registrados'
      );
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $puntoVentaList = [];
      
      foreach ($queryPuntoVenta as $vPV) {
        $pv_direccion_folio = 'ESTAB-'.$JwtAuth->generarFolio($vPV->folio_establecimiento).(!is_null($vPV->post_folio) ? '-'.$vPV->post_folio : '');
        $pv_direccion_alias = $JwtAuth->desencriptar($vPV->alias_establecimiento);
          
        $pv_responsable_folio = 'TRAB-'.$JwtAuth->generarFolio($vPV->folio_pers).(!is_null($vPV->post_folio_pers) ? '-'.$vPV->post_folio_pers : '');
        $pv_responsable_nombre = ucwords($JwtAuth->desencriptar($vPV->paterno)). " " .ucwords($JwtAuth->desencriptar($vPV->materno)). " " .ucwords($JwtAuth->desencriptar($vPV->nombre));

        $puntoVentaList[] = [
          "token_puntodeventa" => $vPV->token_puntodeventa,
          "folio_puntodeventa" => "PVEN-" . $JwtAuth->generarFolio($vPV->folio_puntodeventa),
          "fecha_registro" => $JwtAuth->mostrarUnixAFechaMexico($vPV->fecha_registro_pv),
          "pv_alias" => $JwtAuth->desencriptar($vPV->pv_alias),
          "pv_direccion_alias" => "$pv_direccion_folio $pv_direccion_alias",
          "pv_responsable_nombre" => "$pv_responsable_folio $pv_responsable_nombre",
          "pv_observaciones" => $JwtAuth->desencriptar($vPV->pv_observaciones),
          "fecha_pv_delete" => $JwtAuth->mostrarUnixAFechaMexico($vPV->fecha_pv_delete),
        ];
      }

      $dataMensaje = array(
        "status" => "success",
        "code" => 200,
        "catalogo" => $puntoVentaList,
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function pventaPapeleraRestaurar(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_puntodeventa' => 'required|string'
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
      $token_puntodeventa = $request->input('token_puntodeventa');
      
      $infoPuntoVenta = PuntoVentaModelo::join('main_empresas AS emp', 'sos_puntodeventa_catalogos.empresa', 'emp.id')
      ->where([
        'sos_puntodeventa_catalogos.token_puntodeventa' => $token_puntodeventa,
        'sos_puntodeventa_catalogos.status_pv' => FALSE, 
        'modulo_aplica' => 'finanzas',
        'emp.empresa_token' => $empresa
      ])
      ->select(
        'sos_puntodeventa_catalogos.id AS id_puntodeventa',
        'sos_puntodeventa_catalogos.token_puntodeventa',
        'sos_puntodeventa_catalogos.folio_puntodeventa',
      )
      ->first();

      if (!$infoPuntoVenta) {
        return response()->json([
          'status' => 'error',
          'message' => 'No se encontraron puntos de venta registrados.'
        ], 404);
      }

      $id_puntodeventa = $infoPuntoVenta->id_puntodeventa;
      $pv_folio = "PVEN-" . $JwtAuth->generarFolio($infoPuntoVenta->folio_puntodeventa);
      
      $impRestore = PuntoVentaModelo::find(1);
      $impRestore->where("id", $id_puntodeventa)
      ->update([
        "status_pv" => TRUE, 
        "fecha_pv_delete" => NULL
      ]);

      if ($impRestore) {
        $dataMensaje = array(
          "status" => "success",
          "code" => 200,
          "message" => "El punto de venta con folio " . $pv_folio . " ha sido restaurado satisfactoriamente"
        );
      } else {
        $dataMensaje = array(
          "status" => "error",
          "code" => 200,
          "message" => "Error en restauración de punto de venta, por favor verifique su información o comuniquese a soporte"
        );
      }
      
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function pventaDeletePerm(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_puntodeventa' => 'required|string'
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
      $token_puntodeventa = $request->input('token_puntodeventa');
      
      $infoPuntoVenta = PuntoVentaModelo::join('main_empresas AS emp', 'sos_puntodeventa_catalogos.empresa', 'emp.id')
      ->where([
        'sos_puntodeventa_catalogos.token_puntodeventa' => $token_puntodeventa,
        'sos_puntodeventa_catalogos.status_pv' => FALSE, 
        'modulo_aplica' => 'finanzas',
        'emp.empresa_token' => $empresa
      ])
      ->select(
        'sos_puntodeventa_catalogos.id AS id_puntodeventa',
        'sos_puntodeventa_catalogos.token_puntodeventa',
        'sos_puntodeventa_catalogos.folio_puntodeventa',
      )
      ->first();

      if (!$infoPuntoVenta) {
        return response()->json([
          'status' => 'error',
          'message' => 'No se encontraron puntos de venta registrados.'
        ], 404);
      }

      $id_puntodeventa = $infoPuntoVenta->id_puntodeventa;
      $pv_folio = "PVEN-" . $JwtAuth->generarFolio($infoPuntoVenta->folio_puntodeventa);
      
      DB::table("sos_puntodeventa_cajas_vinculadas")
      ->where('punto_de_venta_vinculado',$id_puntodeventa)
      ->delete();
      
      DB::table("sos_puntodeventa_cuentas_bancarias_vinculadas")
      ->where('punto_de_venta_vinculado',$id_puntodeventa)
      ->delete();

      DB::table("sos_puntodeventa_monederos_vinculados")
      ->where('punto_de_venta_vinculado',$id_puntodeventa)
      ->delete();

      DB::table("sos_puntodeventa_dispositivos_vinculados")
      ->where('punto_de_venta_vinculado',$id_puntodeventa)
      ->delete();

      $impDelete = PuntoVentaModelo::find(1);
      $impDelete->where("id", $id_puntodeventa)
      ->delete();

      if ($impDelete) {
        $dataMensaje = array(
          "status" => "success",
          "code" => 200,
          "message" => "El punto de venta con folio " . $pv_folio . " ha sido eliminado satisfactoriamente"
        );
      } else {
        $dataMensaje = array(
          "status" => "error",
          "code" => 200,
          "message" => "Error en eliminación de punto de venta, por favor verifique su información o comuniquese a soporte"
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function registroPventaAssoc(Request $request){
    $JwtAuth = new \JwtAuth();
    $jsonUser = $request->input('json');
    $parametros = json_decode($jsonUser);
    $parametrosArray = json_decode($jsonUser, true);
    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        "user_token" => "required|string",
        "punto_venta_alias" => "required|string",
        "punto_venta_nombre" => "required|string",
        "punto_venta_responsable" => "required|string",
        "punto_venta_observaciones" => "required|string"
      ]);
      if ($validate->fails()) {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 200,
          'message' => 'La infomación que ha intantado registrar es invalida' . $validate->errors(),
          'errors' => $validate->errors()
        );
      } else {
        $usuario = $JwtAuth->checkToken($parametrosArray["user_token"], true);
        $fecha_sistema = time();
        $punto_venta_alias = $parametrosArray["punto_venta_alias"];
        $punto_venta_nombre = $parametrosArray["punto_venta_nombre"];
        $punto_venta_responsable = $parametrosArray["punto_venta_responsable"];
        $punto_venta_observaciones = $parametrosArray["punto_venta_observaciones"];

        if (
          isset($punto_venta_alias) && !empty($punto_venta_alias) && preg_match($JwtAuth->filtroAlfaNumerico(), $punto_venta_alias) &&
          isset($punto_venta_nombre) && !empty($punto_venta_nombre) && preg_match($JwtAuth->filtroAlfaNumerico(), $punto_venta_nombre) &&
          isset($punto_venta_responsable) && !empty($punto_venta_responsable) && preg_match($JwtAuth->filtroAlfaNumerico(), $punto_venta_responsable) &&
          isset($punto_venta_observaciones) && !empty($punto_venta_observaciones) && preg_match($JwtAuth->filtroAlfaNumerico(), $punto_venta_observaciones)
        ) {
          //return response()->json(["message" => "prueba25","code" => 200,"status" => "error"]);
          $selectEmp = DB::select("SELECT emp.id,emp.root_tkn,users.id AS userr,emp.zona_horaria,people.paterno,
                    people.materno,people.nombre,people.denominacion_rs,people.sitio_web FROM main_empresas AS emp  
                    JOIN sos_personas AS people JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users 
                    WHERE emp.empresa_token = ? AND emp.persona = people.id AND emp.id = empuser.empresa AND empuser.usuario = users.id 
                    AND users.usuario_token = ?", [$usuario->empresa_token, $usuario->user_token]);
          //da_te_default_timezone_set($selectEmp[0]->zona_horaria);

          $folioSistema = DB::select("SELECT MAX(folio_puntodeventa) AS folio FROM sos_puntodeventa_catalogos AS imp
                        JOIN main_empresas AS emp WHERE imp.empresa = emp.id AND emp.empresa_token = ?", [$usuario->empresa_token]);
          $sql_folio = count($folioSistema) == 0 ? 1 : $folioSistema[0]->folio + 1;
          $folio_pv = 'PVEN-' . $JwtAuth->generarFolio($sql_folio);
          $token_cat_impuestos = $JwtAuth->encriptarToken($punto_venta_alias, $punto_venta_nombre, $punto_venta_responsable, $punto_venta_observaciones);
          $creaPV = new PuntoVentaModelo();
          $creaPV->token_puntodeventa = $token_cat_impuestos;
          $creaPV->fecha_registro_pv = $fecha_sistema;
          $creaPV->folio_puntodeventa = $sql_folio;
          $creaPV->pv_alias = $JwtAuth->encriptar($punto_venta_alias);
          $creaPV->pv_direccion = $JwtAuth->encriptar($punto_venta_nombre);
          $creaPV->pv_responsable = $JwtAuth->encriptar($punto_venta_responsable);
          $creaPV->pv_observaciones = $JwtAuth->encriptar($punto_venta_observaciones);
          $creaPV->status_pv = TRUE;
          $creaPV->empresa = $selectEmp[0]->id;
          $saveNewPV = $creaPV->save();

          if ($saveNewPV) {
            $dataMensaje = array(
              "status" => "success",
              "code" => 200,
              "message" => "Este punto de venta ha sido registrado satisfactoriamente con el folio " . $folio_pv
            );
          } else {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "message" => "Error en registro de punto de venta, por favor verifique su información o comuniquese a soporte"
            );
          }
        } else {
          $mensaje_error = "";
          if (!isset($punto_venta_alias) || empty($punto_venta_alias) || !preg_match($JwtAuth->filtroAlfaNumerico(), $punto_venta_alias)) $mensaje_error = "Error en alias de punto de venta, por favor verifique su información o comuniquese a soporte";
          if (!isset($punto_venta_nombre) || empty($punto_venta_nombre) || !preg_match($JwtAuth->filtroAlfaNumerico(), $punto_venta_nombre)) $mensaje_error = "Error en nombre de punto de venta, por favor verifique su información o comuniquese a soporte";
          if (!isset($punto_venta_responsable) || empty($punto_venta_responsable) || !preg_match($JwtAuth->filtroAlfaNumerico(), $punto_venta_responsable)) $mensaje_error = "Error en responsable de punto de venta, por favor verifique su información o comuniquese a soporte";
          if (!isset($punto_venta_observaciones) || empty($punto_venta_observaciones) || !preg_match($JwtAuth->filtroAlfaNumerico(), $punto_venta_observaciones)) $mensaje_error = "Error en observaciones de punto de venta, por favor verifique su información o comuniquese a soporte";
          $dataMensaje = array(
            "status" => "error",
            "code" => 200,
            "message" => $mensaje_error
          );
        }
      }
    } else {
      $dataMensaje = array(
        'status' => 'error',
        'code' => 200,
        'message' => 'Los informacion que intenta registrar no es valida'
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }
}
