<?php

namespace App\Services;

/*header('Access-Control-Allow-Origin: *');
header("Access-Control-Allow-Headers: X-API-KEY, Origin, X-Requested-With, Content-Type, Accept, Access-Control-Request-Method");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
header("Allow: GET, POST, OPTIONS, PUT, DELETE");*/

use Illuminate\Support\Facades\DB;
use App\Models\EmpresasModelo;
use Illuminate\Support\Facades\Storage;
use Firebase\JWT\JWT;

class UserEmpresaService{
  private function permisoByMenu($token_modulo_acceso,$empresa,$usuario){
    $permisos_area = [];
    $queryConfigPermisos = DB::table("teci_usuarios_acceso_modulos AS conf_acces")
    ->join("teci_usuarios_catalogo_modulos_acceso AS list_menu","conf_acces.menu","=","list_menu.id")
    ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
    ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
    ->where([
      "list_menu.token_modulo_acceso" => $token_modulo_acceso,
      "emp.empresa_token" => $empresa, 
      "users.usuario_token" => $usuario
    ])
    ->get();

    foreach ($queryConfigPermisos as $vPermi) {
      $permiso = [
        "bool_acceso" => (bool)$vPermi->privilegio_acceso,	
        "bool_perm_crear" => (bool)$vPermi->privilegio_crear,	
        "bool_perm_editar" => (bool)$vPermi->privilegio_editar,	
        "bool_perm_consulta" => (bool)$vPermi->privilegio_consulta,	
        "bool_perm_cancelar" => (bool)$vPermi->privilegio_cancelar,
        "bool_perm_elimina" => (bool)$vPermi->privilegio_elimina,	
        "bool_perm_ver_docs" => (bool)$vPermi->privilegio_ver_docs,
      ];
      
      if ($vPermi->inside_abrev === "finanzas_ssic") {
        $permiso["bool_perm_fnzs_cobranza"] = (bool)$vPermi->privilegio_fnzs_cobranza;
      }

      $permisos_area[] = $permiso;
    }
    return $permisos_area;
  }

  public function getEmpresa($empresa_token,$usuario,$JwtAuth){
    $empData = EmpresasModelo::join("sos_personas AS people", "emp.persona", "=", "people.id")
    ->join("teci_pais AS ispa", "people.nacionalidad", "=", "ispa.id")
    ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
    ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
    ->where([
      "empuser.vinculacion_estado" => TRUE,
      "emp.status_empresa" => TRUE,
      "emp.empresa_token" => $empresa_token,
      "users.usuario_token" => $usuario
    ])
    ->first();

    if (!$empData) {
      return null;
    }

    $nombreEmpresa = $empData->denominacion_rs == '' ? $JwtAuth->desencriptarNombres($empData->paterno, $empData->materno, $empData->nombre) : $JwtAuth->desencriptar($empData->denominacion_rs);
    $name_abrev = $empData->abrev_nombre;
    //$tipo_sociedad = $JwtAuth->desencriptar($empData->tipo_sociedad_escrito);
    $tipo_sociedad = $empData->tipo_sociedad_escrito ? $JwtAuth->desencriptar($empData->tipo_sociedad_escrito) : "";
    $rfc_generico = $empData->rfc_generico;
    $rfc_emp = $empData->rfc != NULL ? $JwtAuth->desencriptar($empData->rfc) : "---";
    $tax_id_emp = $empData->tax_id != NULL ? $JwtAuth->desencriptar($empData->tax_id) : "---";
    //echo $JwtAuth->desencriptar($empData->img_perfil);
    if ($JwtAuth->desencriptar($empData->img_perfil) == "empresa_desconocida.png") {
      $logoTipo = $JwtAuth->encriptaBase64(Storage::path('public/settings/empresa_desconocida.png'));
    } else {
      $logoTipo = $JwtAuth->encriptaBase64(Storage::path('public/root/' . $empData->root_tkn . '/0007-core/' . $JwtAuth->desencriptar($empData->img_perfil)));
    }

    //configuración de accesos y permisos
    $permisos_gerencia = $this->permisoByMenu(config('modulos.tokens.gerencia'),$empData->empresa_token,$usuario);
    $permisos_ingresos = $this->permisoByMenu(config('modulos.tokens.ingresos'),$empData->empresa_token,$usuario);
    $permisos_egresos = $this->permisoByMenu(config('modulos.tokens.egresos'),$empData->empresa_token,$usuario);
    $permisos_inventarios = $this->permisoByMenu(config('modulos.tokens.inventarios'),$empData->empresa_token,$usuario);
    $permisos_produ_process = $this->permisoByMenu(config('modulos.tokens.produccion'),$empData->empresa_token,$usuario);
    $permisos_finanzas = $this->permisoByMenu(config('modulos.tokens.finanzas'),$empData->empresa_token,$usuario);
    $permisos_valor_humano = $this->permisoByMenu(config('modulos.tokens.valor_humano'),$empData->empresa_token,$usuario);
    $permisos_contabilidad = $this->permisoByMenu(config('modulos.tokens.contabilidad'),$empData->empresa_token,$usuario);
    $permisos_tec_info = $this->permisoByMenu(config('modulos.tokens.tec_info'),$empData->empresa_token,$usuario);

    $queryRegimenFiscal = DB::table("sos_regimen_fiscal")
    ->where("id",$empData->emp_regimen_fiscal)
    ->select('token_regimen_fiscal','clave','descripcion')
    ->first();

    $regFiscalEmpToken = !is_null($empData->emp_regimen_fiscal) && $queryRegimenFiscal ? $queryRegimenFiscal->token_regimen_fiscal : '';
    $regFiscalEmpDescripcion = !is_null($empData->emp_regimen_fiscal) && $queryRegimenFiscal ? $queryRegimenFiscal->clave."-".$queryRegimenFiscal->descripcion : '';
    
    $acreedorQuery = DB::table("fnzs_catalogo_acreedores AS acree")
    ->whereIn('acree.acr_empleado_vinculado', function ($sub) use($empData,$usuario) {
      $sub->select('trab.id')->from('vhum_empleados_catalogo AS trab')
      ->join("main_empresas AS emp", "trab.empleado_empresa", "emp.id")
      ->join("teci_usuarios_catalogo AS users", "trab.id", "users.empleado")
      ->where('acree.acr_habilita_reembolsos',TRUE)
      ->where('acree.acr_status',TRUE)
      ->where(["emp.empresa_token" => $empData->empresa_token, "users.usuario_token" => $usuario]);
    })
    ->orWhereIn('acree.acr_proveedor_vinculado', function ($sub) use($empData,$usuario) {
      $sub->select('catprov.id')->from('eegr_catalogo_proveedores AS catprov')
      ->join("main_empresas AS emp", "catprov.administrador", "emp.id")
      ->join("main_proveedor_usuario AS relpu", "catprov.id", "=", "relpu.proveedor")
      ->join("teci_usuarios_catalogo AS users", "relpu.usuario", "=", "users.id")
      ->where('acree.acr_habilita_reembolsos',TRUE)
      ->where('acree.acr_status',TRUE)
      ->where('catprov.habilitado_para_reembolsos',TRUE)
      ->where(["emp.empresa_token" => $empData->empresa_token, "users.usuario_token" => $usuario]);
    })
    ->select(
      'acree.token_cat_acreedores',
      'acree.acr_habilita_reembolsos',
      'acree.acr_titular'
    )
    ->get();

    $acreedores = $acreedorQuery->map(function ($item) use ($JwtAuth) {
      $item->acr_habilita_reembolsos = $item->acr_habilita_reembolsos ? true : false;
      $item->acr_titular = $item->acr_titular ? $JwtAuth->desencriptar($item->acr_titular) : '';
      return $item;
    });

    $token_payload = [
      "ctx"           => 'moriah',
      "user_token"    => $usuario,
      "empresa_id"    => DB::table("main_empresas")->where("empresa_token", $empData->empresa_token)->value("id"),
      "empresa_token" => $empData->empresa_token,
      "iat"           => time(),
      "exp" => time() + (30 * 60) // 30 minutos
    ];

    $key = config('services.jwt.secret');
    $jwt = JWT::encode($token_payload, $key, 'HS256');

    return [
      "empresa_token" => $empData->empresa_token,
      "company_name" => $nombreEmpresa,
      "name_abrev" => $name_abrev,
      "company_name_short" => $name_abrev,
      "company_name_large" => "$name_abrev - $nombreEmpresa",
      "tipo_sociedad" => $tipo_sociedad,
      "emp_regimen_fiscal_token" => $regFiscalEmpToken,
      "emp_regimen_fiscal_descripcion" => $regFiscalEmpDescripcion,
      "zona_horaria" => $empData->zona_horaria,
      "zona_horaria_utc" => $empData->zona_horaria_utc,
      "e_moneda_code" => $empData->e_moneda_code,
      "e_moneda_decimales" => $empData->e_moneda_decimales,
      "codigo_pais" => $empData->codigo_pais,
      "rfc_generico" => $rfc_generico,
      "rfc_emp" => $rfc_emp,
      "tax_id_emp" => $tax_id_emp,
      "logotypo" => $logoTipo,
      "conf_gerencia" => $permisos_gerencia,
      "conf_ingresos" => $permisos_ingresos,
      "conf_egresos" => $permisos_egresos,
      "conf_inventarios" => $permisos_inventarios,
      "conf_produ_process" => $permisos_produ_process,
      "conf_finanzas" => $permisos_finanzas,
      "conf_valor_humano" => $permisos_valor_humano,
      "conf_contabilidad" => $permisos_contabilidad,
      "conf_tec_info" => $permisos_tec_info,
      "habilita_reembolsos" => count($acreedores) > 0 ? true : false,
      "acreedor" => $acreedores,
      "large_token_access" => $jwt,
      "active_class" => "",
      "areasettings" => "",
      "es_administradora" => (bool)$empData->es_administradora,
      //"empleado_token" => $trabajador_token,
      "nivel_empleado" => $empData->trabajador_nivel,
      //"token_cat_proveedores" => $token_cat_proveedores,
    ];
  }

  public function permisoByMenuGenerar($token_modulo_acceso,$empresa_id,$usuario_id,$permiso_crear,$permiso_editar,$permiso_consultar,$permiso_cancelar,$permiso_eliminar,$permiso_ver_documentos){
    $modulo_id = DB::table("teci_usuarios_catalogo_modulos_acceso")->where("token_modulo_acceso",$token_modulo_acceso)->value("id");
    
    DB::table("teci_usuarios_acceso_modulos")
    ->insert(
      array(
        "empresa" => $empresa_id,
        "usuario" => $usuario_id,
        "menu" => $modulo_id,
        "privilegio_acceso" =>  TRUE,
        "privilegio_crear" => $permiso_crear,
        "privilegio_editar" => $permiso_editar,
        "privilegio_consulta" => $permiso_consultar,
        "privilegio_cancelar" => $permiso_cancelar,
        "privilegio_elimina" => $permiso_eliminar,
        "privilegio_ver_docs" => $permiso_ver_documentos,
        "coordinador" => 1,
      )
    );
  }
}