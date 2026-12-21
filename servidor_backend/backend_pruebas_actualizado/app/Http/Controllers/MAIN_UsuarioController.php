<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use App\Models\User;
use Illuminate\Support\Facades\Validator;
use App\Services\UserEmpresaService;
use App\Services\ConfigServiceGerencia;
use App\Services\ConfigServiceIngresos;
use App\Services\ConfigServiceEgresos;
use App\Services\ConfigServiceInventarios;
use App\Services\ConfigServiceProduccionProceso;
use App\Services\ConfigServiceFinanzas;
use App\Services\ConfigServiceValorHumano;
use App\Services\ConfigServiceContabilidad;
use App\Services\ConfigServiceTecInformacion;
use App\Services\ConfigServiceModules;
use Illuminate\Support\Facades\Storage;

class MAIN_UsuarioController extends Controller{
  public $key;
  protected $userEmpresaService;
  protected $configServiceGerencia;
  protected $configServiceIngresos;
  protected $configServiceEgresos;
  protected $configServiceInventarios;
  protected $configServiceProduccionProceso;
  protected $configServiceFinanzas;
  protected $configServiceValorHumano;
  protected $configServiceContabilidad;
  protected $configServiceTecInformacion;
  protected $configServiceModules;

  public function __construct(
    UserEmpresaService $userEmpresaService,
    ConfigServiceGerencia $configServiceGerencia,
    ConfigServiceIngresos $configServiceIngresos,
    ConfigServiceEgresos $configServiceEgresos,
    ConfigServiceInventarios $configServiceInventarios,
    ConfigServiceProduccionProceso $configServiceProduccionProceso,
    ConfigServiceFinanzas $configServiceFinanzas,
    ConfigServiceValorHumano $configServiceValorHumano,
    ConfigServiceContabilidad $configServiceContabilidad,
    ConfigServiceTecInformacion $configServiceTecInformacion,
    ConfigServiceModules $configServiceModules
  ) {
    $this->key = 'dtclavessecreto-9876986986986986s';
    $this->userEmpresaService = $userEmpresaService;
    $this->configServiceGerencia = $configServiceGerencia;
    $this->configServiceIngresos = $configServiceIngresos;
    $this->configServiceEgresos = $configServiceEgresos;
    $this->configServiceInventarios = $configServiceInventarios;
    $this->configServiceProduccionProceso = $configServiceProduccionProceso;
    $this->configServiceFinanzas = $configServiceFinanzas;
    $this->configServiceValorHumano = $configServiceValorHumano;
    $this->configServiceContabilidad = $configServiceContabilidad;
    $this->configServiceTecInformacion = $configServiceTecInformacion;
    $this->configServiceModules = $configServiceModules;
  }

  public function registraUsuarioNuevo(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'user_nombre_completo' => 'required|string',
      'user_nickname' => 'required|string',
      'user_email' => 'required|string',
      'user_codigo_accseso' => 'required|string',
      'user_password' => 'required|string',
      'user_jerarquia' => 'required|string',
      'user_permiso_crear' => 'required|boolean',
      'user_permiso_editar' => 'required|boolean',
      'user_permiso_consultar' => 'required|boolean',
      'user_permiso_cancelar' => 'required|boolean',
      'user_permiso_eliminar' => 'required|boolean',
      'user_permiso_ver_documentos' => 'required|boolean',
      'user_empresas' => 'required|array|min:1',
      'user_empresas.*.empresa_token' => 'required|string|exists:main_empresas,empresa_token'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido'.$validate->errors(),
				'errors' => $validate->errors()
			);
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $user_nombre_completo = $request->input('user_nombre_completo');
      $user_nickname = $request->input('user_nickname');
      $user_email = $request->input('user_email');
      $user_codigo_accseso = $request->input('user_codigo_accseso');
      $user_password = $request->input('user_password');
      $user_jerarquia = $request->input('user_jerarquia');
      $user_permiso_crear = $request->input('user_permiso_crear');
      $user_permiso_editar = $request->input('user_permiso_editar');
      $user_permiso_consultar = $request->input('user_permiso_consultar');
      $user_permiso_cancelar = $request->input('user_permiso_cancelar');
      $user_permiso_eliminar = $request->input('user_permiso_eliminar');
      $user_permiso_ver_documentos = $request->input('user_permiso_ver_documentos');
      $user_empresas = $request->input('user_empresas');
      
      $OKNombreCompleto = isset($user_nombre_completo) && !empty($user_nombre_completo) && preg_match($JwtAuth->filtroAlfabetico(), $user_nombre_completo);
      $OKNickname = isset($user_nickname) && !empty($user_nickname) && preg_match($JwtAuth->filtroMail(), $user_nickname);
      $OKEmail = isset($user_email) && !empty($user_email);
      $OKCodigoAccseso = isset($user_codigo_accseso) && !empty($user_codigo_accseso);
      $OKPassword = isset($user_password) && !empty($user_password);
      $OKJerarquia = isset($user_jerarquia) && !empty($user_jerarquia) && preg_match($JwtAuth->filtroAlfabetico(), $user_jerarquia);
      $OKEmpresas = isset($user_empresas) && !empty($user_empresas) && is_array($user_empresas) && count($user_empresas) > 0;

      if ($OKNombreCompleto && $OKNickname && $OKEmail && $OKCodigoAccseso && $OKPassword && $OKJerarquia && $OKEmpresas) {
        $maxFolioUser = DB::table('teci_usuarios_catalogo')->lockForUpdate()->max('usuario_folio');
        $folioUser = $maxFolioUser ? $maxFolioUser + 1 : 1;
      
        $dataUser = new User();
        $dataUser->usuario_token = Str::uuid()->toString();
        $dataUser->usuario_folio = $folioUser;
        $dataUser->nombre_completo = $user_nombre_completo;
        $dataUser->usuario_alias = $JwtAuth->encriptar($user_nickname);
        $dataUser->acceso_email = $JwtAuth->encriptarAccessClaves($user_email);

        $dataUser->acceso_codigo = $JwtAuth->encriptarAccessClaves($user_codigo_accseso);
        $dataUser->acceso_password = $JwtAuth->encriptarAccessClaves($user_password);

        $dataUser->login_permission = TRUE;
        $dataUser->tipo = 8;
        $dataUser->jerarquia_main = $user_jerarquia;
        $savedNewUser = $dataUser->save();
        
        if ($savedNewUser) {
          $selectUser = $dataUser->id;
          
          DB::table('teci_user_settings')->insert(array(
            "usuario" => $selectUser,
            "lenguaje" => "es",
            "privilegio_crear" => TRUE,
            "privilegio_editar" => TRUE,
            "privilegio_consulta" => TRUE,
            "privilegio_elimina" => TRUE,
            "privilegio_ver_docs" => TRUE,
          ));

          for ($i = 0; $i < count($user_empresas); $i++) {
            $company = $user_empresas[$i];
            $selectCompany = DB::table("main_empresas")->where("empresa_token",$company["empresa_token"])->value("id");

            DB::table('main_empresa_usuario')->insert(array(
              "empresa" => $selectCompany,
              "usuario" => $selectUser,
              "vinculacion_estado" => TRUE,
            ));

            //ingresos
            $this->userEmpresaService->permisoByMenuGenerar(
              config('modulos.tokens.gerencia'),
              $selectCompany,
              $selectUser,
              $user_permiso_crear,
              $user_permiso_editar,
              $user_permiso_consultar,
              $user_permiso_cancelar,
              $user_permiso_eliminar,
              $user_permiso_ver_documentos
            );

            $this->userEmpresaService->permisoByMenuGenerar(
              config('modulos.tokens.ingresos'),
              $selectCompany,
              $selectUser,
              $user_permiso_crear,
              $user_permiso_editar,
              $user_permiso_consultar,
              $user_permiso_cancelar,
              $user_permiso_eliminar,
              $user_permiso_ver_documentos
            );

            $this->userEmpresaService->permisoByMenuGenerar(
              config('modulos.tokens.egresos'),
              $selectCompany,
              $selectUser,
              $user_permiso_crear,
              $user_permiso_editar,
              $user_permiso_consultar,
              $user_permiso_cancelar,
              $user_permiso_eliminar,
              $user_permiso_ver_documentos
            );

            $this->userEmpresaService->permisoByMenuGenerar(
              config('modulos.tokens.inventarios'),
              $selectCompany,
              $selectUser,
              $user_permiso_crear,
              $user_permiso_editar,
              $user_permiso_consultar,
              $user_permiso_cancelar,
              $user_permiso_eliminar,
              $user_permiso_ver_documentos
            );

            $this->userEmpresaService->permisoByMenuGenerar(
              config('modulos.tokens.produccion'),
              $selectCompany,
              $selectUser,
              $user_permiso_crear,
              $user_permiso_editar,
              $user_permiso_consultar,
              $user_permiso_cancelar,
              $user_permiso_eliminar,
              $user_permiso_ver_documentos
            );

            $this->userEmpresaService->permisoByMenuGenerar(
              config('modulos.tokens.finanzas'),
              $selectCompany,
              $selectUser,
              $user_permiso_crear,
              $user_permiso_editar,
              $user_permiso_consultar,
              $user_permiso_cancelar,
              $user_permiso_eliminar,
              $user_permiso_ver_documentos
            );

            $this->userEmpresaService->permisoByMenuGenerar(
              config('modulos.tokens.valor_humano'),
              $selectCompany,
              $selectUser,
              $user_permiso_crear,
              $user_permiso_editar,
              $user_permiso_consultar,
              $user_permiso_cancelar,
              $user_permiso_eliminar,
              $user_permiso_ver_documentos
            );

            $this->userEmpresaService->permisoByMenuGenerar(
              config('modulos.tokens.contabilidad'),
              $selectCompany,
              $selectUser,
              $user_permiso_crear,
              $user_permiso_editar,
              $user_permiso_consultar,
              $user_permiso_cancelar,
              $user_permiso_eliminar,
              $user_permiso_ver_documentos
            );

            $this->userEmpresaService->permisoByMenuGenerar(
              config('modulos.tokens.tec_info'),
              $selectCompany,
              $selectUser,
              $user_permiso_crear,
              $user_permiso_editar,
              $user_permiso_consultar,
              $user_permiso_cancelar,
              $user_permiso_eliminar,
              $user_permiso_ver_documentos
            );
          }

          $dataMensaje = array(
            "status" => "success",
            "code" => 200,
            "message" => "El usuario $user_nombre_completo ha sido registrado"
          );
        } else {
          $dataMensaje = array(
            "status" => "error",
            "code" => 200,
            "message" => "Error en registro de usuario, verifique su información o comuniquese a soporte para más información"
          );
        }
        
        //usuario_token
        //usuario_folio
        //usuario_fecha_registro
        //usuario_alias
        //usuario_imagen_perfil
        //acceso_email
        //acceso_codigo
        //acceso_password
        //login_permission
        //jerarquia_main
        //tipo
        //empresa
        //empleado
        //acreedor
        //deudor
        //nombre_identificacion


        //$dataUser->inside_ssic = TRUE;
        //$dataUser->outside_descarga_xml = FALSE;
        //$dataUser->outside_logistica = FALSE;
        //$dataUser->outside_compras = FALSE;
        //$dataUser->outside_proyectos = FALSE;
        //$dataUser->outside_terceros = FALSE;
        //$dataUser->outside_terceros_associates = FALSE;
        //$dataUser->outside_terceros_clientes = FALSE;
        //$dataUser->outside_terceros_proveedores = FALSE;
        //$dataUser->outside_terceros_empleados = FALSE;
        //$dataUser->area = $selectArea;
        //$dataUser->registro = NULL;
      } else {
        $error_alerta = "";
        if (!$OKNombreCompleto) {$error_alerta = "Error al ingresar el nombre completo del usuario";}
        if (!$OKNickname) {$error_alerta = "Error al ingresar el nickname del usuario";}
        if (!$OKEmail) {$error_alerta = "Error al ingresar el correo electrónico del usuario";}
        if (!$OKEmpresas) {$error_alerta = "Error al obtener listado de empresas";}
        $dataMensaje = array(
          "status" => "error",
          "code" => 200,
          "message" => $error_alerta . ", verifique su información o comuniquese a soporte para más información"
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }
  
  public function catalogo_general_usuarios(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }
    
    $listUsuarios = DB::table("teci_usuarios_catalogo AS users")
    ->join("main_empresa_usuario AS empuser", "users.id", "empuser.usuario")
    ->join("main_empresas AS emp", "empuser.empresa", "emp.id")
    ->where('emp.empresa_token',$empresa)->get();
    
    if ($listUsuarios->isEmpty()) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron usuarios registrados'
      );
    } else {
      $JwtAuth = new \App\Helpers\JwtAuth();
      $usersArray = array();
      foreach ($listUsuarios as $vUsers) {
        $queryTipoUsuario = DB::table("teci_usuario_tipo AS utip")
        ->join("teci_usuarios_catalogo AS users", "utip.id", "users.tipo")
        ->where('users.usuario_token',$vUsers->usuario_token)
        ->select('utip.tipo')
        ->first();

        $row = array(
          "usuario_token" => $vUsers->usuario_token,
          "empresa_token" => $vUsers->empresa_token,
          "usuario_folio" => 'USER-'.$JwtAuth->generarFolio($vUsers->usuario_folio),
          "usuario_alias" => $JwtAuth->desencriptar($vUsers->usuario_alias),
          "usuario_has_pass" => ($vUsers->acceso_email == "" || $vUsers->acceso_codigo == "") && $vUsers->acceso_password == "" ? false : true,
          "login_permission" => $vUsers->login_permission ? true : false,
          "jerarquia_main" => $vUsers->jerarquia_main,
          "tipo" => $queryTipoUsuario ? $queryTipoUsuario->tipo : '',
          "verModalUsuario" => false,
          "desglose_info" => [],
        );
        $usersArray[] = $row;
      }
      
      $dataMensaje = array(
        'usuarios' => $usersArray,
        'code' => 200,
        'status' => 'success'
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function buscarUserPorFolio(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'user_folio' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $usuario_folio = $request->integer('user_folio');
      
      $vUsers = DB::table("teci_usuarios_catalogo AS users")
      ->join("main_empresa_usuario AS empuser", "users.id", "empuser.usuario")
      ->join("main_empresas AS emp", "empuser.empresa", "emp.id")
      ->where([
        'users.usuario_folio' => $usuario_folio,
        'emp.empresa_token' => $empresa
      ])
      ->first();

      if (!$vUsers) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron usuarios registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        return response()->json([
          "status" => "success", 
          "code" => 200, 
          "message" => "usuario encontrado", 
          "user_found_token" => $vUsers->usuario_token,
          "user_found_email" => $JwtAuth->desencriptar($vUsers->usuario_alias)
        ]);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function usuarios_desglose_completo(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_token' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $usuario_token = $request->input('usuario_token');
      
      $vUsers = DB::table("teci_usuarios_catalogo AS users")
      ->join("main_empresa_usuario AS empuser", "users.id", "empuser.usuario")
      ->join("main_empresas AS emp", "empuser.empresa", "emp.id")
      ->where([
        'users.usuario_token' => $usuario_token,
        'emp.empresa_token' => $empresa
      ])
      ->select("users.id AS id_user","emp.id AS emp_id","users.*","emp.empresa_token")
      ->first();

      if (!$vUsers) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron usuarios registrados'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        $usuario_info = [];

        $solicitudPermisos = [];
        $querySoliPerm = DB::table("teci_solicitudes_permisos AS solPerm")
        ->where([
          'soli_aprobada' => FALSE,
          'solicitud_perm_status' => TRUE,
          'user_emp' => $vUsers->emp_id,
          'solPerm.user_user' => $vUsers->id_user
        ])
        ->get();

        foreach ($querySoliPerm as $vSPerm) {
          $folio_permiso = "PERM-" . $JwtAuth->generarFolio($vSPerm->folio_permiso);

          $extend_modulo = match ($vSPerm->modulo) {
            'gerencia_ssic' => "Gerencia (SSIC)",
            'ingresos_ssic' => "Ingresos (SSIC)",
            'egresos_ssic' => "Egresos (SSIC)",
            'intentarios_ssic' => "Intentarios (SSIC)",
            'produc_process_ssic' => "Producción en proceso (SSIC)",
            'finanzas_ssic' => "Finanzas (SSIC)",
            'valor_humano_ssic' => "Valor humano (SSIC)",
            'contabilidad_ssic' => "Contabilidad (SSIC)",
            'tec_info_ssic' => "Tecnologías de la información (SSIC)",
            'ssic' => "SSIC",
            'descarga_xml' => "Descarga masiva de xml",
            'logistica' => "Logística",
            'cotizaciones' => "Cotizaciones",
            'gestion_proyectos' => "Gestión de proyectos",
            'ter_asoc' => "Asociados (Terceros)",
            'ter_cli' => "Clientes (Terceros)",
            'ter_prv' => "Proveedores (Terceros)",
            'ter_emp' => "Empleados (Terceros)",
            default     => "",
          };

          $extend_permiso = match ($vSPerm->permiso) {
            'acceso' => "Acceso al módulo (acceso general)",
            'crear' => "Captura y alta de información",
            'editar' => "Modificación de registros",
            'consulta' => "Lectura y revisión de datos",
            'cancelar' => "Invalidar folios o procesos (cancelación)",
            'eliminar' => "Borrado definitivo del sistema",
            'ver_docs' => "Gestión de documentos adjuntos",
            default     => "",
          };
          
          $solicitudPermisos[] = [
            "soli_permiso_token" => $vSPerm->token_permiso,
            "soli_permiso_folio" => $folio_permiso,
            "soli_permiso_fecha" => $JwtAuth->mostrarUnixAFechaMexico($vSPerm->fecha_permiso),
            "modulo" => $vSPerm->modulo,
            "extend_modulo" => $extend_modulo,
            "permiso" => $vSPerm->permiso,
            "extend_permiso" => $extend_permiso,
            "observaciones" => $JwtAuth->desencriptar($vSPerm->observaciones)
          ];
        }

        $listModulos = [];
        $queryTipoUsuario = DB::table("teci_usuario_tipo AS utip")
        ->join("teci_usuarios_catalogo AS users", "utip.id", "users.tipo")
        ->where('users.usuario_token',$vUsers->usuario_token)
        ->select('utip.tipo')
        ->first();

        $acceso_ssic = $this->configServiceModules->permisoSSICAcceso($empresa,$usuario_token);
        $permisos_descarga_xml = $this->configServiceModules->permisosDescargaXML($empresa,$usuario_token);
        $permisos_logistica = $this->configServiceModules->permisosLogistica($empresa,$usuario_token);
        $permisos_cotizaciones = $this->configServiceModules->permisosCotizaciones($empresa,$usuario_token);
        $permisos_gestion_proyectos = $this->configServiceModules->permisosGestionProyectos($empresa,$usuario_token);
        $terceros_asociados = $this->configServiceModules->permisosTercerosAsociados($empresa,$usuario_token);
        $terceros_clientes = $this->configServiceModules->permisosTercerosClientes($empresa,$usuario_token);
        $terceros_proveedores = $this->configServiceModules->permisosTercerosProveedores($empresa,$usuario_token);
        $terceros_empleados = $this->configServiceModules->permisosTercerosEmpleados($empresa,$usuario_token);

        $listModulos[] = [
          "acceso_ssic" => $acceso_ssic,
          "permisos_descarga_xml" => $permisos_descarga_xml,
          "permisos_logistica" => $permisos_logistica,
          "permisos_cotizaciones" => $permisos_cotizaciones,
          "permisos_gestion_proyectos" => $permisos_gestion_proyectos,
          "terceros_asociados" => $terceros_asociados,
          "terceros_clientes" => $terceros_clientes,
          "terceros_proveedores" => $terceros_proveedores,
          "terceros_empleados" => $terceros_empleados,
        ];
        
        $permisos_gerencia = $this->configServiceGerencia->permisosGerencia($empresa,$usuario_token);
        $permisos_ingresos = $this->configServiceIngresos->permisosIngresos($empresa,$usuario_token);
        $permisos_egresos = $this->configServiceEgresos->permisosEgresos($empresa,$usuario_token);
        $permisos_inventarios = $this->configServiceInventarios->permisosInventarios($empresa,$usuario_token);
        $permisos_produ_process = $this->configServiceProduccionProceso->permisosProduccionProceso($empresa,$usuario_token);
        $permisos_finanzas = $this->configServiceFinanzas->permisosFinanzas($empresa,$usuario_token);
        $permisos_valor_humano = $this->configServiceValorHumano->permisosValorHumano($empresa,$usuario_token);
        $permisos_contabilidad = $this->configServiceContabilidad->permisosContabilidad($empresa,$usuario_token);
        $permisos_tec_info = $this->configServiceTecInformacion->permisosTecInformacion($empresa,$usuario_token);

        $usuario_info[] = [
          "empresa_token" => $vUsers->empresa_token,
          "usuario_token" => $vUsers->usuario_token,
          "usuario_folio" => 'USER-'.$JwtAuth->generarFolio($vUsers->usuario_folio),
          "usuario_alias" => $JwtAuth->desencriptar($vUsers->usuario_alias),
          "usuario_has_pass" => ($vUsers->acceso_email == "" || $vUsers->acceso_codigo == "") && $vUsers->acceso_password == "" ? false : true,
          "login_permission" => $vUsers->login_permission ? true : false,
          "jerarquia_main" => $vUsers->jerarquia_main,
          "tipo" => $queryTipoUsuario ? $queryTipoUsuario->tipo : '',

          "solicitudes_permisos" => $solicitudPermisos,
          "listModulos" => $listModulos,
          "conf_gerencia" => $permisos_gerencia,
          "conf_ingresos" => $permisos_ingresos,
          "conf_egresos" => $permisos_egresos,
          "conf_inventarios" => $permisos_inventarios,
          "conf_produ_process" => $permisos_produ_process,
          "conf_finanzas" => $permisos_finanzas,
          "conf_valor_humano" => $permisos_valor_humano,
          "conf_contabilidad" => $permisos_contabilidad,
          "conf_tec_info" => $permisos_tec_info,
        ];

        return response()->json(["status" => "success", "code" => 200, "usuario" => $usuario_info]);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function generaPassCodeUserPersonalSOS(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'access_code' => 'required|string',
      'password_code' => 'required|string',
      'usuario_token' => 'required|string',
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
      $usuario_token = $request->input('usuario_token');
      $access_code = $request->input('access_code');
      $password_code = $request->input('password_code');

      $valida_usuario_token = isset($usuario_token) && !empty($usuario_token);
      $valida_access_code = isset($access_code) && !empty($access_code);
      $valida_password_code = isset($password_code) && !empty($password_code);

      if ($valida_usuario_token && $valida_access_code && $valida_password_code) {
        $queryCredenciales = DB::table("teci_usuarios_catalogo AS users")
        ->join("main_empresa_usuario AS empuser", "users.id", "=", "empuser.usuario")
        ->join("main_empresas AS emp", "empuser.empresa", "=", "emp.id")
        ->where('users.usuario_token',$usuario_token)
        ->where('emp.empresa_token',$empresa)
        ->get();

        foreach ($queryCredenciales as $vCred) {
          $updateCredenciales = DB::table("teci_usuarios_catalogo")
          ->where('usuario_token',$vCred->usuario_token)
          ->limit(1)->update(
            array(
              'acceso_codigo' => $JwtAuth->encriptarAccessClaves($access_code),
              'acceso_password' => $JwtAuth->encriptarAccessClaves($password_code)
            )
          );

          if ($updateCredenciales) {
            $dataMensaje = array(
              'status' => "success",
              'code' => 200,
              'message' => 'Códigos de acceso generados'
            );
          } else {
            $dataMensaje = array(
              'status' => 'error',
              'code' => 200,
              'message' => 'Códigos de acceso no generados'
            );
          }
        }
      } else {
        $mensaje_error = '';
        if (!$valida_usuario_token) {$mensaje_error = 'Error en usuario seleccionado, intentelo nuevamente o comuniquese a soporte';}
        if (!$valida_access_code) {$mensaje_error = 'Error en código de acceso de usuario seleccionado, intentelo nuevamente o comuniquese a soporte';}
        if (!$valida_password_code) {$mensaje_error = 'Error en password de usuario seleccionado, intentelo nuevamente o comuniquese a soporte';}
        $dataMensaje = array(
          'status' => 'error',
          'code' => 200,
          'message' => $mensaje_error
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function revocaPassCodeUserPersonalSOS(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'usuario_token' => 'required|string'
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
      $usuario_token = $request->input('usuario_token');
      
      if (isset($usuario_token) && !empty($usuario_token)) {
        //echo $usuario_token;
        $queryCredenciales = DB::table("teci_usuarios_catalogo AS users")
        //->join("main_empresa_usuario AS empuser", "users.id", "=", "empuser.usuario")
        //->join("main_empresas AS emp", "empuser.empresa", "=", "emp.id")
        ->where('users.usuario_token',$usuario_token)
        //->where('emp.empresa_token',$empresa)
        ->get();
        //echo count($queryCredenciales);exit;

        foreach ($queryCredenciales as $vCred) {
          $updateCredenciales = DB::table("teci_usuarios_catalogo")
          ->where('usuario_token',$vCred->usuario_token)
          ->limit(1)->update(
            array(
              'acceso_codigo' => NULL,
              'acceso_password' => NULL
            )
          );

          if ($updateCredenciales) {
            $dataMensaje = array(
              'status' => "success",
              'code' => 200,
              'message' => 'Códigos de acceso revocados'
            );
          } else {
            $dataMensaje = array(
              'status' => 'error',
              'code' => 200,
              'message' => 'Códigos de acceso no revocados'
            );
          }
        }
      } else {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 200,
          'message' => 'Error en usuario seleccionado, intentelo nuevamente o comuniquese a soporte'
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function userUpdatePass(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'currentPassword' => 'required|string',
      'newPassword' => 'required|string',
      'confirmPassword' => 'required|string',
    ]);

    if ($validate->fails()) {
			return response()->json([
        'status' => 'error',
        'code' => 200,
        'message' => 'El rango de fechas es inválido'
      ], 200);
    } 
    
    $JwtAuth = new \App\Helpers\JwtAuth();
    $authSsic = new \App\Helpers\AuthSsic();
    $currentPassword = $request->input('currentPassword');
    $newPassword = $request->input('newPassword');
    $confirmPassword = $request->input('confirmPassword');
    
    if (empty($currentPassword) || empty($newPassword) || empty($confirmPassword)) { // si existe token de identificacion envia losa datos decodificados
      return response()->json([
        'status' => 'success',
        'code' => 200,
        'message' => 'Su contraseña ha sido actualizada, su sesión se cerrará para poder iniciar con su nueva contraseña'
      ], 200);
    }
    $encryptCurrentPass = $JwtAuth->encriptarAccessClaves($currentPassword);
    //echo $currentPassword;
    $encryptNewPass = $JwtAuth->encriptarAccessClaves($newPassword);
    $encryptConfirmPass =  $JwtAuth->encriptarAccessClaves($confirmPassword);
    //devolver token o datos
    $authSsic->signupNewPass($usuario, $encryptCurrentPass, $encryptNewPass, $encryptConfirmPass);      
  }

  //perfil de usuario
  public function miUsuarioDatosGenerales(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }
    
    $JwtAuth = new \App\Helpers\JwtAuth();
    
    $userDataInfo = [];
    $queryUserData = DB::table("teci_usuarios_catalogo")
    ->where("usuario_token",$usuario)
    ->first();
    
    if (!$queryUserData) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontró información del usuario registrado'
      );
    } else {
      //$avatar =  nombre_completo 	usuario_alias 	usuario_imagen_perfil
      if (is_null($queryUserData->usuario_imagen_perfil) || $JwtAuth->desencriptar($queryUserData->usuario_imagen_perfil) == 'default-profile.png') { 
        $avatar = $JwtAuth->encriptaBase64(Storage::path('public/settings/default-profile.png'));
      } else { 
        $avatar = $JwtAuth->encriptaBase64(Storage::path('public/root/main_users/'.$JwtAuth->generar($queryUserData->usuario_folio).'-'. 
          $queryUserData->usuario_fecha_registro.'/'.$JwtAuth->desencriptar($queryUserData->usuario_imagen_perfil).'-profile.png'));
      }
      
      $userDataInfo[] = [
        "usuario_folio" => 'USER-'.$JwtAuth->generarFolio($queryUserData->usuario_folio),
        "nombre_completo" => $queryUserData->nombre_completo,//TipoUbicacion
        "email_registrado" => $JwtAuth->desencriptar($queryUserData->usuario_alias),//IdUbicacion
        "imagen_perfil" => $avatar,//RFCRemitenteDestinatario
      ];

      $dataMensaje = array(
        'info_user' => $userDataInfo,
        'code' => 200,
        'status' => 'success'
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function miUsuarioPermisos(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }
    
    $JwtAuth = new \App\Helpers\JwtAuth();
    
    $userDataPermisos = [];
    $queryUserData = DB::table("teci_usuarios_catalogo")
    ->where("usuario_token",$usuario)
    ->first();
    
    if (!$queryUserData) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontró información del usuario registrado'
      );
    } else {
      $queryTipoUsuario = DB::table("teci_usuario_tipo AS utip")
      ->join("teci_usuarios_catalogo AS users", "utip.id", "users.tipo")
      ->where('users.usuario_token',$queryUserData->usuario_token)
      ->select('utip.tipo')
      ->first();

      $acceso_ssic = $this->configServiceModules->permisoSSICAcceso($empresa,$queryUserData->usuario_token);
      $permisos_descarga_xml = $this->configServiceModules->permisosDescargaXML($empresa,$queryUserData->usuario_token);
      $permisos_logistica = $this->configServiceModules->permisosLogistica($empresa,$queryUserData->usuario_token);
      $permisos_cotizaciones = $this->configServiceModules->permisosCotizaciones($empresa,$queryUserData->usuario_token);
      $permisos_gestion_proyectos = $this->configServiceModules->permisosGestionProyectos($empresa,$queryUserData->usuario_token);
      $terceros_asociados = $this->configServiceModules->permisosTercerosAsociados($empresa,$queryUserData->usuario_token);
      $terceros_clientes = $this->configServiceModules->permisosTercerosClientes($empresa,$queryUserData->usuario_token);
      $terceros_proveedores = $this->configServiceModules->permisosTercerosProveedores($empresa,$queryUserData->usuario_token);
      $terceros_empleados = $this->configServiceModules->permisosTercerosEmpleados($empresa,$queryUserData->usuario_token);

      $listModulos[] = [
        "acceso_ssic" => $acceso_ssic,
        "permisos_descarga_xml" => $permisos_descarga_xml,
        "permisos_logistica" => $permisos_logistica,
        "permisos_cotizaciones" => $permisos_cotizaciones,
        "permisos_gestion_proyectos" => $permisos_gestion_proyectos,
        "terceros_asociados" => $terceros_asociados,
        "terceros_clientes" => $terceros_clientes,
        "terceros_proveedores" => $terceros_proveedores,
        "terceros_empleados" => $terceros_empleados,
      ];
      
      $permisos_gerencia = $this->configServiceGerencia->permisosGerencia($empresa,$queryUserData->usuario_token);
      $permisos_ingresos = $this->configServiceIngresos->permisosIngresos($empresa,$queryUserData->usuario_token);
      $permisos_egresos = $this->configServiceEgresos->permisosEgresos($empresa,$queryUserData->usuario_token);
      $permisos_inventarios = $this->configServiceInventarios->permisosInventarios($empresa,$queryUserData->usuario_token);
      $permisos_produ_process = $this->configServiceProduccionProceso->permisosProduccionProceso($empresa,$queryUserData->usuario_token);
      $permisos_finanzas = $this->configServiceFinanzas->permisosFinanzas($empresa,$queryUserData->usuario_token);
      $permisos_valor_humano = $this->configServiceValorHumano->permisosValorHumano($empresa,$queryUserData->usuario_token);
      $permisos_contabilidad = $this->configServiceContabilidad->permisosContabilidad($empresa,$queryUserData->usuario_token);
      $permisos_tec_info = $this->configServiceTecInformacion->permisosTecInformacion($empresa,$queryUserData->usuario_token);

      $userDataPermisos[] = [
        "empresa_token" => $empresa,
        "usuario_token" => $usuario,
        "login_permission" => $queryUserData->login_permission ? true : false,
        "jerarquia_main" => $queryUserData->jerarquia_main,
        "tipo" => $queryTipoUsuario ? $queryTipoUsuario->tipo : '',

        "conf_gerencia" => $permisos_gerencia,
        "conf_ingresos" => $permisos_ingresos,
        "conf_egresos" => $permisos_egresos,
        "conf_inventarios" => $permisos_inventarios,
        "conf_produ_process" => $permisos_produ_process,
        "conf_finanzas" => $permisos_finanzas,
        "conf_valor_humano" => $permisos_valor_humano,
        "conf_contabilidad" => $permisos_contabilidad,
        "conf_tec_info" => $permisos_tec_info,
        "listModulos" => $listModulos
      ];

      $dataMensaje = array(
        'permisos_user' => $userDataPermisos,
        'code' => 200,
        'status' => 'success'
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function miUsuarioSolicitarPermisos(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'modulo' => 'required|string',
      'permiso' => 'nullable|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $modulo = $request->input('modulo');
      $permiso = $request->input('permiso');
      $observaciones = "permiso de prueba";
      
      $vUser = DB::table("teci_usuarios_catalogo AS users")
      ->join("main_empresa_usuario AS emp_user", "users.id", "=", "emp_user.usuario")
      ->join("main_empresas AS emp", "emp_user.empresa", "=", "emp.id")
      ->where([
        "users.usuario_token" => $usuario, 
        "emp.empresa_token" => $empresa
      ])
      ->first();
      
      if (!$vUser) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron ordenes de dispersión de nómina registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();
        
        $extend_modulo = match ($modulo) {
          'gerencia_ssic' => "Gerencia (SSIC)",
          'ingresos_ssic' => "Ingresos (SSIC)",
          'egresos_ssic' => "Egresos (SSIC)",
          'intentarios_ssic' => "Intentarios (SSIC)",
          'produc_process_ssic' => "Producción en proceso (SSIC)",
          'finanzas_ssic' => "Finanzas (SSIC)",
          'valor_humano_ssic' => "Valor humano (SSIC)",
          'contabilidad_ssic' => "Contabilidad (SSIC)",
          'tec_info_ssic' => "Tecnologías de la información (SSIC)",
          'ssic' => "SSIC",
          'descarga_xml' => "Descarga masiva de xml",
          'logistica' => "Logística",
          'cotizaciones' => "Cotizaciones",
          'gestion_proyectos' => "Gestión de proyectos",
          'ter_asoc' => "Asociados (Terceros)",
          'ter_cli' => "Clientes (Terceros)",
          'ter_prv' => "Proveedores (Terceros)",
          'ter_emp' => "Empleados (Terceros)",
          default     => "",
        };

        $extend_permiso = match ($permiso) {
          'acceso' => "Acceso al módulo (acceso general)",
          'crear' => "Captura y alta de información",
          'editar' => "Modificación de registros",
          'consulta' => "Lectura y revisión de datos",
          'cancelar' => "Invalidar folios o procesos (cancelación)",
          'eliminar' => "Borrado definitivo del sistema",
          'ver_docs' => "Gestión de documentos adjuntos",
          default     => "",
        };
        $observaciones = "Solicitud de permiso para $extend_permiso";

        //da_te_default_timezone_set($vUser->zona_horaria);
        $select_empresa = DB::table("sos_personas AS people")
        ->join("main_empresas AS emp", "people.id", "=", "emp.persona")
        ->where("emp.empresa_token",$empresa)
        ->select('emp.id','people.abrev_nombre')
        ->first();

        $select_usuario = DB::table("teci_usuarios_catalogo")->where("usuario_token",$usuario)->first();
        $nombre_user = $select_usuario->nombre_completo;
        
        $maxFolioSistema = DB::table('teci_solicitudes_permisos')->lockForUpdate()->max('folio_permiso');
        $sql_folio = $maxFolioSistema ? $maxFolioSistema + 1 : 1;
        $extend_folio = "PERM-" . $JwtAuth->generarFolio($sql_folio);

        $token_auth = $JwtAuth->encriptarToken(time(), $select_empresa->id . $select_usuario->id . $modulo . $observaciones . time() - 500);

        $insertSoliPerm = DB::table('teci_solicitudes_permisos')
          ->insert(
            array(
              "token_permiso" => $token_auth,
              "folio_permiso" => $sql_folio,
              "fecha_permiso" => time(),
              "user_emp" => $select_empresa->id,
              "user_user" => $select_usuario->id,
              "modulo" => $modulo,
              "permiso" => $permiso,
              "observaciones" => $JwtAuth->encriptar($observaciones),
              "receptor" => 3,
              "solicitud_perm_status" => TRUE,
            )
          );

        if ($insertSoliPerm) {
          $titulo_ = "Permisos para usuarios";
          $mensaje_user = "El usuario $nombre_user de la empresa $select_empresa->abrev_nombre ha solicitado permiso para $extend_permiso en el módulo de $extend_modulo";
          $JwtAuth->notificacionPushDevices($JwtAuth->userAdminMain(), $titulo_, $mensaje_user);
          $dataMensaje = array("status" => "success", "code" => 200, "message" => "Solicitud de permiso generada con el folio $extend_folio");
        } else {
          $dataMensaje = array(
            "status" => "error",
            "code" => 200,
            "message" => "Solicitud de permiso no registrada, intentelo nuevamente o comuniquese a soporte",
          );
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }
}
