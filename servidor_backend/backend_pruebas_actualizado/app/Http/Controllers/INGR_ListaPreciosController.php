<?php

namespace App\Http\Controllers;

/*header('Access-Control-Allow-Origin: *');
header("Access-Control-Allow-Headers: X-API-KEY, Origin, X-Requested-With, Content-Type, Accept, Access-Control-Request-Method");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
header("Allow: GET, POST, OPTIONS, PUT, DELETE");*/

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Response;
use App\Models\ListaPreciosModelo;
use Illuminate\Support\Str;

class INGR_ListaPreciosController extends Controller{
  public function getListaPrecios(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error', 'message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error', 'message' => 'Usuario no autenticado'], 401);
    }
    $JwtAuth = new \App\Helpers\JwtAuth();
    $queryLPrecios = ListaPreciosModelo::get();

    if ($queryLPrecios->isEmpty()) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron listas de precios registradas'
      );
    } else {
      $listaPrecios = [];
      foreach ($queryLPrecios as $vLPrec) {

        $listaPrecios[] = [
          "token_lista_precios" => $vLPrec->token_lista_precios,
          "lp_codigo" => $vLPrec->lp_codigo,
          "lp_nombre" => $vLPrec->lp_nombre,
          "lp_descripcion" => $vLPrec->lp_descripcion,
        ];
      }

      $dataMensaje = array(
        'price_list' => $listaPrecios,
        'code' => 200,
        'status' => 'success'
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  private function listaPreciosTokens($lp_id) {
    $token_lista_precios = "";
    $infoListPrecios = DB::table('ingr_catalogo_lista_precios')
    ->where('id', $lp_id)
    ->first();

    if ($infoListPrecios) {
      $token_lista_precios = $infoListPrecios->token_lista_precios;
    }
    return $token_lista_precios;
  }

  private function listaPreciosNames($lp_id) {
    $lista_precios_nombre = "";
    $infoListPrecios = DB::table('ingr_catalogo_lista_precios')
    ->where('id', $lp_id)
    ->first();

    if ($infoListPrecios) {
      $lista_precios_nombre = $infoListPrecios->lp_nombre;
    }
    return $lista_precios_nombre;
  }

  private function listaPreciosEsquemasImpuestos($impEsqQueryList,$JwtAuth) {
    $impuestosList = [];
    foreach ($impEsqQueryList as $value) {
      //da_te_default_timezone_set($value->zona_horaria);
      $folio_esquema = 'IMPESQ-' . $JwtAuth->generarFolio($value->esquema_folio);

      $impuestosList[] = [
        "esquema_token" => $value->esquema_token,
        "esquema_folio" => $folio_esquema,
        "esquema_date_insert" => $JwtAuth->mostrarUnixAFechaMexico($value->esquema_date_insert),
        "esquema_concepto" => $JwtAuth->desencriptar($value->esquema_concepto),
        "esquema_proceso_eliminacion" => false,
      ];
    }
    return $impuestosList;
  }

  public function listaPreciosGeneral(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error', 'message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error', 'message' => 'Usuario no autenticado'], 401);
    }
    $JwtAuth = new \App\Helpers\JwtAuth();

    $queryProductos = DB::table('in_egr_catalogo_productos as catprod')
    ->join('sos_ps_genero as gen', 'catprod.genero', '=', 'gen.id')
    ->join('main_empresas as emp', 'catprod.admin_empresa', '=', 'emp.id')
    ->join('main_empresa_usuario as empuser', 'emp.id', '=', 'empuser.empresa')
    ->join('teci_usuarios_catalogo as users', 'empuser.usuario', '=', 'users.id')
    ->where('catprod.familia', 'i_v')
    ->where('catprod.status', true)
    ->where('emp.empresa_token', $empresa)
    ->where('users.usuario_token', $usuario)
    ->select([
      'catprod.id as id_articulo',
      'catprod.token_cat_productos as token_articulo',
      DB::raw("'Producto' as identificador"),
      'catprod.fecha_registro_prod as fecha_alta',
      'catprod.producto as concepto',
      'catprod.marca as marca',
      'catprod.clasificacion',
      'gen.folio_genero as genero',
      'catprod.folio_sistema as folio',
      'catprod.post_folio',
      'catprod.sat_clave_code',
      DB::raw("NULL as precioBase")
    ]);

    // 2. Query para Servicios
    $queryServicios = DB::table('in_egr_catalogo_servicios as catserv')
    ->join('sos_ps_genero as gen', 'catserv.genero', '=', 'gen.id')
    ->join('main_empresas as emp', 'catserv.administrador', '=', 'emp.id')
    ->join('main_empresa_usuario as empuser', 'emp.id', '=', 'empuser.empresa')
    ->join('teci_usuarios_catalogo as users', 'empuser.usuario', '=', 'users.id')
    ->where('catserv.proceso', FALSE)
    ->where('catserv.status', true)
    ->where('emp.empresa_token', $empresa)
    ->where('users.usuario_token', $usuario)
    ->select([
      'catserv.id as id_articulo',
      'catserv.token_cat_servicios as token_articulo',
      DB::raw("'Servicio' as identificador"),
      'catserv.fecha_registro_serv as fecha_alta',
      'catserv.servicio as concepto',
      DB::raw("NULL as marca"),
      'catserv.clasificacion',
      'gen.folio_genero as genero',
      'catserv.folio_sistema as folio',
      'catserv.post_folio',
      'catserv.sat_clave_code',
      DB::raw("NULL as precioBase")
    ]);
    
    // 3. Unimos ambas consultas con unionAll y envolvemos con fromSub para aplicar el ORDER BY general
    $queryLPrecios = DB::query()
    ->fromSub($queryProductos->unionAll($queryServicios), 'total')
    ->orderBy('total.concepto', 'DESC')
    ->get();

    if ($queryLPrecios->isEmpty()) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron listas de precios registradas'
      );
    } else {
      $idArticulo = $queryLPrecios->pluck('id_articulo')->filter()->unique()->toArray();
      
      $detailListProdMap = DB::table('ingr_catalogo_lista_precios_detalle')
      ->where('lp_articulo_tipo','producto')
      ->whereIn('lp_articulo_vinculado',$idArticulo)
      ->select(
        'lp_articulo_vinculado',
        'lp_articulo_tipo',
        'token_det_list_precios',
        'lp_precio_base',
        'lp_moneda_homologada',
        
        'lp_pub_gen_id',
        'lp_pub_gen_precio',

        'lp_medio_mayoreo_id',
        'lp_medio_mayoreo_precio',
        
        'lp_mayoreo_distribuidor_id',
        'lp_mayoreo_distribuidor_precio',
        
        'lp_esp_corpo_id',
        'lp_esp_corpo_precio',
        
        'lp_promo_liquida_id',
        'lp_promo_liquida_precio'
      )
      ->get()
      ->keyBy('lp_articulo_vinculado');

      $detailListServMap = DB::table('ingr_catalogo_lista_precios_detalle')
      ->where('lp_articulo_tipo','servicio')
      ->whereIn('lp_articulo_vinculado',$idArticulo)
      ->select(
        'lp_articulo_vinculado',
        'lp_articulo_tipo',
        'token_det_list_precios',
        'lp_precio_base',
        'lp_moneda_homologada',
        
        'lp_pub_gen_id',
        'lp_pub_gen_precio',

        'lp_medio_mayoreo_id',
        'lp_medio_mayoreo_precio',
        
        'lp_mayoreo_distribuidor_id',
        'lp_mayoreo_distribuidor_precio',
        
        'lp_esp_corpo_id',
        'lp_esp_corpo_precio',
        
        'lp_promo_liquida_id',
        'lp_promo_liquida_precio'
      )
      ->get()
      ->keyBy('lp_articulo_vinculado');

      $esqImpProductoMap = DB::table('cont_impuestos_esquema AS catEsqImp')
      ->join('in_egr_impuestos_articulos AS impArt', 'catEsqImp.id', 'impArt.esquema_impuestos')
      ->whereIn('impArt.producto_rel',$idArticulo)
      ->select(
        'impArt.producto_rel AS id_producto',
        'catEsqImp.*'
      )
      ->get()->groupBy('id_producto');

      $esqImpServicioMap = DB::table('cont_impuestos_esquema AS catEsqImp')
      ->join('in_egr_impuestos_articulos AS impArt', 'catEsqImp.id', 'impArt.esquema_impuestos')
      ->whereIn('impArt.servicio_rel',$idArticulo)
      ->select(
        'impArt.servicio_rel AS id_servicio',
        'catEsqImp.*'
      )
      ->get()->groupBy('id_servicio');

      $listaPrecios = [];
      $num_lista = 0;
      foreach ($queryLPrecios as $vLPrec) {
        $conceptoArticulo = $JwtAuth->desencriptar($vLPrec->concepto);
        $art_clasifi = $JwtAuth->generar($vLPrec->clasificacion);
        $art_genero = $JwtAuth->generar($vLPrec->genero);
        $art_folio = $JwtAuth->generar($vLPrec->folio);
        $clasificacionArticulo = "$art_clasifi-$art_genero-$art_folio";

        $token_det_list_precios = "";
        $lp_articulo_tipo = "";
        $lp_moneda_homologada = "MXN";
        $esquema_impuestos_aplicar_token = "";
        $esquema_impuestos_aplicado_token = "";
        $esquemas_impuestos = [];
        $lp_precio_base = 0;
        $lp_pub_gen_token = "";
        $lp_pub_gen_precio = 0;
        $lp_medio_mayoreo_token = "";
        $lp_medio_mayoreo_precio = 0;
        $lp_mayoreo_distribuidor_token = "";
        $lp_mayoreo_distribuidor_precio = 0;
        $lp_esp_corpo_token = "";
        $lp_esp_corpo_precio = 0;
        $lp_promo_liquida_token = "";
        $lp_promo_liquida_precio = 0;

        if ($vLPrec->identificador == 'Producto') {
          $imgArticulo = "./assets/images/catalogos/default_producto.jpg";
          $detProdList = $detailListProdMap->get($vLPrec->id_articulo);

          if ($detProdList) {
            $token_det_list_precios = $detProdList->token_det_list_precios;
            $lp_articulo_tipo = $detProdList->lp_articulo_tipo;
            $lp_moneda_homologada = $detProdList->lp_moneda_homologada;
            $lp_precio_base = $detProdList->lp_precio_base;
            $lp_pub_gen_token = $this->listaPreciosTokens($detProdList->lp_pub_gen_id);
            $lp_pub_gen_precio = $detProdList->lp_pub_gen_precio;
            $lp_medio_mayoreo_token = $this->listaPreciosTokens($detProdList->lp_medio_mayoreo_id);
            $lp_medio_mayoreo_precio = $detProdList->lp_medio_mayoreo_precio;
            $lp_mayoreo_distribuidor_token = $this->listaPreciosTokens($detProdList->lp_mayoreo_distribuidor_id);
            $lp_mayoreo_distribuidor_precio = $detProdList->lp_mayoreo_distribuidor_precio;
            $lp_esp_corpo_token = $this->listaPreciosTokens($detProdList->lp_esp_corpo_id);
            $lp_esp_corpo_precio = $detProdList->lp_esp_corpo_precio;
            $lp_promo_liquida_token = $this->listaPreciosTokens($detProdList->lp_promo_liquida_id);
            $lp_promo_liquida_precio = $detProdList->lp_promo_liquida_precio;
          }

          $esquema_impuestos_aplicado_token = DB::table('cont_impuestos_esquema AS catEsqImp')
          ->join('in_egr_impuestos_articulos AS impArt', 'catEsqImp.id', 'impArt.esquema_impuestos')
          ->where('impArt.producto_rel',$vLPrec->id_articulo)
          ->value('catEsqImp.esquema_token');

          $impProdQuery = $esqImpProductoMap->get($vLPrec->id_articulo) ?? collect([]);
          if ($impProdQuery->isNotEmpty()) {
            $esquemas_impuestos = $this->listaPreciosEsquemasImpuestos($impProdQuery,$JwtAuth);
          }

        } else {
          //$lp_articulo_vinculado = "";
          $imgArticulo = "./assets/images/catalogos/default_servicio.jpg";
          $detServList = $detailListServMap->get($vLPrec->id_articulo);

          if ($detServList) {
            $token_det_list_precios = $detServList->token_det_list_precios;
            $lp_articulo_tipo = $detServList->lp_articulo_tipo;
            $lp_moneda_homologada = $detServList->lp_moneda_homologada;
            $lp_precio_base = $detServList->lp_precio_base;
            $lp_pub_gen_token = $this->listaPreciosTokens($detServList->lp_pub_gen_id);
            $lp_pub_gen_precio = $detServList->lp_pub_gen_precio;
            $lp_medio_mayoreo_token = $this->listaPreciosTokens($detServList->lp_medio_mayoreo_id);
            $lp_medio_mayoreo_precio = $detServList->lp_medio_mayoreo_precio;
            $lp_mayoreo_distribuidor_token = $this->listaPreciosTokens($detServList->lp_mayoreo_distribuidor_id);
            $lp_mayoreo_distribuidor_precio = $detServList->lp_mayoreo_distribuidor_precio;
            $lp_esp_corpo_token = $this->listaPreciosTokens($detServList->lp_esp_corpo_id);
            $lp_esp_corpo_precio = $detServList->lp_esp_corpo_precio;
            $lp_promo_liquida_token = $this->listaPreciosTokens($detServList->lp_promo_liquida_id);
            $lp_promo_liquida_precio = $detServList->lp_promo_liquida_precio;
          }

          $esquema_impuestos_aplicado_token = DB::table('cont_impuestos_esquema AS catEsqImp')
          ->join('in_egr_impuestos_articulos AS impArt', 'catEsqImp.id', 'impArt.esquema_impuestos')
          ->where('impArt.servicio_rel',$vLPrec->id_articulo)
          ->value('catEsqImp.esquema_token');

          $impServQuery = $esqImpServicioMap->get($vLPrec->id_articulo) ?? collect([]);
          if ($impServQuery->isNotEmpty()) {
            $esquemas_impuestos = $this->listaPreciosEsquemasImpuestos($impServQuery,$JwtAuth);
          }       
        }

        $lp_moneda_decimales = $JwtAuth->getMonedaAPI($lp_moneda_homologada);
        
        $listaPrecios[] = [
          "token_articulo" => $vLPrec->token_articulo,
          "imagen" => $imgArticulo,
          "identificador" => $vLPrec->identificador,
          "concepto" => $conceptoArticulo,
          "clasificacion" => $clasificacionArticulo,
          "lista_vacia" => $token_det_list_precios == "" ? true : false,
          "token_det_list_precios" => $token_det_list_precios,
          "lp_articulo_tipo" => $lp_articulo_tipo,
          "id_moneda_selector" => "selectLPMoneda".$num_lista,
          "lp_moneda_homologada" => $lp_moneda_homologada,
          "lp_moneda_homologada_new" => $lp_moneda_homologada,
          "lp_moneda_decimales" => $lp_moneda_decimales,
          "lp_moneda_decimales_new" => $lp_moneda_decimales,
          "id_esq_impuest" => "selectLPEsqImp".$num_lista,
          "esquema_impuestos_aplicar" => $esquema_impuestos_aplicar_token,
          "esquema_impuestos_aplicado" => $esquema_impuestos_aplicado_token,
          "lp_esquemas_impuestos" => $esquemas_impuestos,

          "idPriceListInputPrecioBase" => "inputPrecioBase".$num_lista,
          "idPriceListInputPrecioPublicoGeneral" => "inputPrecioPublicoGeneral".$num_lista,
          "idPriceListInputPrecioMedioMayoreo" => "inputPrecioMedioMayoreo".$num_lista,
          "idPriceListInputPrecioMayoreo" => "inputPrecioMayoreo".$num_lista,
          "idPriceListInputPrecioEspecialCorporativo" => "inputPrecioEspecialCorporativo".$num_lista,
          "idPriceListInputPrecioPromocionalLiquidacion" => "inputPrecioPromocionalLiquidacion".$num_lista,
          "lp_precio_base" => number_format($lp_precio_base, $lp_moneda_decimales, '.',''),
          "lp_precio_base_new" => number_format($lp_precio_base, $lp_moneda_decimales, '.',''),
          "lp_precio_base_format" => "$" . number_format($lp_precio_base, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
          
          "lp_pub_gen_token" => $lp_pub_gen_token,
          "lp_pub_gen_precio" => number_format($lp_pub_gen_precio, $lp_moneda_decimales, '.',''),
          "lp_pub_gen_precio_new" => number_format($lp_pub_gen_precio, $lp_moneda_decimales, '.',''),
          "lp_pub_gen_precio_format" => "$" . number_format($lp_pub_gen_precio, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
          
          "lp_medio_mayoreo_token" => $lp_medio_mayoreo_token,
          "lp_medio_mayoreo_precio" => number_format($lp_medio_mayoreo_precio, $lp_moneda_decimales, '.',''),
          "lp_medio_mayoreo_precio_new" => number_format($lp_medio_mayoreo_precio, $lp_moneda_decimales, '.',''),
          "lp_medio_mayoreo_precio_format" => "$" . number_format($lp_medio_mayoreo_precio, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
          
          "lp_mayoreo_distribuidor_token" => $lp_mayoreo_distribuidor_token,
          "lp_mayoreo_distribuidor_precio" => number_format($lp_mayoreo_distribuidor_precio, $lp_moneda_decimales, '.',''),
          "lp_mayoreo_distribuidor_precio_new" => number_format($lp_mayoreo_distribuidor_precio, $lp_moneda_decimales, '.',''),
          "lp_mayoreo_distribuidor_precio_format" => "$" . number_format($lp_mayoreo_distribuidor_precio, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
          
          "lp_esp_corpo_token" => $lp_esp_corpo_token,
          "lp_esp_corpo_precio" => number_format($lp_esp_corpo_precio, $lp_moneda_decimales, '.',''),
          "lp_esp_corpo_precio_new" => number_format($lp_esp_corpo_precio, $lp_moneda_decimales, '.',''),
          "lp_esp_corpo_precio_format" => "$" . number_format($lp_esp_corpo_precio, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
          
          "lp_promo_liquida_token" => $lp_promo_liquida_token,
          "lp_promo_liquida_precio" => number_format($lp_promo_liquida_precio, $lp_moneda_decimales, '.',''),
          "lp_promo_liquida_precio_new" => number_format($lp_promo_liquida_precio, $lp_moneda_decimales, '.',''),
          "lp_promo_liquida_precio_format" => "$" . number_format($lp_promo_liquida_precio, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
        ];
        ++$num_lista;
      }

      $dataMensaje = array(
        'price_list' => $listaPrecios,
        'code' => 200,
        'status' => 'success'
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function listaPreciosDataUpdate(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error', 'message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error', 'message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_det_list_precios' => 'required|string'
    ]);

    if ($validate->fails()) {
			$dataMensaje = array(
				'status' => 'error',
				'code' => 200,
				'message' => 'El rango de fechas es inválido',
				'errors' => $validate->errors()
			);
    } else {
      $token_det_list_precios = $request->input('token_det_list_precios');
      
      $detailListPrice = DB::table('ingr_catalogo_lista_precios_detalle')
      ->where('token_det_list_precios',$token_det_list_precios)
      ->first();

      if (!$detailListPrice) {
        $dataMensaje = array(
          'code' => 200,
          'status' => 'error',
          'message' => 'No se encontraron listas de precios registradas'
        );
      } else {
        $JwtAuth = new \App\Helpers\JwtAuth();

        $token_det_list_precios = $detailListPrice->token_det_list_precios;
        $lp_articulo_tipo = $detailListPrice->lp_articulo_tipo;
        $lp_moneda_homologada = $detailListPrice->lp_moneda_homologada;
        $lp_precio_base = $detailListPrice->lp_precio_base;
        $lp_pub_gen_token = $this->listaPreciosTokens($detailListPrice->lp_pub_gen_id);
        $lp_pub_gen_precio = $detailListPrice->lp_pub_gen_precio;
        $lp_medio_mayoreo_token = $this->listaPreciosTokens($detailListPrice->lp_medio_mayoreo_id);
        $lp_medio_mayoreo_precio = $detailListPrice->lp_medio_mayoreo_precio;
        $lp_mayoreo_distribuidor_token = $this->listaPreciosTokens($detailListPrice->lp_mayoreo_distribuidor_id);
        $lp_mayoreo_distribuidor_precio = $detailListPrice->lp_mayoreo_distribuidor_precio;
        $lp_esp_corpo_token = $this->listaPreciosTokens($detailListPrice->lp_esp_corpo_id);
        $lp_esp_corpo_precio = $detailListPrice->lp_esp_corpo_precio;
        $lp_promo_liquida_token = $this->listaPreciosTokens($detailListPrice->lp_promo_liquida_id);
        $lp_promo_liquida_precio = $detailListPrice->lp_promo_liquida_precio;
        $esquema_impuestos_aplicar_token = "";
        $esquema_impuestos_aplicado_token = "";
        $esquemas_impuestos = [];

        if ($detailListPrice->lp_articulo_tipo == 'producto') {
          $esquema_impuestos_aplicado_token = DB::table('cont_impuestos_esquema AS catEsqImp')
          ->join('in_egr_impuestos_articulos AS impArt', 'catEsqImp.id', 'impArt.esquema_impuestos')
          ->where('impArt.producto_rel',$detailListPrice->lp_articulo_vinculado)
          ->value('catEsqImp.esquema_token');

          $impProdQuery = DB::table('cont_impuestos_esquema AS catEsqImp')
          ->join('in_egr_impuestos_articulos AS impArt', 'catEsqImp.id', 'impArt.esquema_impuestos')
          ->where('impArt.producto_rel',$detailListPrice->lp_articulo_vinculado)
          ->select(
            'impArt.producto_rel AS id_producto',
            'catEsqImp.*'
          )
          ->get();
          
          if ($impProdQuery->isNotEmpty()) {
            $esquemas_impuestos = $this->listaPreciosEsquemasImpuestos($impProdQuery,$JwtAuth);
          }

        } else {
          $esquema_impuestos_aplicado_token = DB::table('cont_impuestos_esquema AS catEsqImp')
          ->join('in_egr_impuestos_articulos AS impArt', 'catEsqImp.id', 'impArt.esquema_impuestos')
          ->where('impArt.servicio_rel',$detailListPrice->lp_articulo_vinculado)
          ->value('catEsqImp.esquema_token');

          $impServQuery = DB::table('cont_impuestos_esquema AS catEsqImp')
          ->join('in_egr_impuestos_articulos AS impArt', 'catEsqImp.id', 'impArt.esquema_impuestos')
          ->where('impArt.servicio_rel',$detailListPrice->lp_articulo_vinculado)
          ->select(
            'impArt.servicio_rel AS id_servicio',
            'catEsqImp.*'
          )
          ->get();
          
          if ($impServQuery->isNotEmpty()) {
            $esquemas_impuestos = $this->listaPreciosEsquemasImpuestos($impServQuery,$JwtAuth);
          }       
        }

        $lp_moneda_decimales = $JwtAuth->getMonedaAPI($lp_moneda_homologada);
        
        $dataMensaje = array(
          'status' => 'success',
          'code' => 200,
          'lista_vacia' => $token_det_list_precios == "" ? true : false,
          'token_det_list_precios' => $token_det_list_precios,
          'lp_articulo_tipo' => $lp_articulo_tipo,
          "lp_moneda_homologada" => $lp_moneda_homologada,
          "lp_moneda_homologada_new" => $lp_moneda_homologada,
          "lp_moneda_decimales" => $lp_moneda_decimales,
          "lp_moneda_decimales_new" => $lp_moneda_decimales,
          "esquema_impuestos_aplicar" => $esquema_impuestos_aplicar_token,
          "esquema_impuestos_aplicado" => $esquema_impuestos_aplicado_token,
          "lp_esquemas_impuestos" => $esquemas_impuestos,

          "lp_precio_base" => number_format($lp_precio_base, $lp_moneda_decimales, '.',''),
          "lp_precio_base_new" => number_format($lp_precio_base, $lp_moneda_decimales, '.',''),
          "lp_precio_base_format" => "$" . number_format($lp_precio_base, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
          
          "lp_pub_gen_token" => $lp_pub_gen_token,
          "lp_pub_gen_precio" => number_format($lp_pub_gen_precio, $lp_moneda_decimales, '.',''),
          "lp_pub_gen_precio_new" => number_format($lp_pub_gen_precio, $lp_moneda_decimales, '.',''),
          "lp_pub_gen_precio_format" => "$" . number_format($lp_pub_gen_precio, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
          
          "lp_medio_mayoreo_token" => $lp_medio_mayoreo_token,
          "lp_medio_mayoreo_precio" => number_format($lp_medio_mayoreo_precio, $lp_moneda_decimales, '.',''),
          "lp_medio_mayoreo_precio_new" => number_format($lp_medio_mayoreo_precio, $lp_moneda_decimales, '.',''),
          "lp_medio_mayoreo_precio_format" => "$" . number_format($lp_medio_mayoreo_precio, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
          
          "lp_mayoreo_distribuidor_token" => $lp_mayoreo_distribuidor_token,
          "lp_mayoreo_distribuidor_precio" => number_format($lp_mayoreo_distribuidor_precio, $lp_moneda_decimales, '.',''),
          "lp_mayoreo_distribuidor_precio_new" => number_format($lp_mayoreo_distribuidor_precio, $lp_moneda_decimales, '.',''),
          "lp_mayoreo_distribuidor_precio_format" => "$" . number_format($lp_mayoreo_distribuidor_precio, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
          
          "lp_esp_corpo_token" => $lp_esp_corpo_token,
          "lp_esp_corpo_precio" => number_format($lp_esp_corpo_precio, $lp_moneda_decimales, '.',''),
          "lp_esp_corpo_precio_new" => number_format($lp_esp_corpo_precio, $lp_moneda_decimales, '.',''),
          "lp_esp_corpo_precio_format" => "$" . number_format($lp_esp_corpo_precio, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
          
          "lp_promo_liquida_token" => $lp_promo_liquida_token,
          "lp_promo_liquida_precio" => number_format($lp_promo_liquida_precio, $lp_moneda_decimales, '.',''),
          "lp_promo_liquida_precio_new" => number_format($lp_promo_liquida_precio, $lp_moneda_decimales, '.',''),
          "lp_promo_liquida_precio_format" => "$" . number_format($lp_promo_liquida_precio, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
        );
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //mercancias
  public function listaPreciosMercancias(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error', 'message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error', 'message' => 'Usuario no autenticado'], 401);
    }
    $JwtAuth = new \App\Helpers\JwtAuth();

    $queryLPrecios = DB::table('in_egr_catalogo_productos as catprod')
    ->join('sos_ps_genero as gen', 'catprod.genero', '=', 'gen.id')
    ->join('main_empresas as emp', 'catprod.admin_empresa', '=', 'emp.id')
    ->join('main_empresa_usuario as empuser', 'emp.id', '=', 'empuser.empresa')
    ->join('teci_usuarios_catalogo as users', 'empuser.usuario', '=', 'users.id')
    ->where('catprod.familia', 'i_v')
    ->where('catprod.status', true)
    ->where('emp.empresa_token', $empresa)
    ->where('users.usuario_token', $usuario)
    ->select([
      'catprod.id as id_articulo',
      'catprod.token_cat_productos as token_articulo',
      DB::raw("'Producto' as identificador"),
      'catprod.fecha_registro_prod as fecha_alta',
      'catprod.producto as concepto',
      'catprod.marca as marca',
      'catprod.clasificacion',
      'gen.folio_genero as genero',
      'catprod.folio_sistema as folio',
      'catprod.post_folio',
      'catprod.sat_clave_code',
      DB::raw("NULL as precioBase")
    ])
    ->orderBy('concepto', 'DESC')
    ->get();

    if ($queryLPrecios->isEmpty()) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron listas de precios registradas'
      );
    } else {
      $idArticulo = $queryLPrecios->pluck('id_articulo')->filter()->unique()->toArray();
      
      $detailListProdMap = DB::table('ingr_catalogo_lista_precios_detalle')
      ->where('lp_articulo_tipo','producto')
      ->whereIn('lp_articulo_vinculado',$idArticulo)
      ->select(
        'lp_articulo_vinculado',
        'lp_articulo_tipo',
        'token_det_list_precios',
        'lp_precio_base',
        'lp_moneda_homologada',
        
        'lp_pub_gen_id',
        'lp_pub_gen_precio',

        'lp_medio_mayoreo_id',
        'lp_medio_mayoreo_precio',
        
        'lp_mayoreo_distribuidor_id',
        'lp_mayoreo_distribuidor_precio',
        
        'lp_esp_corpo_id',
        'lp_esp_corpo_precio',
        
        'lp_promo_liquida_id',
        'lp_promo_liquida_precio'
      )
      ->get()
      ->keyBy('lp_articulo_vinculado');

      $esqImpProductoMap = DB::table('cont_impuestos_esquema AS catEsqImp')
      ->join('in_egr_impuestos_articulos AS impArt', 'catEsqImp.id', 'impArt.esquema_impuestos')
      ->whereIn('impArt.producto_rel',$idArticulo)
      ->select(
        'impArt.producto_rel AS id_producto',
        'catEsqImp.*'
      )
      ->get()->groupBy('id_producto');

      $listaPrecios = [];
      $num_lista = 0;
      foreach ($queryLPrecios as $vLPrec) {
        $conceptoArticulo = $JwtAuth->desencriptar($vLPrec->concepto);
        $art_clasifi = $JwtAuth->generar($vLPrec->clasificacion);
        $art_genero = $JwtAuth->generar($vLPrec->genero);
        $art_folio = $JwtAuth->generar($vLPrec->folio);
        $clasificacionArticulo = "$art_clasifi-$art_genero-$art_folio";

        $token_det_list_precios = "";
        $lp_articulo_tipo = "";
        $lp_moneda_homologada = "MXN";
        $esquema_impuestos_aplicar_token = "";
        $esquema_impuestos_aplicado_token = "";
        $esquemas_impuestos = [];
        $lp_precio_base = 0;
        $lp_pub_gen_token = "";
        $lp_pub_gen_precio = 0;
        $lp_medio_mayoreo_token = "";
        $lp_medio_mayoreo_precio = 0;
        $lp_mayoreo_distribuidor_token = "";
        $lp_mayoreo_distribuidor_precio = 0;
        $lp_esp_corpo_token = "";
        $lp_esp_corpo_precio = 0;
        $lp_promo_liquida_token = "";
        $lp_promo_liquida_precio = 0;

        $imgArticulo = "./assets/images/catalogos/default_producto.jpg";
        $detProdList = $detailListProdMap->get($vLPrec->id_articulo);

        if ($detProdList) {
          $token_det_list_precios = $detProdList->token_det_list_precios;
          $lp_articulo_tipo = $detProdList->lp_articulo_tipo;
          $lp_moneda_homologada = $detProdList->lp_moneda_homologada;
          $lp_precio_base = $detProdList->lp_precio_base;
          $lp_pub_gen_token = $this->listaPreciosTokens($detProdList->lp_pub_gen_id);
          $lp_pub_gen_precio = $detProdList->lp_pub_gen_precio;
          $lp_medio_mayoreo_token = $this->listaPreciosTokens($detProdList->lp_medio_mayoreo_id);
          $lp_medio_mayoreo_precio = $detProdList->lp_medio_mayoreo_precio;
          $lp_mayoreo_distribuidor_token = $this->listaPreciosTokens($detProdList->lp_mayoreo_distribuidor_id);
          $lp_mayoreo_distribuidor_precio = $detProdList->lp_mayoreo_distribuidor_precio;
          $lp_esp_corpo_token = $this->listaPreciosTokens($detProdList->lp_esp_corpo_id);
          $lp_esp_corpo_precio = $detProdList->lp_esp_corpo_precio;
          $lp_promo_liquida_token = $this->listaPreciosTokens($detProdList->lp_promo_liquida_id);
          $lp_promo_liquida_precio = $detProdList->lp_promo_liquida_precio;
        }

        $esquema_impuestos_aplicado_token = DB::table('cont_impuestos_esquema AS catEsqImp')
        ->join('in_egr_impuestos_articulos AS impArt', 'catEsqImp.id', 'impArt.esquema_impuestos')
        ->where('impArt.producto_rel',$vLPrec->id_articulo)
        ->value('catEsqImp.esquema_token');

        $impProdQuery = $esqImpProductoMap->get($vLPrec->id_articulo) ?? collect([]);
        if ($impProdQuery->isNotEmpty()) {
          $esquemas_impuestos = $this->listaPreciosEsquemasImpuestos($impProdQuery,$JwtAuth);
        }

        $lp_moneda_decimales = $JwtAuth->getMonedaAPI($lp_moneda_homologada);
        
        $listaPrecios[] = [
          "token_articulo" => $vLPrec->token_articulo,
          "imagen" => $imgArticulo,
          "identificador" => $vLPrec->identificador,
          "concepto" => $conceptoArticulo,
          "clasificacion" => $clasificacionArticulo,
          "lista_vacia" => $token_det_list_precios == "" ? true : false,
          "token_det_list_precios" => $token_det_list_precios,
          "lp_articulo_tipo" => $lp_articulo_tipo,
          "id_moneda_selector" => "priceListProdSelectMoneda".$num_lista,
          "lp_moneda_homologada" => $lp_moneda_homologada,
          "lp_moneda_homologada_new" => $lp_moneda_homologada,
          "lp_moneda_decimales" => $lp_moneda_decimales,
          "lp_moneda_decimales_new" => $lp_moneda_decimales,
          "lp_esquemas_impuestos" => $esquemas_impuestos,
          "id_esq_impuest" => "selectLPEsqImp".$num_lista,
          "esquema_impuestos_aplicar" => $esquema_impuestos_aplicar_token,
          "esquema_impuestos_aplicado" => $esquema_impuestos_aplicado_token,

          "idPriceListInputPrecioBase" => "priceListProdInputPrecioBase".$num_lista,
          "idPriceListInputPrecioPublicoGeneral" => "priceListProdInputPrecioPublicoGeneral".$num_lista,
          "idPriceListInputPrecioMedioMayoreo" => "priceListProdInputPrecioMedioMayoreo".$num_lista,
          "idPriceListInputPrecioMayoreo" => "priceListProdInputPrecioMayoreo".$num_lista,
          "idPriceListInputPrecioEspecialCorporativo" => "priceListProdInputPrecioEspecialCorporativo".$num_lista,
          "idPriceListInputPrecioPromocionalLiquidacion" => "priceListProdInputPrecioPromocionalLiquidacion".$num_lista,
          "lp_precio_base" => number_format($lp_precio_base, $lp_moneda_decimales, '.',''),
          "lp_precio_base_new" => number_format($lp_precio_base, $lp_moneda_decimales, '.',''),
          "lp_precio_base_format" => "$" . number_format($lp_precio_base, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
          
          "lp_pub_gen_token" => $lp_pub_gen_token,
          "lp_pub_gen_precio" => number_format($lp_pub_gen_precio, $lp_moneda_decimales, '.',''),
          "lp_pub_gen_precio_new" => number_format($lp_pub_gen_precio, $lp_moneda_decimales, '.',''),
          "lp_pub_gen_precio_format" => "$" . number_format($lp_pub_gen_precio, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
          
          "lp_medio_mayoreo_token" => $lp_medio_mayoreo_token,
          "lp_medio_mayoreo_precio" => number_format($lp_medio_mayoreo_precio, $lp_moneda_decimales, '.',''),
          "lp_medio_mayoreo_precio_new" => number_format($lp_medio_mayoreo_precio, $lp_moneda_decimales, '.',''),
          "lp_medio_mayoreo_precio_format" => "$" . number_format($lp_medio_mayoreo_precio, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
          
          "lp_mayoreo_distribuidor_token" => $lp_mayoreo_distribuidor_token,
          "lp_mayoreo_distribuidor_precio" => number_format($lp_mayoreo_distribuidor_precio, $lp_moneda_decimales, '.',''),
          "lp_mayoreo_distribuidor_precio_new" => number_format($lp_mayoreo_distribuidor_precio, $lp_moneda_decimales, '.',''),
          "lp_mayoreo_distribuidor_precio_format" => "$" . number_format($lp_mayoreo_distribuidor_precio, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
          
          "lp_esp_corpo_token" => $lp_esp_corpo_token,
          "lp_esp_corpo_precio" => number_format($lp_esp_corpo_precio, $lp_moneda_decimales, '.',''),
          "lp_esp_corpo_precio_new" => number_format($lp_esp_corpo_precio, $lp_moneda_decimales, '.',''),
          "lp_esp_corpo_precio_format" => "$" . number_format($lp_esp_corpo_precio, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
          
          "lp_promo_liquida_token" => $lp_promo_liquida_token,
          "lp_promo_liquida_precio" => number_format($lp_promo_liquida_precio, $lp_moneda_decimales, '.',''),
          "lp_promo_liquida_precio_new" => number_format($lp_promo_liquida_precio, $lp_moneda_decimales, '.',''),
          "lp_promo_liquida_precio_format" => "$" . number_format($lp_promo_liquida_precio, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
        ];
        ++$num_lista;
      }

      $dataMensaje = array(
        'price_list' => $listaPrecios,
        'code' => 200,
        'status' => 'success'
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function registralistaPreciosMerc(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_articulo' => 'required|string',
      'moneda_homologada' => 'required|string',
      'esquema_impuestos' => 'required|string',
      'precio_base' => 'required|numeric',
      'pub_gen_precio' => 'required|numeric',
      'medio_mayoreo_precio' => 'required|numeric',
      'mayoreo_distribuidor_precio' => 'required|numeric',
      'esp_corpo_precio' => 'required|numeric',
      'promo_liquida_precio' => 'required|numeric'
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
      $token_articulo = $request->input('token_articulo');
      $moneda_homologada = $request->input('moneda_homologada');
      $esquema_impuestos = $request->input('esquema_impuestos');
      $precio_base = $request->input('precio_base');//$JwtAuth->filtroCostoPrecio()
      $pub_gen_precio = $request->input('pub_gen_precio');
      $medio_mayoreo_precio = $request->input('medio_mayoreo_precio');
      $mayoreo_distribuidor_precio = $request->input('mayoreo_distribuidor_precio');
      $esp_corpo_precio = $request->input('esp_corpo_precio');
      $promo_liquida_precio = $request->input('promo_liquida_precio');

      $okProducto = isset($token_articulo) && !empty($token_articulo);
      $okMoneda = isset($moneda_homologada) && !empty($moneda_homologada) && preg_match($JwtAuth->filtroAlfaNumerico(), $moneda_homologada);
      $okPrecioBase = isset($precio_base) && !empty($precio_base) && preg_match($JwtAuth->filtroCostoPrecio(), $precio_base);
      $okPubgenPrecio = isset($pub_gen_precio) && !empty($pub_gen_precio) && preg_match($JwtAuth->filtroCostoPrecio(), $pub_gen_precio);
      $okMedioMayoreoPrecio = isset($medio_mayoreo_precio) && !empty($medio_mayoreo_precio) && preg_match($JwtAuth->filtroCostoPrecio(), $medio_mayoreo_precio);
      $okMayoreoDistribuidorPrecio = isset($mayoreo_distribuidor_precio) && !empty($mayoreo_distribuidor_precio) && preg_match($JwtAuth->filtroCostoPrecio(), $mayoreo_distribuidor_precio);
      $okEspCorpoPrecio = isset($esp_corpo_precio) && !empty($esp_corpo_precio) && preg_match($JwtAuth->filtroCostoPrecio(), $esp_corpo_precio);
      $okPromoLiquidaPrecio = isset($promo_liquida_precio) && !empty($promo_liquida_precio) && preg_match($JwtAuth->filtroCostoPrecio(), $promo_liquida_precio);
      
      if ($okProducto && $okMoneda && $okPrecioBase && $okPubgenPrecio) {
        $productoID = "";
        $productoNombre = "";
        $dataProducto = DB::table("in_egr_catalogo_productos")->where("token_cat_productos",$token_articulo)->first();

        if (!$dataProducto) {
          return response()->json([
            'status' => 'error',
            'code' => 404,
            'message' => 'La mercancía seleccionada no existe en el catálogo.'
          ], 404);
        }

        $productoID = $dataProducto->id;
        $productoNombre = $JwtAuth->desencriptar($dataProducto->producto);
        
        $vEmp = DB::table("main_empresas AS emp")
        ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
        ->where([
          'emp.empresa_token' => $empresa,
          'users.usuario_token' => $usuario
        ])
        ->select('emp.id','emp.zona_horaria','emp.root_tkn','users.id AS userr','users.jerarquia_main')
        ->first();

        if (!$vEmp) {
          return response()->json([
            'status' => 'error',
            'message' => 'No se encontraron datos relacionados a la empresa activa.'
          ], 404);
        }
 	
        $obtenLpreci_base_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_base")->value("id");
        $obtenLpreci_pub_gen_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_pub_gen")->value("id");
        $obtenLpreci_medio_mayoreo_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_medio_mayoreo")->value("id");
        $obtenLpreci_mayoreo_distribuidor_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_mayoreo_distribuidor")->value("id");
        $obtenLpreci_esp_corpo_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_esp_corpo")->value("id");
        $obtenLpreci_promo_liquida_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_promo_liquida")->value("id");

        $token_det_list_precios = Str::uuid()->toString();
        $insertaDetListPrec = DB::table('ingr_catalogo_lista_precios_detalle')
        ->insert([
          "token_det_list_precios" => $token_det_list_precios,
          "lp_articulo_tipo" => "producto",
          "lp_articulo_vinculado" => $productoID,
          "lp_moneda_homologada" => $moneda_homologada,
          "lp_precio_base" => $precio_base,
          "lp_pub_gen_id" => $obtenLpreci_pub_gen_id,
          "lp_pub_gen_precio" => $pub_gen_precio,
          "lp_medio_mayoreo_id" => $obtenLpreci_medio_mayoreo_id,
          "lp_medio_mayoreo_precio" => $okMedioMayoreoPrecio ? $medio_mayoreo_precio : 0,
          "lp_mayoreo_distribuidor_id" => $obtenLpreci_mayoreo_distribuidor_id,
          "lp_mayoreo_distribuidor_precio" => $okMayoreoDistribuidorPrecio ? $mayoreo_distribuidor_precio : 0,
          "lp_esp_corpo_id" => $obtenLpreci_esp_corpo_id,
          "lp_esp_corpo_precio" => $okEspCorpoPrecio ? $esp_corpo_precio : 0,
          "lp_promo_liquida_id" => $obtenLpreci_promo_liquida_id,
          "lp_promo_liquida_precio" => $okPromoLiquidaPrecio ? $promo_liquida_precio : 0,
        ]);

        $esquemaImpID = DB::table("cont_impuestos_esquema")->where("esquema_token", $esquema_impuestos)->value("id");
        DB::table('in_egr_impuestos_articulos')->insert([
          "token_impuestos_articulos" => Str::uuid()->toString(),
          "producto_rel" => $productoID,
          "esquema_impuestos" => $esquemaImpID,
        ]);

        if ($insertaDetListPrec) {
          $dataMensaje = array(
            'status' => 'success',
            'code' => 200,
            'message' => "Precio para mercancia $productoNombre ha sido registrado para la lista de precios",
            'token_registrado' => $token_det_list_precios
          );
        } else {
          $dataMensaje = array(
            'status' => 'error',
            'code' => 200,
            'message' => "Registro de precio para mercancia $productoNombre para la lista de precios no fue realizado, intente nuevamente o comuniquese a soporte para más información"
          );
        }
      } else {
        $mensaje_error = '';
        if (!$okProducto) { $mensaje_error = 'Error en mercancia seleccionada, intente nuevamente o comuniquese a soporte'; }
        if (!$okMoneda) { $mensaje_error = 'Error en moneda seleccionada, intente nuevamente o comuniquese a soporte'; }
        if (!$okPrecioBase) { $mensaje_error = 'Error en precio base registrado, intente nuevamente o comuniquese a soporte'; }
        if (!$okPubgenPrecio) { $mensaje_error = 'Error en precio público general (menudeo) registrado, intente nuevamente o comuniquese a soporte'; }
        $dataMensaje = array('status' => 'error','code' => 400,'message' => $mensaje_error);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function updatelistaPreciosMerc(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_articulo' => 'required|string',
      'token_det_list_precios' => 'required|string',
      'moneda_homologada' => 'required|string',
      'esquema_impuestos' => 'nullable|string',
      'precio_base' => 'required|numeric',
      'pub_gen_precio' => 'required|numeric',
      'medio_mayoreo_precio' => 'required|numeric',
      'mayoreo_distribuidor_precio' => 'required|numeric',
      'esp_corpo_precio' => 'required|numeric',
      'promo_liquida_precio' => 'required|numeric'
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
      $token_articulo = $request->input('token_articulo');
      $token_det_list_precios = $request->input('token_det_list_precios');
      $moneda_homologada = $request->input('moneda_homologada');
      $esquema_impuestos = $request->input('esquema_impuestos');
      $precio_base = $request->input('precio_base');//$JwtAuth->filtroCostoPrecio()
      $pub_gen_precio = $request->input('pub_gen_precio');
      $medio_mayoreo_precio = $request->input('medio_mayoreo_precio');
      $mayoreo_distribuidor_precio = $request->input('mayoreo_distribuidor_precio');
      $esp_corpo_precio = $request->input('esp_corpo_precio');
      $promo_liquida_precio = $request->input('promo_liquida_precio');

      $okProducto = isset($token_articulo) && !empty($token_articulo);
      $okMoneda = isset($moneda_homologada) && !empty($moneda_homologada) && preg_match($JwtAuth->filtroAlfaNumerico(), $moneda_homologada);
      $okPrecioBase = isset($precio_base) && !empty($precio_base) && preg_match($JwtAuth->filtroCostoPrecio(), $precio_base);
      $okPubgenPrecio = isset($pub_gen_precio) && !empty($pub_gen_precio) && preg_match($JwtAuth->filtroCostoPrecio(), $pub_gen_precio);
      $okMedioMayoreoPrecio = isset($medio_mayoreo_precio) && !empty($medio_mayoreo_precio) && preg_match($JwtAuth->filtroCostoPrecio(), $medio_mayoreo_precio);
      $okMayoreoDistribuidorPrecio = isset($mayoreo_distribuidor_precio) && !empty($mayoreo_distribuidor_precio) && preg_match($JwtAuth->filtroCostoPrecio(), $mayoreo_distribuidor_precio);
      $okEspCorpoPrecio = isset($esp_corpo_precio) && !empty($esp_corpo_precio) && preg_match($JwtAuth->filtroCostoPrecio(), $esp_corpo_precio);
      $okPromoLiquidaPrecio = isset($promo_liquida_precio) && !empty($promo_liquida_precio) && preg_match($JwtAuth->filtroCostoPrecio(), $promo_liquida_precio);
      $okEsquemaImpuestos = isset($esquema_impuestos) && !empty($esquema_impuestos);
      
      if ($okProducto && $okMoneda && $okPrecioBase && $okPubgenPrecio && $okMedioMayoreoPrecio && $okMayoreoDistribuidorPrecio && $okEspCorpoPrecio && $okPromoLiquidaPrecio) {
        $productoID = "";
        $productoNombre = "";
        $dataProducto = DB::table("in_egr_catalogo_productos")->where("token_cat_productos",$token_articulo)->first();

        if (!$dataProducto) {
          return response()->json([
            'status' => 'error',
            'code' => 404,
            'message' => 'La mercancía seleccionada no existe en el catálogo.'
          ], 404);
        }

        $productoID = $dataProducto->id;
        $productoNombre = $JwtAuth->desencriptar($dataProducto->producto);
        
        $vEmp = DB::table("main_empresas AS emp")
        ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
        ->where([
          'emp.empresa_token' => $empresa,
          'users.usuario_token' => $usuario
        ])
        ->select('emp.id','emp.zona_horaria','emp.root_tkn','users.id AS userr','users.jerarquia_main')
        ->first();

        if (!$vEmp) {
          return response()->json([
            'status' => 'error',
            'message' => 'No se encontraron datos relacionados a la empresa activa.'
          ], 404);
        }

        $obtenLpreci_base_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_base")->value("id");
        $obtenLpreci_pub_gen_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_pub_gen")->value("id");
        $obtenLpreci_medio_mayoreo_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_medio_mayoreo")->value("id");
        $obtenLpreci_mayoreo_distribuidor_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_mayoreo_distribuidor")->value("id");
        $obtenLpreci_esp_corpo_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_esp_corpo")->value("id");
        $obtenLpreci_promo_liquida_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_promo_liquida")->value("id");

        $updateDetListPrec = DB::table('ingr_catalogo_lista_precios_detalle')
        ->where([
          "token_det_list_precios" => $token_det_list_precios,
          "lp_articulo_tipo" => "producto",
          "lp_articulo_vinculado" => $productoID
        ])
        ->limit(1)->update([
          "lp_moneda_homologada" => $moneda_homologada,
          "lp_precio_base" => $precio_base,
          "lp_pub_gen_id" => $obtenLpreci_pub_gen_id,
          "lp_pub_gen_precio" => $pub_gen_precio,
          "lp_medio_mayoreo_id" => $obtenLpreci_medio_mayoreo_id,
          "lp_medio_mayoreo_precio" => $okMedioMayoreoPrecio ? $medio_mayoreo_precio : 0,
          "lp_mayoreo_distribuidor_id" => $obtenLpreci_mayoreo_distribuidor_id,
          "lp_mayoreo_distribuidor_precio" => $okMayoreoDistribuidorPrecio ? $mayoreo_distribuidor_precio : 0,
          "lp_esp_corpo_id" => $obtenLpreci_esp_corpo_id,
          "lp_esp_corpo_precio" => $okEspCorpoPrecio ? $esp_corpo_precio : 0,
          "lp_promo_liquida_id" => $obtenLpreci_promo_liquida_id,
          "lp_promo_liquida_precio" => $okPromoLiquidaPrecio ? $promo_liquida_precio : 0,
        ]);

        $update_esq_impuestos = false;
        if ($okEsquemaImpuestos) {
          $esquemaVinc = DB::table("in_egr_impuestos_articulos")->where("producto_rel", $productoID)->first();
          $esquemaImpID = DB::table("cont_impuestos_esquema")->where("esquema_token", $esquema_impuestos)->value("id");
          if (!$esquemaVinc) {
            DB::table('in_egr_impuestos_articulos')->insert([
              "token_impuestos_articulos" => Str::uuid()->toString(),
              "producto_rel" => $productoID,
              "esquema_impuestos" => $esquemaImpID,
            ]);
            $update_esq_impuestos = true;
          } else {
            DB::table('in_egr_impuestos_articulos')
            ->where("producto_rel",$productoID)
            ->limit(1)->update(array(
              "esquema_impuestos" => $esquemaImpID,
            ));
            $update_esq_impuestos = true;
          }
        }

        if ($updateDetListPrec || $update_esq_impuestos) {
          $dataMensaje = array(
            'status' => 'success',
            'code' => 200,
            'message' => "Precio para mercancia $productoNombre ha sido actualizado para la lista de precios"
          );
        } else {
          $dataMensaje = array(
            'status' => 'error',
            'code' => 200,
            'message' => "Actualización de precio para mercancia $productoNombre para la lista de precios no fue realizada, intente nuevamente o comuniquese a soporte para más información"
          );
        }
      } else {
        $mensaje_error = '';
        if (!$okProducto) { $mensaje_error = 'Error en mercancia seleccionada, intente nuevamente o comuniquese a soporte'; }
        if (!$okMoneda) { $mensaje_error = 'Error en moneda seleccionada, intente nuevamente o comuniquese a soporte'; }
        if (!$okPrecioBase) { $mensaje_error = 'Error en precio base registrado, intente nuevamente o comuniquese a soporte'; }
        if (!$okPubgenPrecio) { $mensaje_error = 'Error en precio público general (menudeo) registrado, intente nuevamente o comuniquese a soporte'; }
        $dataMensaje = array('status' => 'error','code' => 400,'message' => $mensaje_error);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  //servicios
  public function listaPreciosServicios(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error', 'message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error', 'message' => 'Usuario no autenticado'], 401);
    }
    $JwtAuth = new \App\Helpers\JwtAuth();

    $queryLPrecios = DB::table('in_egr_catalogo_servicios as catserv')
    ->join('sos_ps_genero as gen', 'catserv.genero', '=', 'gen.id')
    ->join('main_empresas as emp', 'catserv.administrador', '=', 'emp.id')
    ->join('main_empresa_usuario as empuser', 'emp.id', '=', 'empuser.empresa')
    ->join('teci_usuarios_catalogo as users', 'empuser.usuario', '=', 'users.id')
    ->where('catserv.proceso', FALSE)
    ->where('catserv.status', true)
    ->where('emp.empresa_token', $empresa)
    ->where('users.usuario_token', $usuario)
    ->select([
      'catserv.id as id_articulo',
      'catserv.token_cat_servicios as token_articulo',
      DB::raw("'Servicio' as identificador"),
      'catserv.fecha_registro_serv as fecha_alta',
      'catserv.servicio as concepto',
      DB::raw("NULL as marca"),
      'catserv.clasificacion',
      'gen.folio_genero as genero',
      'catserv.folio_sistema as folio',
      'catserv.post_folio',
      'catserv.sat_clave_code',
      DB::raw("NULL as precioBase")
    ])
    ->orderBy('concepto', 'DESC')
    ->get();

    if ($queryLPrecios->isEmpty()) {
      $dataMensaje = array(
        'code' => 200,
        'status' => 'error',
        'message' => 'No se encontraron listas de precios registradas'
      );
    } else {
      $idArticulo = $queryLPrecios->pluck('id_articulo')->filter()->unique()->toArray();
      
      $detailListServMap = DB::table('ingr_catalogo_lista_precios_detalle')
      ->where('lp_articulo_tipo','servicio')
      ->whereIn('lp_articulo_vinculado',$idArticulo)
      ->select(
        'lp_articulo_vinculado',
        'lp_articulo_tipo',
        'token_det_list_precios',
        'lp_precio_base',
        'lp_moneda_homologada',
        
        'lp_pub_gen_id',
        'lp_pub_gen_precio',

        'lp_medio_mayoreo_id',
        'lp_medio_mayoreo_precio',
        
        'lp_mayoreo_distribuidor_id',
        'lp_mayoreo_distribuidor_precio',
        
        'lp_esp_corpo_id',
        'lp_esp_corpo_precio',
        
        'lp_promo_liquida_id',
        'lp_promo_liquida_precio'
      )
      ->get()
      ->keyBy('lp_articulo_vinculado');

      $esqImpServicioMap = DB::table('cont_impuestos_esquema AS catEsqImp')
      ->join('in_egr_impuestos_articulos AS impArt', 'catEsqImp.id', 'impArt.esquema_impuestos')
      ->whereIn('impArt.servicio_rel',$idArticulo)
      ->select(
        'impArt.servicio_rel AS id_servicio',
        'catEsqImp.*'
      )
      ->get()->groupBy('id_servicio');

      $listaPrecios = [];
      $num_lista = 0;
      foreach ($queryLPrecios as $vLPrec) {
        $conceptoArticulo = $JwtAuth->desencriptar($vLPrec->concepto);
        $art_clasifi = $JwtAuth->generar($vLPrec->clasificacion);
        $art_genero = $JwtAuth->generar($vLPrec->genero);
        $art_folio = $JwtAuth->generar($vLPrec->folio);
        $clasificacionArticulo = "$art_clasifi-$art_genero-$art_folio";

        $token_det_list_precios = "";
        $lp_articulo_tipo = "";
        $lp_moneda_homologada = "MXN";
        $esquema_impuestos_aplicar_token = "";
        $esquema_impuestos_aplicado_token = "";
        $esquemas_impuestos = [];
        $lp_precio_base = 0;
        $lp_pub_gen_token = "";
        $lp_pub_gen_precio = 0;
        $lp_medio_mayoreo_token = "";
        $lp_medio_mayoreo_precio = 0;
        $lp_mayoreo_distribuidor_token = "";
        $lp_mayoreo_distribuidor_precio = 0;
        $lp_esp_corpo_token = "";
        $lp_esp_corpo_precio = 0;
        $lp_promo_liquida_token = "";
        $lp_promo_liquida_precio = 0;
        
        //$lp_articulo_vinculado = "";
        $imgArticulo = "./assets/images/catalogos/default_servicio.jpg";
        $detServList = $detailListServMap->get($vLPrec->id_articulo);

        if ($detServList) {
          $token_det_list_precios = $detServList->token_det_list_precios;
          $lp_articulo_tipo = $detServList->lp_articulo_tipo;
          $lp_moneda_homologada = $detServList->lp_moneda_homologada;
          $lp_precio_base = $detServList->lp_precio_base;
          $lp_pub_gen_token = $this->listaPreciosTokens($detServList->lp_pub_gen_id);
          $lp_pub_gen_precio = $detServList->lp_pub_gen_precio;
          $lp_medio_mayoreo_token = $this->listaPreciosTokens($detServList->lp_medio_mayoreo_id);
          $lp_medio_mayoreo_precio = $detServList->lp_medio_mayoreo_precio;
          $lp_mayoreo_distribuidor_token = $this->listaPreciosTokens($detServList->lp_mayoreo_distribuidor_id);
          $lp_mayoreo_distribuidor_precio = $detServList->lp_mayoreo_distribuidor_precio;
          $lp_esp_corpo_token = $this->listaPreciosTokens($detServList->lp_esp_corpo_id);
          $lp_esp_corpo_precio = $detServList->lp_esp_corpo_precio;
          $lp_promo_liquida_token = $this->listaPreciosTokens($detServList->lp_promo_liquida_id);
          $lp_promo_liquida_precio = $detServList->lp_promo_liquida_precio;
        }

        $esquema_impuestos_aplicado_token = DB::table('cont_impuestos_esquema AS catEsqImp')
        ->join('in_egr_impuestos_articulos AS impArt', 'catEsqImp.id', 'impArt.esquema_impuestos')
        ->where('impArt.servicio_rel',$vLPrec->id_articulo)
        ->value('catEsqImp.esquema_token');

        $impServQuery = $esqImpServicioMap->get($vLPrec->id_articulo) ?? collect([]);
        if ($impServQuery->isNotEmpty()) {
          $esquemas_impuestos = $this->listaPreciosEsquemasImpuestos($impServQuery,$JwtAuth);
        }  

        $lp_moneda_decimales = $JwtAuth->getMonedaAPI($lp_moneda_homologada);
        
        $listaPrecios[] = [
          "token_articulo" => $vLPrec->token_articulo,
          "imagen" => $imgArticulo,
          "identificador" => $vLPrec->identificador,
          "concepto" => $conceptoArticulo,
          "clasificacion" => $clasificacionArticulo,
          "lista_vacia" => $token_det_list_precios == "" ? true : false,
          "token_det_list_precios" => $token_det_list_precios,
          "lp_articulo_tipo" => $lp_articulo_tipo,
          "id_moneda_selector" => "priceListServSelectMoneda".$num_lista,
          "lp_moneda_homologada" => $lp_moneda_homologada,
          "lp_moneda_homologada_new" => $lp_moneda_homologada,
          "lp_moneda_decimales" => $lp_moneda_decimales,
          "lp_moneda_decimales_new" => $lp_moneda_decimales,
          "lp_esquemas_impuestos" => $esquemas_impuestos,
          "id_esq_impuest" => "selectLPEsqImp".$num_lista,
          "esquema_impuestos_aplicar" => $esquema_impuestos_aplicar_token,
          "esquema_impuestos_aplicado" => $esquema_impuestos_aplicado_token,

          "idPriceListInputPrecioBase" => "priceListServInputPrecioBase".$num_lista,
          "idPriceListInputPrecioPublicoGeneral" => "priceListServInputPrecioPublicoGeneral".$num_lista,
          "idPriceListInputPrecioMedioMayoreo" => "priceListServInputPrecioMedioMayoreo".$num_lista,
          "idPriceListInputPrecioMayoreo" => "priceListServInputPrecioMayoreo".$num_lista,
          "idPriceListInputPrecioEspecialCorporativo" => "priceListServInputPrecioEspecialCorporativo".$num_lista,
          "idPriceListInputPrecioPromocionalLiquidacion" => "priceListServInputPrecioPromocionalLiquidacion".$num_lista,
          "lp_precio_base" => number_format($lp_precio_base, $lp_moneda_decimales, '.',''),
          "lp_precio_base_new" => number_format($lp_precio_base, $lp_moneda_decimales, '.',''),
          "lp_precio_base_format" => "$" . number_format($lp_precio_base, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
          
          "lp_pub_gen_token" => $lp_pub_gen_token,
          "lp_pub_gen_precio" => number_format($lp_pub_gen_precio, $lp_moneda_decimales, '.',''),
          "lp_pub_gen_precio_new" => number_format($lp_pub_gen_precio, $lp_moneda_decimales, '.',''),
          "lp_pub_gen_precio_format" => "$" . number_format($lp_pub_gen_precio, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
          
          "lp_medio_mayoreo_token" => $lp_medio_mayoreo_token,
          "lp_medio_mayoreo_precio" => number_format($lp_medio_mayoreo_precio, $lp_moneda_decimales, '.',''),
          "lp_medio_mayoreo_precio_new" => number_format($lp_medio_mayoreo_precio, $lp_moneda_decimales, '.',''),
          "lp_medio_mayoreo_precio_format" => "$" . number_format($lp_medio_mayoreo_precio, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
          
          "lp_mayoreo_distribuidor_token" => $lp_mayoreo_distribuidor_token,
          "lp_mayoreo_distribuidor_precio" => number_format($lp_mayoreo_distribuidor_precio, $lp_moneda_decimales, '.',''),
          "lp_mayoreo_distribuidor_precio_new" => number_format($lp_mayoreo_distribuidor_precio, $lp_moneda_decimales, '.',''),
          "lp_mayoreo_distribuidor_precio_format" => "$" . number_format($lp_mayoreo_distribuidor_precio, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
          
          "lp_esp_corpo_token" => $lp_esp_corpo_token,
          "lp_esp_corpo_precio" => number_format($lp_esp_corpo_precio, $lp_moneda_decimales, '.',''),
          "lp_esp_corpo_precio_new" => number_format($lp_esp_corpo_precio, $lp_moneda_decimales, '.',''),
          "lp_esp_corpo_precio_format" => "$" . number_format($lp_esp_corpo_precio, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
          
          "lp_promo_liquida_token" => $lp_promo_liquida_token,
          "lp_promo_liquida_precio" => number_format($lp_promo_liquida_precio, $lp_moneda_decimales, '.',''),
          "lp_promo_liquida_precio_new" => number_format($lp_promo_liquida_precio, $lp_moneda_decimales, '.',''),
          "lp_promo_liquida_precio_format" => "$" . number_format($lp_promo_liquida_precio, $lp_moneda_decimales, '.', ',')." $lp_moneda_homologada",
        ];
        ++$num_lista;
      }

      $dataMensaje = array(
        'price_list' => $listaPrecios,
        'code' => 200,
        'status' => 'success'
      );
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function registralistaPreciosServ(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_articulo' => 'required|string',
      'moneda_homologada' => 'required|string',
      'esquema_impuestos' => 'required|string',
      'precio_base' => 'required|numeric',
      'pub_gen_precio' => 'required|numeric',
      'medio_mayoreo_precio' => 'required|numeric',
      'mayoreo_distribuidor_precio' => 'required|numeric',
      'esp_corpo_precio' => 'required|numeric',
      'promo_liquida_precio' => 'required|numeric'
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
      $token_articulo = $request->input('token_articulo');
      $moneda_homologada = $request->input('moneda_homologada');
      $esquema_impuestos = $request->input('esquema_impuestos');
      $precio_base = $request->input('precio_base');//$JwtAuth->filtroCostoPrecio()
      $pub_gen_precio = $request->input('pub_gen_precio');
      $medio_mayoreo_precio = $request->input('medio_mayoreo_precio');
      $mayoreo_distribuidor_precio = $request->input('mayoreo_distribuidor_precio');
      $esp_corpo_precio = $request->input('esp_corpo_precio');
      $promo_liquida_precio = $request->input('promo_liquida_precio');

      $okServicio = isset($token_articulo) && !empty($token_articulo);
      $okMoneda = isset($moneda_homologada) && !empty($moneda_homologada) && preg_match($JwtAuth->filtroAlfaNumerico(), $moneda_homologada);
      $okPrecioBase = isset($precio_base) && !empty($precio_base) && preg_match($JwtAuth->filtroCostoPrecio(), $precio_base);
      $okPubgenPrecio = isset($pub_gen_precio) && !empty($pub_gen_precio) && preg_match($JwtAuth->filtroCostoPrecio(), $pub_gen_precio);
      $okMedioMayoreoPrecio = isset($medio_mayoreo_precio) && !empty($medio_mayoreo_precio) && preg_match($JwtAuth->filtroCostoPrecio(), $medio_mayoreo_precio);
      $okMayoreoDistribuidorPrecio = isset($mayoreo_distribuidor_precio) && !empty($mayoreo_distribuidor_precio) && preg_match($JwtAuth->filtroCostoPrecio(), $mayoreo_distribuidor_precio);
      $okEspCorpoPrecio = isset($esp_corpo_precio) && !empty($esp_corpo_precio) && preg_match($JwtAuth->filtroCostoPrecio(), $esp_corpo_precio);
      $okPromoLiquidaPrecio = isset($promo_liquida_precio) && !empty($promo_liquida_precio) && preg_match($JwtAuth->filtroCostoPrecio(), $promo_liquida_precio);
      
      if ($okServicio && $okMoneda && $okPrecioBase && $okPubgenPrecio) {
        $servicioID = "";
        $servicioNombre = "";
        $dataServicio = DB::table("in_egr_catalogo_servicios")->where("token_cat_servicios",$token_articulo)->first();

        if (!$dataServicio) {
          return response()->json([
            'status' => 'error',
            'code' => 404,
            'message' => 'La mercancía seleccionada no existe en el catálogo.'
          ], 404);
        }

        $servicioID = $dataServicio->id;
        $servicioNombre = $JwtAuth->desencriptar($dataServicio->servicio);
        
        $vEmp = DB::table("main_empresas AS emp")
        ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
        ->where([
          'emp.empresa_token' => $empresa,
          'users.usuario_token' => $usuario
        ])
        ->select('emp.id','emp.zona_horaria','emp.root_tkn','users.id AS userr','users.jerarquia_main')
        ->first();

        if (!$vEmp) {
          return response()->json([
            'status' => 'error',
            'message' => 'No se encontraron datos relacionados a la empresa activa.'
          ], 404);
        }

        $obtenLpreci_base_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_base")->value("id");
        $obtenLpreci_pub_gen_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_pub_gen")->value("id");
        $obtenLpreci_medio_mayoreo_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_medio_mayoreo")->value("id");
        $obtenLpreci_mayoreo_distribuidor_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_mayoreo_distribuidor")->value("id");
        $obtenLpreci_esp_corpo_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_esp_corpo")->value("id");
        $obtenLpreci_promo_liquida_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_promo_liquida")->value("id");

        $token_det_list_precios = Str::uuid()->toString();
        $insertaDetListPrec = DB::table('ingr_catalogo_lista_precios_detalle')
        ->insert([
          "token_det_list_precios" => $token_det_list_precios,
          "lp_articulo_tipo" => "servicio",
          "lp_articulo_vinculado" => $servicioID,
          "lp_moneda_homologada" => $moneda_homologada,
          "lp_precio_base" => $precio_base,
          "lp_pub_gen_id" => $obtenLpreci_pub_gen_id,
          "lp_pub_gen_precio" => $pub_gen_precio,
          "lp_medio_mayoreo_id" => $obtenLpreci_medio_mayoreo_id,
          "lp_medio_mayoreo_precio" => $okMedioMayoreoPrecio ? $medio_mayoreo_precio : 0,
          "lp_mayoreo_distribuidor_id" => $obtenLpreci_mayoreo_distribuidor_id,
          "lp_mayoreo_distribuidor_precio" => $okMayoreoDistribuidorPrecio ? $mayoreo_distribuidor_precio : 0,
          "lp_esp_corpo_id" => $obtenLpreci_esp_corpo_id,
          "lp_esp_corpo_precio" => $okEspCorpoPrecio ? $esp_corpo_precio : 0,
          "lp_promo_liquida_id" => $obtenLpreci_promo_liquida_id,
          "lp_promo_liquida_precio" => $okPromoLiquidaPrecio ? $promo_liquida_precio : 0,
        ]);

        if ($insertaDetListPrec) {
          $esquemaImpID = DB::table("cont_impuestos_esquema")->where("esquema_token", $esquema_impuestos)->value("id");
          DB::table('in_egr_impuestos_articulos')->insert([
            "token_impuestos_articulos" => Str::uuid()->toString(),
            "servicio_rel" => $servicioID,
            "esquema_impuestos" => $esquemaImpID,
          ]);

          $dataMensaje = array(
            'status' => 'success',
            'code' => 200,
            'message' => "Precio para el servicio $servicioNombre ha sido registrado para la lista de precios",
            'token_registrado' => $token_det_list_precios
          );
        } else {
          $dataMensaje = array(
            'status' => 'error',
            'code' => 200,
            'message' => "Registro de precio para el servicio $servicioNombre para la lista de precios no fue realizado, intente nuevamente o comuniquese a soporte para más información"
          );
        }
      } else {
        $mensaje_error = '';
        if (!$okServicio) { $mensaje_error = 'Error en el servicio seleccionado, intente nuevamente o comuniquese a soporte'; }
        if (!$okMoneda) { $mensaje_error = 'Error en moneda seleccionada, intente nuevamente o comuniquese a soporte'; }
        if (!$okPrecioBase) { $mensaje_error = 'Error en precio base registrado, intente nuevamente o comuniquese a soporte'; }
        if (!$okPubgenPrecio) { $mensaje_error = 'Error en precio público general (menudeo) registrado, intente nuevamente o comuniquese a soporte'; }
        $dataMensaje = array('status' => 'error','code' => 400,'message' => $mensaje_error);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function updatelistaPreciosServ(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'token_articulo' => 'required|string',
      'token_det_list_precios' => 'required|string',
      'moneda_homologada' => 'required|string',
      'esquema_impuestos' => 'nullable|string',
      'precio_base' => 'required|numeric',
      'pub_gen_precio' => 'required|numeric',
      'medio_mayoreo_precio' => 'required|numeric',
      'mayoreo_distribuidor_precio' => 'required|numeric',
      'esp_corpo_precio' => 'required|numeric',
      'promo_liquida_precio' => 'required|numeric'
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
      $token_articulo = $request->input('token_articulo');
      $token_det_list_precios = $request->input('token_det_list_precios');
      $moneda_homologada = $request->input('moneda_homologada');
      $esquema_impuestos = $request->input('esquema_impuestos');
      $precio_base = $request->input('precio_base');//$JwtAuth->filtroCostoPrecio()
      $pub_gen_precio = $request->input('pub_gen_precio');
      $medio_mayoreo_precio = $request->input('medio_mayoreo_precio');
      $mayoreo_distribuidor_precio = $request->input('mayoreo_distribuidor_precio');
      $esp_corpo_precio = $request->input('esp_corpo_precio');
      $promo_liquida_precio = $request->input('promo_liquida_precio');

      $okServicio = isset($token_articulo) && !empty($token_articulo);
      $okMoneda = isset($moneda_homologada) && !empty($moneda_homologada) && preg_match($JwtAuth->filtroAlfaNumerico(), $moneda_homologada);
      $okPrecioBase = isset($precio_base) && !empty($precio_base) && preg_match($JwtAuth->filtroCostoPrecio(), $precio_base);
      $okPubgenPrecio = isset($pub_gen_precio) && !empty($pub_gen_precio) && preg_match($JwtAuth->filtroCostoPrecio(), $pub_gen_precio);
      $okMedioMayoreoPrecio = isset($medio_mayoreo_precio) && !empty($medio_mayoreo_precio) && preg_match($JwtAuth->filtroCostoPrecio(), $medio_mayoreo_precio);
      $okMayoreoDistribuidorPrecio = isset($mayoreo_distribuidor_precio) && !empty($mayoreo_distribuidor_precio) && preg_match($JwtAuth->filtroCostoPrecio(), $mayoreo_distribuidor_precio);
      $okEspCorpoPrecio = isset($esp_corpo_precio) && !empty($esp_corpo_precio) && preg_match($JwtAuth->filtroCostoPrecio(), $esp_corpo_precio);
      $okPromoLiquidaPrecio = isset($promo_liquida_precio) && !empty($promo_liquida_precio) && preg_match($JwtAuth->filtroCostoPrecio(), $promo_liquida_precio);
      $okEsquemaImpuestos = isset($esquema_impuestos) && !empty($esquema_impuestos);
      
      if ($okServicio && $okMoneda && $okPrecioBase && $okPubgenPrecio && $okMedioMayoreoPrecio && $okMayoreoDistribuidorPrecio && $okEspCorpoPrecio && $okPromoLiquidaPrecio) {
        $servicioID = "";
        $servicioNombre = "";
        $dataServicio = DB::table("in_egr_catalogo_servicios")->where("token_cat_servicios",$token_articulo)->first();

        if (!$dataServicio) {
          return response()->json([
            'status' => 'error',
            'code' => 404,
            'message' => 'el servicio seleccionado no existe en el catálogo.'
          ], 404);
        }

        $servicioID = $dataServicio->id;
        $servicioNombre = $JwtAuth->desencriptar($dataServicio->servicio);
        
        $vEmp = DB::table("main_empresas AS emp")
        ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
        ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
        ->where([
          'emp.empresa_token' => $empresa,
          'users.usuario_token' => $usuario
        ])
        ->select('emp.id','emp.zona_horaria','emp.root_tkn','users.id AS userr','users.jerarquia_main')
        ->first();

        if (!$vEmp) {
          return response()->json([
            'status' => 'error',
            'message' => 'No se encontraron datos relacionados a la empresa activa.'
          ], 404);
        }

        $obtenLpreci_base_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_base")->value("id");
        $obtenLpreci_pub_gen_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_pub_gen")->value("id");
        $obtenLpreci_medio_mayoreo_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_medio_mayoreo")->value("id");
        $obtenLpreci_mayoreo_distribuidor_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_mayoreo_distribuidor")->value("id");
        $obtenLpreci_esp_corpo_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_esp_corpo")->value("id");
        $obtenLpreci_promo_liquida_id = DB::table("ingr_catalogo_lista_precios")->where("lp_codigo","lpreci_promo_liquida")->value("id");

        $updateDetListPrec = DB::table('ingr_catalogo_lista_precios_detalle')
        ->where([
          "token_det_list_precios" => $token_det_list_precios,
          "lp_articulo_tipo" => "servicio",
          "lp_articulo_vinculado" => $servicioID
        ])
        ->limit(1)->update([
          "lp_moneda_homologada" => $moneda_homologada,
          "lp_precio_base" => $precio_base,
          "lp_pub_gen_id" => $obtenLpreci_pub_gen_id,
          "lp_pub_gen_precio" => $pub_gen_precio,
          "lp_medio_mayoreo_id" => $obtenLpreci_medio_mayoreo_id,
          "lp_medio_mayoreo_precio" => $okMedioMayoreoPrecio ? $medio_mayoreo_precio : 0,
          "lp_mayoreo_distribuidor_id" => $obtenLpreci_mayoreo_distribuidor_id,
          "lp_mayoreo_distribuidor_precio" => $okMayoreoDistribuidorPrecio ? $mayoreo_distribuidor_precio : 0,
          "lp_esp_corpo_id" => $obtenLpreci_esp_corpo_id,
          "lp_esp_corpo_precio" => $okEspCorpoPrecio ? $esp_corpo_precio : 0,
          "lp_promo_liquida_id" => $obtenLpreci_promo_liquida_id,
          "lp_promo_liquida_precio" => $okPromoLiquidaPrecio ? $promo_liquida_precio : 0,
        ]);

        $update_esq_impuestos = false;
        if ($okEsquemaImpuestos) {
          $esquemaVinc = DB::table("in_egr_impuestos_articulos")->where("servicio_rel", $servicioID)->first();
          $esquemaImpID = DB::table("cont_impuestos_esquema")->where("esquema_token", $esquema_impuestos)->value("id");
          if (!$esquemaVinc) {
            DB::table('in_egr_impuestos_articulos')->insert([
              "token_impuestos_articulos" => Str::uuid()->toString(),
              "servicio_rel" => $servicioID,
              "esquema_impuestos" => $esquemaImpID,
            ]);
            $update_esq_impuestos = true;
          } else {
            DB::table('in_egr_impuestos_articulos')
            ->where("servicio_rel",$servicioID)
            ->limit(1)->update(array(
              "esquema_impuestos" => $esquemaImpID,
            ));
            $update_esq_impuestos = true;
          }
        }

        if ($updateDetListPrec || $update_esq_impuestos) {
          $dataMensaje = array(
            'status' => 'success',
            'code' => 200,
            'message' => "Precio para mercancia $servicioNombre ha sido actualizado para la lista de precios"
          );
        } else {
          $dataMensaje = array(
            'status' => 'error',
            'code' => 200,
            'message' => "Actualización de precio para mercancia $servicioNombre para la lista de precios no fue realizada, intente nuevamente o comuniquese a soporte para más información"
          );
        }
      } else {
        $mensaje_error = '';
        if (!$okServicio) { $mensaje_error = 'Error en mercancia seleccionada, intente nuevamente o comuniquese a soporte'; }
        if (!$okMoneda) { $mensaje_error = 'Error en moneda seleccionada, intente nuevamente o comuniquese a soporte'; }
        if (!$okPrecioBase) { $mensaje_error = 'Error en precio base registrado, intente nuevamente o comuniquese a soporte'; }
        if (!$okPubgenPrecio) { $mensaje_error = 'Error en precio público general (menudeo) registrado, intente nuevamente o comuniquese a soporte'; }
        $dataMensaje = array('status' => 'error','code' => 400,'message' => $mensaje_error);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }
}
