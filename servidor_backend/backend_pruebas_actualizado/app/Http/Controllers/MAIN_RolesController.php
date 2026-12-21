<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\Response;
use App\Models\PermisosModelo;
use App\Models\PermisoLoginModelo;
use App\Services\ConfigServiceGerencia;
use App\Services\ConfigServiceIngresos;
use App\Services\ConfigServiceEgresos;
use App\Services\ConfigServiceInventarios;
use App\Services\ConfigServiceProduccionProceso;
use App\Services\ConfigServiceFinanzas;
use App\Services\ConfigServiceValorHumano;
use App\Services\ConfigServiceContabilidad;
use App\Services\ConfigServiceTecInformacion;
use App\Models\User;
//session_start();
use Session;

class MAIN_RolesController extends Controller{
  protected $configServiceGerencia;
  protected $configServiceIngresos;
  protected $configServiceEgresos;
  protected $configServiceInventarios;
  protected $configServiceProduccionProceso;
  protected $configServiceFinanzas;
  protected $configServiceValorHumano;
  protected $configServiceContabilidad;
  protected $configServiceTecInformacion;
  
  public function __construct(
    ConfigServiceGerencia $configServiceGerencia,
    ConfigServiceIngresos $configServiceIngresos,
    ConfigServiceEgresos $configServiceEgresos,
    ConfigServiceInventarios $configServiceInventarios,
    ConfigServiceProduccionProceso $configServiceProduccionProceso,
    ConfigServiceFinanzas $configServiceFinanzas,
    ConfigServiceValorHumano $configServiceValorHumano,
    ConfigServiceContabilidad $configServiceContabilidad,
    ConfigServiceTecInformacion $configServiceTecInformacion
  ) {
    $this->configServiceGerencia = $configServiceGerencia;
    $this->configServiceIngresos = $configServiceIngresos;
    $this->configServiceEgresos = $configServiceEgresos;
    $this->configServiceInventarios = $configServiceInventarios;
    $this->configServiceProduccionProceso = $configServiceProduccionProceso;
    $this->configServiceFinanzas = $configServiceFinanzas;
    $this->configServiceValorHumano = $configServiceValorHumano;
    $this->configServiceContabilidad = $configServiceContabilidad;
    $this->configServiceTecInformacion = $configServiceTecInformacion;
  }

  public function permisoAcceso(Request $request){
    $JwtAuth = new \JwtAuth();
    $jsonUser = $request->input('json');
    $parametros = json_decode($jsonUser);
    $parametrosArray = json_decode($jsonUser, true);
    $arrayMenuPerm = array();

    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        'user_token' => 'required|string',
      ]);

      if ($validate->fails()) {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 200,
          'message' => 'Usuario incorrecto ',
          'errors' => $validate->errors()
        );
      } else {
        $token_session = $JwtAuth->checkToken($parametrosArray['user_token'], true);
        $empresa = $token_session->empresa_token;
        $usuario = $token_session->user_token;

        $queryPermLog = DB::select("SELECT users.id as iduser,users.login_permission AS login FROM teci_usuarios_catalogo AS users JOIN main_empresas AS emp 
                    WHERE emp.empresa_token = ? AND emp.id = users.empresa AND users.usuario_token = ?",
          [$empresa, $usuario]
        );

        $queryPermLog = DB::table("teci_usuarios_catalogo AS users")
        ->join("main_empresa_usuario AS empuser", "users.id", "=", "empuser.usuario")
        ->join("main_empresas AS emp", "empuser.empresa", "=", "emp.id")
        ->where([
          "emp.empresa_token" => $empresa, 
          "users.usuario_token" => $usuario
        ])
        ->select("users.id as iduser","users.login_permission")
        ->first();

        //echo $queryPermLog[0]->iduser;exit;
        if ($queryPermLog->login_permission) {
          $loginPerM = true;
          
          $queryPermMenu = DB::table("teci_usuarios_acceso_modulos AS permiso")
          ->join("teci_usuarios_catalogo_modulos_acceso AS permenu", "permiso.menu", "=", "permenu.id")
          ->join("main_empresas AS emp", "permiso.empresa", "=", "emp.id")
          ->join("teci_usuarios_catalogo AS users", "permiso.usuario", "=", "users.id")
          ->where([
            "emp.empresa_token" => $empresa, 
            "users.usuario_token" => $usuario
          ])
          ->select("permenu.inside_abrev","permiso.privilegio_acceso")
          ->get();

          foreach ($queryPermMenu as $valPerMenu) {
            $menuData = match ($valPerMenu->inside_abrev) {
              'gerencia_ssic' => 'gertkndat',
              'ingresos_ssic' => 'ingtkndat',
              'egresos_ssic' => 'egrtkndat',
              'intentarios_ssic' => 'invtkndat',
              'produc_process_ssic' => 'peptkndat',
              'finanzas_ssic' => 'fnztkndat',
              'valor_humano_ssic' => 'valtkndat',
              'contabilidad_ssic' => 'contkndat',
              'tec_info_ssic' => 'tinftkndat',
              default     => "",
            };

            $accesoStatus = $valPerMenu->acceso ? true : false;

            $arraYnterno = array(
              "menuData" => $menuData,
              "accesoData" => $accesoStatus,
            );
            $arrayMenuPerm[] = $arraYnterno;
          }
        } else {
          $loginPerM = false;
        }

        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'statusPerm' => $loginPerM,
          'arrayMenuPerm' => $arrayMenuPerm,
        );
      }
    } else {
      $dataMensaje = array(
        'status' => 'error',
        'code' => 200,
        'message' => 'La información que intenta registrar no es valida'
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function allUserConfigSSIC(Request $request){
    $JwtAuth = new \JwtAuth();
    $jsonUser = $request->input('json');
    $parametros = json_decode($jsonUser);
    $parametrosArray = json_decode($jsonUser, true);
    $arrayMenuPerm = array();

    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        'user_token' => 'required|string',
      ]);

      if ($validate->fails()) {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 200,
          'message' => 'Usuario incorrecto ',
          'errors' => $validate->errors()
        );
      } else {
        $token_session = $JwtAuth->checkToken($parametrosArray['user_token'], true);
        $empresa = $token_session->empresa_token;
        $usuario = $token_session->user_token;

        $queryPermLog = DB::select(
          "SELECT users.id as iduser,users.login_permission AS login FROM teci_usuarios_catalogo AS users JOIN main_empresas AS emp 
                    WHERE emp.empresa_token = ? AND emp.id = users.empresa AND users.usuario_token = ?",
          [$empresa, $usuario]
        );

        $num_total_notif = 0;
        if ($queryPermLog[0]->login == TRUE) {
          $loginPerM = true;

          $alertaList = DB::select(
            "SELECT * FROM teci_notificaciones AS alert INNER JOIN main_empresas AS emp
                        ON alert.empresa = emp.id INNER JOIN vhum_personal AS receptor ON alert.receptor = receptor.id 
                        INNER JOIN teci_usuarios_catalogo AS users ON receptor.usuario = users.id 
                        WHERE alert.status_recibe = FALSE AND alert.status_delete = TRUE and emp.empresa_token = ? 
                        AND users.usuario_token = ?
                        AND ((alert.proyecto IS NOT NULL AND alert.area IS NULL AND alert.subarea IS NULL 
                            AND	alert.producto IS NULL AND alert.servicio IS NULL AND alert.clave_serv IS NULL 
                            AND	alert.cliente IS NULL AND alert.proveedor IS NULL 
                            AND alert.proyecto IN (SELECT id FROM module_proyectos)) 
                            OR (alert.proyecto IS NULL AND alert.area IS NOT NULL AND alert.subarea IS NOT NULL 
                            AND	alert.producto IS NOT NULL AND alert.servicio IS NOT NULL 
                            AND alert.clave_serv IS NOT NULL AND alert.cliente IS NOT NULL 
                            AND alert.proveedor IS NOT NULL)) ORDER BY alert.id DESC",
            [$empresa, $usuario]
          );

          $num_total_notif = count($alertaList);

          $permisos_gerencia = $this->configServiceGerencia->permisosGerencia($token_session->empresa_token,$token_session->user_token);
          $permisos_ingresos = $this->configServiceIngresos->permisosIngresos($token_session->empresa_token,$token_session->user_token);
          $permisos_egresos = $this->configServiceEgresos->permisosEgresos($token_session->empresa_token,$token_session->user_token);
          $permisos_inventarios = $this->configServiceInventarios->permisosInventarios($token_session->empresa_token,$token_session->user_token);
          $permisos_produ_process = $this->configServiceProduccionProceso->permisosProduccionProceso($token_session->empresa_token,$token_session->user_token);
          $permisos_finanzas = $this->configServiceFinanzas->permisosFinanzas($token_session->empresa_token,$token_session->user_token);
          $permisos_valor_humano = $this->configServiceValorHumano->permisosValorHumano($token_session->empresa_token,$token_session->user_token);
          $permisos_contabilidad = $this->configServiceContabilidad->permisosContabilidad($token_session->empresa_token,$token_session->user_token);
          $permisos_tec_info = $this->configServiceTecInformacion->permisosTecInformacion($token_session->empresa_token,$token_session->user_token);
        } else {
          $loginPerM = false;
        }

        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'statusPerm' => $loginPerM,
          'arrayMenuPerm' => $arrayMenuPerm,
          'num_total_notif' => $num_total_notif
        );
      }
    } else {
      $dataMensaje = array(
        'status' => 'error',
        'code' => 200,
        'message' => 'La información que intenta registrar no es valida'
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function newPermisoAcceso(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }
    
    $conf = DB::table("teci_user_settings AS conf")
    ->join("teci_usuarios_catalogo AS users", "conf.usuario", "=", "users.id")
    ->join("main_empresa_usuario AS empuser", "users.id", "=", "empuser.usuario")
    ->join("main_empresas AS emp", "empuser.empresa", "=", "emp.id")
    ->where([
      "emp.empresa_token" => $empresa, 
      "users.usuario_token" => $usuario
    ])
    ->select(
      "users.id as iduser",
      "users.login_permission AS login",
      "conf.privilegio_crear",
      "conf.privilegio_editar",
      "conf.privilegio_consulta",
      "conf.privilegio_elimina",
      "conf.privilegio_ver_docs",
      "users.jerarquia_main",
    )
    ->first();

    if (!$conf) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron usuarios registrados'
      );
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      
      $main_jerarquia = $conf->jerarquia_main;
      $loginPerM = $conf->login ? true : false;

      $main_privilegio_crear = $conf->privilegio_crear ? true : false;
      $main_privilegio_editar = $conf->privilegio_editar ? true : false;
      $main_privilegio_consulta = $conf->privilegio_consulta ? true : false;
      $main_privilegio_elimina = $conf->privilegio_elimina ? true : false;
      $main_privilegio_ver_docs = $conf->privilegio_ver_docs ? true : false;

      $permisos_gerencia = $this->configServiceGerencia->permisosGerencia($empresa,$usuario);
      $permisos_ingresos = $this->configServiceIngresos->permisosIngresos($empresa,$usuario);
      $permisos_egresos = $this->configServiceEgresos->permisosEgresos($empresa,$usuario);
      $permisos_inventarios = $this->configServiceInventarios->permisosInventarios($empresa,$usuario);
      $permisos_produ_process = $this->configServiceProduccionProceso->permisosProduccionProceso($empresa,$usuario);
      $permisos_finanzas = $this->configServiceFinanzas->permisosFinanzas($empresa,$usuario);
      $permisos_valor_humano = $this->configServiceValorHumano->permisosValorHumano($empresa,$usuario);
      $permisos_contabilidad = $this->configServiceContabilidad->permisosContabilidad($empresa,$usuario);
      $permisos_tec_info = $this->configServiceTecInformacion->permisosTecInformacion($empresa,$usuario);

      $dataMensaje = array(
        "status" => "success",
        "code" => 200,
        "statusPerm" => $loginPerM,
        "main_jerarquia" => $main_jerarquia,
        "main_perm_crear" => $main_privilegio_crear,
        "main_perm_editar" => $main_privilegio_editar,
        "main_perm_consulta" => $main_privilegio_consulta,
        "main_perm_elimina" => $main_privilegio_elimina,
        "main_perm_ver_docs" => $main_privilegio_ver_docs,

        "permisos_gerencia" => $permisos_gerencia,
        "permisos_ingresos" => $permisos_ingresos,
        "permisos_egresos" => $permisos_egresos,
        "permisos_inventarios" => $permisos_inventarios,
        "permisos_produ_process" => $permisos_produ_process,
        "permisos_finanzas" => $permisos_finanzas,
        "permisos_valor_humano" => $permisos_valor_humano,
        "permisos_contabilidad" => $permisos_contabilidad,
        "permisos_tec_info" => $permisos_tec_info,
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //ingresos
  //sos_inside/ingresos/catalogodemercancias
  //sos_inside/ingresos/catalogodeservicios
  //sos_inside/ingresos/altadeservicios
  //sos_inside/ingresos/lista_de_precios
  //sos_inside/ingresos/catalogodedescuentos
  //sos_inside/ingresos/altadedescuentos
  //sos_inside/ingresos/catalogodepromociones
  //sos_inside/ingresos/altadepromociones
  //sos_inside/ingresos/catalogodeimpuestos
  //sos_inside/ingresos/altadeimpuestos
  //sos_inside/ingresos/catalogodeclientes
  //sos_inside/ingresos/altadeclientes
  //sos_inside/ingresos/listadepedidos
  //sos_inside/ingresos/altadeopedidos
  //sos_inside/ingresos/altadeventas
  //sos_inside/ingresos/seguimientodeventas
  //btnAbreCatSeg
  //btnAbreAltaSeg
  //btnAbreCatDevol
  //btnAbreAltaDevol
  //sos_inside/ingresos/solicitudes_facturacion
  //sos_inside/ingresos/nueva_factura
  //menuEgresos
  //sos_inside/egresos/catalogodeproductos

  //sos_inside/egresos/altadeproductos
  //sos_inside/egresos/catalogodelotes
  //sos_inside/egresos/altadelotes
  //sos_inside/egresos/catalogodepedimentos
  //sos_inside/egresos/altadepedimentos
  //sos_inside/egresos/catalogodeservicios
  //sos_inside/egresos/altadeservicios
  //sos_inside/egresos/catalogodeactivosfijos
  //sos_inside/egresos/altadeactivosfijos
  //sos_inside/egresos/catalogodeactivosintangibles
  //sos_inside/egresos/altadeactivosintangibles
  //sos_inside/egresos/catalogodeproveedores
  //sos_inside/egresos/altadeproveedores
  //sos_inside/egresos/catalogodeestablecimientos
  //sos_inside/egresos/altadeestablecimientos
  //sos_inside/egresos/catalogoderequisiciones
  //sos_inside/egresos/altaderequisiciones
  //sos_inside/egresos/catalogodecotizaciones
  //sos_inside/egresos/altadecotizaciones
  //sos_inside/egresos/catalogode_erogacionesygastos
  //sos_inside/egresos/altade_erogacionesygastos
  //sos_inside/egresos/altadecompras
  //sos_inside/egresos/seguimientodecompras
  //sos_inside/egresos/reembolsos
  //sos_inside/egresos/justificacion_de_gastos

  //menuFinanzas
  //sos_inside/finanzas/catalogodecuentasbancarias
  //sos_inside/finanzas/altadecuentasbancarias
  //sos_inside/finanzas/catalogodecajas
  //sos_inside/finanzas/altadecajas
  //sos_inside/finanzas/catalogodemonederos_electronicos
  //sos_inside/finanzas/altademonederos_electronicos
  //sos_inside/finanzas/catalogodedispositivos
  //sos_inside/finanzas/altadedispositivos
  //sos_inside/finanzas/control_movimientos_bancarios
  //sos_inside/finanzas/control_movimientos_en_efectivo

  public function permisosFINANZASOrdenPago(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $queryPermFnzsPay = $this->configServiceFinanzas->permisosFinanzas($empresa,$usuario);

    if (!$queryPermFnzsPay) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron permisos registrados'
      );
    } else {
      $dataMensaje = array(
        "status" => "success",
        "code" => 200,
        "acceso_paym_ord" => TRUE
      );
    }

    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //menuValorHumano: any = [
  //{id: 1,name: 'Catalogos'},
  //{id: 2,name: 'Asistencias'}
  //{id: 3,name: 'Cálculo de nominas'},
  //{id: 4,name: 'Cálculo de aportaciones'},
  //{path:'centros_de_trabajo_alta',component: VHCentrosTrabajoAltaComponent,canActivate:[AuthGuardService]},
  //{path:'centros_de_trabajo_lista',component: VHCentrosTrabajoListaComponent,canActivate:[AuthGuardService]},
  //{path:'empleados_alta',component: VHEmpleadosAltaComponent,canActivate:[AuthGuardService]},
  //{path:'empleados_lista',component: VHEmpleadosListaComponent,canActivate:[AuthGuardService]},
  //{path:'empleados_asistencias',component: AsistenciasComponent,canActivate:[AuthGuardService]},
  //{path:'empleados_nomina',component: CalcNominasComponent,canActivate:[AuthGuardService]},
  //{path:'empleados_aportaciones',component: CalcAportacionesComponent,canActivate:[AuthGuardService]},

  public function permisosVHUMReembolsos(Request $request){
    $JwtAuth = new \JwtAuth();
    $jsonUser = $request->input('json');
    $parametros = json_decode($jsonUser);
    $parametrosArray = json_decode($jsonUser, true);
    $arrayMenuPerm = array();

    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        'user_token' => 'required|string',
      ]);

      if ($validate->fails()) {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 200,
          'message' => 'Usuario incorrecto ',
          'errors' => $validate->errors()
        );
      } else {
        $token_session = $JwtAuth->checkToken($parametrosArray['user_token'], true);
        $queryPermReem = $this->configServiceValorHumano->permisosValorHumano($token_session->empresa_token,$token_session->user_token);
        //echo count($queryPermMenu);
        $acceso_reembolsos = false;
        if ($queryPermReem['bool_acceso']) $acceso_reembolsos = true;
        $dataMensaje = array("status" => "success", "code" => 200, "acceso_reembolsos" => $acceso_reembolsos);
      }
    } else {
      $dataMensaje = array(
        'status' => 'error',
        'code' => 200,
        'message' => 'La información que intenta registrar no es valida'
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //menuContabilidad: any = [
  //sos_inside/contabilidad/catalogodecuentas'},
  //Estados Financieros'},
  //Reportes'},
  //menuTecInfo: any = [
  //Apps complementarias'},
  //sos_inside/tecnologias_info/soporte_sos'},
  //comunicación'},
  //Publicaciones'},
}
