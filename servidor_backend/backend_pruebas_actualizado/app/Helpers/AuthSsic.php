<?php
namespace App\Helpers;
use Firebase\JWT\JWT;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use App\Models\User;
use Illuminate\Support\Facades\Storage;
use App\Models\PermisosModelo;
//session_start();
use Session;

class AuthSsic{
  public $key;
  public function __construct(){
    $this->key = 'dtclavessecreto-9876986986986986s';
  }

  public function resetPassFunction($user_token,$passPrimera,$passSegunda){
    $queryUserExiste = User::where([
      'usuario_token' => $user_token
    ])
    ->exists();

    if (!$queryUserExiste) {
      return response()->json([
        'status' => 'error',
        'code' => 401,
        'message' => 'Usuario no encontrado'
      ], 401);
    }

    $passCoinciden = $passPrimera == $passSegunda;
    if (!$passCoinciden) {
      return response()->json([
        'status' => 'error',
        'code' => 401,
        'message' => 'Las contraseñas no coinciden'
      ], 401);
    }

    $userUpdate = User::where('usuario_token',$user_token)
    ->limit(1)->update(array(
      'acceso_password' => $passSegunda
    ));

    if (!$userUpdate) {
      return response()->json([
        'status' => 'error',
        'code' => 401,
        'message' => 'Contraseña no actualizada'
      ], 401);
    }

    $userID = DB::table("teci_usuarios_catalogo")->where("usuario_token",$user_token)->value("id");
    //echo $user_token;
    $maxFolioBitacora = DB::table('teci_bitacora_actividad')->where('usuario',$userID)->lockForUpdate()->max('folio_bitacora');
    $folioBitacora = $maxFolioBitacora ? $maxFolioBitacora + 1 : 1;
      
    $insertBitacora = DB::table('teci_bitacora_actividad')
    ->insert(array(
      "token_bitacora" => Str::uuid()->toString(),
      "folio_bitacora" => $folioBitacora,
      "fecha_bitacora" => time(),
      "area" => '---',
      "subarea1" => '---',
      "subarea2" => '---',
      "folio_relacionado" => '---',
      "actividad" => 'actualizar password',
      "entrada" => '---',
      "salida" => NULL,
      "usuario" => $userID,
    ));
        
    if ($insertBitacora) {
      return response()->json([
        'status' => 'success',
        'code' => 200,
        'message' => 'Su contraseña ha sido actualizada'
      ], 200);
    } else {
      return response()->json([
        'status' => 'error',
        'code' => 401,
        'message' => 'Contraseña no actualizada'
      ], 401);
    }
  }

  public function signupNewPass($user_token,$currentPassword,$newPassword,$confirmPassword){
    $authJwt = new \App\Helpers\JwtAuth();
    //echo $user_token;

    $queryUserExiste = User::where([
      'usuario_token' => $user_token,
      'acceso_password' => $currentPassword
    ])
    ->exists();
    
    if (!$queryUserExiste) {
      return response()->json([
        'status' => 'error',
        'code' => 401,
        'message' => 'Usuario no encontrado'
      ], 401);
    }

    $queryLogin = User::where([
      'usuario_token' => $user_token,
      'acceso_password' => $currentPassword
    ])
    ->select('usuario_token','usuario_folio','usuario_fecha_registro','usuario_alias','usuario_imagen_perfil','login_permission','jerarquia_main')
    ->first();

    if (!$queryLogin->login_permission) {
      return response()->json([
        'status' => 'error',
        'code' => 403,
        'message' => 'Acceso no permitido, usuario bloqueado'
      ], 403);
    }

    $passCoinciden = $newPassword == $confirmPassword;
    if (!$passCoinciden) {
      return response()->json([
        'status' => 'error',
        'code' => 401,
        'message' => 'Las contraseñas no coinciden'
      ], 401);
    }

    $userUpdate = User::where([
      'usuario_token' => $user_token,
      'acceso_password' => $currentPassword,
    ])
    ->limit(1)->update(array(
      'acceso_password' => $confirmPassword,
    ));
    
    if (!$userUpdate) {
      return response()->json([
        'status' => 'error',
        'code' => 401,
        'message' => 'Contraseña no actualizada'
      ], 401);
    }

    $userID = DB::table("teci_usuarios_catalogo")->where("usuario_token",$user_token)->value("id");
    //echo $user_token;
    $maxFolioBitacora = DB::table('teci_bitacora_actividad')->where('usuario',$userID)->lockForUpdate()->max('folio_bitacora');
    $folioBitacora = $maxFolioBitacora ? $maxFolioBitacora + 1 : 1;
    
    $insertBitacora = DB::table('teci_bitacora_actividad')
    ->insert(array(
      "token_bitacora" => Str::uuid()->toString(),
      "folio_bitacora" => $folioBitacora,
      "fecha_bitacora" => time(),
      "area" => '---',
      "subarea1" => '---',
      "subarea2" => '---',
      "folio_relacionado" => '---',
      "actividad" => 'actualizar password',
      "entrada" => '---',
      "salida" => NULL,
      "usuario" => $userID,
    ));

    if ($insertBitacora) {
      return response()->json([
        'status' => 'success',
        'code' => 200,
        'message' => 'Su contraseña ha sido actualizada, su sesión se cerrará para poder iniciar con su nueva contraseña'
      ], 200);
    } else {
      return response()->json([
        'status' => 'error',
        'code' => 401,
        'message' => 'Contraseña no actualizada'
      ], 401);
    }
  }
  
  public function signupMobileSsic($codigo_acceso,$password,$tipo_app,$actividad_app){
      $authJwt = new \App\Helpers\JwtAuth();
      //buscar al uaurios con sus credencizales {"email":"mac24her@gmail.com","pass":"satellite2424a,"}
      $user = User::join("main_empresas","users.empresa","=","main_empresas.id")
      ->where([
          'users.codigo_acceso' => $codigo_acceso,
          'users.acceso_password' => $password,
      ])
      ->orwhere([
          'users.username' => $codigo_acceso,
          'users.acceso_password' => $password,
      ])->first();
      //return $user;
      // comprobar si son correctasas + Opciones Textos completos id_personal c_token
      $signup = false; //decetdp de autentificacion
      if (is_object($user)) {
          $signup = true;
      }
      //gerenera el tokern identificadoir
      if ($signup) {
          $permissionLogin = DB::select("SELECT permiso.login FROM permiso_login AS permiso
              JOIN main_empresas AS emp JOIN vhum_empleados_catalogo AS pers JOIN teci_usuarios_catalogo AS users WHERE permiso.empresa = emp.id
              AND emp.empresa_token = ? AND permiso.clasificacion = 2 AND
              (permiso.empleado is not null AND permiso.uprincipal is null AND permiso.empleado = pers.id
                  AND pers.id = users.empleado AND users.codigo_acceso = ? AND users.acceso_password = ?)
              OR permiso.clasificacion = 1 AND (permiso.uprincipal is not null AND permiso.empleado is null
                  AND permiso.uprincipal = users.id AND users.codigo_acceso = ? AND users.acceso_password = ?)",
              [$user->empresa_token,$codigo_acceso,$password,$codigo_acceso,$password]);
          if ($permissionLogin[0]->login == TRUE) {
              $time_entrada = time();
              $selectEmp = DB::select("SELECT emp.id,users.id AS userId,emp.zona_horaria,emp.root_tkn FROM main_empresas AS emp
                  JOIN main_empresa_usuario AS empuser JOIN vhum_empleados_catalogo AS pers JOIN teci_usuarios_catalogo AS users WHERE emp.empresa_token = ?
                  AND emp.id = empuser.empresa AND empuser.empleado = pers.id
                  AND pers.id = users.empleado AND users.usuario_token= ?",[$user->empresa_token,$user->user_token]);
              //echo $user_token;
              date_default_timezone_set($selectEmp[0]->zona_horaria);

              $folioBitacora = DB::select("SELECT IF (max(bit_act.folio_bitacora) IS NOT NULL,
          (max(bit_act.folio_bitacora)+1),1) AS folio FROM teci_bitacora_actividad AS bit_act
          JOIN main_empresas AS emp WHERE bit_act.empresa = emp.id AND emp.empresa_token = ?",[$user->empresa_token]);

          $tokenBiracora = $authJwt->encriptarToken($folioBitacora[0]->folio.$time_entrada.$user->empresa_token.$codigo_acceso.$password.$user->user_token,$tipo_app,$actividad_app);
              $insertBitacora = DB::table('teci_bitacora_actividad')
              ->insert(array(
                  "token_bitacora" => $tokenBiracora,
                  "folio_bitacora" => $folioBitacora[0]->folio,
                  "fecha_bitacora" => $time_entrada,
                  "vhum_personal_area AS area" => NULL,
                  "subarea1" => NULL,
                  "subarea2" => NULL,
                  "folio_relacionado" => NULL,
                  "actividad" => $actividad_app,
                  "entrada" => $time_entrada,
                  "salida" => NULL,
                  "usuario" => $selectEmp[0]->userId,
                  "empresa" => $selectEmp[0]->id,
              ));

              $dataEmpresa = DB::select("SELECT emp.zona_horaria,emp.zona_horaria_utc,ispa.codigo_pais,
                  people.materno,people.paterno,people.nombre,people.denominacion_rs,people.rfc_generico,
                  people.rfc,people.tax_id,people.img_perfil FROM main_empresas AS emp
                  JOIN sos_personas AS people JOIN teci_pais AS ispa WHERE people.nacionalidad = ispa.id
                  AND people.id = emp.persona AND emp.empresa_token = ?",[$user->empresa_token]);

              if ($dataEmpresa[0]->denominacion_rs == '') {
                  $nombreEmpresa = $authJwt->desencriptar($dataEmpresa[0]->paterno)." ".$authJwt->desencriptar($dataEmpresa[0]->materno)." ".$authJwt->desencriptar($dataEmpresa[0]->nombre);
              } else {
                  $nombreEmpresa = $authJwt->desencriptar($dataEmpresa[0]->denominacion_rs);
              }
              $rfc_generico = $dataEmpresa[0]->rfc_generico;

              if ($dataEmpresa[0]->rfc != NULL) {
                  $rfc_prov = $authJwt->desencriptar($dataEmpresa[0]->rfc);
              } else {
                  $rfc_prov = '---';
              }

              if ($dataEmpresa[0]->tax_id != NULL) {
                  $tax_id_prov = $authJwt->desencriptar($dataEmpresa[0]->tax_id);
              } else {
                  $tax_id_prov = '---';
              }
              //echo $authJwt->desencriptar($dataEmpresa[0]->img_perfil);
              $logoTipo = $authJwt->encriptaBase64(Storage::path('public/root/'.$user->root_tkn.'/0007-core/'.$authJwt->desencriptar($dataEmpresa[0]->img_perfil)));

              $alertaList = DB::select("SELECT * FROM teci_notificaciones AS alert INNER JOIN main_empresas AS emp 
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
              [$user->empresa_token,$user->user_token]);

              $infoUser = User::join("tipo_usuario","users.tipo","=","tipo_usuario.id_tipo")
              ->join("vhum_empleados_catalogo AS pers","users.empleado","=","pers.id")
              ->join("teci_user_settings AS sett","pers.id","=","sett.personal")
              ->join("vhum_personal_area AS area","pers.area","=","area.id")
              ->join("vhum_personal_cargo AS cargo","pers.cargo","=","cargo.id")
              ->join("sos_personas AS people","pers.empleado_name","=","people.id")
              ->join("main_empresa_usuario AS empuser","pers.id","=","empuser.empleado")
              ->join("main_empresas","empuser.empresa","=","main_empresas.id")
              ->where([
                  'codigo_acceso' => $codigo_acceso,
                  'password' => $password,
              ])->get();
              $areadb = $authJwt->desencriptar($infoUser[0]->areaemp);
              if ($infoUser[0]->areaemp == 'MkljUG5ya01tZUNqYjlrNkRaZ0ljQT09OjoxMjM0NTY3ODEyMzQ1Njc4') {
                  $areasettings = 'airneg';
              } else if ($infoUser[0]->areaemp == 'OHNPcXphaG5ac3dFVFVtZW5UT3dRdz09OjoxMjM0NTY3ODEyMzQ1Njc4') {
                  $areasettings = 'aerger';
              } else if ($infoUser[0]->areaemp == 'akVjZ2ZyVzBJM3Q2QmYvbE96VmFoQT09OjoxMjM0NTY3ODEyMzQ1Njc4') {
                  $areasettings = 'atseer';
              } else if ($infoUser[0]->areaemp == 'MjlOOWJJZDYvU2NOSXE4TDlNbCt1Zz09OjoxMjM0NTY3ODEyMzQ1Njc4') {
                  $areasettings = 'avsleh';
              } else if ($infoUser[0]->areaemp == 'QnZUL2pXcytLTnN3RlRDaWZWaUkwUHd6elVuU3dDSEl0UDFYak9ZSG1WWT06OjEyMzQ1Njc4MTIzNDU2Nzg=') {
                 if ($infoUser[0]->empresa_token =    'bkdERG1KRUF2Ui9IdnNTUkcxSXJQNytmbHlFclQwc2RXMWw0SGlvWndSTnp3N3NYNUJGUlVQVFNscTUrYnVROG4zQW96UDlEWnJMWUR0MU1RNklxa0I5M0pqOW8xanhaZFM3b3E3Q29ROWFiR0tSZm4vb2psbkx0REZwNzNlQk9jVUNxWjM1Wnp6c3FOa0t6STNUcUFnRTI4dkdMNVNGclNSQmpqeVRRTUc5VlgyWVFhMzZxQWF0QlpLMWgxem5BZ1ZkV0ovYVMrL0kv  YjRIWlV6WElZdlNGbUdxdEFhdUtqdjlmbkFxcG1qcXVsK05BQVBHNytPaG9nQ2RCazA2US9zV0hBa2JLTnVXK0poWUhsU1JpYlE9PTo6MTIzNDU2NzgxMjM0NTY3OA==') {
                      $areasettings = 'aprtsieif';
                  } else {
                      $areasettings = 'asctsieif';
                  }
              } else if ($infoUser[0]->areaemp == 'U0FyNDFBeWVpZ3V4d3ZTQklNZjBldmFwY3BHZUkvSHF3RmxkVjZqRTM3ST06OjEyMzQ1Njc4MTIzNDU2Nzg=') {
                  $areasettings = 'aAsdemg';
              }
              //echo $authJwt->encriptar('default-profile.png');exit;
              //echo $authJwt->generar($infoUser[0]->folio_pers)." ".$authJwt->encriptarRegistro($infoUser[0]->empresa_token);
              if ($authJwt->desencriptar($infoUser[0]->img_perfil) == 'default-profile.png') {
                  $avatar = 'https://backend.sos-mexico.com.mx/settings/'.$authJwt->desencriptar($infoUser[0]->img_perfil);
              } else {
                  $avatar = $authJwt->encriptaBase64(Storage::path('public/root/'.$infoUser[0]->root_tkn.
                  '/0004-vhm/catalogos/employees/'.$authJwt->generar($infoUser[0]->folio_pers).'-'.
                  $infoUser[0]->fecha_alta_pers.'/'.$authJwt->desencriptar($infoUser[0]->img_perfil).'-profile.png'));
              }
              $array_user = array(
                  'user_token' => $user->user_token,
                  'empresa_token' => $user->empresa_token,
              );
              $user_token = JWT::encode($array_user,$this->key,'HS256');
              
              $data_user = array(
                  'company_name' => $nombreEmpresa,
                  'zona_horaria' => $dataEmpresa[0]->zona_horaria,
                  'zona_horaria_utc' => $dataEmpresa[0]->zona_horaria_utc,
                  'codigo_pais' => $dataEmpresa[0]->codigo_pais,
                  'rfc_generico' => $rfc_generico,
                  'rfc_prov' => $rfc_prov,
                  'tax_id_prov' => $tax_id_prov,
                  'logotypo' => $logoTipo,
                  'name' => ucwords($authJwt->desencriptar($infoUser[0]->paterno)." ".$authJwt->desencriptar($infoUser[0]->materno)." ".$authJwt->desencriptar($infoUser[0]->nombre)),
                  'jerarquia' => $infoUser[0]->jerarquia,
                  'area' => ucfirst(strtolower($areadb)),
                  'areasettings' => $areasettings,
                  'cargo' => ucfirst(strtolower($authJwt->desencriptar($infoUser[0]->cargo))),
                  'total_notificaciones' => count($alertaList),
                  'avatar' => $avatar,
                  'iat' => time(),
                  'exp' => time() + (7 * 24 * 60 * 60),
              );
              
              $dataMensaje = array(
                  'status' => 'success',
                  'code' => 200,
                  'user_token' => $user_token,
                  'data_user' => $data_user,
                  'total_notificaciones' => count($alertaList),
                  'validate_process' => $tipo_app,
                  'lenguaje' => $infoUser[0]->lenguaje,
              );

          } else {
              $dataMensaje = array(
                  'status' => 'error',
                  'code' => 404,
                  'message' => 'Acceso no permitido'
              );
          }
      } else {
          $dataMensaje = array(
              'status' => 'error',
              'code' => 200,
              'message' => 'Código de acceso o contraseña incorrectos',
              'password' => $codigo_acceso,
          );

      }

      return $dataMensaje;
  }
  
  public function signupReload($user_token){
      $usuario = $authJwt->checkToken($user_token,true);
      //echo $usuario->user_token;//buscar al uaurios con sus credencizales {"email":"mac24her@gmail.com","pass":"satellite2424a,"}
      $user = User::join("main_empresas AS emp","users.empresa","=","emp.id")
      ->where([
          'emp.empresa_token' => $usuario->empresa_token,
          'users.usuario_token' => $usuario->user_token,
      ])->first();
      //return $user;
      // comprobar si son correctasas + Opciones Textos completos id_personal c_token
      $signup = false; //decetdp de autentificacion
      if (is_object($user)) {
          $signup = true;
      }
      //gerenera el tokern identificadoir
      if ($signup) {
          $permissionLogin = DB::select("SELECT permiso.login FROM permiso_login AS permiso
              JOIN main_empresas AS emp JOIN vhum_empleados_catalogo AS pers JOIN teci_usuarios_catalogo AS users WHERE permiso.empresa = emp.id
              AND emp.empresa_token = ? AND permiso.clasificacion = 2 AND
              (permiso.empleado is not null AND permiso.uprincipal is null AND permiso.empleado = pers.id
                  AND pers.id = users.empleado AND users.usuario_token = ?)
              OR permiso.clasificacion = 1 AND (permiso.uprincipal is not null AND permiso.empleado is null
                  AND permiso.uprincipal = users.id AND users.usuario_token = ?)",
              [$user->empresa_token,$user->user_token,$user->user_token]);
          if ($permissionLogin[0]->login == TRUE) {
              $histBitacora = DB::table("teci_bitacora_actividad AS histBitacora")
              ->join("main_empresas AS emp","histBitacora.empresa","=","emp.id")
              ->join("teci_usuarios_catalogo AS users","histBitacora.usuario","=","users.id")
              ->where([
                  'emp.empresa_token' => $user->empresa_token,
                  'users.usuario_token' => $user->user_token,
              ])->get();
              if (count($histBitacora) == 0) {
                  $enlaceLink = 'administracion_actualiza_contrasena';
              } else if (count($histBitacora) == 1) {
                  $histBitacoraSinUser = DB::table("teci_bitacora_actividad AS histBitacora")
                  ->join("main_empresas AS emp","histBitacora.empresa","=","emp.id")
                  ->where([
                      'emp.empresa_token' => $user->empresa_token,
                  ])->get();
                  if (count($histBitacoraSinUser) == 1) {
                      $enlaceLink = 'administracion_completa_registro';
                      $token = array(
                          'user_token' => $user->user_token,
                          'empresa_token' => $user->empresa_token,
                          'iat' => time(),
                          'exp' => time() + (7 * 24 * 60 * 60),
                      );
                  } else if (count($histBitacoraSinUser) > 1) {
                      $enlaceLink = 'sos_inside/home';
                  }
              } else {
                  $enlaceLink = 'sos_inside/home';
              }
                  $dataMensaje = array(
                      'status' => 'success',
                      'code' => 200,
                      'enlaceLink' => $enlaceLink,
                  );

          } else {
              $dataMensaje = array(
                  'status' => 'error',
                  'code' => 404,
                  'message' => 'Acceso no permitido'
              );
          }
      } else {
          $dataMensaje = array(
              'status' => 'error',
              'code' => 404,
              'message' => 'Código de acceso o contraseña incorrectos',
          );

      }

      return $dataMensaje;
  }

  public function signupAcessEnableForce($area,$subarea1,$subarea2,$folioRelacionado,$company,$user_token,$codeAccessForce,$actividad){
      $authJwt = new \App\Helpers\JwtAuth();
      $user = User::join("main_empresas AS emp","users.empresa","=","emp.id")
      ->where([
          'emp.empresa_token' => $company,
          'users.usuario_token' => $user_token,
          'users.special_token_access' => $codeAccessForce,
      ])->first();
      //return $user;
      // comprobar si son correctasas + Opciones Textos completos id_personal c_token
      $signup = false; //decetdp de autentificacion
      if (is_object($user)) {
          $signup = true;
      }
      //gerenera el tokern identificadoir
      if ($signup) {
          $time_entrada = time();
          $selectEmp = DB::select("SELECT emp.id,users.id AS userId,emp.zona_horaria,emp.root_tkn FROM main_empresas AS emp
              JOIN main_empresa_usuario AS empuser JOIN vhum_empleados_catalogo AS pers JOIN teci_usuarios_catalogo AS users WHERE emp.empresa_token = ?
              AND emp.id = empuser.empresa AND empuser.empleado = pers.id
              AND pers.id = users.empleado AND users.usuario_token= ?",[$company,$user_token]);
          //echo $user_token;
          date_default_timezone_set($selectEmp[0]->zona_horaria);

          $folioBitacora = DB::select("SELECT IF (max(bit_act.folio_bitacora) IS NOT NULL,
          (max(bit_act.folio_bitacora)+1),1) AS folio FROM teci_bitacora_actividad AS bit_act
          JOIN main_empresas AS emp WHERE bit_act.empresa = emp.id AND emp.empresa_token = ?",[$company]);

      $tokenBiracora = $authJwt->encriptarToken($folioBitacora[0]->folio.$time_entrada.$area.rand(10,10).
          $subarea1.$subarea2.$folioRelacionado.$actividad.$company.$user_token);
          $insertBitacora = DB::table('teci_bitacora_actividad')
          ->insert(array(
              "token_bitacora" => $tokenBiracora,
              "folio_bitacora" => $folioBitacora[0]->folio,
              "fecha_bitacora" => $time_entrada,
              "vhum_personal_area AS area" => $area,
              "subarea1" => $subarea1,
              "subarea2" => $subarea2,
              "folio_relacionado" => $folioRelacionado,
              "actividad" => $actividad,
              "entrada" => $time_entrada,
              "salida" => NULL,
              "usuario" => $selectEmp[0]->userId,
              "empresa" => $selectEmp[0]->id,
          ));
          $dataMensaje = array(
              'status' => 'success',
              'code' => 200,
              "time_entrada" => date('d-m-Y H:i:s',$time_entrada),
              'message' => 'acceso correcto en la fecha: '.date('d-m-Y H:i:s',$time_entrada),
              'verifAccessCode' => $tokenBiracora,
          );
      } else {
          $dataMensaje = array(
              'status' => 'error',
              'code' => 404,
              'message' => 'Código de acceso incorrecto',
          );

      }

      return $dataMensaje;
  }
}