<?php

namespace App\Http\Controllers;

/*header('Access-Control-Allow-Origin: *');
header("Access-Control-Allow-Headers: X-API-KEY, Origin, X-Requested-With, Content-Type, Accept, Access-Control-Request-Method");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
header("Allow: GET, POST, OPTIONS, PUT, DELETE");*/

use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use App\Models\ComprasModelo;
use App\Models\OrdenPagoModelo;
use App\Models\OrdenRecepcionModelo;

class EGRE_ComprasRegistro_Controller extends Controller{
  public function selectFolioCompra(Request $request){
    $JwtAuth = new \JwtAuth();
    $jsonUser = $request->input('json');
    $parametros = json_decode($jsonUser);
    $usuario = $JwtAuth->checkToken($parametros->user_token, true);
    //return $usuario->user_token;
    $folioCompras = ComprasModelo::join("main_empresas AS emp", "eegr_compras.comprador", "=", "emp.id")
      ->join("main_empresa_usuario AS empuser", "emp.id", "=", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "=", "users.id")
      ->where(["emp.empresa_token" => $usuario->empresa_token, "users.usuario_token" => $usuario->user_token])->count();
    return response()->json([
      'folioCompleto' => $JwtAuth->generar($folioCompras + 1),
      'folio' => $folioCompras + 1,
      'codigo' => 200,
      'status' => 'success'
    ]);
  }

  public function listaGeneralArticulosCompras(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $JwtAuth = new \App\Helpers\JwtAuth();
    $queryCatActFijo = DB::table('in_egr_catalogo_servicios as catserv')
    ->join('sos_ps_genero as gen', 'catserv.genero', '=', 'gen.id')
    ->where("catserv.folio_sistema","999999998")
    ->where('catserv.status', TRUE)
    ->whereNull('catserv.administrador')
    ->select([
      'catserv.token_cat_servicios as token_articulo',
      'catserv.fecha_registro_serv as fecha_alta',
      DB::raw("'ActivoFijo' as identificador"),
      'catserv.servicio as concepto',
      DB::raw("'---' as marca"),
      'catserv.clasificacion',
      'gen.folio_genero as genero',
      'catserv.folio_sistema',
      'catserv.post_folio',
      DB::raw("'---' as root_tkn"),
      DB::raw('FALSE as num_serie'),
      DB::raw('FALSE as num_lote'),
      DB::raw('FALSE as importado'),
      'catserv.precioBase as precioUnitario'
    ]);

    $queryCatActDiferido = DB::table('in_egr_catalogo_servicios as catserv')
    ->join('sos_ps_genero as gen', 'catserv.genero', '=', 'gen.id')
    ->where("catserv.folio_sistema","999999999")
    ->where('catserv.status', TRUE)
    ->whereNull('catserv.administrador')
    ->select([
      'catserv.token_cat_servicios as token_articulo',
      'catserv.fecha_registro_serv as fecha_alta',
      DB::raw("'ActivoDiferido' as identificador"),
      'catserv.servicio as concepto',
      DB::raw("'---' as marca"),
      'catserv.clasificacion',
      'gen.folio_genero as genero',
      'catserv.folio_sistema',
      'catserv.post_folio',
      DB::raw("'---' as root_tkn"),
      DB::raw('FALSE as num_serie'),
      DB::raw('FALSE as num_lote'),
      DB::raw('FALSE as importado'),
      'catserv.precioBase as precioUnitario'
    ]);

    /*$queryCatProd = "SELECT catprod.token_cat_productos AS token_articulo,catprod.fecha_registro_prod AS fecha_alta,'Producto' AS identificador,catprod.producto AS concepto,catprod.marca,catprod.clasificacion,gen.folio_genero AS genero,
      catprod.folio_sistema,catprod.post_folio,emp.root_tkn,catprod.num_serie,catprod.num_lote,catprod.importado,catprod.costo_aplicable AS precioUnitario FROM in_egr_catalogo_productos AS catprod 
      JOIN sos_ps_genero as gen JOIN main_empresas AS emp JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users WHERE catprod.genero = gen.id AND catprod.modulo_mostrador = FALSE AND catprod.status = TRUE
      AND catprod.admin_empresa = emp.id AND emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ?";*/

    $queryCatProd = DB::table('in_egr_catalogo_productos as catprod')
    ->join('sos_ps_genero as gen', 'catprod.genero', '=', 'gen.id')
    ->join('main_empresas as emp', 'catprod.admin_empresa', '=', 'emp.id')
    ->join('main_empresa_usuario as empuser', 'emp.id', '=', 'empuser.empresa')
    ->join('teci_usuarios_catalogo as users', 'empuser.usuario', '=', 'users.id')
    ->where('catprod.modulo_mostrador', FALSE)
    ->where('catprod.status', TRUE)
    ->where('emp.empresa_token', $empresa)
    ->where('users.usuario_token', $usuario)
    ->select([
      'catprod.token_cat_productos as token_articulo',
      'catprod.fecha_registro_prod as fecha_alta',
      DB::raw("'Producto' as identificador"),
      'catprod.producto as concepto',
      'catprod.marca',
      'catprod.clasificacion',
      'gen.folio_genero as genero',
      'catprod.folio_sistema',
      'catprod.post_folio',
      'emp.root_tkn',
      'catprod.num_serie',
      'catprod.num_lote',
      'catprod.importado',
      'catprod.costo_aplicable as precioUnitario'
    ]);

    /*$queryCatServ = "SELECT catserv.token_cat_servicios AS token_articulo,catserv.fecha_registro_serv AS fecha_alta,'Servicio' AS identificador,catserv.servicio AS concepto,'---' AS marca,catserv.clasificacion,gen.folio_genero AS genero,
      catserv.folio_sistema,catserv.post_folio,emp.root_tkn,FALSE AS num_serie,FALSE AS num_lote,FALSE AS importado,catserv.precioBase AS precioUnitario FROM in_egr_catalogo_servicios AS catserv 
      JOIN sos_ps_genero as gen JOIN main_empresas AS emp  JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users WHERE catserv.genero = gen.id AND catserv.proceso = 'c' AND catserv.status = TRUE
      AND catserv.administrador = emp.id AND emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ?";*/

    $queryCatServ = DB::table('in_egr_catalogo_servicios as catserv')
    ->join('sos_ps_genero as gen', 'catserv.genero', '=', 'gen.id')
    ->join('main_empresas as emp', 'catserv.administrador', '=', 'emp.id')
    ->join('main_empresa_usuario as empuser', 'emp.id', '=', 'empuser.empresa')
    ->join('teci_usuarios_catalogo as users', 'empuser.usuario', '=', 'users.id')
    ->where('catserv.proceso', 'c')
    ->where('catserv.status', TRUE)
    ->where('emp.empresa_token', $empresa)
    ->where('users.usuario_token', $usuario)
    ->select([
      'catserv.token_cat_servicios as token_articulo',
      'catserv.fecha_registro_serv as fecha_alta',
      DB::raw("'Servicio' as identificador"),
      'catserv.servicio as concepto',
      DB::raw("'---' as marca"),
      'catserv.clasificacion',
      'gen.folio_genero as genero',
      'catserv.folio_sistema',
      'catserv.post_folio',
      'emp.root_tkn',
      DB::raw('FALSE as num_serie'),
      DB::raw('FALSE as num_lote'),
      DB::raw('FALSE as importado'),
      'catserv.precioBase as precioUnitario'
    ]);

    //$combinado = "{$queryCatProd} UNION {$queryCatServ}";
    //$resultQuery = DB::select($combinado, [$usuario->empresa_token, $usuario->user_token, $usuario->empresa_token, $usuario->user_token]);
    $resultQuery = $queryCatActFijo->unionAll($queryCatActDiferido)->unionAll($queryCatProd)->unionAll($queryCatServ)->get();

    $countList = 0;
    foreach ($resultQuery as $value) {
      $conceptoArticulo = $JwtAuth->desencriptar($value->concepto) . ($value->marca != '' && $value->marca != '---' ? ' ' . $JwtAuth->desencriptar($value->marca) : '');
      $imgArticulo = $value->identificador == "Producto" ? "./assets/images/catalogos/default_producto.jpg" : "./assets/images/catalogos/default_servicio.jpg";

      $prov_relacionado_token = "";
      $prov_relacionado_rfc = "";
      $prov_relacionado_tiene_clave = false;
      $prov_relacionado_clave = "";

      if ($value->identificador == "Producto") {
        $prvProdQuery = DB::table("in_egr_catalogo_productos_claves AS clav")
        ->join("in_egr_catalogo_productos AS catprod","clav.productoid","=","catprod.id",)
        ->join("eegr_catalogo_proveedores AS catprov","clav.proveedor","=","catprov.id")
        ->join("sos_personas AS prov","catprov.proveedor","=","prov.id")
        ->where("catprod.token_cat_productos",$value->token_articulo)
        ->get();
        foreach ($prvProdQuery as $vKlav) {
          $prov_relacionado_token = $vKlav->token_cat_proveedores;
          $prov_relacionado_rfc = strtoupper($JwtAuth->desencriptar($vKlav->rfc));
          $prov_relacionado_tiene_clave = $vKlav->tiene_clave ? true : false;
          $prov_relacionado_clave = $vKlav->identificador ? $vKlav->identificador : '';
        }
      } else {
        $prvProdQuery = DB::table("in_egr_catalogo_servicios_claves AS clav")
        ->join("in_egr_catalogo_servicios AS catprod","clav.servicio_id","=","catprod.id",)
        ->join("eegr_catalogo_proveedores AS catprov","clav.proveedor","=","catprov.id")
        ->join("sos_personas AS prov","catprov.proveedor","=","prov.id")
        ->where("catprod.token_cat_servicios",$value->token_articulo)
        ->get();
        foreach ($prvProdQuery as $vKlav) {
          $prov_relacionado_token = $vKlav->token_cat_proveedores;
          $prov_relacionado_rfc = strtoupper($JwtAuth->desencriptar($vKlav->rfc));
          $prov_relacionado_tiene_clave = $vKlav->tiene_clave ? true : false;
          $prov_relacionado_clave = $vKlav->asigned_clave != NULL && $vKlav->asigned_clave != '' ? $JwtAuth->desencriptar($vKlav->asigned_clave) : '';
        }
      }

      ++$countList;
      $arraForeach = array(
        "listado" => $countList,
        "token_articulo" => $value->token_articulo,
        "identificador" => $value->identificador,
        "clasificacion" => $JwtAuth->generar($value->clasificacion) . '-' . $JwtAuth->generar($value->genero) . '-' . $JwtAuth->generar($value->folio_sistema),
        //"sat" => $value->SAT,
        //"clave" => $value->clave,
        "prov_relacionado_token" => $prov_relacionado_token,
        "prov_relacionado_rfc" => $prov_relacionado_rfc,
        "prov_relacionado_tiene_clave" => $prov_relacionado_tiene_clave,
        "prov_relacionado_clave" => $prov_relacionado_clave,
        "prov_relacionado_registrar" => false,
        //"descripcion" => $value->descripcion,
        "concepto" => $conceptoArticulo,
        "imagen" => $imgArticulo,
        "articulo_det_view" => false,
        "subTotalCompra" => "0.00",
        "aplicacion" => "",
        //"precioUnitario" => "",
        //"cantidad" => "1",
        //"descuentoUnidad" => "0.00",
        //impuesto retencion
        "impuesto_entidad" => "",
        "retencion_tipo" => "",
        "retencion_importe" => "",
        "list_retenciones" => [],
        "impuesto" => "",
        "valImpuesto" => "",
        "arrayImpuestos" => [],

        "mx_moneda_code" => "MXN",
        "mx_moneda_decimales" => 2,
        "moneda_code" => "MXN",
        "moneda_decimales" => 2,
        "precioUnitario" => $value->precioUnitario != NULL && $value->precioUnitario != "" ? $value->precioUnitario : '0.00',
        "precioUnitarioBackground" => $value->precioUnitario != NULL && $value->precioUnitario != "" ? $value->precioUnitario : '0.00',
        "precioUnitarioFormat" => 0,
        "tipoCambio" => "1.00",
        "precioUnitarioConversion" => '0.00',
        "cantidad" => "1",
        "cantidad_registro" => "1",
        "unidadMedida" => "",
        "descuentoUnidad" => "0.00",
        "descuentoUnidadRegistro" => "0.00",
        //retenciones
        "articulo_retenciones" => false,
        "retencion_tipo" => "",
        "retencion_importe" => "0.00",
        "retencion_importeRegistro" => "0.00",
        "retencion_token" => "",
        "list_retenciones" => [],
        "impuesto_entidad" => "",
        //traslados
        "articulo_traslados" => false,
        "traslado_tipo" => "",
        "traslado_importe" => "0.00",
        "traslado_importeRegistro" => "0.00",
        "traslado_token" => "",
        "list_traslados" => [],
        "impuesto_entidad" => "",

        "impuesto" => "",
        "valImpuesto" => "",
        "arrayImpuestos" => [],
        "boolAddRegCompra" => false,
        "totalConImpuesto" => "0.00",
        "totalConImpuestoConversion" => "0.00",

        //Articulo a homologar generales
        "articulo_homologado_view" => false,
        "articulo_homologado_nombre" => "",
        "articulo_homologado_logotipo" => "",
        //Articulo a homologar series
        "articulo_homologado_serie_bool" => $value->num_serie ? true : false,
        "articulo_homologado_serie_view" => false,
        "articulo_homologado_serie_token" => "",
        "articulo_homologado_serie_numero" => "",
        //Articulo a homologar lotes
        "articulo_homologado_lote_bool" => $value->num_lote ? true : false,
        "articulo_homologado_lote_view" => false,
        "articulo_homologado_lote_token" => "",
        "articulo_homologado_lote_numero" => "",
        //Articulo a homologar pedimentos
        "articulo_homologado_pedimento_bool" => $value->importado ? true : false,
        "articulo_homologado_pedimento_view" => false,
        "articulo_homologado_pedimento_token" => "",
        "articulo_homologado_pedimento_numero" => "",
        //Articulo a homologar uso
        "articulo_homologado_view_uso" => false,
        "articulo_homologado_uso" => "",
        //Articulo a homologar uso
        "articulo_homologado_view_activos" => false,
        "articulo_homologado_activoFijo" => "",
        "articulo_homologado_activoIntangible" => "",
        //prorrateos
        "articulo_homologado_prorratea" => false,
        //gastos relacionados
        "articulo_homologado_gastos_rel" => [],
        //periodicidad
        "articulo_homologado_periodicidadPc" => "",
        "articulo_homologado_iteracionPc" => "",
        "articulo_homologado_periodoDetIndPc" => "",
        "articulo_homologado_fechaFinPc" => "",
        //variabilidad de importe
        "articulo_homologado_tipoImporteVi" => "",
        "articulo_homologado_monedaVi" => "",
        "articulo_homologado_monedaDecimalesVi" => "",
        "articulo_homologado_importeMinVi" => "",
        "articulo_homologado_importeMaxVi" => "",
        //desglose
        "activa_desglose" =>  false,
      );
      $arrayArticulos[] = $arraForeach;
    }

    $dataMensaje = array(
      'listaArticulos' => $arrayArticulos,
      'code' => 200,
      'status' => 'success'
    );

    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function listaArticulosComprasByProv(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $JwtAuth = new \App\Helpers\JwtAuth();

    $jsonUser = $request->input('json');
    $parametros = json_decode($jsonUser);
    $parametrosArray = json_decode($jsonUser, true);
    //echo $JwtAuth->encriptar('prueba1serv');
    $arrayArticulos = array();

    //echo $JwtAuth->encriptar('acer')." acer";
    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        'proveedor' => 'string',
      ]);

      if ($validate->fails()) {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 200,
          'message' => 'Los datos del usuario son incorrectos, favor de verificarlos',
          'errors' => $validate->errors()
        );
      } else {
        $usuario = $JwtAuth->checkToken($parametrosArray['user_token'], true);
        $proveedor_selected = $parametrosArray['proveedor'];

        $queryCatActFijo = DB::table('in_egr_catalogo_servicios as catserv')
        ->join('sos_ps_genero as gen', 'catserv.genero', '=', 'gen.id')
        ->join('in_egr_catalogo_servicios_claves as srclave', 'catserv.id', '=', 'srclave.servicio_id')
        ->join('eegr_catalogo_proveedores as catprov', 'srclave.proveedor', '=', 'catprov.id')
        ->where("catserv.folio_sistema","999999998")
        ->where('catserv.status', TRUE)
        ->whereNull('catserv.administrador')
        ->where('catprov.token_cat_proveedores', $proveedor_selected)
        ->select([
          'catserv.token_cat_servicios as token_articulo',
          'catserv.fecha_registro_serv as fecha_alta',
          DB::raw("'ActivoFijo' as identificador"),
          'catserv.servicio as concepto',
          DB::raw("'---' as marca"),
          'catserv.clasificacion',
          'gen.folio_genero as genero',
          'catserv.folio_sistema',
          'catserv.post_folio',
          DB::raw("'---' as root_tkn"),
          'srclave.asigned_clave AS claveArticulo',
          DB::raw('FALSE as num_serie'),
          DB::raw('FALSE as num_lote'),
          DB::raw('FALSE as importado'),
          'catserv.precioBase as precioUnitario'
        ]);

        $queryCatActDiferido = DB::table('in_egr_catalogo_servicios as catserv')
        ->join('sos_ps_genero as gen', 'catserv.genero', '=', 'gen.id')
        ->join('in_egr_catalogo_servicios_claves as srclave', 'catserv.id', '=', 'srclave.servicio_id')
        ->join('eegr_catalogo_proveedores as catprov', 'srclave.proveedor', '=', 'catprov.id')
        ->where("catserv.folio_sistema","999999999")
        ->where('catserv.status', TRUE)
        ->whereNull('catserv.administrador')
        ->where('catprov.token_cat_proveedores', $proveedor_selected)
        ->select([
          'catserv.token_cat_servicios as token_articulo',
          'catserv.fecha_registro_serv as fecha_alta',
          DB::raw("'ActivoDiferido' as identificador"),
          'catserv.servicio as concepto',
          DB::raw("'---' as marca"),
          'catserv.clasificacion',
          'gen.folio_genero as genero',
          'catserv.folio_sistema',
          'catserv.post_folio',
          DB::raw("'---' as root_tkn"),
          'srclave.asigned_clave AS claveArticulo',
          DB::raw('FALSE as num_serie'),
          DB::raw('FALSE as num_lote'),
          DB::raw('FALSE as importado'),
          'catserv.precioBase as precioUnitario'
        ]);

        /*$queryCatProd = "SELECT catprod.token_cat_productos AS token_articulo,catprod.fecha_registro_prod AS fecha_alta,'Producto' AS identificador,catprod.producto AS concepto,catprod.marca,catprod.clasificacion,gen.folio_genero AS genero,
          catprod.folio_sistema,catprod.post_folio,emp.root_tkn,prclav.identificador AS claveArticulo,catprod.num_serie,catprod.num_lote,catprod.importado,catprod.costo_aplicable AS precioUnitario FROM in_egr_catalogo_productos AS catprod 
          JOIN sos_ps_genero as gen JOIN eegr_catalogo_proveedores AS catprov JOIN in_egr_catalogo_productos_claves AS prclav JOIN main_empresas AS emp JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users
          WHERE catprod.genero = gen.id AND catprod.id = prclav.productoid AND prclav.proveedor = catprov.id AND catprov.token_cat_proveedores = ? AND catprod.modulo_mostrador = FALSE AND catprod.status = TRUE
          AND catprod.admin_empresa = emp.id AND emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ?";*/

        $queryCatProd = DB::table('in_egr_catalogo_productos as catprod')
        ->join('sos_ps_genero as gen', 'catprod.genero', '=', 'gen.id')
        ->join('in_egr_catalogo_productos_claves as prclav', 'catprod.id', '=', 'prclav.productoid')
        ->join('eegr_catalogo_proveedores as catprov', 'prclav.proveedor', '=', 'catprov.id')
        ->join('main_empresas as emp', 'catprod.admin_empresa', '=', 'emp.id')
        ->join('main_empresa_usuario as empuser', 'emp.id', '=', 'empuser.empresa')
        ->join('teci_usuarios_catalogo as users', 'empuser.usuario', '=', 'users.id')
        ->where('catprov.token_cat_proveedores', $proveedor_selected)
        ->where('catprod.modulo_mostrador', FALSE)
        ->where('catprod.status', TRUE)
        ->where('emp.empresa_token', $usuario->empresa_token)
        ->where('users.usuario_token', $usuario->user_token)
        ->select([
          'catprod.token_cat_productos as token_articulo',
          'catprod.fecha_registro_prod as fecha_alta',
          DB::raw("'Producto' as identificador"),
          'catprod.producto as concepto',
          'catprod.marca',
          'catprod.clasificacion',
          'gen.folio_genero as genero',
          'catprod.folio_sistema',
          'catprod.post_folio',
          'emp.root_tkn',
          'prclav.identificador AS claveArticulo',
          'catprod.num_serie',
          'catprod.num_lote',
          'catprod.importado',
          'catprod.costo_aplicable as precioUnitario'
        ]);

        /*$queryCatServ = "SELECT catserv.token_cat_servicios AS token_articulo,catserv.fecha_registro_serv AS fecha_alta,'Servicio' AS identificador,catserv.servicio AS concepto,'---' AS marca,catserv.clasificacion,gen.folio_genero AS genero,
          catserv.folio_sistema,catserv.post_folio,emp.root_tkn,srclave.asigned_clave AS claveArticulo,FALSE AS num_serie,FALSE AS num_lote,FALSE AS importado,catserv.precioBase AS precioUnitario FROM in_egr_catalogo_servicios AS catserv 
          JOIN sos_ps_genero as gen JOIN eegr_catalogo_proveedores AS catprov JOIN in_egr_catalogo_servicios_claves AS srclave JOIN main_empresas AS emp  JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users
          WHERE catserv.genero = gen.id AND catserv.id = srclave.servicio_id AND srclave.proveedor = catprov.id AND catprov.token_cat_proveedores = ? AND catserv.proceso = 'c' AND catserv.status = TRUE
          AND catserv.administrador = emp.id AND emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ?";*/

        $queryCatServ = DB::table('in_egr_catalogo_servicios as catserv')
        ->join('sos_ps_genero as gen', 'catserv.genero', '=', 'gen.id')
        ->join('in_egr_catalogo_servicios_claves as srclave', 'catserv.id', '=', 'srclave.servicio_id')
        ->join('eegr_catalogo_proveedores as catprov', 'srclave.proveedor', '=', 'catprov.id')
        ->join('main_empresas as emp', 'catserv.administrador', '=', 'emp.id')
        ->join('main_empresa_usuario as empuser', 'emp.id', '=', 'empuser.empresa')
        ->join('teci_usuarios_catalogo as users', 'empuser.usuario', '=', 'users.id')
        ->where('catserv.proceso', 'c')
        ->where('catserv.status', TRUE)
        ->where('catprov.token_cat_proveedores', $proveedor_selected)
        ->where('emp.empresa_token', $usuario->empresa_token)
        ->where('users.usuario_token', $usuario->user_token)
        ->select([
          'catserv.token_cat_servicios as token_articulo',
          'catserv.fecha_registro_serv as fecha_alta',
          DB::raw("'Servicio' as identificador"),
          'catserv.servicio as concepto',
          DB::raw("'---' as marca"),
          'catserv.clasificacion',
          'gen.folio_genero as genero',
          'catserv.folio_sistema',
          'catserv.post_folio',
          'emp.root_tkn',
          'srclave.asigned_clave AS claveArticulo',
          DB::raw('FALSE as num_serie'),
          DB::raw('FALSE as num_lote'),
          DB::raw('FALSE as importado'),
          'catserv.precioBase as precioUnitario'
        ]);

        //$combinado = "{$queryCatProd} UNION ALL {$queryCatServ}";
        //$resultQuery = DB::select($combinado, [$proveedor_selected, $usuario->empresa_token, $usuario->user_token, $proveedor_selected, $usuario->empresa_token, $usuario->user_token]);
        $resultQuery = $queryCatActFijo->unionAll($queryCatActDiferido)->unionAll($queryCatProd)->unionAll($queryCatServ)->get();
        $countList = 0;

        foreach ($resultQuery as $value) {
          $conceptoArticulo = $JwtAuth->desencriptar($value->concepto) . ($value->marca != '' && $value->marca != '---' ? ' ' . $JwtAuth->desencriptar($value->marca) : '');

          $imgArticulo = $value->identificador == "Producto" ? "./assets/images/catalogos/default_producto.jpg" : "./assets/images/catalogos/default_servicio.jpg";

          ++$countList;
          $arraForeach = array(
            "listado" => $countList,
            //"sat" => $value->SAT,
            //"clave" => $value->clave,
            //"descripcion" => $value->descripcion,
            "concepto" => $conceptoArticulo,
            "imagen" => $imgArticulo,
            "articulo_det_view" => false,
            "subTotalCompra" => "0.00",
            "aplicacion" => "",
            "mx_moneda_code" => "MXN",
            "mx_moneda_decimales" => 2,
            "moneda_code" => "MXN",
            "moneda_decimales" => 2,
            "precioUnitario" => $value->precioUnitario != NULL && $value->precioUnitario != "" ? $value->precioUnitario : '0.00',
            "precioUnitarioBackground" => $value->precioUnitario != NULL && $value->precioUnitario != "" ? $value->precioUnitario : '0.00',
            "precioUnitarioFormat" => 0,
            "tipoCambio" => "1.00",
            "precioUnitarioConversion" => '0.00',
            "cantidad" => "1",
            "cantidad_registro" => "1",
            "unidadMedida" => "",
            "descuentoUnidad" => "0.00",
            "descuentoUnidadRegistro" => "0.00",
            //retenciones
            "articulo_retenciones" => false,
            "retencion_tipo" => "",
            "retencion_importe" => "0.00",
            "retencion_importeRegistro" => "0.00",
            "retencion_token" => "",
            "list_retenciones" => [],
            "impuesto_entidad" => "",
            //traslados
            "articulo_traslados" => false,
            "traslado_tipo" => "",
            "traslado_importe" => "0.00",
            "traslado_importeRegistro" => "0.00",
            "traslado_token" => "",
            "list_traslados" => [],
            "impuesto_entidad" => "",

            "impuesto" => "",
            "valImpuesto" => "",
            "arrayImpuestos" => [],
            "boolAddRegCompra" => false,
            "totalConImpuesto" => "0.00",
            "totalConImpuestoConversion" => "0.00",

            //Articulo a homologar generales
            //"articulo_homologado_token" => "",
            "token_articulo" => $value->token_articulo,
            "articulo_homologado_view" => false,
            "articulo_homologado_nombre" => "",
            "articulo_homologado_logotipo" => "",
            //"articulo_homologado_identificador" => "",
            "identificador" => $value->identificador,
            //"articulo_homologado_clasificacion" => "",
            "clasificacion" => $JwtAuth->generar($value->clasificacion) . '-' . $JwtAuth->generar($value->genero) . '-' . $JwtAuth->generar($value->folio_sistema),
            //Articulo a homologar series
            "articulo_homologado_serie_bool" => $value->num_serie ? true : false,
            "articulo_homologado_serie_view" => false,
            "articulo_homologado_serie_token" => "",
            "articulo_homologado_serie_numero" => "",
            //Articulo a homologar lotes
            "articulo_homologado_lote_bool" => $value->num_lote ? true : false,
            "articulo_homologado_lote_view" => false,
            "articulo_homologado_lote_token" => "",
            "articulo_homologado_lote_numero" => "",
            //Articulo a homologar pedimentos
            "articulo_homologado_pedimento_bool" => $value->importado ? true : false,
            "articulo_homologado_pedimento_view" => false,
            "articulo_homologado_pedimento_token" => "",
            "articulo_homologado_pedimento_numero" => "",
            //Articulo a homologar uso
            "articulo_homologado_view_uso" => false,
            "articulo_homologado_uso" => "",
            //Articulo a homologar uso
            "articulo_homologado_view_activos" => false,
            "articulo_homologado_activoFijo" => "",
            "articulo_homologado_activoIntangible" => "",
            //prorrateos
            "articulo_homologado_prorratea" => false,
            //gastos relacionados
            "articulo_homologado_gastos_rel" => [],
            //periodicidad
            "articulo_homologado_periodicidadPc" => "",
            "articulo_homologado_iteracionPc" => "",
            "articulo_homologado_periodoDetIndPc" => "",
            "articulo_homologado_fechaFinPc" => "",
            //variabilidad de importe
            "articulo_homologado_tipoImporteVi" => "",
            "articulo_homologado_monedaVi" => "",
            "articulo_homologado_monedaDecimalesVi" => "",
            "articulo_homologado_importeMinVi" => "",
            "articulo_homologado_importeMaxVi" => "",
            //desglose
            "activa_desglose" =>  false,
          );
          $arrayArticulos[] = $arraForeach;
        }
        $dataMensaje = array(
          'listaArticulos' => $arrayArticulos,
          'code' => 200,
          'status' => 'success'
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

  public function registraArticulosClavesProv(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }
    $JwtAuth = new \JwtAuth();
    //echo $JwtAuth->desencriptar("b05lQ21XWWdacWlENS9HTk1FOFdlQT09OjoxMjM0NTY3ODEyMzQ1Njc4");
    $jsonUser = $request->input('json');
    $parametros = json_decode($jsonUser);
    $parametrosArray = json_decode($jsonUser, true);
    //echo $JwtAuth->encriptar('prueba1serv');
    $arrayArticulos = array();

    //echo $JwtAuth->encriptar('acer')." acer";
    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        'user_token' => 'required|string',
        'tokenProveedor' => 'required|string',
        'token_articulo' => 'required|string',
        'identificador' => 'required|string',
        'prov_relacionado_registrar' => 'required|boolean',
        'prov_relacionado_tiene_clave' => 'required|boolean',
        'prov_relacionado_clave' => 'string',
      ]);

      if ($validate->fails()) {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 200,
          'message' => 'Los datos del usuario son incorrectos, favor de verificarlos',
          'errors' => $validate->errors()
        );
      } else {
        $usuario = $JwtAuth->checkToken($parametrosArray['user_token'], true);
        $tokenProveedor = $parametrosArray['tokenProveedor'];
        $token_articulo = $parametrosArray['token_articulo'];
        $identificador = $parametrosArray['identificador'];
        $prov_relacionado_registrar = $parametrosArray['prov_relacionado_registrar'];
        $prov_relacionado_tiene_clave = $parametrosArray['prov_relacionado_tiene_clave'];
        $prov_relacionado_clave = $parametrosArray['prov_relacionado_clave'];

        $valida_proveedor = isset($tokenProveedor) && !empty($tokenProveedor);
        $valida_token_articulo = isset($token_articulo) && !empty($token_articulo);
        $valida_identificador = isset($identificador) && !empty($identificador);
        $valida_prov_relacionado_registrar = isset($prov_relacionado_registrar) && is_bool($prov_relacionado_registrar);
        $valida_prov_relacionado_tiene_clave = isset($prov_relacionado_tiene_clave) && is_bool($prov_relacionado_tiene_clave);
        $valida_prov_relacionado_clave = isset($prov_relacionado_clave) && !empty($prov_relacionado_clave);

        if ($valida_proveedor && $valida_token_articulo && $valida_identificador && $valida_prov_relacionado_registrar && $valida_prov_relacionado_tiene_clave &&
          (!$prov_relacionado_tiene_clave || ($prov_relacionado_tiene_clave && $valida_prov_relacionado_clave))) {
          
          $obtenProv = DB::table("eegr_catalogo_proveedores")->where("token_cat_proveedores", $tokenProveedor)->value("id");
          $prv_tiene_clave = $prov_relacionado_tiene_clave ? TRUE : FALSE;
          $tokenClabeProdProv = $JwtAuth->encriptarToken(time().$obtenProv . $usuario->empresa_token . $usuario->user_token);

          if ($identificador == "Producto") {
            $prv_clave = $prov_relacionado_tiene_clave ? $prov_relacionado_clave : NULL;
            $obtenProducto = DB::table("in_egr_catalogo_productos")->where("token_cat_productos",$token_articulo)->value("id");
            $insertKlaves = DB::table('in_egr_catalogo_productos_claves')
            ->insert(array(
              "token_producto_claves" => $tokenClabeProdProv,
              "productoid" => $obtenProducto,
              "proveedor" => $obtenProv,
              "cliente" => NULL,
              "tiene_clave" => $prv_tiene_clave,
              "identificador" => $prv_clave,
            ));
          } else {
            $prv_clave = $prov_relacionado_tiene_clave ? $JwtAuth->encriptar($prov_relacionado_clave) : NULL;
            $obtenProducto = DB::table("in_egr_catalogo_servicios")->where("token_cat_servicios",$token_articulo)->value("id");
            $insertKlaves = DB::table('in_egr_catalogo_servicios_claves')
            ->insert(array(
              "token_serv_claves" => $tokenClabeProdProv,
              "servicio_id" => $obtenProducto,
              "proveedor" => $obtenProv,
              "cliente" => NULL,
              "tiene_clave" => $prv_tiene_clave,
              "asigned_clave" => $prv_clave,
            ));
          }
          
          if ($insertKlaves) {
            $dataMensaje = array(
              'status' => 'success',
              'code' => 200,
              'message' => "relacion con proveedor ha sido registrada",
            );
          } else {
            $dataMensaje = array(
              'status' => 'error',
              'code' => 200,
              'message' => "relacion con proveedor no registrada",
            );
          }
        } else {
          $dataMensaje = array(
            'status' => 'error',
            'code' => 200,
            'message' => 'Hay errores en la información obtenida, por favor revise su información o comuniquese a soporte'
          );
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

  public function consultArticuloCompras(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }
    $JwtAuth = new \JwtAuth();
    $jsonUser = $request->input('json');
    $parametros = json_decode($jsonUser);
    $parametrosArray = json_decode($jsonUser, true);

    if (!empty($parametros) && !empty($parametrosArray)) {
      $validate = \Validator::make($parametrosArray, [
        'user_token' => 'required|string',
        'token_articulo' => 'required|string',
      ]);

      if ($validate->fails()) {
        $dataMensaje = array(
          'status' => 'error',
          'code' => 200,
          'message' => 'Los datos del usuario son incorrectos, favor de verificarlos',
          'errors' => $validate->errors()
        );
      } else {
        $usuario = $JwtAuth->checkToken($parametrosArray['user_token'], true);

        $catProdServ = DB::select(
          "SELECT 
                    CASE WHEN ? IN (
                        SELECT token_cat_productos FROM in_egr_catalogo_productos AS catprod JOIN main_empresas AS emp 
                        JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users WHERE catprod.status = TRUE 
                        AND catprod.admin_empresa = emp.id AND emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.usuario = users.id
                        AND users.usuario_token = ?) THEN 'Producto' 
                    WHEN ? IN ( 
                        SELECT token_cat_servicios FROM in_egr_catalogo_servicios AS catserv JOIN main_empresas AS emp 
                        JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users WHERE catserv.proceso = TRUE 
                        AND catserv.status = TRUE AND catserv.administrador = emp.id AND emp.empresa_token = ? AND emp.id = empuser.empresa 
                        AND empuser.usuario = users.id AND users.usuario_token = ?) THEN 'Servicio' END AS identificador",
          [
            $parametrosArray['token_articulo'],
            $usuario->empresa_token,
            $usuario->user_token,
            $parametrosArray['token_articulo'],
            $usuario->empresa_token,
            $usuario->user_token
          ]
        );
        foreach ($catProdServ as $value) {
          $dataMensaje = array(
            'identificador' => $value->identificador,
            'code' => 200,
            'status' => 'success'
          );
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

  private function registrarCompraValidaConceptos($cfdi_conceptos,$moneda_decimales,$JwtAuth){
    $detalleErrores = "";
    foreach ($cfdi_conceptos as $vDet) {
      $tokenArticulo = $vDet['articulo_homologado_token'];
      $identificador = $vDet['articulo_homologado_identificador'];
      $concepto = $vDet['Descripcion'];
      $precioUnitario = $vDet['ValorUnitario'];
      $cantidad = $vDet['Cantidad'];
      //return response()->json(['status' => 'error','code' => 200,'message' => $cantidad]);
      $descuentoXUni = $vDet['Descuento'];
      $iva = $vDet['articulo_homologado_iva'];
      $retenciones = $vDet['retenciones'];
      $traslados = $vDet['traslados'];
      $usoArticulo = $vDet['articulo_homologado_uso'];
      $efectoFiscalArticulo = $vDet['articulo_homologado_efecto_fiscal'];
      $activoFijo = $vDet['articulo_homologado_activoFijo'];
      $activoIntangible = $vDet['articulo_homologado_activoIntangible'];
      $prorratea = $vDet['articulo_homologado_prorratea'];

      $importe = $JwtAuth->rellenaImportesCompras($vDet['Importe']);
      $validateActivos = false;
      $validatePeriodicidad = false;
      $validateDescuentos = false;
      $validateDecimalesMoneda = false;
      $validateForImpuRetenciones = false;
      $validateForImpuTraslados = false;

      $vItem_tokenArticulo = isset($tokenArticulo) && !empty($tokenArticulo);
      $vItem_identificador = isset($identificador) && !empty($identificador) && preg_match($JwtAuth->filtroAlfaNumerico(), $identificador);//$JwtAuth->filtroFecha()
      $vItem_precioUnitario = isset($precioUnitario) && !empty($precioUnitario) && preg_match($JwtAuth->filtroCostoPrecio(), $precioUnitario);
      $vItem_cantidad = isset($cantidad) && !empty($cantidad) && preg_match($JwtAuth->filtroCostoPrecio(), $cantidad);
      //&& isset($iva) && !empty($iva) && preg_match($patrónNumCosto,$iva)
      $vItem_usoArticulo = isset($usoArticulo) && !empty($usoArticulo) && preg_match($JwtAuth->filtroAlfaNumerico(), $usoArticulo);
      $vItem_efectoFiscalArticulo = isset($efectoFiscalArticulo) && !empty($efectoFiscalArticulo) && preg_match($JwtAuth->filtroAlfaNumerico(), $efectoFiscalArticulo);
      //$vItem_periodicidadPc = isset($periodicidadPc) && !empty($periodicidadPc) && preg_match($JwtAuth->filtroAlfaNumerico(), $periodicidadPc);
      $vItem_importe = isset($importe) && !empty($importe) && preg_match($JwtAuth->filtroCostoPrecio(), $importe);

      if ($vItem_tokenArticulo && $vItem_identificador && $vItem_precioUnitario && $vItem_cantidad && $vItem_usoArticulo /*&& $vItem_periodicidadPc*/ && $vItem_importe) {
        if (isset($descuentoXUni) && !empty($descuentoXUni)) {
          if ($descuentoXUni != '---') {
            if (preg_match($JwtAuth->filtroCostoPrecio(), $descuentoXUni)) {
              $strPosdescuentoXUni = strpos($descuentoXUni, '.');
              if ($strPosdescuentoXUni !== FALSE) {
                $expdescuentoXUni = explode('.', $descuentoXUni);
                if ($moneda_decimales == strlen($expdescuentoXUni[1])) {
                  $validateDescuentos = true;
                } else {
                  $validateDescuentos = false;
                  $detalleErrores = 'La cantidad de decimales del descuento no coincide con los decimales que soporta la moneda seleccionada';
                }
              } else {
                $validateDescuentos = false;
                $detalleErrores = 'La cantidad de decimales se encuentra precio unitario, descuento, importe no coincide con los decimales que soporta la moneda seleccionada';
              }
            } else {
              $validateDescuentos = false;
              $detalleErrores = 'Descuento invalido';
            }
          } else {
            $validateDescuentos = true;
          }
        } else {
          $validateDescuentos = false;
          $detalleErrores = 'La cantidad de descuento es invalida o inexistente';
        }

        if ($moneda_decimales != 0) {
          $strPosPrecioUnit = strpos($precioUnitario, '.');
          $strPosimporte = strpos($importe, '.');

          if ($strPosPrecioUnit !== FALSE && $strPosimporte !== FALSE) {
            $expUnitPrecio = explode('.', $precioUnitario);
            $expimporte = explode('.', $importe);

            if ((strlen($expUnitPrecio[1]) == 6 || strlen($expUnitPrecio[1]) == $moneda_decimales) &&
              (strlen($expimporte[1]) == 6 || strlen($expimporte[1]) == $moneda_decimales)
            ) {
              $validateDecimalesMoneda = true;
            } else {
              $validateDecimalesMoneda = false;
              $detalleErrores = 'La cantidad de decimales se encuentra precio unitario, descuento, importeno coincide con los decimales que soporta la moneda seleccionada';
            }
          } else {
            $validateDecimalesMoneda = false;
            $detalleErrores = 'La cantidad de decimales se encuentra precio unitario, descuento, importeno coincide con los decimales que soporta la moneda seleccionada';
          }
        }

        if ($moneda_decimales == 0) {
          $strPosPrecioUnit = strpos($precioUnitario, '.');
          $strPosimporte = strpos($importe, '.');
          if ($strPosPrecioUnit !== FALSE && $strPosimporte !== FALSE) {
            $validateDecimalesMoneda = false;
            $detalleErrores = 'El precio unitario del producto/servicio no tiene decimales';
          } else {
            $validateDecimalesMoneda = true;
          }
        }

        if ($usoArticulo == 'activo_fijo') {
          if (isset($activoFijo) && !empty($activoFijo) && preg_match($JwtAuth->filtroAlfaNumerico(), $activoFijo)) {
            $validateActivos = true;
          } else {
            $validateActivos = false;
            $detalleErrores = 'El activo del producto/servicio '.$concepto.' es invalido o inexistente';
            break;
          }
        } else if ($usoArticulo == 'activo_intangible') {
          if (isset($activoIntangible) && !empty($activoIntangible) && preg_match($JwtAuth->filtroAlfaNumerico(), $activoIntangible)) {
            $validateActivos = true;
          } else {
            $validateActivos = false;
            $detalleErrores = 'El descuento del producto/servicio '.$concepto.' es invalido o inexistente';
            break;
          }
        } else {
          $validateActivos = true;
        }

        if (count($retenciones) != 0) {
          $countValidateRetencionesConcept = 0;
          for ($t = 0; $t < count($retenciones); $t++) {
            $base = $JwtAuth->rellenaImportesCompras($retenciones[$t]["Base"]);
            $explodeBase = explode('.', $base);
            $impuesto = $retenciones[$t]["Impuesto"];
            $tipoFactor = $retenciones[$t]["TipoFactor"];
            $TasaOCuota = $retenciones[$t]["TasaOCuota"] ?? null;
            $importe = $JwtAuth->rellenaImportesCompras($retenciones[$t]["Importe"]);
            $importe = $retenciones[$t]["TipoFactor"] != "Exento" || (isset($retenciones[$t]["Importe"]) && $retenciones[$t]["Importe"] != 0) ? $JwtAuth->rellenaImportesCompras($retenciones[$t]["Importe"]) : "0.00";
            //return response()->json(['message' => $retenciones[$t]["Importe"],'codigo' => 200,'status' => 'error']);
            $explodeImporte = explode('.', $importe);

            $OKRetImpuesto = isset($impuesto) && !empty($impuesto) && strlen($impuesto) == 3;
            $OKRetTipoFactor = isset($tipoFactor) && !empty($tipoFactor);
            $OKRetTasaOCuota = ($tipoFactor === "Exento") ? true : (isset($TasaOCuota) && !empty($TasaOCuota));
            $OKRetImporte = isset($importe) && !empty($importe) && (strlen($explodeImporte[1]) == 6 || strlen($explodeImporte[1]) == $moneda_decimales);
            if ($OKRetImpuesto && $OKRetTipoFactor && $OKRetTasaOCuota && $OKRetImporte) {
              if (isset($base)) {
                if (!empty($base) && (strlen($explodeBase[1]) == 6 || strlen($explodeBase[1]) == $moneda_decimales)) {
                  ++$countValidateRetencionesConcept;
                } else {
                  $detalleErrores = 'Base de retención del producto/servicio '.$concepto.' no existe, esta vacio o sus decimales no son iguales a loa que permite la moneda establecida';
                  break;
                }
              } else {
                ++$countValidateRetencionesConcept;
              }
              //return response()->json(['message' => $base,'codigo' => 200,'status' => 'error']);
            } else {
              if (!$OKRetImpuesto) {
                $detalleErrores = 'Impuesto de retención del producto/servicio '.$concepto.' no existe, esta vacio o sobrepasa el limite de caracteres permitidos (max. 3)';
                break;
              }
              if (!$OKRetTipoFactor) {
                $detalleErrores = 'TipoFactor de retención del producto/servicio '.$concepto.' no existe o esta vacio';
                break;
              }
              if (!$OKRetTasaOCuota) {
                $detalleErrores = 'TasaOCuota de retención del producto/servicio '.$concepto.' no existe o esta vacio';
                break;
              }
              if (!$OKRetImporte) {
                $detalleErrores = 'Importe de retención del producto/servicio '.$concepto.' no existe, esta vacio o sus decimales no son iguales a loa que permite la moneda establecida';
                break;
              }
            }
          }

          if ($countValidateRetencionesConcept == count($retenciones)) {
            $validateForImpuRetenciones = true;
          }
        } else {
          $validateForImpuRetenciones = true;
        }

        if (count($traslados) != 0) {
          $countValidateTrasladosConcept = 0;
          for ($t = 0; $t < count($traslados); $t++) {
            $base = $JwtAuth->rellenaImportesCompras($traslados[$t]["Base"]);
            $explodeBase = explode('.', $base);
            $impuesto = $traslados[$t]["Impuesto"];
            //return response()->json(['message' => $impuesto,'codigo' => 200,'status' => 'error']);
            $tipoFactor = $traslados[$t]["TipoFactor"];
            $TasaOCuota = $traslados[$t]["TasaOCuota"] ?? null;
            $importe = $traslados[$t]["TipoFactor"] != "Exento" || (isset($traslados[$t]["Importe"]) && $traslados[$t]["Importe"] != 0) ? $JwtAuth->rellenaImportesCompras($traslados[$t]["Importe"]) : "0.00";
            $explodeImporte = explode('.', $importe);

            $OKTrasImpuesto = isset($impuesto) && !empty($impuesto) && strlen($impuesto) == 3;
            $OKTrasTipoFactor = isset($tipoFactor) && !empty($tipoFactor);
            $OKTrasTasaOCuota = ($tipoFactor === "Exento") ? true : (isset($TasaOCuota) && !empty($TasaOCuota));
            $OKTrasImporte = isset($importe) && !empty($importe) && (strlen($explodeImporte[1]) == 6 || strlen($explodeImporte[1]) == $moneda_decimales);
            if ($OKTrasImpuesto && $OKTrasTipoFactor && $OKTrasTasaOCuota && $OKTrasImporte) {
              if (isset($base)) {
                //return response()->json(['message' => strlen($explodeBase[1]).' == '.$moneda_decimales,'codigo' => 200,'status' => 'error']);
                if (!empty($base) && (strlen($explodeBase[1]) == 6 || strlen($explodeBase[1]) == $moneda_decimales)) {
                  ++$countValidateTrasladosConcept;
                } else {
                  $detalleErrores = 'Base de traslado del producto/servicio '.$concepto.' no existe, esta vacio o sus decimales no son iguales a loa que permite la moneda establecida';
                  break;
                }
              } else {
                ++$countValidateTrasladosConcept;
              }
            } else {
              if (!$OKTrasImpuesto) {
                $detalleErrores = 'Impuesto de traslado del producto/servicio '.$concepto.' no existe, esta vacio o sobrepasa el limite de caracteres permitidos (max. 3)';
                break;
              }
              if (!$OKTrasTipoFactor) {
                $detalleErrores = 'TipoFactor de traslado del producto/servicio '.$concepto.' no existe o esta vacio';
                break;
              }
              if (!$OKTrasTasaOCuota) {
                $detalleErrores = 'TasaOCuota de traslado del producto/servicio '.$concepto.' no existe o esta vacio';
                break;
              }
              if (!$OKTrasImporte) {
                $detalleErrores = 'Importe de traslado del producto/servicio '.$concepto.' no existe, esta vacio o sus decimales no son iguales a loa que permite la moneda establecida (' . $moneda_decimales . ')';
                break;
              }
            }
          }
          if ($countValidateTrasladosConcept == count($traslados)) {
            $validateForImpuTraslados = true;
          }
        } else {
          $validateForImpuTraslados = true;
        }
      } else {
        if (!$vItem_tokenArticulo) {$detalleErrores = 'producto/servicio '.$concepto.' invalidado';}
        if (!$vItem_identificador) {$detalleErrores = 'identificador del producto/servicio '.$concepto.' es incorrecto o inexistente';}
        if (!$vItem_precioUnitario) {$detalleErrores = 'El precio unitario del producto/servicio '.$concepto.' es invalido o inexistente';}
        if (!$vItem_cantidad) {$detalleErrores = 'La cantidad del producto/servicio '.$concepto.' es invalida o inexistente';}
        if (!$vItem_usoArticulo) {$detalleErrores = 'El uso del producto/servicio '.$concepto.' es invalido o inexistente';}
        if (!$vItem_importe) {$detalleErrores = 'El importe del producto/servicio '.$concepto.' es invalido o inexistente';}
        break;
      }
    }
    return $detalleErrores;
  }

  private function registraAnticipoCompra($JwtAuth,$token_proveedor,$usuario,$anticipo_aplicado,$compra_observaciones,$fecha_contabilizacion,$cfdi_comprobante_tipo_de_cambio,$cfdi_comprobante_moneda,$user_id,$emp_id,$orden_de_pago_vinculada){
    $ident_deudor = DB::table("fnzs_catalogo_deudores AS catdeu")
    ->join("eegr_catalogo_proveedores AS catprov", "catdeu.proveedor_deudor", "=", "catprov.id")
    ->where("catprov.token_cat_proveedores",$token_proveedor)->value("catdeu.id");
  
    $id_pago_realizado = DB::table("fnzs_pagos_pago AS pag")
    ->join("fnzs_catalogo_deudores AS catdeu", "pag.vinc_deudor", "=", "catdeu.proveedor_deudor")
    ->join("eegr_catalogo_proveedores AS catprov", "catdeu.proveedor_deudor", "=", "catprov.id")
    ->where("catprov.token_cat_proveedores",$token_proveedor)
    ->where("pag.concepto",$JwtAuth->encriptar("Pago por concepto de anticipo")) 
    ->orderBy("pag.fecha_sistema", "asc")
    ->select("pag.id")
    ->first();
  
    $folioMovimientos = DB::select("SELECT IF (max(deumov.folio_deu_mov) IS NOT NULL,(max(deumov.folio_deu_mov)+1),1) AS folio FROM fnzs_catalogo_deudores_movimientos AS deumov JOIN main_empresas AS emp 
      JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users WHERE deumov.deu_empresa = emp.id AND emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ?",
      [$usuario->empresa_token, $usuario->user_token]
    );
  
    $tokenMov = $JwtAuth->encriptarToken($anticipo_aplicado.$compra_observaciones.time());
    $folio_pago_generar = "DEUMOV-".$JwtAuth->generarFolio($folioMovimientos[0]->folio);
  
    $insertPagoMon = DB::table("fnzs_catalogo_deudores_movimientos")
    ->insert(
      array(
        "token_deu_mov" => $tokenMov,
        "folio_deu_mov" => $folioMovimientos[0]->folio,
        "deu_fecha_registro" => time(),
        "deu_fecha_contabilizacion" => $fecha_contabilizacion != "" ? $JwtAuth->convierteFechaEpoc($fecha_contabilizacion) : NULL,
        //"orden_pago_vinculada" => DB::table("fnzs_pagos_orden")->where("token_ordenPago",$orden_de_pago_vinculada)->value("id"),
        "condicion_deu_mov" => "R",
        "deu_monto_mov" => $anticipo_aplicado,
        "deu_observaciones_mov" => $JwtAuth->encriptar($compra_observaciones),
        "deu_tipo_cambio" => $cfdi_comprobante_tipo_de_cambio,
        "deu_mov_moneda" => $cfdi_comprobante_moneda,
        "vinc_deudor" => $ident_deudor,
        "deu_personal_mov" => $user_id,
        "deu_mov_autorizado" => TRUE,
        "deu_fecha_mov_auth" => time(),
        "deu_personal_autoriza" => $user_id,
        "deu_empresa" => $emp_id,
        "deu_status_mov" => TRUE,
      )
    );
    $id_mov_realizado = DB::table("fnzs_catalogo_deudores_movimientos")->where("token_deu_mov",$tokenMov)->value("id");
    
    $insertMovVincPagosOrden = DB::table("fnzs_catalogo_deudores_movimientos_ordenpay_vinculo")
    ->insert(array("mov_realizado" => $id_mov_realizado,"orden_pago" => $orden_de_pago_vinculada));
  
    $insertPagoVinc = DB::table("fnzs_catalogo_deudores_movimientos_pagos_vinculados")
    ->insert(array(
      "mov_realizado" => $id_mov_realizado,
      "pago_vinculado" => $id_pago_realizado,
      "mov_pago_monto" => $anticipo_aplicado
    ));

    if (!$insertPagoMon || !$insertMovVincPagosOrden || !$insertPagoVinc) {
      throw new \Exception("No se pudo registrar el movimiento en a deudores.");
    }
  }

  private function registraArticuloCompra($JwtAuth,$detBuy,$usuario,$obtenCompra,$cfdi_comprobante_moneda,$cfdi_comprobante_tipo_de_cambio,$comprobante_fiscal_reg,$emp_id){
    $validUpdtProd = false;
    $validUpdtServ = false;
    $NoIdentificacion = $detBuy['NoIdentificacion'];
    $ObjetoImp = $detBuy['ObjetoImp'];
    $ClaveProdServ = $detBuy['ClaveProdServ'];
    $tokenArticulo = $detBuy['articulo_homologado_token'];
    $identificador = $detBuy['articulo_homologado_identificador'];
    $concepto = $detBuy['Descripcion'];
    $precioUnitario = $detBuy['ValorUnitario'];
    $cantidad = $detBuy['Cantidad'];
    $ClaveUnidad = $detBuy['ClaveUnidad'];
    $Unidad = $detBuy['Unidad'];
    $descuentoXUni = $detBuy['Descuento'];
    $total_descuento = $descuentoXUni != '' && $descuentoXUni != '---' && $descuentoXUni != '0.00' ? $descuentoXUni : '0.00';
    $iva = $detBuy['articulo_homologado_iva'];
    $retenciones = $detBuy['retenciones'];
    $TotalRetenciones = $detBuy['TotalRetenciones'];
    $traslados = $detBuy['traslados'];
    $TotalTraslados = $detBuy['TotalTraslados'];
    $Subtotal = $detBuy['Subtotal'];
    $usoArticulo = $detBuy['articulo_homologado_uso'];
    $efectoFiscalArticulo = $detBuy['articulo_homologado_efecto_fiscal'];
    $alm_serie = $detBuy['articulo_homologado_serie_token'];
    $alm_lote = $detBuy['articulo_homologado_lote_token'];
    $alm_pedimento = $detBuy['articulo_homologado_pedimento_token'];
    $activoFijo = $detBuy['articulo_homologado_activoFijo'];
    $activoIntangible = $detBuy['articulo_homologado_activoIntangible'];
    $prorratea = $detBuy['articulo_homologado_prorratea'];
    
    $importe = $detBuy['Importe'];
    $token_unidad_medida = $detBuy['Unidad'];
  
    //$token_producto = '';
    //$token_servicio = '';
    //$activos_fijos = '';
    //$activos_intangibles = '';
    $pedimento_aduanal = NULL;
    $boolprorratea = FALSE;
  
    $catProdServ = DB::table(DB::raw('(SELECT
        CASE
            WHEN ? IN (SELECT token_cat_productos FROM in_egr_catalogo_productos WHERE status = TRUE AND admin_empresa = (SELECT id FROM main_empresas WHERE empresa_token = ? LIMIT 1)) THEN "Producto"
            WHEN ? IN (SELECT token_cat_servicios FROM in_egr_catalogo_servicios WHERE status = TRUE AND administrador = (SELECT id FROM main_empresas WHERE empresa_token = ? LIMIT 1)) THEN "Servicio"
        END AS identificador) AS subconsulta'))
    ->setBindings([$tokenArticulo, $usuario->empresa_token, $tokenArticulo, $usuario->empresa_token])
    ->value("identificador");

    // 3. Obtención de IDs reales
    $id_producto = ($catProdServ == 'Producto') ? DB::table("in_egr_catalogo_productos")->where("token_cat_productos", $tokenArticulo)->value("id") : NULL;
    $id_servicio = ($catProdServ != 'Producto') ? DB::table("in_egr_catalogo_servicios")->where("token_cat_servicios", $tokenArticulo)->value("id") : NULL;
    $id_activo_fijo = ($usoArticulo == 'activo_fijo') ? DB::table("eegr_activos_fijos_catalogo")->where("token_act_fijos", $detBuy['articulo_homologado_activoFijo'])->value("id") : NULL;
    $id_activo_intangible = ($usoArticulo == 'activo_intangible') ? DB::table("eegr_activos_intangibles_catalogo")->where("token_act_intang", $detBuy['articulo_homologado_activoIntangible'])->value("id") : NULL;
  
    $tokenDetalleCompra = $JwtAuth->encriptarToken(time().$id_producto.$id_servicio.$tokenArticulo.$identificador.$concepto.$precioUnitario.$cantidad.$total_descuento.$iva.$usoArticulo.$alm_serie.
      $alm_lote.$alm_pedimento.$activoFijo.$activoIntangible.$importe);
  
    $total_retenciones = collect($retenciones)->sum(function($r) { return ($r['TipoFactor'] != 'Exento') ? ($r['Importe'] ?? 0) : 0; });
    $total_traslados = collect($traslados)->sum(function($t) { return ($t['TipoFactor'] != 'Exento') ? ($t['Importe'] ?? 0) : 0; });
  
    $vItem_efectoFiscalArticulo = isset($efectoFiscalArticulo) && !empty($efectoFiscalArticulo) && preg_match($JwtAuth->filtroAlfaNumerico(), $efectoFiscalArticulo);
    
    $id_compra_detalle = DB::table('eegr_compras_detalle')
    ->insertGetId([
      'token_detcompra'               => $tokenDetalleCompra,
      'numero_compra'                 => $obtenCompra,
      'concepto_cfdi'                 => $JwtAuth->encriptar($concepto),
      'producto'                      => $id_producto,
      'servicio'                      => $id_servicio,
      'moneda_detalle_compra'         => $cfdi_comprobante_moneda,
      'tipo_de_cambio_detalle_compra' => $cfdi_comprobante_tipo_de_cambio,
      'precio_unitario'               => $precioUnitario,
      'cantidad'                      => $cantidad,
      'unidad_medida'                 => $token_unidad_medida,
      'descuento'                     => $total_descuento,
      'retenciones_total'             => $total_retenciones,
      //'retencion_homologada'          => $rete_homologada,
      'traslados_total'               => $total_traslados,
      //'traslado_homologado'           => $tras_homologado,
      'destino'                       => $usoArticulo,
      'efecto_fiscal'                 => $vItem_efectoFiscalArticulo ? $efectoFiscalArticulo : NULL,
      'activo_fijo'                   => $id_activo_fijo,
      'activo_intangible'             => $id_activo_intangible,
      'prorrateo'                     => $prorratea ? TRUE : FALSE,
      'empresa'                       => $emp_id
    ]);
    
    if (!$id_compra_detalle) {
      throw new \Exception("No se pudo generar el registro de detalle para: " . $detBuy['Descripcion']);
    }

    $this->procesarImpuestos($id_compra_detalle, $obtenCompra, $retenciones ?? [], 'rete', $JwtAuth);
    $this->procesarImpuestos($id_compra_detalle, $obtenCompra, $traslados ?? [], 'tras', $JwtAuth);
    
    return $id_compra_detalle;
  }

  private function procesarImpuestos($idDetalle, $obtenCompra, $impuestos, $tipo, $JwtAuth) {
    if (empty($impuestos)) return;
    $dataToInsert = [];
    foreach ($impuestos as $imp) {
      $impRelacionado = $imp["impuesto_relacionado"] ?? "";
      $idHomonimo = null;

      // 1. Mejora: Validación mínima antes de consultar
      if (!empty($impRelacionado)) {
        $idHomonimo = DB::table("cont_impuestos_catalogo")->where("token_catalogo_impuesto", $impRelacionado)->value("id");  
        // Opcional: Si el token existe pero no halló ID, podrías lanzar excepción
        if (!$idHomonimo) {
          throw new \Exception("El impuesto homologado con token {$impRelacionado} no existe.");
        }
      }

      // 2. Preparar el array para inserción masiva (Bulk Insert)
      $dataToInsert[] = [
        "token_imp_det_buy"    => $JwtAuth->encriptarToken(time() . uniqid() . $idDetalle),
        "detalle_compra"       => $idDetalle, 
        "retencion_traslado"   => $tipo, // 'rete' o 'tras'
        "base"                 => $imp["Base"] ?? 0.00,
        "impuesto"             => $imp["Impuesto"] ?? '000',
        "tipo_factor"          => $imp["TipoFactor"] ?? null,
        "tasa_cuota"           => $imp["TasaOCuota"] ?? null,
        "importe"              => $imp["Importe"] ?? 0.00,
        "impuesto_relacionado" => $idHomonimo,
          //"created_at"           => now() // Recomendado si usas timestamps
      ];
    }

    // 3. Inserción masiva: Una sola ejecución de SQL para todos los impuestos
    if (!empty($dataToInsert)) {
      $inserted = DB::table('eegr_compras_detalle_impuestos')->insert($dataToInsert);

      if (!$inserted) {
        throw new \Exception("Error crítico al registrar el bloque de impuestos de tipo: " . $tipo);
      }
    }
  }

  private function registraArticuloCFDICompra($JwtAuth,$detBuy,$usuario,$obtenCompra,$cfdi_comprobante_moneda,$cfdi_comprobante_tipo_de_cambio,$comprobante_fiscal_reg,$emp_id){
    $retenciones = $detBuy['retenciones'];
    $traslados = $detBuy['traslados'];
    
    $uuid_cfdi_detalle = Str::uuid()->toString();
    $insertDetCFDICompra = DB::table('cfdi_comprobantes_conceptos')
    ->insert(array(
      "uuid_cfdi_detalle" => $uuid_cfdi_detalle,
      "comprobante_fiscal" => $comprobante_fiscal_reg,
      "NoIdentificacion" => $detBuy['NoIdentificacion'],
      "ObjetoImp" => $detBuy['ObjetoImp'],
      "ClaveProdServ" => $detBuy['ClaveProdServ'],
      "Cantidad" => $detBuy['Cantidad'],
      "ClaveUnidad" => $detBuy['ClaveUnidad'],
      "Unidad" => $detBuy['Unidad'],
      "Descripcion" => $detBuy['Descripcion'],
      "ValorUnitario" => $detBuy['ValorUnitario'],
      "Descuento" => $detBuy['Descuento'],
      "Importe" => $detBuy['Importe'],
      "TotalRetenciones" => $detBuy['TotalRetenciones'],
      "TotalTraslados" => $detBuy['TotalTraslados'],
      "Subtotal" => $detBuy['Subtotal'],
      "empresa" => $emp_id
    ));

    if (!$insertDetCFDICompra) {
      throw new \Exception("No se pudo generar el registro de detalle de CFDI para: " . $detBuy['Descripcion']);
    }

    $this->insertarImpuestosCFDI($uuid_cfdi_detalle, $obtenCompra, $detBuy['retenciones'] ?? [], 'rete');
    $this->insertarImpuestosCFDI($uuid_cfdi_detalle, $obtenCompra, $detBuy['traslados'] ?? [], 'tras');

    return $uuid_cfdi_detalle;
  }

  private function insertarImpuestosCFDI($uuidDetalle, $numCompra, $impuestos, $tipo) {
    if (empty($impuestos)) return;
    $dataImpCFDIToInsert = [];
    foreach ($impuestos as $imp) {
      $dataImpCFDIToInsert[] = [
        'uuid_buydet_impuestos' => Str::uuid()->toString(),
        'numero_compra'         => $numCompra,  
        'uuid_cfdi_detalle'     => $uuidDetalle,
        'retencion_traslado'    => $tipo,
        'base'                  => $imp["Base"] ?? 0.00,
        'impuesto'              => $imp["Impuesto"] ?? '000',
        'tipoFactor'            => $imp["TipoFactor"] ?? NULL,
        'tasaOCuota'            => $imp["TasaOCuota"] ?? NULL,
        'importe'               => $imp["Importe"] ?? 0.00,
        //"created_at"            => now()
      ];
    }

    // 3. Inserción masiva: Una sola ejecución de SQL para todos los impuestos
    if (!empty($dataImpCFDIToInsert)) {
      $inserted = DB::table('eegr_compras_cfdi_detalle_impuestos')->insert($dataImpCFDIToInsert);

      if (!$inserted) {
        throw new \Exception("No se pudo registrar los impuestos de CFDI.");
      }
    }
  }
  
  private function procesarProrrateo($JwtAuth, $usuario, $vEmp, $id_prod, $id_serv, $obtenCompra, $selectDetBuy, $fecha_contabilizacion) {
    $folioProrrateo = DB::selectOne("SELECT COALESCE(MAX(folder) + 1, 1) AS folio FROM sos_last_folders WHERE egr_prorrateos = TRUE AND empresa = ?", [$vEmp->id]);
    $tokenProrrateo = $JwtAuth->encriptarToken(time().$selectDetBuy.$id_prod.$id_serv.$obtenCompra);
  
    $id_p = DB::table('eegr_compras_prorrateos')->insertGetId([
      "token_prorrateo" => $tokenProrrateo,
      "folio_prorrateo" => $folioProrrateo->folio,
      "fecha_sistema_prorrateo" => time(),
      "fecha_prorrateo" => $JwtAuth->convierteFechaEpoc($fecha_contabilizacion),
      "producto" => $id_prod,
      "servicio" => $id_serv,
      "compra" => $obtenCompra,
      "detalle_compra" => $selectDetBuy,
      "empresa" => $vEmp->id,
      "status_prorrateo" => TRUE,
    ]);

    if (!$id_p) {
      throw new \Exception("No se pudo registrar prorrateos.");
    }

    // Actualizar el folio en la tabla de control
    DB::table('sos_last_folders')
    ->updateOrInsert(
      ['egr_prorrateos' => TRUE, 'empresa' => $vEmp->id],
      ['folder' => $folioProrrateo->folio]
    );

    $obten_prorrateo_ident =DB::table("eegr_compras_prorrateos")->where("token_prorrateo",$tokenProrrateo)->value("id");
    $tokenDetalleProrrt = $JwtAuth->encriptarToken(time().$obten_prorrateo_ident.$id_prod, $id_serv, $obtenCompra, $selectDetBuy);

    DB::table('eegr_compras_prorrateos_detalle')->insert([
      "token_detalle_prorrt" => $tokenDetalleProrrt,
      "prorrateo" => $id_p,
      "detalle_compra" => $selectDetBuy,
    ]);
  }
  
  private function procesarKardexProducto($JwtAuth, $usuario, $vEmp, $id_producto, $tokenArticulo, $obtenCompra, $selectDetBuy, $cantidad, $precioUnitario, $tokenCompra) {
      // 1. Mejora en la obtención del folio: Más legible y usando el Query Builder de Laravel
      $ultimoFolio = DB::table('in_egr_productos_kardex as dexkar')
      ->join('in_egr_catalogo_productos as catprod', 'dexkar.producto', '=', 'catprod.id')
      ->join('main_empresas as emp', 'catprod.admin_empresa', '=', 'emp.id')
      ->where('catprod.token_cat_productos', $tokenArticulo)
      ->where('emp.empresa_token', $usuario->empresa_token)
      ->max('dexkar.folio_kardex');
  
      $nuevoFolio = ($ultimoFolio ?? 0) + 1;
  
      // 2. Token con mayor entropía: Evitamos colisiones si ocurren procesos en el mismo segundo
      $token_kardex = $JwtAuth->encriptarToken(time() . $tokenCompra . $selectDetBuy . uniqid());
  
      // 3. Inserción en Kardex
      // Nota: Usamos una variable para validar el resultado
      $insertOk = DB::table("in_egr_productos_kardex")->insert([
          "token_kardex"      => $token_kardex,
          "folio_kardex"      => $nuevoFolio,
          "fecha_kardex"      => time(),
          "status_kardex"     => 2, // 2 = Por recibir
          "producto"          => $id_producto,
          "concepto"          => "por recibir",
          "factura_compra"    => $obtenCompra,
          "detalle_compra"    => $selectDetBuy,
          "recibir_cantidad"  => $cantidad,
          "valor_unitario"    => $precioUnitario,
      ]);
  
      // 4. Validación inmediata (Throw) antes de cualquier otra operación
      if (!$insertOk) {
          throw new \Exception("Error al registrar movimiento en Kardex para el producto ID: $id_producto");
      }
  
      // 5. Actualización del catálogo: Solo ocurre si el Kardex fue exitoso
      $updateCat = DB::table('in_egr_catalogo_productos')
          ->where('id', $id_producto)
          ->update(["ultima_compra" => time()]);
  
      if (!$updateCat) {
        throw new \Exception("Error al registrar movimiento en ultima compra para el producto ID: $id_producto");
      }
  }

  private function procesarActivoFijo($JwtAuth, $selectDetBuy, $detBuy, $cfdi_moneda, $cfdi_tc, $emp_id) {
    $empData = DB::table("sos_personas AS people")
    ->join("main_empresas AS emp", "people.id", "=", "emp.persona")
    ->where("emp.id",$emp_id)
    ->select('people.abrev_nombre')
    ->first();
    $abrev = $empData ? strtoupper($empData->abrev_nombre) : 'EMP';

    // 1. Obtención de datos base e ID del catálogo
    $id_activo_fijo = DB::table("eegr_activos_fijos_catalogo")
    ->where("token_act_fijos", $detBuy['articulo_homologado_activoFijo'])
    ->value("id");
    
    // Limpieza de descuento
    $descuentoXUni = $detBuy['Descuento'] ?? '0.00';
    $total_descuento = ($descuentoXUni !== '' && $descuentoXUni !== '---' && $descuentoXUni !== '0.00') ? $descuentoXUni : '0.00';
    
    // Cálculo eficiente de impuestos
    $total_retenciones = collect($detBuy['retenciones'] ?? [])->sum(fn($r) => ($r['TipoFactor'] !== 'Exento') ? ($r['Importe'] ?? 0) : 0);
    $total_traslados = collect($detBuy['traslados'] ?? [])->sum(fn($t) => ($t['TipoFactor'] !== 'Exento') ? ($t['Importe'] ?? 0) : 0);
    
    $uuid_activo_fijo_det = Str::uuid()->toString();//(string) Str::uuid();
    
    // 2. Inserción del registro Maestro (Detalle de Activo)
    // Usamos insertGetId para obtener el ID real y evitar consultas extras dentro del bucle
    //echo $emp_id;
    $id_det_insertado = DB::table('eegr_activos_fijos_detalle')->insertGetId([
      "token_det_activo_fijo" => $uuid_activo_fijo_det,
      "activo_fijo"           => $id_activo_fijo,
      "compra_detalle"        => $selectDetBuy,
      "concepto"              => $JwtAuth->encriptar($detBuy['Descripcion']),
      "moneda"                => $cfdi_moneda,
      "tipo_de_cambio"        => $cfdi_tc,
      "precio_unitario"       => $detBuy['ValorUnitario'],
      "cantidad"              => $detBuy['Cantidad'],
      "unidad_medida"         => $detBuy['Unidad'],
      "descuento"             => $total_descuento,
      "retenciones_total"     => $total_retenciones,
      "traslados_total"       => $total_traslados,
      "empresa"               => $emp_id
    ]);

    if (!$id_det_insertado) {
      throw new \Exception("No se pudo generar el registro de detalle de activo para: " . $detBuy['Descripcion']);
    }

    // 3. Preparación de Unidades (Bulk Insert)
    //$activo_fijo_foliado = $detBuy['articulo_homologado_activo_foliado'] ?? [];
    $unidadesParaInsertar = [];

    $ultimoFolio = DB::table('eegr_activos_fijos_unidades')
    ->where('empresa', $emp_id)
    ->where('folio_activof_unidad', 'LIKE', "ACT-$abrev-%")
    ->orderBy('id', 'desc')
    ->value('folio_activof_unidad');
    
    // 3. Extraer el número y determinar el siguiente
    if ($ultimoFolio) {
      $partes = explode('-', $ultimoFolio);
      $consecutivo = (int)end($partes) + 1;
    } else {
      $consecutivo = 1;
    }
    $ua_fe_cantidad = (int) $detBuy['Cantidad'];
    for ($ufae = 0; $ufae < $ua_fe_cantidad; $ufae++) {
      $folioAutomatico = "ACT-" . $abrev . "-" . str_pad($consecutivo, 4, "0", STR_PAD_LEFT);
      $unidadesParaInsertar[] = [
        "token_activof_unidad" => Str::uuid()->toString(),
        "activof_detalle"      => $id_det_insertado, // Relación directa por ID
        "folio_activof_unidad"         => $folioAutomatico,
        //"serie"                => $folio['activo_serie'] ?? null,
        //"otros"                => $folio['activo_otros'] ?? null,
        //"observaciones"        => $folio['activo_observaciones'] ?? null,
        "empresa"              => $emp_id,
        //"created_at"           => now() // Recomendado para trazabilidad
      ];
      $consecutivo++;
    }

    // 4. Inserción masiva de una sola vez
    if (!empty($unidadesParaInsertar)) {
      $insertUnidades = DB::table('eegr_activos_fijos_unidades')->insert($unidadesParaInsertar);

      if (!$insertUnidades) {
        throw new \Exception("Error crítico al registrar las unidades individuales de los activos.");
      }
    }
  }
}
