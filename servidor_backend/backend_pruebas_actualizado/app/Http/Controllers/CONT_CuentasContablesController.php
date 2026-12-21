<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\CuentasContablesModelo;
use Illuminate\Support\Str;

class CONT_CuentasContablesController extends Controller{
  private function cuentaContableProveedor($cuentaContable,$JwtAuth){
    $proveedor = "";
    
    $dataPrv = DB::table("eegr_catalogo_proveedores AS catprov")
    ->join("sos_personas AS prov", "catprov.proveedor", "prov.id")
    ->where("catprov.cuenta_contable_homologada",$cuentaContable)
    ->first();

    if ($dataPrv) {
      if ($dataPrv->folio != NULL && $dataPrv->folio != "") {
        $folio_prov = 'PRV-' . $JwtAuth->generarFolio($dataPrv->folio);
        if ($dataPrv->post_folio != NULL) $folio_prov = $folio_prov . '-' . $dataPrv->post_folio;
      } else {
        $folio_prov = 'PRV-TEMP-' . $JwtAuth->generarFolio($dataPrv->temp_folio);
      }

      $nombreProv = $JwtAuth->desencriptar($dataPrv->nombre_extendido);
      $proveedor = "$folio_prov $nombreProv"; 
    }
    return $proveedor;
  }
  private function cuentaContableAticiposProveedor($cuentaContable,$JwtAuth){
    $proveedor = "";
    
    $dataPrv = DB::table("eegr_catalogo_proveedores AS catprov")
    ->join("sos_personas AS prov", "catprov.proveedor", "prov.id")
    ->where("catprov.cuenta_contable_anticipos",$cuentaContable)
    ->first();

    if ($dataPrv) {
      if ($dataPrv->folio != NULL && $dataPrv->folio != "") {
        $folio_prov = 'PRV-' . $JwtAuth->generarFolio($dataPrv->folio);
        if ($dataPrv->post_folio != NULL) $folio_prov = $folio_prov . '-' . $dataPrv->post_folio;
      } else {
        $folio_prov = 'PRV-TEMP-' . $JwtAuth->generarFolio($dataPrv->temp_folio);
      }

      $nombreProv = $JwtAuth->desencriptar($dataPrv->nombre_extendido);
      $proveedor = "$folio_prov $nombreProv"; 
    }
    return $proveedor;
  }

  private function listTreeCuentasContablesAcumulados($cuentasContables, $prefixKey = '',$JwtAuth){
    $nodos = [];
        
    foreach ($cuentasContables as $index => $cuenta) {
      $nodeKey = $prefixKey !== '' ? "{$prefixKey}-{$index}" : (string) $index;
      
      $nombre_cuenta = match ($cuenta->obj_tipo_cuenta) {
        'proveedor' => $this->cuentaContableProveedor($cuenta->id,$JwtAuth),
        'prov_anticipos' => $this->cuentaContableAticiposProveedor($cuenta->id,$JwtAuth),
        'maritimo'  => "Marítimo (Buque/Contenedor)",
        'aereo'     => "Aéreo (Avión)",
        default     => "",
      };

      $nodos[] = [
        'key'  => $nodeKey,
        'data' => [
          'token_cuenta_contable' => $cuenta->token_cuenta_contable,
          'nombre_cuenta' => $nombre_cuenta,
          'cuenta_clave' => $cuenta->cuenta_clave,
          'tipo_cuenta' => "---",
          'naturaleza' => "---",
          'observaciones' => $cuenta->observaciones
        ]
      ]; 
    }
    return $nodos;
  }
  
  private function listTreeCuentasContablesOtherLevel($empresa,$cuentasContables, $prefixKey = '',$JwtAuth){
    $nodos = [];
        
    foreach ($cuentasContables as $index => $cuenta) {
      // Generar una key única para el TreeTable (ej. "0", "0-1", "0-1-0")
      $nodeKey = $prefixKey !== '' ? "{$prefixKey}-{$index}" : (string) $index;
      $children = [];

      $queryCuentasN3 = CuentasContablesModelo::where('obj_nivel',3)
      ->where('nivel_dos_id',$cuenta->id)
      ->get();

      // Extraer prefijo de 9 caracteres del Nivel 2 (ej. '1100-001-')
      $prefijoNivelDos = substr($cuenta->cuenta_clave, 0, 9);
      $queryCuentasAcumulados = DB::table('cont_cuentas_contables_auxiliares_acumulados AS contAcum')
      ->where('nivel_dos_id',$cuenta->id)
      ->where('empresa',$empresa)
      ->select(
        'id',
        'token_cuenta_acumulativa AS token_cuenta_contable',
        DB::raw("NULL AS nombre_cuenta"),
        //'consecutivo_auxiliar AS cuenta_clave',
        DB::raw("CONCAT('{$prefijoNivelDos}', LPAD(consecutivo_auxiliar, 4, '0')) AS cuenta_clave"),
        "tipo_acumulado AS obj_tipo_cuenta",
        DB::raw("NULL AS obj_naturaleza"),
        'observaciones',
      )
      ->get();

      if ($queryCuentasN3->isNotEmpty()) {
        $children = $this->listTreeCuentasContablesOtherLevel($empresa,$queryCuentasN3, $nodeKey,$JwtAuth);
      } elseif ($queryCuentasAcumulados) {
        $children = $this->listTreeCuentasContablesAcumulados($queryCuentasAcumulados, $nodeKey,$JwtAuth);
      }

      $nodos[] = [
        'key'  => $nodeKey,
        'data' => [
          'token_cuenta_contable' => $cuenta->token_cuenta_contable,
          'nombre_cuenta' => $cuenta->nombre_cuenta,
          'cuenta_clave' => $cuenta->cuenta_clave,
          'tipo_cuenta' => $cuenta->obj_tipo_cuenta,
          'naturaleza' => $cuenta->obj_naturaleza == "D" ? "deudora" : "acreedora",
          'observaciones' => $cuenta->observaciones
        ],
        'children' => $children
      ]; 
    }
    return $nodos;
  }

  private function listTreeCuentasContables($empresa,$cuentasContables,$JwtAuth, $prefixKey = ''){
    $nodos = [];
        
    foreach ($cuentasContables as $index => $cuenta) {
      // Generar una key única para el TreeTable (ej. "0", "0-1", "0-1-0")
      $nodeKey = $prefixKey !== '' ? "{$prefixKey}-{$index}" : (string) $index;
      $children = [];

      $queryCuentasN2 = CuentasContablesModelo::where('obj_nivel',2)
      ->where('nivel_uno_id',$cuenta->id)
      ->get();

      $children = $this->listTreeCuentasContablesOtherLevel($empresa,$queryCuentasN2, $nodeKey,$JwtAuth);

      $nodos[] = [
        'key'  => $nodeKey,
        'data' => [
          'token_cuenta_contable' => $cuenta->token_cuenta_contable,
          'nombre_cuenta' => $cuenta->nombre_cuenta,
          'cuenta_clave' => $cuenta->cuenta_clave,
          'tipo_cuenta' => $cuenta->obj_tipo_cuenta,
          'naturaleza' => $cuenta->obj_naturaleza == "D" ? "deudora" : "acreedora",
          'observaciones' => $cuenta->observaciones
        ],
        'children' => $children
      ]; 
    }

    return $nodos;
  }

  public function cuentasContablesCatalogo(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }
        
    //$queryCuentasC = CuentasContablesModelo::join("main_empresas AS emp","cont_cuentas_contables_catalogo.empresa","=","emp.id")
    //->join("main_empresa_usuario AS empuser","emp.id","=","empuser.empresa")
    //->join("teci_usuarios_catalogo AS users","empuser.usuario","=","users.id")
    //->where([
    //  'emp.empresa_token' => $empresa,
    //  'users.usuario_token' => $usuario,
    //])->get();
    
    //$newCuentCont = CuentasContablesModelo::where('token_cuenta_contable',"")
    //->get();

    //foreach ($newCuentCont as $vcCont) {
    //  DB::table("cont_cuentas_contables_catalogo")->where("id",$vcCont->id)
    //  ->limit(1)->update([
    //    "token_cuenta_contable" => Str::uuid()->toString()
    //  ]);
    //}

    $queryCuentasC = CuentasContablesModelo::where('obj_nivel',1)
    ->whereNull('empresa')
    ->get();

    if ($queryCuentasC->isEmpty()) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron cuentas contables registradas'
      );
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $list_cuentas_contables = array();
      $key = 0;      
      foreach ($queryCuentasC as $vcCont) {
        $row = array(
          "key" => $key,
          "token_cuenta_contable" => $vcCont->token_cuenta_contable,
          "nombre_cuenta" => $vcCont->nombre_cuenta,
          "cuenta_clave" => $vcCont->cuenta_clave,
          "tipo_cuenta" => $vcCont->obj_tipo_cuenta,
          "naturaleza" => $vcCont->obj_naturaleza == "D" ? "deudora" : "acreedora",
          "observaciones" => $vcCont->observaciones
        );
        $list_cuentas_contables[] = $row; 
        ++$key;
      }

      $idEmp = DB::table("main_empresas")->where('empresa_token',$empresa)->value("id");
      $treeNodes = $this->listTreeCuentasContables($idEmp,$queryCuentasC,$JwtAuth);
      $dataMensaje = array(
        'status' => 'success',
        'code' => 200,
        'cuentas_contables' => $treeNodes
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function cuentasContablesNivelUno(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $queryNivelUno = DB::table("cont_cuentas_contables_catalogo")
    ->where("obj_nivel",1)
    ->get();

    if ($queryNivelUno->isEmpty()) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron cuentas contables registradas'
      );
    } else {
      foreach ($queryNivelUno as $vcCont) {
        //DB::table("cont_cuentas_contables_catalogo")->where("id",$vcCont->id)
        //->limit(1)->update([
        //  "token_cuenta_contable" => Str::uuid()->toString()
        //]);

        $row = array(
          "token_cuenta_contable" => $vcCont->token_cuenta_contable,
          "cuenta_clave" => $vcCont->cuenta_clave,
          "nombre_cuenta" => $vcCont->nombre_cuenta,
        );
        $nivel_uno_list[] = $row; 
      }

      $dataMensaje = array(
        'status' => 'success',
        'code' => 200,
        'nivel_uno' => $nivel_uno_list
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function cuentasContablesNivelDos(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }
    
    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'uuid_nivel_uno' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'No se encontraron cuentas contables',
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $uuid_nivel_uno = $request->input('uuid_nivel_uno');
  
      $queryNivelDos = DB::table("cont_catalogo_cuentas_contables_nivel_dos AS dos")
      ->join("cont_catalogo_cuentas_contables_nivel_uno AS uno","dos.nivel_uno","=","uno.id")
      ->where("uno.uuid_nivel_uno",$uuid_nivel_uno)
      ->get();

      if ($queryNivelDos->isEmpty()) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron cuentas contables registradas'
        );
      } else {
        $nivel_dos_list = array();

        foreach ($queryNivelDos as $vcCont) {
          $row = array(
            "uuid_nivel_dos" => $vcCont->uuid_nivel_dos,
            "nivel_dos_codigo" => $vcCont->nivel_dos_codigo,
            "nivel_dos_abreb" => $vcCont->nivel_dos_abreb,
            "nivel_dos_nombre" => $vcCont->nivel_dos_nombre,
          );
          $nivel_dos_list[] = $row; 
        }

        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'nivel_dos' => $nivel_dos_list
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function cuentaContableRegistro(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'nivel_uno_token' => 'nullable|string',
      'nivel_dos_token' => 'nullable|string',
      'cuenta_clave' => 'required|string',
      'consecutivo_auxiliar' => 'nullable|string',
      'nombre_cuenta' => 'required|string',
      'obj_nivel' => 'required|numeric',
      'obj_tipo_cuenta' => 'required|string',
      'obj_naturaleza' => 'required|string',
      'obj_codigo_sat' => 'nullable|string',
      'obj_es_afectable' => 'nullable|boolean',
      'obj_aplica_diot' => 'nullable|boolean',
      'obj_aplica_revaluacion' => 'nullable|boolean',
      's_solicitud_contexto' => 'required|string',
      'asses_estado_validacion' => 'required|string',
      'plan_accion' => 'nullable|string',
      'evaluado_por' => 'nullable|string'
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
      $nivel_uno_token = $request->input('nivel_uno_token');
      $nivel_dos_token = $request->input('nivel_dos_token');
      $cuenta_clave = $request->input('cuenta_clave');
      $consecutivo_auxiliar = $request->input('consecutivo_auxiliar');
      $nombre_cuenta = $request->input('nombre_cuenta');
      $obj_nivel = $request->input('obj_nivel');
      $obj_tipo_cuenta = $request->input('obj_tipo_cuenta');
      $obj_naturaleza = $request->input('obj_naturaleza');
      $obj_codigo_sat = $request->input('obj_codigo_sat');
      $obj_es_afectable = $request->input('obj_es_afectable');
      $obj_aplica_diot = $request->input('obj_aplica_diot');
      $obj_aplica_revaluacion = $request->input('obj_aplica_revaluacion');
      $s_solicitud_contexto = $request->input('s_solicitud_contexto');
      $asses_estado_validacion = $request->input('asses_estado_validacion');
      $plan_accion = $request->input('plan_accion');
      $evaluado_por = $request->input('evaluado_por');
      
      $okNivelUno = isset($nivel_uno_token) && !empty($nivel_uno_token);
      $okNivelDos = isset($nivel_dos_token) && !empty($nivel_dos_token);
      $okCuentaClave = isset($cuenta_clave) && !empty($cuenta_clave) && preg_match($JwtAuth->filtroAlfaNumerico(),$cuenta_clave);
      $okNombreCuenta = isset($nombre_cuenta) && !empty($nombre_cuenta) && preg_match($JwtAuth->filtroAlfaNumerico(),$nombre_cuenta);
      $okNivel = isset($obj_nivel) && !empty($obj_nivel) && preg_match($JwtAuth->filtroAlfaNumerico(),$obj_nivel);
      $okTipo = isset($obj_tipo_cuenta) && !empty($obj_tipo_cuenta) && preg_match($JwtAuth->filtroAlfaNumerico(),$obj_tipo_cuenta);
      $okNaturaleza = isset($obj_naturaleza) && !empty($obj_naturaleza) && preg_match($JwtAuth->filtroAlfaNumerico(),$obj_naturaleza);
      $okObservaciones = isset($s_solicitud_contexto) && !empty($s_solicitud_contexto) && preg_match($JwtAuth->filtroAlfaNumerico(),$s_solicitud_contexto);

      if (!$okNombreCuenta) {
        return response()->json([
          'status'  => 'error',
          'code'    => 400, // Se recomienda 400 (Bad Request) o 422 (Unprocessable Entity) para errores de validación
          'message' => 'Error al registrar nombre de la cuenta contable, intente nuevamente o comuníquese a soporte.'
        ], 200);
      }
      if (!$okNivel) {
        return response()->json([
          'status'  => 'error',
          'code'    => 400, // Se recomienda 400 (Bad Request) o 422 (Unprocessable Entity) para errores de validación
          'message' => 'Error al registrar nivel de cuenta contable, intentelo nuevamente o comuniquese a soporte.'
        ], 200);
      }
      if (!$okTipo) {
        return response()->json([
          'status'  => 'error',
          'code'    => 400, // Se recomienda 400 (Bad Request) o 422 (Unprocessable Entity) para errores de validación
          'message' => 'Error al registrar tipo de cuenta contable, intentelo nuevamente o comuniquese a soporte.'
        ], 200);
      }
      if (!$okNaturaleza) {
        return response()->json([
          'status'  => 'error',
          'code'    => 400, // Se recomienda 400 (Bad Request) o 422 (Unprocessable Entity) para errores de validación
          'message' => 'Error al registrar naturaleza de cuenta contable, intentelo nuevamente o comuniquese a soporte.'
        ], 200);
      }
      if (!$okObservaciones) {
        return response()->json([
          'status'  => 'error',
          'code'    => 400, // Se recomienda 400 (Bad Request) o 422 (Unprocessable Entity) para errores de validación
          'message' => 'Error al registrar observaciones de cuenta contable, intentelo nuevamente o comuniquese a soporte.'
        ], 200);
      }

      $vEmp = DB::table("main_empresas AS emp")
      ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
      ->where([
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])
      ->select('emp.id','emp.zona_horaria','emp.root_tkn','users.id AS userr','users.jerarquia_main')
      ->first();

      if ($vEmp) {
        $nivel_uno_id = !is_null($nivel_uno_token) ? DB::table("cont_cuentas_contables_catalogo")->where(["obj_nivel" => 1,"token_cuenta_contable" => $nivel_uno_token])->value("id") : NULL;
        $nivel_dos_id = !is_null($nivel_dos_token) ? DB::table("cont_cuentas_contables_catalogo")->where(["obj_nivel" => 2,"token_cuenta_contable" => $nivel_dos_token])->value("id") : NULL;
        
        $fechaSistema = time();
        $ccontn = new CuentasContablesModelo();
        $ccontn->token_cuenta_contable = Str::uuid()->toString();
        $ccontn->nombre_cuenta = $nombre_cuenta;
        $ccontn->cuenta_clave = $cuenta_clave;
        $ccontn->nivel_uno_id = $nivel_uno_id;
        $ccontn->nivel_dos_id = $nivel_dos_id;
        //$ccontn->consecutivo_auxiliar
        //$ccontn->s_solicitud_contexto
        $ccontn->obj_tipo_cuenta = $obj_tipo_cuenta;
        $ccontn->obj_naturaleza = $obj_naturaleza;
        $ccontn->obj_nivel = $obj_nivel;
        $ccontn->obj_codigo_sat = $obj_codigo_sat ?? NULL;
        $ccontn->obj_es_afectable = $obj_es_afectable;
        $ccontn->obj_aplica_diot = $obj_aplica_diot;
        $ccontn->obj_aplica_revaluacion = $obj_aplica_revaluacion;
        $ccontn->asses_estado_validacion = 'APROBADA';
        //$ccontn->asses_diagnostico_tecnico 
        //$ccontn->plan_accion
        $ccontn->plan_fecha_programada_activacion = now();
        $ccontn->observaciones = $s_solicitud_contexto;
        $ccontn->evaluado_por = 3;
        $insertCContable = $ccontn->save();

        if ($insertCContable) {
          $dataMensaje = array('status' => 'success','code' => 200,'message' => "Cuenta contable registrada");
        } else {
          $dataMensaje = array('status' => 'error','code' => 200,'message' => "Cuenta contable no registrada, intentelo nuevamente o comuniquese a soporte");
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }
}