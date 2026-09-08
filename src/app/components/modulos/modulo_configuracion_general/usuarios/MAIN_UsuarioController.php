<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use App\Models\User;
use Illuminate\Support\Facades\Validator;

class MAIN_UsuarioController extends Controller{
  public $key;
  public function __construct(){
    $this->key = 'dtclavessecreto-9876986986986986s';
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
      'user_jerarquia' => 'required|string',
      'user_empresas' => 'required|array',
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
      $user_jerarquia = $request->input('user_jerarquia');
      $user_empresas = $request->input('user_empresas');
      
      $OKNombreCompleto = isset($user_nombre_completo) && !empty($user_nombre_completo) && preg_match($JwtAuth->filtroAlfabetico(), $user_nombre_completo);
      $OKNickname = isset($user_nickname) && !empty($user_nickname) && preg_match($JwtAuth->filtroMail(), $user_nickname);
      $OKEmail = isset($user_email) && !empty($user_email);
      $OKJerarquia = isset($user_jerarquia) && !empty($user_jerarquia) && preg_match($JwtAuth->filtroAlfabetico(), $user_jerarquia);
      $OKEmpresas = isset($user_empresas) && !empty($user_empresas) && is_array($user_empresas) && count($user_empresas) > 0;

      if ($OKNombreCompleto && $OKNickname && $OKEmail && $OKJerarquia && $OKEmpresas) {
        $queryEmp = DB::select("SELECT emp.id,emp.zona_horaria,emp.root_tkn,pers.id AS userr,users.jerarquia_main FROM main_empresas AS emp JOIN main_empresa_usuario AS empuser JOIN vhum_empleados_catalogo AS pers 
          JOIN teci_usuarios_catalogo AS users WHERE emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.empleado = pers.id AND pers.id = users.empleado AND users.usuario_token = ?",
          [$usuario->empresa_token, $usuario->user_token]);

        foreach ($queryEmp as $vEmp) {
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

          $dataUser = new User();
          $dataUser->usuario_token = Str::uuid()->toString();
          $dataUser->nombre_completo = $user_nombre_completo;
          $dataUser->usuario_alias = $JwtAuth->encriptar($user_nickname);
          $dataUser->acceso_email = $JwtAuth->encriptar($user_email);
          $dataUser->login_permission = TRUE;
          $dataUser->jerarquia_main = $user_jerarquia;

          //$dataUser->tipo = 8;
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
          $savedNewUser = $dataUser->save();
          
          if ($savedNewUser) {
            $selectUser = $dataUser->id;
            $insertUserSettings = DB::table('teci_user_settings')->insert(array(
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
              $insertConfigIngr = DB::table('configuracion_systema_ingr')->insert(array(
                "acceso" => TRUE,
                "catalogos" => FALSE,
                "cat_merc" => FALSE,
                "cat_serv" => FALSE,
                "cat_prec" => FALSE,
                "cat_desc" => FALSE,
                "cat_prom" => FALSE,
                "cat_impu" => FALSE,
                "cat_clie" => FALSE,
                "ventas" => FALSE,
                "vent_ped" => FALSE,
                "vent_dir" => FALSE,
                "vent_seg" => FALSE,
                "vent_dev" => FALSE,
                "vent_fac" => FALSE,
                "jerarquia" => "D",
                "privilegio_crear" => FALSE,
                "privilegio_editar" => FALSE,
                "privilegio_consulta" => FALSE,
                "privilegio_elimina" => FALSE,
                "privilegio_ver_docs" => FALSE,
                "empresa" => $selectCompany,
                "usuario" => $selectUser,
              ));

              //egresos
              $insertConfigEegr = DB::table('configuracion_systema_eegr')->insert(array(
                "acceso" => TRUE,
                "catalogos" => FALSE,
                "cat_prod" => FALSE,
                "cat_serv" => FALSE,
                "cat_actf" => FALSE,
                "cat_acti" => FALSE,
                "cat_prov" => FALSE,
                "cat_esta" => FALSE,
                "compras" => FALSE,
                "comp_req" => FALSE,
                "comp_cot" => FALSE,
                "comp_dir" => FALSE,
                "comp_seg" => FALSE,
                "reembolsos" => FALSE,
                "justificaciones" => FALSE,
                "reportes" => FALSE,
                "jerarquia" => "D",
                "privilegio_crear" => FALSE,
                "privilegio_editar" => FALSE,
                "privilegio_consulta" => FALSE,
                "privilegio_elimina" => FALSE,
                "privilegio_ver_docs" => FALSE,
                "empresa" => $selectCompany,
                "usuario" => $selectUser,
              ));

              //finanzas
              $insertConfigEegr = DB::table('configuracion_systema_fnzs')->insert(array(
                "acceso" => TRUE,
                "catalogos" => FALSE,
                "cat_cban" => FALSE,
                "cat_caja" => FALSE,
                "cat_moel" => FALSE,
                "cat_disp" => FALSE,
                "cmov_ban" => FALSE,
                "cmov_efe" => FALSE,
                "paym_ord" => FALSE,
                "cuen_aju" => FALSE,
                "info_ban" => FALSE,
                "jerarquia" => "D",
                "privilegio_crear" => FALSE,
                "privilegio_editar" => FALSE,
                "privilegio_consulta" => FALSE,
                "privilegio_elimina" => FALSE,
                "privilegio_ver_docs" => FALSE,
                "empresa" => $selectCompany,
                "usuario" => $selectUser,
              ));

              //valor_humano
              $insertConfigVHum = DB::table('configuracion_systema_vhum')->insert(array(
                "acceso" => TRUE,
                "catalogos" => FALSE,
                "reembolsos" => FALSE,
                "reportes" => FALSE,
                "jerarquia" => "D",
                "privilegio_crear" => FALSE,
                "privilegio_editar" => FALSE,
                "privilegio_consulta" => FALSE,
                "privilegio_elimina" => FALSE,
                "privilegio_ver_docs" => FALSE,
                "empresa" => $selectCompany,
                "usuario" => $selectUser,
              ));

              //contabilidad
              $insertConfigCont = DB::table('configuracion_systema_cont')->insert(array(
                "acceso" => TRUE,
                "catalogos" => FALSE,
                "cat_cuentas" => FALSE,
                "estados_fin" => FALSE,
                "reportes" => FALSE,
                "jerarquia" => "D",
                "privilegio_crear" => FALSE,
                "privilegio_editar" => FALSE,
                "privilegio_consulta" => FALSE,
                "privilegio_elimina" => FALSE,
                "privilegio_ver_docs" => FALSE,
                "empresa" => $selectCompany,
                "usuario" => $selectUser,
              ));

              //tec_info
              $insertConfigTec = DB::table('configuracion_systema_teci')->insert(array(
                "acceso" => TRUE,
                "apps_complement" => FALSE,
                "soporte" => FALSE,
                "comunicacion" => FALSE,
                "publicaciones" => FALSE,
                "jerarquia" => "D",
                "privilegio_crear" => FALSE,
                "privilegio_editar" => FALSE,
                "privilegio_consulta" => FALSE,
                "privilegio_elimina" => FALSE,
                "privilegio_ver_docs" => FALSE,
                "empresa" => $selectCompany,
                "usuario" => $selectUser,
              ));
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
        }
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
}
