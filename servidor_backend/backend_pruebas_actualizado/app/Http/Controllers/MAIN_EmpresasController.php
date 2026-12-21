<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Firebase\JWT\JWT;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Response;
use App\Models\EmpresasModelo;
use App\Services\UserEmpresaService;
use QRCode;

class MAIN_EmpresasController extends Controller{
  protected $userEmpresaService;

  public function __construct(UserEmpresaService $userEmpresaService) {
    $this->userEmpresaService = $userEmpresaService;
  }

  public function listaEmpresasAll(){
    $jwtAuth = new \App\Helpers\JwtAuth();
    $arrayCompanies = array();
    $empList = EmpresasModelo::join("sos_personas AS people", "emp.persona", "=", "people.id")
      ->join("teci_pais AS ispa", "people.nacionalidad", "=", "ispa.id")
      ->where("emp.status_empresa", "=", TRUE)->get();

    foreach ($empList as $value) {
      $nombreEmpresa = $value->denominacion_rs == '' ? $jwtAuth->desencriptarNombres($value->paterno, $value->materno, $value->nombre) : $jwtAuth->desencriptar($value->denominacion_rs);
      $rfc_generico = $value->rfc_generico;
      $rfc_emp = $value->rfc != NULL ? $jwtAuth->desencriptar($value->rfc) : '---';
      $tax_id_emp = $value->tax_id != NULL ? $jwtAuth->desencriptar($value->tax_id) : '---';
      $logoTipo = "https://downloads.sos-mexico.com.mx/empresa_img/" . $value->empresa_token;

      $row = array(
        "empresa_token" => $value->empresa_token,
        "name_abrev" => $value->abrev_nombre,
        "company_name" => $nombreEmpresa,
        "zona_horaria" => $value->zona_horaria,
        "zona_horaria_utc" => $value->zona_horaria_utc,
        "codigo_pais" => $value->codigo_pais,
        "rfc_generico" => $rfc_generico,
        "rfc_company" => $rfc_emp,
        "tax_id_company" => $tax_id_emp,
        "logotypo" => $logoTipo,
      );
      $arrayCompanies[] = $row;
    }
    $dataMensaje = array(
      'companies' => $arrayCompanies,
      'code' => 200,
      'status' => 'success',
    );
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function empresaConfigEegr(Request $request){
    $jwtAuth = new \App\Helpers\JwtAuth();
    $jsonUser = $request->input('json');
    $parametros = json_decode($jsonUser);
    $parametrosArray = json_decode($jsonUser, true);
    $permisos_egresos = array();

    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        "user_token" => "required|string",
        "empresa_token" => "required|string",
      ]);
      if ($validate->fails()) {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 200,
          'message' => 'Usuario incorrecto ' . $validate->errors(),
          'errors' => $validate->errors()
        );
      } else {
        $usuario = $jwtAuth->checkToken($parametrosArray["user_token"], true);
        $empresa_token = $parametrosArray["empresa_token"];

        $queryConfigEegr = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
        ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
        ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
        ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
        ->where([
          "list_menu.token_modulo_acceso" => config('modulos.tokens.egresos'),
          "emp.empresa_token" => $empresa_token, 
          "users.usuario_token" => $usuario
        ])
        ->get();

        foreach ($queryConfigEegr as $vCegr) {
          $row_ee_conf = array(
            "bool_acceso" => (bool)$vCegr->privilegio_acceso,	
            "bool_perm_crear" => (bool)$vCegr->privilegio_crear,	
            "bool_perm_editar" => (bool)$vCegr->privilegio_editar,	
            "bool_perm_consulta" => (bool)$vCegr->privilegio_consulta,	
            "bool_perm_cancelar" => (bool)$vCegr->privilegio_cancelar,
            "bool_perm_elimina" => (bool)$vCegr->privilegio_elimina,	
            "bool_perm_ver_docs" => (bool)$vCegr->privilegio_ver_docs,
          );
          $permisos_egresos[] = $row_ee_conf;
        }

        $dataMensaje = array("status" => "success", "code" => 200, "conf_egresos" => $permisos_egresos);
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

  public function listaempresasAssociates(Request $request){
    $jwtAuth = new \App\Helpers\JwtAuth();
    $jsonUser = $request->input('json');
    $parametros = json_decode($jsonUser);
    $parametrosArray = json_decode($jsonUser, true);
    $arrayEmp = array();

    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        'token_back_ter' => 'required|string',
      ]);
      if ($validate->fails()) {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 200,
          'message' => 'Usuario incorrecto ' . $validate->errors(),
          'errors' => $validate->errors()
        );
      } else {
        $usuario = $jwtAuth->checkToken($parametrosArray['token_back_ter'], true);

        $empList = EmpresasModelo::join("sos_personas AS people", "emp.persona", "=", "people.id")
          ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
          ->join("vhum_empleados_catalogo AS pers", "empuser.personal", "=", "pers.id")
          ->join("teci_usuarios_catalogo AS users", "pers.usuario", "=", "users.id")
          ->join("teci_usuario_tipo AS tpuser", "users.tipo", "=", "tpuser.id")
          ->where([
            "tpuser.tipo" => "associate",
            "users.usuario_token" => $usuario->user_token
          ])->get();

        foreach ($empList as $value) {

          if ($value->denominacion_rs == '') {
            $nombreEmpresa = $jwtAuth->desencriptar($value->paterno) . " " . $jwtAuth->desencriptar($value->materno) . " " . $jwtAuth->desencriptar($value->nombre);
          } else {
            $nombreEmpresa = $jwtAuth->desencriptar($value->denominacion_rs);
          }

          $rfc_generico = $value->rfc_generico;

          if ($value->rfc != NULL) {
            $rfc_emp = $jwtAuth->desencriptar($value->rfc);
          } else {
            $rfc_emp = '---';
          }

          if ($value->tax_id != NULL) {
            $tax_id_emp = $jwtAuth->desencriptar($value->tax_id);
          } else {
            $tax_id_emp = '---';
          }

          //echo $jwtAuth->desencriptar($value->img_perfil);
          $logoTipo = $jwtAuth->encriptaBase64(Storage::path('public/root/' . $value->root_tkn . '/0007-core/' . $jwtAuth->desencriptar($value->img_perfil)));

          $arrayforeach = array(
            "empresa_token" => $value->empresa_token,
            "company_name" => $nombreEmpresa,
            "rfc_generico" => $rfc_generico,
            "rfc_company" => $rfc_emp,
            "tax_id_company" => $tax_id_emp,
            "logotypo" => $logoTipo,
          );
          $arrayEmp[] = $arrayforeach;
        }
        $dataMensaje = array(
          'listCompanies' => $arrayEmp,
          'code' => 200,
          'status' => 'success',
        );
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

  public function selectEmpresasAssociates(Request $request){
    $jwtAuth = new \App\Helpers\JwtAuth();
    $jsonUser = $request->input('json');
    $parametros = json_decode($jsonUser);
    $parametrosArray = json_decode($jsonUser, true);

    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        'token_back_ter' => 'required|string',
        'emp_selected' => 'required|string',
      ]);
      if ($validate->fails()) {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 200,
          'message' => 'Usuario incorrecto ' . $validate->errors(),
          'errors' => $validate->errors()
        );
      } else {
        $usuario = $jwtAuth->checkToken($parametrosArray['token_back_ter'], true);

        $empList = EmpresasModelo::join("sos_personas AS people", "emp.persona", "=", "people.id")
          ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
          ->join("vhum_empleados_catalogo AS pers", "empuser.personal", "=", "pers.id")
          ->join("settings AS conf", "pers.id", "=", "conf.personal")
          ->join("area AS ar", "pers.area", "=", "ar.id")
          ->join("cargo AS car", "pers.cargo", "=", "car.id")
          ->join("teci_usuarios_catalogo AS users", "pers.usuario", "=", "users.id")
          ->join("teci_usuario_tipo AS tpuser", "users.tipo", "=", "tpuser.id")
          ->where([
            "tpuser.tipo" => "associate",
            "emp.empresa_token" => $parametrosArray['emp_selected'],
            "users.usuario_token" => $usuario->user_token
          ])->get();

        foreach ($empList as $value) {
          $infoUser = DB::table("teci_usuarios_catalogo AS users")
            ->join("vhum_empleados_catalogo AS pers", "users.id", "=", "pers.usuario")
            ->join("settings", "pers.id", "=", "settings.personal")
            ->join("sos_personas AS people", "pers.personal", "=", "people.id")
            ->where([
              "users.usuario_token" => $usuario->user_token
            ])->get();

          $name_user_data = ucwords($jwtAuth->desencriptar($infoUser[0]->paterno) . " " .
            $jwtAuth->desencriptar($infoUser[0]->materno) . " " . $jwtAuth->desencriptar($infoUser[0]->nombre));

          if ($value->denominacion_rs == '') {
            $nombreEmpresa = $jwtAuth->desencriptar($value->paterno) . " " . $jwtAuth->desencriptar($value->materno) . " " . $jwtAuth->desencriptar($value->nombre);
          } else {
            $nombreEmpresa = $jwtAuth->desencriptar($value->denominacion_rs);
          }

          $rfc_generico = $value->rfc_generico;

          if ($value->rfc != NULL) {
            $rfc_emp = $jwtAuth->desencriptar($value->rfc);
          } else {
            $rfc_emp = '---';
          }

          if ($value->tax_id != NULL) {
            $tax_id_emp = $jwtAuth->desencriptar($value->tax_id);
          } else {
            $tax_id_emp = '---';
          }

          $logoTipo = $jwtAuth->encriptaBase64(Storage::path('public/root/' . $value->root_tkn . '/0007-core/' . $jwtAuth->desencriptar($value->img_perfil)));

          if ($jwtAuth->desencriptar($value->img_perfil) == 'default-profile.png') {
            $avatar = $jwtAuth->encriptaBase64(Storage::path('public/settings/default-profile.png'));
          } else {
            $avatar = $jwtAuth->encriptaBase64(Storage::path('public/root/' . $value->root_tkn .
              '/0004-vhm/catalogos/employees/' . $jwtAuth->generar($value->folio_pers) . '-' .
              $value->fecha_alta_pers . '/' . $jwtAuth->desencriptar($value->img_perfil) . '-profile.png'));
          }

          $areadb = $jwtAuth->desencriptar($value->areaemp);
          if ($value->areaemp == 'MkljUG5ya01tZUNqYjlrNkRaZ0ljQT09OjoxMjM0NTY3ODEyMzQ1Njc4') {
            $areasettings = 'airneg';
          } else if ($value->areaemp == 'OHNPcXphaG5ac3dFVFVtZW5UT3dRdz09OjoxMjM0NTY3ODEyMzQ1Njc4') {
            $areasettings = 'aerger';
          } else if ($value->areaemp == 'akVjZ2ZyVzBJM3Q2QmYvbE96VmFoQT09OjoxMjM0NTY3ODEyMzQ1Njc4') {
            $areasettings = 'atseer';
          } else if ($value->areaemp == 'MjlOOWJJZDYvU2NOSXE4TDlNbCt1Zz09OjoxMjM0NTY3ODEyMzQ1Njc4') {
            $areasettings = 'avsleh';
          } else if ($value->areaemp == 'NUxVVURJNXp2OGNlUFpCUm52dVJsdz09OjoxMjM0NTY3ODEyMzQ1Njc4') {
            $areasettings = 'acsleo';
          } else if ($value->areaemp == 'QnZUL2pXcytLTnN3RlRDaWZWaUkwUHd6elVuU3dDSEl0UDFYak9ZSG1WWT06OjEyMzQ1Njc4MTIzNDU2Nzg=') {
            if ($value->empresa_token =    'bkdERG1KRUF2Ui9IdnNTUkcxSXJQNytmbHlFclQwc2RXMWw0SGlvWndSTnp3N3NYNUJGUlVQVFNscTUrYnVROG4zQW96UDlEWnJMWUR0MU1RNklxa0I5M0pqOW8xanhaZFM3b3E3Q29ROWFiR0tSZm4vb2psbkx0REZwNzNlQk9jVUNxWjM1Wnp6c3FOa0t6STNUcUFnRTI4dkdMNVNGclNSQmpqeVRRTUc5VlgyWVFhMzZxQWF0QlpLMWgxem5BZ1ZkV0ovYVMrL0kv  YjRIWlV6WElZdlNGbUdxdEFhdUtqdjlmbkFxcG1qcXVsK05BQVBHNytPaG9nQ2RCazA2US9zV0hBa2JLTnVXK0poWUhsU1JpYlE9PTo6MTIzNDU2NzgxMjM0NTY3OA==') {
              $areasettings = 'aprtsieif';
            } else {
              $areasettings = 'asctsieif';
            }
          } else if ($value->areaemp == 'U0FyNDFBeWVpZ3V4d3ZTQklNZjBldmFwY3BHZUkvSHF3RmxkVjZqRTM3ST06OjEyMzQ1Njc4MTIzNDU2Nzg=') {
            $areasettings = 'aasdemg';
          }

          //echo $jwtAuth->desencriptar($value->img_perfil);
          $logoTipo = $jwtAuth->encriptaBase64(Storage::path('public/root/' . $value->root_tkn . '/0007-core/' . $jwtAuth->desencriptar($value->img_perfil)));

          $companies_working = 1;

          $selectCompanies = DB::select("SELECT COUNT(emp.id) AS workingCompanies FROM empresas AS emp 
                        JOIN empresapersonal AS empuser JOIN personal AS pers JOIN usuarios AS users 
                        JOIN tipo_usuario AS tpuser WHERE emp.id = empuser.empresa AND empuser.personal = pers.id
                        AND pers.usuario = users.id AND users.tipo = tpuser.id AND tpuser.tipo = 'associate' 
                        AND users.usuario_token = ?", [$usuario->user_token]);

          foreach ($selectCompanies as $vComSel) {
            $companies_working = $vComSel->workingCompanies;
          }

          $token = array(
            "user_token" => $value->user_token,
            "empresa_token" => $parametrosArray['emp_selected'],
          );

          $data_user = array(
            "user_token" => $value->user_token,
            "empresa_token" => $parametrosArray['emp_selected'],
            "companies_working" => $companies_working,
            "company_name" => $nombreEmpresa,
            "zona_horaria" => $value->zona_horaria,
            "zona_horaria_utc" => $value->zona_horaria_utc,
            "codigo_pais" => $value->codigo_pais,
            "rfc_generico" => $rfc_generico,
            "rfc_emp" => $rfc_emp,
            "tax_id_emp" => $tax_id_emp,
            "name" => $name_user_data,
            "lenguaje" => $value->lenguaje,
            "jerarquia" => $value->jerarquia,
            "area" => ucfirst(strtolower($areadb)),
            "areasettings" => $areasettings,
            "cargo" => ucfirst(strtolower($jwtAuth->desencriptar($value->cargo))),
            "iat" => time(),
            "exp" => time() + (7 * 24 * 60 * 60),
            "logotypo" => $logoTipo,
            "avatar" => $avatar,
          );

          $jwt = JWT::encode($token, "dtclavessecreto-9876986986986986s", "HS256");
          $jwt_data_user = JWT::encode($data_user, "dtclavessecreto-9876986986986986s", "HS256");
          $decodeTkn = JWT::decode($jwt_data_user, "dtclavessecreto-9876986986986986s", ["HS256"]);

          $dataMensaje = array(
            "status" => 'success',
            "code" => 200,
            "back_token" => $jwt,
            "data_user" => $decodeTkn,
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

  public function empresaCompleteRegistro(Request $request){
    $jwtAuth = new \App\Helpers\JwtAuth();
    $jsonUser = $request->input('json');
    $parametros = json_decode($jsonUser);
    $parametrosArray = json_decode($jsonUser, true);
    $arrayEmpVig = array();

    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        'user_token' => 'required|string',
      ]);
      if ($validate->fails()) {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 200,
          'message' => 'Usuario incorrecto ' . $validate->errors(),
          'errors' => $validate->errors()
        );
      } else {
        $usuario = $jwtAuth->checkToken($parametrosArray['user_token'], true);

        $empList = EmpresasModelo::join("sos_personas AS people", "emp.persona", "=", "people.id")
          ->join("teci_usuarios_catalogo AS users", "emp.usuario_administrador", "=", "users.id")
          ->join("solicitud_registro AS soli", "users.registro", "=", "soli.id_solicitud_registro")
          ->where([
            'emp.empresa_token' => $usuario->empresa_token,
            'users.usuario_token' => $usuario->user_token,
          ])->get();

        foreach ($empList as $value) {

          if ($value->denominacion_rs == '') {
            $nombreEmpresa = $jwtAuth->desencriptar($value->paterno) . " " . $jwtAuth->desencriptar($value->materno) . " " . $jwtAuth->desencriptar($value->nombre);
            $tipoPersona = 'persona física';
          } else {
            $nombreEmpresa = $jwtAuth->desencriptar($value->denominacion_rs);
            $tipoPersona = 'persona moral';
          }

          if ($value->rfc_taxId != NULL) {
            $dataResRfc = $jwtAuth->desencriptar($value->rfc_taxId);
          } else {
            $dataResRfc = $value->rfc_generico;
          }

          $arrayforeach = array(
            'empresa_token' => $value->empresa_token,
            'company_name' => $nombreEmpresa,
            'tipoPersona' => $tipoPersona,
            'company_rfc' => $dataResRfc,
            'fecha_nac_const' => gmdate('Y-m-d H:i:s', $value->fecha_nac_const),
            'telefono' => $jwtAuth->desencriptar($value->telefono),
            'extension' => $jwtAuth->desencriptar($value->extension),
            'correo' => $jwtAuth->desencriptar($value->correo),
          );
          $arrayEmpVig[] = $arrayforeach;
        }
        $dataMensaje = array(
          'arrayEmpVig' => $arrayEmpVig,
          'code' => 200,
          'status' => 'success',
        );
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

  public function buscaRfcAllEmpresaOut(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'tipoEmp' => 'required|string',
      'nombre' => 'required|string',
      'emp_rfc' => 'nullable|string',
      'id_tax' => 'nullable|string',
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'Los datos enviados son inválidos',
				'errors' => $validate->errors()
			);
    } else {
      $jwtAuth = new \App\Helpers\JwtAuth();
      $paramtipoEmp   = $request->input('tipoEmp');
      $paramNombreEmp = strtolower(trim($request->input('nombre')));
      $paramRfc       = strtolower(trim((string)$request->input('emp_rfc')));
      $paramIdTax     = strtolower(trim((string)$request->input('id_tax')));

      $isValidTipo = isset($paramtipoEmp) && !empty($paramtipoEmp) && preg_match($jwtAuth->filtroRfc(), $paramtipoEmp);
      $isValidNombre = isset($paramNombreEmp) && !empty($paramNombreEmp) && preg_match($jwtAuth->filtroAlfabetico(), $paramNombreEmp);

      if (!$isValidTipo || !$isValidNombre) {
        return response()->json([
          'status'  => 'error',
          'message' => 'Nombre o tipo de empresa con formato incorrecto'
        ], 400);
      }

      $queryEmpresas = DB::table("main_empresas AS emp")
      ->join("sos_personas AS people", "emp.persona", "people.id")
      ->join("teci_pais AS ps", "people.nacionalidad", "ps.id")
      ->where(['emp.status_empresa' => true])
      ->get();

      $isRfcValid   = $jwtAuth->bool_rfc($paramRfc);
      $isTaxIdValid = $jwtAuth->bool_rfc($paramIdTax);
      $rfcsGenericos = ['xaxx010101000', 'xax010101000', 'xexx010101000'];
      // Determinamos si debemos omitir el RFC por ser genérico
      $isRfcGenerico = in_array($paramRfc, $rfcsGenericos, true);

      foreach ($queryEmpresas as $fEmp) {
        $nombreEmp = $fEmp->denominacion_rs != '' ? strtolower($jwtAuth->desencriptar($fEmp->denominacion_rs)) : strtolower($jwtAuth->desencriptarNombres($fEmp->paterno, $fEmp->materno, $fEmp->nombre));
        $rfcEmp = $fEmp->rfc != NULL ? strtolower($jwtAuth->desencriptar($fEmp->rfc)) : "";
        $taxIdEmp = $fEmp->tax_id != NULL ? strtolower($jwtAuth->desencriptar($fEmp->tax_id)) : "";

        if ($isRfcValid && !$isRfcGenerico && $paramRfc === $rfcEmp) {
          return response()->json([
            'status'  => 'error',
            'message' => 'La empresa verificada ya ha sido registrada con nombre ' . strtoupper($nombreEmp)
          ], 409);
        }

        // Coincidencia por TAX ID
        if ($isTaxIdValid && $paramIdTax === $taxIdEmp) {
          return response()->json([
            'status'  => 'error',
            'message' => 'La empresa verificada ya ha sido registrada con nombre ' . strtoupper($nombreEmp)
          ], 409);
        }

        // Coincidencia por Nombre (solo si no se envió/validó RFC ni TAX ID)
        if (!$isRfcValid && !$isTaxIdValid && $paramNombreEmp === $nombreEmp) {
          return response()->json([
            'status'  => 'error',
            'message' => 'La empresa verificada ya ha sido registrada con nombre ' . strtoupper($nombreEmp)
          ], 409);
        }
      }

      return response()->json([
        'status'  => 'success',
        'message' => 'La empresa con nombre/razón social ' . strtoupper($paramNombreEmp) . ' no ha sido registrada'
      ], 200);
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function empresaPerfil(Request $request){
    $jwtAuth = new \App\Helpers\JwtAuth();
    $jsonServ = $request->input('json');
    $parametros = json_decode($jsonServ);
    $parametrosArray = json_decode($jsonServ, true);
    $dataEmpresa = array();

    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        "user_token" => "string",
        "empresa_token" => "required|string",
      ]);

      if ($validate->fails()) {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 200,
          'message' => 'Empresa invalido' . $validate->errors(),
          'errors' => $validate->errors()
        );
      } else {
        $usuario = $jwtAuth->checkToken($parametrosArray["user_token"], true);
        $empresa_token = $parametrosArray["empresa_token"];

        $empList = EmpresasModelo::join("sos_personas AS people", "emp.persona", "=", "people.id")
        ->join("teci_pais AS ispa", "people.nacionalidad", "=", "ispa.id")
        ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
        ->where("emp.status_empresa", "=", TRUE)
        ->where("emp.empresa_token",$empresa_token)
        ->where('users.usuario_token',$usuario->user_token)
        ->get();

        foreach ($empList as $vEmp) {
          //da_te_default_timezone_set('UTC');
          $logoTipoName = $jwtAuth->desencriptar($vEmp->img_perfil);
          $tkn_root = $vEmp->root_tkn;
          $logoTipo = $jwtAuth->encriptaBase64(Storage::path($logoTipoName == "empresa_desconocida.png" ? 'public/settings/empresa_desconocida.png' : "public/root/$tkn_root/0007-core/$logoTipoName"));

					$queryRegimenFiscal = DB::table("sos_regimen_fiscal")
					->where("id",$vEmp->emp_regimen_fiscal)
					->select('token_regimen_fiscal','clave','descripcion')
					->first();
          $regFiscalEmpToken = !is_null($vEmp->emp_regimen_fiscal) && $queryRegimenFiscal ? $queryRegimenFiscal->token_regimen_fiscal : '';
          $regFiscalEmpDescripcion = !is_null($vEmp->emp_regimen_fiscal) && $queryRegimenFiscal ? $queryRegimenFiscal->clave."-".$queryRegimenFiscal->descripcion : '';

          $row = array(
            "empresa_token" => $vEmp->empresa_token,
            "empresa_folio" => 'EMP-'.$jwtAuth->generarFolio($vEmp->empresa_folio),
            "name_abrev" => $vEmp->abrev_nombre,
            "company_name" => $vEmp->denominacion_rs == '' ? $jwtAuth->desencriptarNombres($vEmp->paterno, $vEmp->materno, $vEmp->nombre) : $jwtAuth->desencriptar($vEmp->denominacion_rs),
            "codigo_pais" => $vEmp->codigo_pais,
            "rfc_generico" => $vEmp->rfc_generico,
            "rfc_company" => $vEmp->rfc != NULL ? $jwtAuth->desencriptar($vEmp->rfc) : '---',
            "tax_id_company" => $vEmp->tax_id != NULL ? $jwtAuth->desencriptar($vEmp->tax_id) : '---',
            "logotypo" => $logoTipo,
            "emp_regimen_fiscal_token" => $regFiscalEmpToken,
            "emp_regimen_fiscal_descripcion" => $regFiscalEmpDescripcion,
            "emp_habilita_centros_de_trabajo" => $vEmp->habilita_centros_de_trabajo ? true : false,
            "fecha_nac_const" => !is_null($vEmp->fecha_nac_const) && $vEmp->fecha_nac_const != '' ? gmdate('Y-m-d H:i:s', $vEmp->fecha_nac_const) : '',
            "zona_horaria" => $vEmp->zona_horaria,
            "zona_horaria_utc" => $vEmp->zona_horaria_utc,
            "moneda_code" => $vEmp->e_moneda_code,
            "moneda_decimales" => $vEmp->e_moneda_decimales
          );
          $dataEmpresa[] = $row;
        }
        $dataMensaje = array(
          'empresaInfo' => $dataEmpresa,
          'code' => 200,
          'status' => 'success',
        );
      }
    } else {
      $dataMensaje = array(
        'status' => 'error',
        'code' => 200,
        'message' => 'Los datos no son correctos'
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function empresaDetalle(Request $request){
    $jwtAuth = new \App\Helpers\JwtAuth();
    $jsonServ = $request->input('json');
    $parametros = json_decode($jsonServ);
    $parametrosArray = json_decode($jsonServ, true);
    $dataEmpresa = array();

    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        "user_token" => "string",
        "empresa_token" => "required|string",
      ]);

      if ($validate->fails()) {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 200,
          'message' => 'Empresa invalido' . $validate->errors(),
          'errors' => $validate->errors()
        );
      } else {
        $usuario = $jwtAuth->checkToken($parametrosArray["user_token"], true);
        $empresa_token = $parametrosArray["empresa_token"];

        $empList = EmpresasModelo::join("sos_personas AS people", "emp.persona", "=", "people.id")
        ->join("teci_pais AS ispa", "people.nacionalidad", "=", "ispa.id")
        ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
        ->where("emp.status_empresa", "=", TRUE)
        ->where("emp.empresa_token",$empresa_token)
        ->where('users.usuario_token',$usuario->user_token)
        ->get();

        foreach ($empList as $value) {
          $nombreEmpresa = $value->denominacion_rs == '' ? $jwtAuth->desencriptarNombres($value->paterno, $value->materno, $value->nombre) : $jwtAuth->desencriptar($value->denominacion_rs);
          $rfc_generico = $value->rfc_generico;
          $rfc_emp = $value->rfc != NULL ? $jwtAuth->desencriptar($value->rfc) : '---';
          $tax_id_emp = $value->tax_id != NULL ? $jwtAuth->desencriptar($value->tax_id) : '---';
          $logoTipo = "https://downloads.sos-mexico.com.mx/empresa_img/" . $value->empresa_token;

          $list_users_vinculados = array();
          $list_users_no_vinculados = array();
          $queryUsers = DB::table("teci_usuarios_catalogo AS users")
          //->join("main_empresa_usuario AS empuser", "users.id", "empuser.usuario")
          //->join("main_empresas AS emp", "empuser.empresa", "emp.id")
          //->where("emp.empresa_token",$empresa_token)
          ->get();

          foreach ($queryUsers as $vUser) {
            $queryUsersVinc = DB::table("teci_usuarios_catalogo AS users")
            ->join("main_empresa_usuario AS empuser", "users.id", "empuser.usuario")
            ->join("main_empresas AS emp", "empuser.empresa", "emp.id")
            ->where("users.usuario_token",$vUser->usuario_token)
            ->where("emp.empresa_token",$value->empresa_token)
            ->get();

            $userRow = array(
              "usuario_token" => $vUser->usuario_token,
              "usuario_folio" => 'USER-'.$jwtAuth->generarFolio($vUser->usuario_folio),
              "usuario_alias" => $jwtAuth->desencriptar($vUser->usuario_alias),
            );
            if (count($queryUsersVinc) == 1) {
              $list_users_vinculados[] = $userRow;
            } else {
              $list_users_no_vinculados[] = $userRow;
            }
          }

          //$queryUsersNoVinc = DB::table('teci_usuarios_catalogo AS users')
          //->whereNotIn('users.id', function($query) use ($empresa_token) {
          //  $query->select('empuser.usuario')
          //  ->from('main_empresa_usuario AS empuser')
          //  ->join('main_empresas AS emp', 'empuser.empresa', '=', 'emp.id')
          //  ->where('emp.empresa_token', $empresa_token);
          //})
          //->get();
          //foreach ($queryUsersNoVinc as $vUserNoRel) {
          //  $userNoRow = array(
          //    "usuario_token" => $vUserNoRel->usuario_token,
          //    "usuario_folio" => 'USER-'.$jwtAuth->generarFolio($vUserNoRel->usuario_folio),
          //    "usuario_alias" => $jwtAuth->desencriptar($vUserNoRel->usuario_alias),
          //  );
          //  $list_users_no_vinculados[] = $userNoRow;
          //}
          
          $row = array(
            "empresa_token" => $value->empresa_token,
            "name_abrev" => $value->abrev_nombre,
            "company_name" => $nombreEmpresa,
            "zona_horaria" => $value->zona_horaria,
            "zona_horaria_utc" => $value->zona_horaria_utc,
            "codigo_pais" => $value->codigo_pais,
            "rfc_generico" => $rfc_generico,
            "rfc_company" => $rfc_emp,
            "tax_id_company" => $tax_id_emp,
            "logotypo" => $logoTipo,
            "usuarios_vinculados" => $list_users_vinculados,
            "usuarios_no_vinculados" => $list_users_no_vinculados,
          );
          $dataEmpresa[] = $row;
        }
        $dataMensaje = array(
          'empresaInfo' => $dataEmpresa,
          'code' => 200,
          'status' => 'success',
        );
      }
    } else {
      $dataMensaje = array(
        'status' => 'error',
        'code' => 200,
        'message' => 'Los datos no son correctos'
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function vincularEmpresaUsuario(Request $request){
    $jwtAuth = new \App\Helpers\JwtAuth();
    $jsonServ = $request->input('json');
    $parametros = json_decode($jsonServ);
    $parametrosArray = json_decode($jsonServ, true);

    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        "user_token" => "required|string",
        "empresa_token" => "required|string",
        "usuario_token" => "required|string",
      ]);

      if ($validate->fails()) {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 200,
          'message' => 'Empresa invalido' . $validate->errors(),
          'errors' => $validate->errors()
        );
      } else {
        $usuario = $jwtAuth->checkToken($parametrosArray["user_token"], true);
        $empresa_token = $parametrosArray["empresa_token"];
        $usuario_token = $parametrosArray["usuario_token"];

        $OKempresa_token = isset($empresa_token) && !empty($empresa_token);
        $OKusuario_token = isset($usuario_token) && !empty($usuario_token);

        if ($OKempresa_token && $OKusuario_token) {
          $empresa_id = DB::table("main_empresas")->where("empresa_token",$empresa_token)->value("id");
          $usuario_id = DB::table("teci_usuarios_catalogo")->where("usuario_token",$usuario_token)->value("id");

          $queryVincula = DB::table("main_empresa_usuario")
          ->insert(array(
            "empresa" => $empresa_id,
            "usuario" => $usuario_id,
            "vinculacion_estado" => TRUE
          ));

          if ($queryVincula) {
            $dataMensaje = array(
              'status' => 'success', 
              'code' => 200, 
              'message' => 'Usuario y empresa han sido vinculados'
            );
          } else {
            $dataMensaje = array(
              'status' => 'success', 
              'code' => 200, 
              'message' => 'Usuario y empresa no vinculados'
            );
          }
        } else {
          $mensaje_error = "";
          if (!$OKempresa_token) $mensaje_error = "Error al seleccionar empresa, intentelo nuevamente o comuniquese a soporte";
          if (!$OKusuario_token) $mensaje_error = "Error al seleccionar usuario, intentelo nuevamente o comuniquese a soporte";
          $dataMensaje = array('status' => 'error', 'code' => 200, 'message' => $mensaje_error);
        }
        
      }
    } else {
      $dataMensaje = array(
        'status' => 'error',
        'code' => 200,
        'message' => 'Los datos no son correctos'
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function registraEmpresaMin(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'rfc_generico' => 'required|string',
      'emp_rfc' => 'nullable|string',
      'id_tax' => 'nullable|string',
      'tipoEmp' => 'required|string',
      'subtipoEmp' => 'required|string',
      'razon_social' => 'nullable|string',
      'abrev' => 'nullable|string',
      'comercial_nombre' => 'nullable|string',
      'curp' => 'nullable|string',
      'paistoken' => 'nullable|string',
      'sitio_web' => 'nullable|string',
      'tknRegimenFiscal' => 'nullable|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $jwtAuth = new \App\Helpers\JwtAuth();
      $rfc_generico = $request->input('rfc_generico');
      $emp_rfc = $request->input('emp_rfc');
      $rfc_emp = NULL;
      $id_tax = $request->input('id_tax');
      $idtax = NULL;
      $tipoEmp = $request->input('tipoEmp');
      $subtipoEmp = $request->input('subtipoEmp');
      $razon_social = $request->input('razon_social');
      $abrev = $request->input('abrev');
      $comercial_nombre = $request->input('comercial_nombre');
      $curp = $request->input('curp');
      $paistoken = $request->input('paistoken');
      $sitio_web = $request->input('sitio_web');
      $tknRegimenFiscal = $request->input('tknRegimenFiscal');
      
      $rfc_emp = NULL;
      if ($emp_rfc != "") {
        $OKRFCEmp = isset($emp_rfc) && isset($emp_rfc) && preg_match($jwtAuth->filtroRfc(), $emp_rfc);
        if ($OKRFCEmp) {
          $rfc_emp = $jwtAuth->encriptar($emp_rfc);
        } else {
          return response()->json([
            'status'  => 'error',
            'message' => 'Error al registrar rfc de la empresa'
          ], 400);
        }
      }

      $idtax = NULL;
      if ($id_tax != "") {
        $OKIDTax = isset($id_tax) && preg_match($jwtAuth->filtroRfc(), $id_tax);
        if ($OKIDTax) {
          $idtax = $jwtAuth->encriptar($id_tax);
        } else {
          return response()->json([
            'status'  => 'error',
            'message' => 'Error al registrar idtax de la empresa'
          ], 400);
        }
      }

      $curp_txt = NULL;
      $pais_txt = NULL;
      $sitio_web_txt = NULL;

      $OKEmpTipo = isset($tipoEmp) && isset($tipoEmp) && preg_match($jwtAuth->filtroAlfaNumerico(), $tipoEmp) && in_array($tipoEmp, ['nacional', 'extranjero'], true);
      if (!$OKEmpTipo) {
        return response()->json(['status' => 'error', 'message' => 'Seleccione un tipo de empresa válido (nacional o extranjero)'], 400);
      }

      $OKEmpSubtipo = isset($subtipoEmp) && isset($subtipoEmp) && preg_match($jwtAuth->filtroAlfaNumerico(), $subtipoEmp) && in_array($subtipoEmp, ['empresaMoral', 'empresaFisica'], true);
      if (!$OKEmpSubtipo) {
        return response()->json(['status' => 'error', 'message' => 'Seleccione un subtipo de empresa válido (persona física o moral)'], 400);
      }

      $OKRazonSocial = isset($razon_social) && !empty($razon_social) && preg_match($jwtAuth->filtroAlfaNumerico(), $razon_social); 
      if (!$OKRazonSocial) {
        return response()->json(['status' => 'error', 'message' => 'Formato inválido en el nombre de la empresa'], 400);
      }

      $comercial_nombre_txt = NULL;
      if ($comercial_nombre != "") {
        $OKNombreComercial = isset($comercial_nombre) && !empty($comercial_nombre) && preg_match($jwtAuth->filtroAlfaNumerico(), $comercial_nombre);
        if ($OKNombreComercial) {
          $comercial_nombre_txt = $jwtAuth->encriptar($comercial_nombre);
        } else {
          return response()->json([
            'status'  => 'error',
            'message' => 'Error en nombre comercial de su empresa'
          ], 400);
        }
      }

      $curp_txt = NULL;
      if ($curp != "") {
        if (isset($curp) && !empty($curp) && preg_match($jwtAuth->filtroRfc(), $curp)) {
          $curp_txt = $jwtAuth->encriptar($curp);
        } else {
          return response()->json([
            'status'  => 'error',
            'message' => 'Error en curp de su empresa'
          ], 400);
        }
      }

      $sitio_web_txt = NULL;
      if ($sitio_web != "") {
        if (isset($sitio_web) && !empty($sitio_web) && preg_match($jwtAuth->filtroUrl(), $sitio_web)) {
          $sitio_web_txt = $jwtAuth->encriptar($sitio_web);
        } else {
          return response()->json([
            'status'  => 'error',
            'message' => 'Error en sitio web de su empresa'
          ], 400);
        }
      }

      // Determinación del País
      if ($tipoEmp === 'extranjero') {
        if (empty($paistoken)) {
          return response()->json(['status' => 'error', 'message' => 'Error en el país de su empresa'], 400);
        }
        $pais_txt = DB::table('teci_pais')->where('token_pais', $paistoken)->value('id');
        if (!$pais_txt) {
          return response()->json(['status' => 'error', 'message' => 'El país especificado no existe'], 404);
        }
      } else {
        $pais_txt = 118; // México
      }

      $empresa_txt = $jwtAuth->encriptar($razon_social);
      
      /*$EmpresaExiste = DB::table("main_empresas AS emp")
      ->join("sos_personas AS people", "emp.persona", "people.id")
      ->join("teci_pais AS ps", "people.nacionalidad", "ps.id")
      ->where('emp.status_empresa',TRUE)
      ->where(function ($query) use ($rfc_emp, $idtax, $empresa_txt) {
        if ($rfc_emp) {
          $query->orWhere('people.rfc', $rfc_emp);
        }
        if (!empty($idtax)) {
          $query->orWhere('people.tax_id', $idtax);
        }
        if (!empty($empresa_txt)) {
          $query->orWhereRaw('LOWER(people.denominacion_rs) = ?', [strtolower($empresa_txt)]);
        }
      })->exists();*/

      $empresasExistentes = DB::table('main_empresas AS emp')
      ->join('sos_personas AS people', 'emp.persona', '=', 'people.id')
      ->where('emp.status_empresa', true)
      ->select('people.rfc', 'people.tax_id', 'people.denominacion_rs')
      ->get();

      foreach ($empresasExistentes as $emp) {
        $rfcDb = $emp->rfc ? strtolower($jwtAuth->desencriptar($emp->rfc)) : '';
        $taxDb = $emp->tax_id ? strtolower($jwtAuth->desencriptar($emp->tax_id)) : '';
        $rsDb  = $emp->denominacion_rs ? strtolower($jwtAuth->desencriptar($emp->denominacion_rs)) : '';

        if (!empty($rfc_emp) && strtolower($rfc_emp) === $rfcDb) {
            return response()->json(['status' => 'error', 'message' => 'Ya existe una empresa registrada con este RFC'], 409);
        }
        if (!empty($idtax) && strtolower($idtax) === $taxDb) {
            return response()->json(['status' => 'error', 'message' => 'Ya existe una empresa registrada con este Tax ID'], 409);
        }
        if (strtolower($empresa_txt) === $rsDb) {
            return response()->json(['status' => 'error', 'message' => 'Ya existe una empresa registrada con esta razón social'], 409);
        }
      }
      
      DB::beginTransaction();
      try {
        $fechaAlta = time();

        $img_logotypo = "empresa_desconocida.png";
        if ($request->hasFile('logotypo_emp') && $request->file('logotypo_emp')->isValid()) {
          // Lógica de guardado del logotipo si aplica
          $img_logotypo = 'logo_' . $fechaAlta . '.' . $request->file('logotypo_emp')->extension();
        }

        $tkn_people_emp = Str::uuid()->toString();

        $personaId = DB::table('sos_personas')->insertGetId([
          'token_personas'  => $tkn_people_emp,
          'abrev_nombre'    => $abrev,
          'denominacion_rs' => $empresa_txt,
          'nombre_com'      => $comercial_nombre_txt,
          'sitio_web'       => $sitio_web_txt,
          'nacionalidad'    => $pais_txt,
          'rfc_generico'    => $rfc_generico,
          'rfc'             => $rfc_emp,
          'tax_id'          => $idtax,
          'curp'            => $curp_txt,
          'img_perfil'      => $jwtAuth->encriptar($img_logotypo),
        ]);
        
        $maxFolioEmp = DB::table('main_empresas')->lockForUpdate()->max('empresa_folio');
        $folio_nuevo = $maxFolioEmp ? $maxFolioEmp + 1 : 1;
        $folio_nuevo_extend = 'EMP-' . $jwtAuth->generarFolio($folio_nuevo);
        
        $tkn_emp_main = Str::uuid()->toString();
        $filepathRoot = "root_{$folio_nuevo}_{$tkn_emp_main}";

        $idRegimenFiscal = $tknRegimenFiscal != "" ? DB::table("sos_regimen_fiscal")->where("token_regimen_fiscal", $tknRegimenFiscal)->value("id") : NULL;

        $empresaId = DB::table('main_empresas')->insertGetId([
          'empresa_token'                   => $tkn_emp_main,
          'empresa_folio'                   => $folio_nuevo,
          'root_tkn'                        => $filepathRoot,
          'persona'                         => $personaId,
          'emp_regimen_fiscal'              => $idRegimenFiscal,
          //'emp_habilita_centros_de_trabajo' => false,
          'fecha_nac_const'                 => $fechaAlta,
          'zona_horaria'                    => 'America/Mexico_City',
          'zona_horaria_utc'                => 'UTC-6',
          'e_moneda_code'                   => 'MXN',
          'e_moneda_decimales'              => 2,
          'logotipo'                        => $jwtAuth->encriptar($img_logotypo),
          'usuario_administrador'           => $usuarioAuth->id ?? 1,
          'status_empresa'                  => true,
          'fecha_delete_empresa'            => null,
        ]);

        $subDirectorios = [
          '0001-cpc', '0002-cpp', '0003-tes', '0004-vhm', '0005-cnt', 
          '0006-tnf', '0007-core', '0008-proyectos', '0009-cfdi', '0010-reem', '0011-just'
        ];

        foreach ($subDirectorios as $dir) {
          Storage::disk('root')->makeDirectory($filepathRoot . '/' . $dir, 0755, true);
        }
        
        DB::table("main_empresa_usuario")->insert([
          "empresa"            => $empresaId, 
          "usuario"            => 1,
          "vinculacion_estado" => TRUE
        ]);
        //$jwtAuth->registra_permisos_nueva_empresa($empresaId, 1);
        $this->userEmpresaService->permisoByMenuGenerar(config('modulos.tokens.gerencia'),$empresaId,1,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE);
        $this->userEmpresaService->permisoByMenuGenerar(config('modulos.tokens.ingresos'),$empresaId,1,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE);
        $this->userEmpresaService->permisoByMenuGenerar(config('modulos.tokens.egresos'),$empresaId,1,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE);
        $this->userEmpresaService->permisoByMenuGenerar(config('modulos.tokens.inventarios'),$empresaId,1,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE);
        $this->userEmpresaService->permisoByMenuGenerar(config('modulos.tokens.produccion'),$empresaId,1,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE);
        $this->userEmpresaService->permisoByMenuGenerar(config('modulos.tokens.finanzas'),$empresaId,1,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE);
        $this->userEmpresaService->permisoByMenuGenerar(config('modulos.tokens.valor_humano'),$empresaId,1,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE);
        $this->userEmpresaService->permisoByMenuGenerar(config('modulos.tokens.contabilidad'),$empresaId,1,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE);
        $this->userEmpresaService->permisoByMenuGenerar(config('modulos.tokens.tec_info'),$empresaId,1,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE);

        DB::commit();
  
        return response()->json([
          'status'  => 'success',
          'code'    => 200,
          'message' => 'Empresa registrada satisfactoriamente con el folio ' . $folio_nuevo_extend
        ]);
      } catch (\Exception $e) {
        DB::rollBack();
        return response()->json([
          'status'  => 'error',
          'code'    => 500,
          'message' => 'Datos generales de esta empresa no fueron guardados debido a problemas internos.' . $e->getMessage()
        ], 500);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function empresaLogotypo($tokenEmpresa){
    $jwtAuth = new \App\Helpers\JwtAuth();
    if (!empty($tokenEmpresa) && !empty($tokenEmpresa)) {
      $selectedEmp = DB::table("sos_personas AS people")
        ->join("main_empresas AS emp", "people.id", "=", "emp.persona")
        ->where(["emp.empresa_token" => $tokenEmpresa])->get();
      foreach ($selectedEmp as $value) {
        $logo_name = $jwtAuth->desencriptar($value->img_perfil);
        if ($logo_name == "empresa_desconocida.png") {
          return response(Storage::disk('settings')->get("empresa_desconocida.png"), 200)
            ->header('Content-Type', Storage::disk('settings')->mimeType("empresa_desconocida.png"));
        } else {
          $logoTipo = $value->root_tkn . '/0007-core/' . $logo_name;
          return response(Storage::disk('root')->get($logoTipo), 200)
            ->header('Content-Type', Storage::disk('root')->mimeType($logoTipo));
        }
      }
    } else {
      $dataMensaje = array(
        'status' => 'error',
        'code' => 200,
        'message' => 'Los datos no son correctos'
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }
}
