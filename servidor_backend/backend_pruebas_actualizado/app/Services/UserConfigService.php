<?php

namespace App\Services;

/*header('Access-Control-Allow-Origin: *');
header("Access-Control-Allow-Headers: X-API-KEY, Origin, X-Requested-With, Content-Type, Accept, Access-Control-Request-Method");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
header("Allow: GET, POST, OPTIONS, PUT, DELETE");*/

use Illuminate\Support\Facades\DB;
use App\Models\User;

class UserConfigService{
  protected const ROLES_SUPERVISORES = ['SNR2','MADM','ONWR','RADM','RADM'];
  protected const ROL_OPERADOR = 'SGL1';

  public function getModulosPrincipales($empresa,$usuario){
    //echo $empresa;

    //$listadoModulos = DB::table('teci_usuarios_catalogo_modulos_acceso')
    //->where('tipo_modulo','principal')
    //->get()
    //->map(fn($mod) => [
    //  "modulo_token" => $mod->token_modulo_acceso,
    //  "modulo_nombre" => $mod->modulo,
    //  "inside_abrev" => $mod->inside_abrev,
    //  "modulo_mantenimiento" => (bool) $mod->mantenimiento,
    //  "modulo_acceso" => (bool) $mod->modulo_acceso_permitido,
    //]);

    $queryModulos = DB::table('teci_usuarios_catalogo_modulos_acceso')
    ->where('tipo_modulo','principal')
    ->select("id AS modulo_id","token_modulo_acceso","modulo","inside_abrev","mantenimiento","modulo_acceso_permitido")
    ->get();

    if ($queryModulos->isEmpty()) {
      return response()->json(['status' => 'error','message' => 'Acceso no permitido, módulos en construcción o en mantenimiento'], 400);
    }

    $idModulo = $queryModulos->pluck('modulo_id')->filter()->unique()->toArray();
    $moduloAccesoMap = DB::table('teci_usuarios_acceso_modulos AS conf_acces')
    ->join("main_empresas AS emp","conf_acces.empresa","=","emp.id")
    ->join("teci_usuarios_catalogo AS users","conf_acces.usuario","=","users.id")
    ->whereIn('conf_acces.menu', $idModulo)
    ->where([
      "emp.empresa_token" => $empresa, 
      "users.usuario_token" => $usuario
    ])
    ->select(
      'conf_acces.menu AS id_menu',
      'conf_acces.privilegio_acceso'
    )
    ->get()
    ->keyBy('id_menu');

    $listadoModulos = [];
    
    foreach ($queryModulos as $vModule) {
      $access = $moduloAccesoMap->get($vModule->modulo_id);
        
      // Evaluar el acceso verificando el permiso en base de datos
      $tieneAcceso = false;
      if ($access) {
        $tieneAcceso = (bool)$access->privilegio_acceso;
      }
      //echo $access->id_menu." - ".$vModule->modulo_id.", ";
      $modulo_acceso = (bool) $vModule->modulo_acceso_permitido && $tieneAcceso;
      $listadoModulos[] = [
        "modulo_token" => $vModule->token_modulo_acceso,//TipoUbicacion
        "modulo_nombre" => $vModule->modulo,//IdUbicacion
        "inside_abrev" => $vModule->inside_abrev,//RFCRemitenteDestinatario
        "modulo_mantenimiento" => (bool) $vModule->mantenimiento,//NombreRemitenteDestinatario
        "modulo_acceso" => $modulo_acceso,//NumRegIdTrib
      ];
    }

    return $listadoModulos;
  }

  public function getUserSettings($usuario){
    $settingsUser = User::join("teci_user_settings AS sett", "teci_usuarios_catalogo.id", "=", "sett.usuario")
    ->where('teci_usuarios_catalogo.usuario_token',$usuario)
    ->select(
      'teci_usuarios_catalogo.jerarquia_main',
      'sett.lenguaje',
      'sett.privilegio_crear',
      'sett.privilegio_editar',
      'sett.privilegio_consulta',
      'sett.privilegio_elimina',
      'sett.privilegio_ver_docs'
    )
    ->first();
    
    if (!$settingsUser) {
      return response()->json(['status' => 'error','message' => 'Permisos no registrados'], 400);
    }
    
    return $settingsUser;
  }
  
  /**
   * Verifica si el usuario es un operador/capturista básico (SGL1).
   */
  public function esOperador($usuario): bool{
    $jerarquia = is_object($usuario) ? $usuario->jerarquia_main : $usuario;
    return $jerarquia === self::ROL_OPERADOR;
  }

  /**
   * Verifica si el usuario tiene nivel para autorizar o hacer registros directos.
   */
  public function puedeAutorizar(?string $jerarquiaMain): bool{
    return in_array($jerarquiaMain, self::ROLES_SUPERVISORES, true);
  }

  /**
   * Determina el estado inicial con el que se debe guardar un registro
   * dependiendo del tipo de usuario.
   */
  public function obtenerEstadoRegistroInicial($usuario, bool $solicitaPagoDirecto = false): array{
    // Si es SGL1 (operador), NUNCA se autoriza directamente, queda pendiente/bloqueado
    if ($this->esOperador($usuario)) {
      return [
        'bloqueada' => true,
        'autorizada' => false,
      ];
    }

    // Si es Senior, Master, etc., depende de la acción solicitada
    return [
      'bloqueada' => !$solicitaPagoDirecto,
      'autorizada' => $solicitaPagoDirecto,
    ];
  }
}
