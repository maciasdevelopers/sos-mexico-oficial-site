<?php

namespace App\Services;

/*header('Access-Control-Allow-Origin: *');
header("Access-Control-Allow-Headers: X-API-KEY, Origin, X-Requested-With, Content-Type, Accept, Access-Control-Request-Method");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
header("Allow: GET, POST, OPTIONS, PUT, DELETE");*/

use Illuminate\Support\Facades\DB;
use App\Models\AlmacenModelo;
use Illuminate\Support\Facades\Storage;
use Firebase\JWT\JWT;

class EstablecimientoService{
  public function getEstablecimiento($establecimiento_id,$JwtAuth){
    $vEstab = AlmacenModelo::join('teci_direcciones AS dirAlm', 'in_egr_establecimientos_catalogo.id', 'dirAlm.establecimiento')
    ->join('teci_pais AS detpais', 'dirAlm.pais', 'detpais.id')
    ->where([
      "in_egr_establecimientos_catalogo.status_establecimiento" => TRUE,
      "in_egr_establecimientos_catalogo.id" => $establecimiento_id,
    ])
    ->first();

    if ($vEstab) {
      $pais_nombre = $JwtAuth->getPaisAPI($vEstab->pais_code);
      
      $direccion_completa = "";
      if ($vEstab->pais_code == "MEX") {
        $direccion_completa = $JwtAuth->desencriptar($vEstab->colonia_edit).' CP.'.$vEstab->c_postal_edit.', '.$JwtAuth->desencriptar($vEstab->municipio_edit).', Estado: '.$JwtAuth->desencriptar($vEstab->estado_edit);
      } else {
        $direccion_completa = $JwtAuth->desencriptar($vEstab->calle).', CP.'.$JwtAuth->desencriptar($vEstab->cod_postalext).', '.$pais_nombre;
      }
      
      return [
        "token_establecimiento" => $vEstab->token_establecimiento,
        "estab_folio" => 'ESTAB-'.$JwtAuth->generarFolio($vEstab->folio_establecimiento).($vEstab->post_folio != NULL ? '-'.$vEstab->post_folio : ''),
        "estab_alias" => $JwtAuth->desencriptar($vEstab->alias_establecimiento),
        "estab_tipo" => !empty($vEstab->tipo_establecimiento) ? $JwtAuth->desencriptar($vEstab->tipo_establecimiento) : '',
        "estab_desc" => !empty($vEstab->descripcion_establecimiento) ? $JwtAuth->desencriptar($vEstab->descripcion_establecimiento) : '',
        "aplica_ingresos" => $vEstab->ingresos ? true : false,
        "aplica_egresos" => $vEstab->egresos ? true : false,
        "aplica_interno" => $vEstab->interno ? true : false,
        "aplica_almacen" => $vEstab->aplica_almacen ? true : false,
        "telefono" => !empty($vEstab->telefono) ? "+".$JwtAuth->desencriptar($vEstab->telefono) : '',
        "estab_ubicacion_pais" => $vEstab->pais_code == "MEX" ? "Mx" : "Ext",
        "token_direccion" => $vEstab->token_direccion,
        "tipo_direccion" => $vEstab->tipo_direccion,
        "clase" => $vEstab->clase,
        "pais_code" => $vEstab->pais_code == "MEX" ? "MEX" : $vEstab->pais_code,
        "pais_nombre" => $pais_nombre,
        "direccion_completa" => $direccion_completa,
      ];
    }
  }

  public function getEstabDirCompleta($establecimiento_id,$JwtAuth){
    $direccion_completa = "";
    $vdEstab = DB::table('teci_direcciones AS diralm')
    ->join('teci_pais AS detpais', 'diralm.pais', 'detpais.id')
    ->where([
      'diralm.status' => TRUE,
      'diralm.establecimiento' => $establecimiento_id,
    ])->first();

    if ($vdEstab) {
      $pais_nombre = $JwtAuth->getPaisAPI($vdEstab->pais_code);
      
      if ($vdEstab->pais_code == "MEX") {
        $clasifDireccion = $vdEstab->clase;
        $estado = $JwtAuth->desencriptar($vdEstab->estado_edit);
        $municipio = $JwtAuth->desencriptar($vdEstab->municipio_edit);
        $codigo_postal = $vdEstab->c_postal_edit;
        $colonia = $JwtAuth->desencriptar($vdEstab->colonia_edit);
        $direccion_completa = "Col. $colonia, C.P. $codigo_postal, $municipio, $estado ($clasifDireccion)";
      } else {
        $clasifDireccion = $vdEstab->clase;
        $direccion_completa = $JwtAuth->desencriptar($vdEstab->calle).', CP.'.$JwtAuth->desencriptar($vdEstab->cod_postalext).', '.$pais_nombre." ($clasifDireccion)";
      }
    }
    return $direccion_completa;
  }
}