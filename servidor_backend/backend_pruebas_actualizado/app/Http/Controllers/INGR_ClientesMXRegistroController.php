<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use App\Services\ConfigServiceIngresos;
use App\Services\UserConfigService;
use App\Models\ClientesModelo;
use Illuminate\Support\Str;
use PDF;
use QRCode;

class INGR_ClientesMXRegistroController extends Controller{
  protected $configServiceIngresos;
  protected $userConfigService;

  public function __construct(ConfigServiceIngresos $configServiceIngresos,UserConfigService $userConfigService) {
    $this->configServiceIngresos = $configServiceIngresos;
    $this->userConfigService = $userConfigService;
  }

  public function buscaExistenciaClienteMX(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'radioClient' => 'required|string',
      'subtipoClient' => 'required|string',
      'rfc_generico' => 'required|string',
      'client_rfc' => 'nullable|string',
      'nombre' => 'required|string'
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
      $radioClient = $request->input('radioClient');
      $subtipoClient = $request->input('subtipoClient');
      $rfc_generico = strtolower($request->input('rfc_generico'));
      $client_rfc = strtolower($request->input('client_rfc'));
      $clienteNombre = strtolower($request->input('nombre'));
      
      $OKTipoClient = isset($radioClient) && !empty($radioClient) && preg_match($JwtAuth->filtroRfc(), $radioClient);
      $OKRfcGenerico = isset($rfc_generico) && !empty($rfc_generico) && preg_match($JwtAuth->filtroRfc(), $rfc_generico);
      $OKNombreProv = isset($clienteNombre) && !empty($clienteNombre) && preg_match($JwtAuth->filtroAlfabetico(), $clienteNombre);

      if ($OKTipoClient && $OKRfcGenerico && $OKNombreProv) {
        $vEmp = DB::table("main_empresas")->where('empresa_token',$empresa)->first();
        $listClientes = array();
        $queryClientes = ClientesModelo::join("sos_personas AS client", "ingr_catalogo_clientes.cliente", "client.id")
        ->join("teci_pais AS ps", "client.nacionalidad", "ps.id")
        ->where([
          "ingr_catalogo_clientes.administrador" => $vEmp->id,
          "ingr_catalogo_clientes.status" => true
        ])
        ->get();

        $invalidName = '';
        
        foreach ($queryClientes as $vCli) {
          $rfc_client = '';
          $nombre_cliente = strtolower($JwtAuth->desencriptar($vCli->nombre_extendido));
          $rfc_generico = strtolower($vCli->rfc_generico);
          if ($vCli->rfc != NULL) $rfc_client = strtolower($JwtAuth->desencriptar($vCli->rfc));
          
          $row_client = array(
            "nombre_client" => $nombre_cliente,
            "rfc_generico" => $rfc_generico,
            "rfc_client" => $rfc_client,
          );
          $listClientes[] = $row_client;
        }

        $search_by_nombre = array_column($listClientes, "nombre_client");
        $search_by_rfc_generico = array_column($listClientes, "rfc_generico");
        $search_by_rfc_client = array_column($listClientes, "rfc_client");

        $esPF = ($subtipoClient === 'clientFisica');
        //cuenta contable nativa
        $cCon2Nivel = $esPF ? "1015-001-0000" : "1015-050-0000";
        $prefijoClave = $esPF ? "1015-001-" : "1015-050-";
        $bd_c_contable = DB::table("cont_cuentas_contables_catalogo")->where("cuenta_clave",$cCon2Nivel)->first();
        $maxAuxiliar = DB::table('cont_cuentas_contables_auxiliares_acumulados')
        ->where([
          "tipo_acumulado" => "cliente",
          "empresa" => $vEmp->id,
          "nivel_uno_id" => $bd_c_contable->nivel_uno_id,
          "nivel_dos_id" => $bd_c_contable->id,
        ])
        ->lockForUpdate()->max('consecutivo_auxiliar');
        $folioAuxiliar = $maxAuxiliar ? $maxAuxiliar + 1 : 1;
        $cuenta_clave_consecutivo = $JwtAuth->generar($folioAuxiliar);
        $cuenta_clave_preliminar = $prefijoClave.$cuenta_clave_consecutivo;
        
        //cuenta contable de anticipos 
        $segNivelAnt = $esPF ? "2500-001-0000" : "2500-005-0000";
        $prefijoAntClave = $esPF ? "2500-001-" : "2500-005-";
        $bd_c_ant_cont = DB::table("cont_cuentas_contables_catalogo")->where("cuenta_clave",$segNivelAnt)->first();
        $maxAntAuxiliar = DB::table('cont_cuentas_contables_auxiliares_acumulados')
        ->where([
          "tipo_acumulado" => "client_anticipos",
          "empresa" => $vEmp->id,
          "nivel_uno_id" => $bd_c_ant_cont->nivel_uno_id,
          "nivel_dos_id" => $bd_c_ant_cont->id,
        ])
        ->lockForUpdate()->max('consecutivo_auxiliar');
        $folioAntAuxiliar = $maxAntAuxiliar ? $maxAntAuxiliar + 1 : 1;
        $cclave_ant_consecutivo = $JwtAuth->generar($folioAntAuxiliar);
        $cclave_prelim_ant = $prefijoAntClave.$cclave_ant_consecutivo;

        if (array_search($client_rfc, $search_by_rfc_client) == "") {
          $dataMensaje = array(
            'status' => 'success',
            'code' => 200,
            'message' => 'El cliente con el nombre ' . strtoupper($clienteNombre) . ' no ha sido registrado',
            'cuenta_clave_preliminar' => $cuenta_clave_preliminar,
            'cuenta_clave_anticipos' => $cclave_prelim_ant
          );
        } else {
          $invalidName = $listClientes[array_search($client_rfc, array_column($listClientes, "rfc_client"))]["nombre_client"];
          $dataMensaje = array(
            'status' => 'error',
            'code' => 200,
            'message' => 'El cliente verificado ya ha sido registrado con nombre ' . strtoupper($invalidName)
          );
          return response()->json($dataMensaje, $dataMensaje['code']);
        }

        if (array_search($clienteNombre, $search_by_nombre) == "") {
          $dataMensaje = array(
            'status' => 'success',
            'code' => 200,
            'message' => 'El cliente con el nombre ' . strtoupper($clienteNombre) . ' no ha sido registrado',
            'cuenta_clave_preliminar' => $cuenta_clave_preliminar,
            'cuenta_clave_anticipos' => $cclave_prelim_ant
          );
        } else {
          $invalidRfc = $listClientes[array_search($clienteNombre, array_column($listClientes, "nombre_client"))]["rfc_client"];
          $dataMensaje = array(
            'status' => 'error',
            'code' => 200,
            'message' => 'El cliente verificado ya ha sido registrado con rfc ' . strtoupper($invalidRfc)
          );
          return response()->json($dataMensaje, $dataMensaje['code']);
        }
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function registrarClienteMX(Request $request){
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
      'client_rfc' => 'string',
      'radioClient' => 'required|string',
      'subtipoClient' => 'required|string',
      'name_cliente' => 'nullable|string',
      'comercial_nombre' => 'nullable|string',
      'curp' => 'nullable|string',
      'sitio_web' => 'nullable|string',
      'tknRegimenFiscal' => 'nullable|string',
      'cuenta_contable' => 'nullable|string',
      'decideinfocontacto' => 'required|string',
      'arrayContactoPersonal' => 'nullable|json',
      'tiene_docs_fiscales' => 'required|string',
      'valnoCargaDocsFiscalesRazon' => 'nullable|string',
      'creditoAsignado' => 'required|string',
      'data_moneda_code' => 'nullable|string',
      'txtlimiteCredito' => 'nullable|string',
      'txtdiasCobroCredit' => 'nullable|numeric',
      'comienzaCobroClient' => 'nullable|string',
      'decideformaCobro' => 'required|string',
      'formaCobroAltaClient' => 'nullable|string',
      'tipoReferenciaCobro' => 'nullable|string',
      'clabeInterbancariaBanco' => 'nullable|string',
      'emisionFacturas' => 'nullable|string',
      'classRecibeArtcobro' => 'nullable|string',
      'dipomex_cod_postal_estado' => 'nullable|string',
      'dipomex_cod_postal_municipio' => 'nullable|string',
      'dipomex_cod_postal_cp' => 'nullable|string',
      'dipomex_cod_postal_colonia_vinculada' => 'nullable|string',
      'listnewdireccionNac' => 'nullable|json',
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
      $rfc_generico = $request->input('rfc_generico');
      $client_rfc = $request->input('client_rfc');
      $rfc_client = NULL;
      $radioClient = $request->input('radioClient');
      $subtipoClient = $request->input('subtipoClient');
      $name_cliente = $request->input('name_cliente');
      $comercial_nombre = $request->input('comercial_nombre');
      $curp = $request->input('curp');
      $sitio_web = $request->input('sitio_web');
      $tknRegimenFiscal = $request->input('tknRegimenFiscal');

      $decideinfocontacto = $request->input('decideinfocontacto');
      $listaContactoPersonal = json_decode($request->input('arrayContactoPersonal'), true);
      $tiene_docs_fiscales = $request->input('tiene_docs_fiscales');
      $valnoCargaDocsFiscalesRazon = $request->input('valnoCargaDocsFiscalesRazon');
      $creditoAsignado = $request->input('creditoAsignado');
      $data_moneda_code = $request->input('data_moneda_code');
      $txtlimiteCredito = $request->input('txtlimiteCredito');
      $txtdiasCobroCredit = $request->input('txtdiasCobroCredit');
      $comienzaCobroClient = $request->input('comienzaCobroClient');
      $decideformaCobro = $request->input('decideformaCobro');
      $formaCobroAltaClient = $request->input('formaCobroAltaClient');
      $tipoReferenciaCobro = $request->input('tipoReferenciaCobro');
      $clabeInterbancariaBanco = $request->input('clabeInterbancariaBanco');
      $emisionFacturas = $request->input('emisionFacturas');
      $envioArtAfterCobro = $request->input('classRecibeArtcobro');

      $dipomex_cod_postal_estado = $request->input('dipomex_cod_postal_estado');
      $dipomex_cod_postal_municipio = $request->input('dipomex_cod_postal_municipio');
      $dipomex_cod_postal_cp = $request->input('dipomex_cod_postal_cp');
      $dipomex_cod_postal_colonia_vinculada = $request->input('dipomex_cod_postal_colonia_vinculada');
      $listnewdireccionNac = json_decode($request->input('listnewdireccionNac'), true); //return response()->json(["message" => "prueba3","code" => 200,"status" => "error"]);

      $permisosCreacion = $this->configServiceIngresos->permisosCreacionIngresos($empresa,$usuario);

      $vEmp = DB::table("main_empresas AS emp")
      ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
      ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
      ->where([
        'emp.empresa_token' => $empresa,
        'users.usuario_token' => $usuario
      ])
      ->select('emp.id','emp.zona_horaria','emp.root_tkn','users.id AS userr','users.jerarquia_main')
      ->first();

      if ($permisosCreacion && $vEmp) {
        $jerarquiaMain = $vEmp->jerarquia_main ?? null;
        $userAutorizado = $this->userConfigService->puedeAutorizar($jerarquiaMain);
        $autorizacion_user = $userAutorizado ? $vEmp->userr : NULL;
        $autorizado = $userAutorizado ? TRUE : FALSE;

        $autorizacion_fecha = NULL;
        $folio_nuevo = NULL;
        $post_folio =  NULL;
        $folio_temporal = NULL;
        $folio_client = NULL;

        $folioSistema = DB::select("SELECT fold.folder+1 AS folio,post_folder FROM sos_last_folders AS fold JOIN main_empresas AS emp
          JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users WHERE fold.ing_clientes = TRUE AND fold.empresa = emp.id
          AND emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ?", 
          [$empresa, $usuario]
        );

        //return response()->json(["message" => "prueba6","code" => 200,"status" => "error"]);
        if ($userAutorizado) {
          $post_folio_db = DB::select("SELECT post_folio FROM ingr_catalogo_clientes WHERE id = (SELECT MAX(catkli.id) FROM ingr_catalogo_clientes AS catkli
            JOIN main_empresas AS emp JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users WHERE catkli.administrador = emp.id
            AND emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ?)",
            [$empresa, $usuario]
          );

          $folio_nuevo = count($folioSistema) != 1 || $folioSistema[0]->folio == 1000000000 ? 1 : $folioSistema[0]->folio;
          $post_folio = count($folioSistema) != 1 || (count($folioSistema) == 1 && $folioSistema[0]->folio != 1000000000) ? NULL : $JwtAuth->generarPostFolio($post_folio_db[0]->post_folio);
          $folio_client = $post_folio == NULL ? 'CLI-' . $JwtAuth->generarFolio($folio_nuevo) : 'CLI-' . $JwtAuth->generarFolio($folio_nuevo) . '-' . $post_folio;
          $autorizacion_fecha = time();
        } else {
          $folioSistemaTemp = DB::select("SELECT temp_folio FROM ingr_catalogo_clientes WHERE temp_folio IS NOT NULL AND administrador = (SELECT id FROM main_empresas WHERE empresa_token = ?)", [$empresa]);
          if (count($folioSistemaTemp) > 0) {
            $queryFolioTmpCli = DB::select("SELECT temp_folio+1 AS temp_folio FROM ingr_catalogo_clientes 
              WHERE id = (SELECT Max(catkli.id) FROM ingr_catalogo_clientes AS catkli 
              JOIN main_empresas AS emp WHERE temp_folio IS NOT NULL AND catkli.administrador = emp.id 
              AND emp.empresa_token = ?)", [$empresa]);

            foreach ($queryFolioTmpCli as $vTemp) {
              $folio_temporal = $vTemp->temp_folio;
            }
          } else {
            $folio_temporal = 1;
          }
          $folio_client = 'CLI-TEMP-' . $JwtAuth->generarFolio($folio_temporal);
        }

        //return response()->json(["message" => "prueba9","code" => 200,"status" => "error"]);
        $fechaAlta = time();
  
        if ($client_rfc != "") {
          if (isset($client_rfc) && isset($client_rfc) && preg_match($JwtAuth->filtroRfc(), $client_rfc)) {
            $rfc_client = $JwtAuth->encriptar($client_rfc);
          } else {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "message" => "error al registrar rfc del cliente"
            );
          }
        } else {
          $rfc_client = NULL;
        }
  
        $sql_cliente = NULL;
        $comercial_nombre_txt = NULL;
        $curp_txt = NULL;
        $pais_txt = NULL;
        $sitio_web_txt = NULL;
  
        if (isset($radioClient) && !empty($radioClient) && preg_match($JwtAuth->filtroAlfaNumerico(), $radioClient)) {
          if (isset($name_cliente) && !empty($name_cliente) && preg_match($JwtAuth->filtroAlfaNumerico(), $name_cliente)) {
            $sql_cliente = $JwtAuth->encriptar($name_cliente);
          } else {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "codeProvGenError" => "nomemp",
              "message" => "Error en nombre de empresa de su cliente"
            );
          }
          
          if (isset($comercial_nombre) && !empty($comercial_nombre)) {
            if (preg_match($JwtAuth->filtroAlfaNumerico(), $comercial_nombre)) {
              $comercial_nombre_txt = $JwtAuth->encriptar($comercial_nombre);
            } else {
              $dataMensaje = array(
                'status' => 'error',
                'code' => 200,
                'codeProvGenError' => 'nomcom',
                'message' => 'Error en nombre comercial de su cliente'
              );
            }
          } else {
            $comercial_nombre_txt = NULL;
          }

          $pais_txt = '118';
          if (isset($subtipoClient) && isset($subtipoClient) && preg_match($JwtAuth->filtroAlfaNumerico(), $subtipoClient)) {
            if ($subtipoClient == "clientMoral") {
              if (isset($sitio_web) && !empty($sitio_web)) {
                if (preg_match($JwtAuth->filtroUrl(), $sitio_web)) {
                  $sitio_web_txt = $JwtAuth->encriptar($sitio_web);
                } else {
                  $dataMensaje = array(
                    "status" => "error", 
                    "code" => 200, 
                    "codeClientGenError" => "websitio", 
                    "message" => "Error en sitio web de su cliente"
                  );
                }
              }
            }
            
            if ($subtipoClient == "clientFisica") {
              if (isset($curp) && !empty($curp) && preg_match($JwtAuth->filtroRfc(), $curp)) {
                $curp_txt = $JwtAuth->encriptar($curp);
              } else {
                $curp_txt = NULL;
              }

              if (isset($sitio_web) && !empty($sitio_web) && preg_match($JwtAuth->filtroUrl(), $sitio_web)) {
                $sitio_web_txt = $JwtAuth->encriptar($sitio_web);
              } else {
                $sitio_web_txt = NULL;
              }
            }
          } else {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "codeClientGenError" => "clbint",
              "message" => "Seleccione subtipo de cliente (persona física o moral)"
            );
          }
        } else {
          $dataMensaje = array(
            "status" => "error",
            "code" => 200,
            "codeClientGenError" => "clbint",
            "message" => "Seleccione tipo de cliente (nacional o extranjero)"
          );
        }

        $sql_regimen_fiscal = DB::table("sos_regimen_fiscal")->where("token_regimen_fiscal", $tknRegimenFiscal)->value("id");
  
        $contadorContacto = 0;
        //return response()->json(["message" => "prueba10","code" => 200,"status" => "error"]);
        if ($decideinfocontacto == 'true') {
          for ($i = 0; $i < count($listaContactoPersonal); $i++) {
            //return response()->json(["message" => "prueba100","code" => 200,"status" => "error"]);
            $cont_paterno = preg_match($JwtAuth->filtroAlfaNumerico(), $listaContactoPersonal[$i]["paterno"]);
            $cont_materno = preg_match($JwtAuth->filtroAlfaNumerico(), $listaContactoPersonal[$i]["materno"]);
            $cont_nombre = preg_match($JwtAuth->filtroAlfaNumerico(), $listaContactoPersonal[$i]["nombre"]);
            $cont_area = preg_match($JwtAuth->filtroAlfaNumerico(), $listaContactoPersonal[$i]["area"]);
            $cont_cargo = preg_match($JwtAuth->filtroAlfaNumerico(), $listaContactoPersonal[$i]["cargo"]);
            //return response()->json(["message" => "prueba101","code" => 200,"status" => "error"]);

            if ($cont_paterno && $cont_materno && $cont_nombre && $cont_area && $cont_cargo) {
              if (count($listaContactoPersonal[$i]["emails"]) == 0 && count($listaContactoPersonal[$i]["telefonos"]) == 0) {
                $contadorContacto++;
              } else {
                $contadorMails = 0;
                $personalEmails = $listaContactoPersonal[$i]["emails"];
                for ($m = 0; $m < count($personalEmails); $m++) {
                  $correo = $personalEmails[$m]["email"];
                  //return response()->json(["message" => "prueba102.5".$correo,"code" => 200,"status" => "error"]);
                  if (preg_match($JwtAuth->filtroMail(), $correo)) {
                    $contadorMails++;
                  } else {
                    $dataMensaje = array(
                      "status" => "error",
                      "code" => 200,
                      "positionErrorCode" => $m,
                      "message" => "Error en correo electrónico de personal de contacto"
                    );
                    break;
                  }
                }
  
                $contadorTelefonos = 0;
                $personalTelefonos = $listaContactoPersonal[$i]["telefonos"];
                for ($t = 0; $t < count($personalTelefonos); $t++) {
                  if (
                    preg_match($JwtAuth->filtroAlfaNumerico(), $personalTelefonos[$t]["etiqueta"]) &&
                    preg_match($JwtAuth->filtroNumerico(), $personalTelefonos[$t]["telefono_complete"]) &&
                    preg_match($JwtAuth->filtroCpostal(), $personalTelefonos[$t]["extension"])
                  ) {
                    $contadorTelefonos++;
                  } else {
                    $dataMensaje = array(
                      "status" => "error",
                      "code" => 200,
                      "positionErrorCode" => $m,
                      "message" => "Error en teléfono de personal de contacto"
                    );
                    break;
                  }
                }
  
                if ($contadorMails == count($personalEmails) || $contadorTelefonos == count($personalTelefonos)) {
                  $contadorContacto++;
                }
              }
            } else {
              if (!$cont_paterno) {
                $dataMensaje = array(
                  "status" => "error",
                  "code" => 200,
                  "positionErrorCode" => $i,
                  "message" => "Error en apellido paterno de personal de contacto"
                );
              }
              if (!$cont_materno) {
                $dataMensaje = array(
                  "status" => "error",
                  "code" => 200,
                  "positionErrorCode" => $i,
                  "message" => "Error en apellido materno de personal de contacto"
                );
              }
              if (!$cont_nombre) {
                $dataMensaje = array(
                  "status" => "error",
                  "code" => 200,
                  "positionErrorCode" => $i,
                  "message" => "Error en nombre de personal de contacto"
                );
              }
              if (!$cont_area) {
                $dataMensaje = array(
                  "status" => "error",
                  "code" => 200,
                  "positionErrorCode" => $i,
                  "message" => "Error en area de trabajo de personal de contacto"
                );
              }
              if (!$cont_cargo) {
                $dataMensaje = array(
                  "status" => "error",
                  "code" => 200,
                  "positionErrorCode" => $i,
                  "message" => "Error en cargo de trabajo de personal de contacto"
                );
              }
            }
          }
        }

        //return response()->json(["message" => "prueba11","code" => 200,"status" => "error"]);
        if ($creditoAsignado == 'true') {
          $mensajeError = "";
          if (!isset($data_moneda_code)) {
            $mensajeError = "Error en seleccion de moneda (Código)";
          }
          if (!preg_match($JwtAuth->filtroCostoPrecio(), $txtlimiteCredito)) {
            $mensajeError = "Error en limite de credito";
          }
          if (!preg_match($JwtAuth->filtroNumerico(), $txtdiasCobroCredit)) {
            $mensajeError = "Error en seleccion de dias de cobro";
          }
          if (!preg_match($JwtAuth->filtroAlfaNumerico(), $comienzaCobroClient)) {
            $mensajeError = "Error en seleccion de comienzo de pago";
          }
          $dataMensaje = array("status" => "error", "code" => 200, "message" => $mensajeError);
        }

        $forma_cobro_ident = $decideformaCobro == 'true' ? DB::table("teci_forma_pago")->where("token_formapago", $formaCobroAltaClient)->value("id") : NULL;
        //return response()->json(["message" => "prueba75","code" => 200,"status" => "error"]);
  
        //return response()->json(["message" => "prueba14","code" => 200,"status" => "error"]);
        $clienteExiste = ClientesModelo::join("sos_personas AS client", "ingr_catalogo_clientes.cliente", "client.id")
        ->join("teci_pais AS ps", "client.nacionalidad", "ps.id")
        ->join("main_empresas AS emp", "ingr_catalogo_clientes.administrador", "=", "emp.id")
        ->where('emp.empresa_token', $empresa)
        ->where('ingr_catalogo_clientes.status',true)
        ->where(function ($query) use ($rfc_client, $sql_cliente) {
          if ($rfc_client) {
            $query->orWhere('client.rfc', $rfc_client);
          }
          if (!empty($sql_cliente)) {
            $query->orWhereRaw('LOWER(client.nombre_extendido) = ?', [strtolower($sql_cliente)]);
          }
        })->exists();
        //return response()->json(["message" => "prueba20","code" => 200,"status" => "error"]);
        if (!$clienteExiste) {
          DB::beginTransaction();
          try {
            //Str::uuid()->toString()
            $tkn_people_client = Str::uuid()->toString();
    
            $identClient = DB::table('sos_personas')
            ->insertGetId([
              'token_personas'    => $tkn_people_client,
              'nombre_extendido'  => $sql_cliente,
              'nombre_com'        => $comercial_nombre_txt,
              "sitio_web"         => $sitio_web_txt,
              'nacionalidad'      => $pais_txt,
              'rfc_generico'      => $rfc_generico,
              'rfc'               => $rfc_client,
              'curp'              => $curp_txt
            ]);
            if (!$identClient) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "Datos generales de este cliente no fueron guardados debido a problemas internos, comuniquese a soporte para más información"
              );
              throw new \Exception("Error al guardar la cabecera del descuento.");
            }

            $tokenClient = Str::uuid()->toString();
            $esPF = ($subtipoClient === 'clientFisica');
            //cuenta contable nativa
            $cCon2Nivel = $esPF ? "1015-001-0000" : "1015-050-0000";
            $prefijoClave = $esPF ? "1015-001-" : "1015-050-";
            $bd_c_contable = DB::table("cont_cuentas_contables_catalogo")->where("cuenta_clave",$cCon2Nivel)->first();
            
            $maxAuxiliar = DB::table('cont_cuentas_contables_auxiliares_acumulados')
            ->where([
              "tipo_acumulado" => "cliente",
              "empresa" => $vEmp->id,
              "nivel_uno_id" => $bd_c_contable->nivel_uno_id,
              "nivel_dos_id" => $bd_c_contable->id,
            ])
            ->lockForUpdate()->max('consecutivo_auxiliar');
            $folioAuxiliar = $maxAuxiliar ? $maxAuxiliar + 1 : 1;
            $cuenta_clave_consecutivo = $JwtAuth->generar($folioAuxiliar);
            $cuenta_clave_registrada = $prefijoClave.$cuenta_clave_consecutivo;

            $id_cuenta_contable_cliente = DB::table('cont_cuentas_contables_auxiliares_acumulados')
            ->insertGetId([
              'token_cuenta_acumulativa' => Str::uuid()->toString(),
              'nivel_uno_id'             => $bd_c_contable->nivel_uno_id,
              'nivel_dos_id'             => $bd_c_contable->id,
              "tipo_acumulado"           => "cliente",
              'consecutivo_auxiliar'     => $folioAuxiliar,
              'asses_estado_validacion'  => 'APROBADA',
              'observaciones'            => "cuenta contable para el cliente con folio $folio_client",
              'empresa'                  => $vEmp->id,
              'evaluado_por'             => 'ADMIN_SISTEMA'
            ]);
            if (!$id_cuenta_contable_cliente) {
              $dataMensaje = array(
                'message' => 'Cuenta contable del cliente no fue registrada debido a errores internos, intente nuevamente ó comuniquese a soporte.',
                'code' => 200,
                'status' => 'error'
              );
              throw new \Exception("Cuenta contable del cliente no fue registrada debido a errores internos, intente nuevamente ó comuniquese a soporte.");
            }

            //cuenta contable de anticipos 
            $segNivelAnt = $esPF ? "2500-001-0000" : "2500-005-0000";
            $prefijoAntClave = $esPF ? "2500-001-" : "2500-005-";
            $bd_c_ant_cont = DB::table("cont_cuentas_contables_catalogo")->where("cuenta_clave",$segNivelAnt)->first();
            
            $maxAntAuxiliar = DB::table('cont_cuentas_contables_auxiliares_acumulados')
            ->where([
              "tipo_acumulado" => "client_anticipos",
              "empresa" => $vEmp->id,
              "nivel_uno_id" => $bd_c_ant_cont->nivel_uno_id,
              "nivel_dos_id" => $bd_c_ant_cont->id,
            ])
            ->lockForUpdate()->max('consecutivo_auxiliar');
            $folioAntAuxiliar = $maxAntAuxiliar ? $maxAntAuxiliar + 1 : 1;
            $cclave_ant_consecutivo = $JwtAuth->generar($folioAntAuxiliar);
            $cclave_ant_registrada = $prefijoAntClave.$cclave_ant_consecutivo;
            $id_cuenta_contable_anticipos = DB::table('cont_cuentas_contables_auxiliares_acumulados')
            ->insertGetId([
              'token_cuenta_acumulativa' => Str::uuid()->toString(),
              'nivel_uno_id'             => $bd_c_ant_cont->nivel_uno_id,
              'nivel_dos_id'             => $bd_c_ant_cont->id,
              "tipo_acumulado"           => "client_anticipos",
              'consecutivo_auxiliar'     => $folioAntAuxiliar,
              'asses_estado_validacion'  => 'APROBADA',
              'observaciones'            => "cuenta contable de anticipos para el cliente con folio $folio_client",
              'empresa'                  => $vEmp->id,
              'evaluado_por'             => 'ADMIN_SISTEMA'
            ]);
            if (!$id_cuenta_contable_anticipos) {
              $dataMensaje = array(
                'message' => 'Cuenta contable de anticipos del cliente no fue registrada debido a errores internos, intente nuevamente ó comuniquese a soporte.',
                'code' => 200,
                'status' => 'error'
              );
              throw new \Exception("Cuenta contable de anticipos del cliente no fue registrada debido a errores internos, intente nuevamente ó comuniquese a soporte.");
            }

            //return response()->json(["message" => "prueba22","code" => 200,"status" => "error"]);
            $creaKliente = new ClientesModelo();
            $creaKliente->token_cat_clientes = $tokenClient;
            $creaKliente->folio = $folio_nuevo;
            $creaKliente->post_folio = $post_folio;
            $creaKliente->temp_folio = $folio_temporal;
            $creaKliente->authorized = $autorizado;
            $creaKliente->authorized_fecha  = $autorizacion_fecha;
            $creaKliente->authorized_by  = $autorizacion_user;
            $creaKliente->fechaAlta = $fechaAlta;
            $creaKliente->cliente = $identClient;
            $creaKliente->subClase = $subtipoClient == "clientMoral" ? "PM" : "PF";
            $creaKliente->regimen_fiscal = $sql_regimen_fiscal;
            $creaKliente->lista_precios = NULL;
            $creaKliente->tiene_docs_fiscales = $tiene_docs_fiscales == 'true' ? TRUE : FALSE;
            $creaKliente->no_cuenta_fiscales = $tiene_docs_fiscales == 'true' ? $valnoCargaDocsFiscalesRazon : NULL;
            $creaKliente->forma_cobro = $forma_cobro_ident;
            $creaKliente->tipo_referencia_cobro = $decideformaCobro == 'true' ? $tipoReferenciaCobro : NULL;
            $creaKliente->clabe_interbancaria = $decideformaCobro == 'true' ? $clabeInterbancariaBanco : NULL;
            $creaKliente->emisionFacturas = $emisionFacturas == 'true' ? TRUE : FALSE;
            $creaKliente->envioArtAfterCobro = $envioArtAfterCobro == 'true' ? TRUE : FALSE;
            $creaKliente->cuenta_contable_homologada = $id_cuenta_contable_cliente;
            $creaKliente->cuenta_contable_anticipos = $id_cuenta_contable_anticipos;
            $creaKliente->status = TRUE;
            $creaKliente->fecha_delete_client = "";
            $creaKliente->administrador = $vEmp->id;
            $saveClient = $creaKliente->save();

            if (!$saveClient) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "Datos generales de este cliente no fueron guardados debido a problemas internos, comuniquese a soporte para más información."
              );
              throw new \Exception("Datos generales de este cliente no fueron guardados debido a problemas internos, comuniquese a soporte para más información.");
            }

            $selectClientCat = $creaKliente->id;

            $tipo_direccion = 'dirección fiscal';
            //return response()->json(['message' => $tipo_direccion,'code' => 200,'status' => 'error']);
            if ($listnewdireccionNac) {
              for ($nd = 0; $nd < count($listnewdireccionNac); $nd++) {
                $listnew_estado = $listnewdireccionNac[$nd]["estado"];
                $listnew_municipio = $listnewdireccionNac[$nd]["municipio"];
                $listnew_codigo_postal = $listnewdireccionNac[$nd]["codigo_postal"];
                $listnew_colonia = $listnewdireccionNac[$nd]["colonia"];

                $tipo_direccion = "dirección fiscal";
                $clasificacionDir = $JwtAuth->encriptar("matriz");
                $listLocationsClient = DB::table("teci_direcciones")
                ->insert(array(
                  "token_direccion" => Str::uuid()->toString(),
                  "tipo_direccion" => $tipo_direccion,
                  "clase" => $clasificacionDir,
                  "pais" => 118,
                  "pais_code" => "MEX",
                  "estado_edit" => $JwtAuth->encriptar($listnew_estado),
                  "municipio_edit" => $JwtAuth->encriptar($listnew_municipio),
                  "c_postal_edit" => $listnew_codigo_postal,
                  "colonia_edit" => $JwtAuth->encriptar($listnew_colonia),
                  "adicional" => "no_api_found",
                  "cliente" => $selectClientCat,
                  "status" => TRUE,
                  "administrador" => $vEmp->id,
                ));
                
                if (!$listLocationsClient) {
                  $dataMensaje = array(
                    "status" => "error",
                    "code" => 200,
                    "message" => "No se pudo generar la ubicación para $name_cliente."
                  );
                  throw new \Exception("No se pudo generar la ubicación para $name_cliente.");
                }
              }
            } else {
              $clasificacionDir = $JwtAuth->encriptar("matriz");
              $dipoMexLocationClient = DB::table("teci_direcciones")
              ->insert(array(
                "token_direccion" => Str::uuid()->toString(),
                "tipo_direccion" => $tipo_direccion,
                "clase" => $clasificacionDir,
                "pais" => 118,
                "pais_code" => "MEX",
                "estado_edit" => $JwtAuth->encriptar($dipomex_cod_postal_estado),
                "municipio_edit" => $JwtAuth->encriptar($dipomex_cod_postal_municipio),
                "c_postal_edit" => $dipomex_cod_postal_cp,
                "colonia_edit" => $JwtAuth->encriptar($dipomex_cod_postal_colonia_vinculada),
                "adicional" => "api",
                "cliente" => $selectClientCat,
                "status" => TRUE,
                "administrador" => $vEmp->id,
              ));

              if (!$dipoMexLocationClient) {
                $dataMensaje = array(
                  "status" => "error",
                  "code" => 200,
                  "message" => "No se pudo generar la ubicación para $name_cliente."
                );
                throw new \Exception("No se pudo generar la ubicación para $name_cliente.");
              }
            }

            $contadorInsertContacto = 0;
            //return response()->json(["message" => "prueba24","code" => 200,"status" => "error"]);
            //return response()->json(["message" => "prueba24","code" => 200,"status" => "error"]);
            if ($decideinfocontacto == 'true') {
              for ($i = 0; $i < count($listaContactoPersonal); $i++) {
                $contArea = $JwtAuth->encriptar($listaContactoPersonal[$i]['area']); //area
                $contCargo = $JwtAuth->encriptar($listaContactoPersonal[$i]['cargo']);
                $contApePaterno = $JwtAuth->encriptar($listaContactoPersonal[$i]['paterno']);
                $contApeMaterno = $JwtAuth->encriptar($listaContactoPersonal[$i]['materno']);
                $contNombre = $JwtAuth->encriptar($listaContactoPersonal[$i]['nombre']);

                $tokenPersonasContacto = Str::uuid()->toString();
                $id_nombre_contacto_persona = DB::table('sos_personas')
                ->insertGetId([
                  "token_personas" => $tokenPersonasContacto, 
                  "paterno" => $contApePaterno, 
                  "materno" => $contApeMaterno, 
                  "nombre" => $contNombre
                ]);
                if (!$id_nombre_contacto_persona) {
                  $dataMensaje = array(
                    "status" => "error",
                    "code" => 200,
                    "message" => "No se pudieron registrar los nombres de contacto para $name_cliente."
                  );
                  throw new \Exception("No se pudieron registrar los nombres de contacto para $name_cliente.");
                }

                $tokenContacto = Str::uuid()->toString();
                $id_contacto_main_in_egr = DB::table('in_egr_contacto_cliente_proveedor')
                ->insertGetId([
                  "token_contacto" => $tokenContacto,
                  "fecha_alta_contacto" => time(),
                  "folio_contacto" => $i,
                  "area_contacto" => $contArea,
                  "cargo_contacto" => $contCargo,
                  "nombre" => $id_nombre_contacto_persona,
                  "cat_clientes" => $selectClientCat,
                  "status" => TRUE,
                  "fecha_delete" => NULL
                ]);
                if (!$id_contacto_main_in_egr) {
                  $dataMensaje = array(
                    "status" => "error",
                    "code" => 200,
                    "message" => "No se pudieron registrar los datos de contacto para $name_cliente."
                  );
                  throw new \Exception("No se pudieron registrar los datos de contacto para $name_cliente.");
                }

                $cont_list_phone = 0;
                $personalTelefonos = $listaContactoPersonal[$i]['telefonos'];
                if (count($personalTelefonos) != 0) {
                  for ($t = 0; $t < count($personalTelefonos); $t++) {
                    $contTelefono = $JwtAuth->encriptar($personalTelefonos[$t]['telefono_complete']);
                    $contExtension = $personalTelefonos[$t]['extension'] != '' ? $JwtAuth->encriptar($personalTelefonos[$t]['extension']) : NULL;
                    $principal = $t == 0 ? TRUE : FALSE;
                    //return response()->json(['message' => $personalTelefonos[$t]["etiqueta"],'code' => 200,'status' => 'error']);
                    $insert_contacto_telefonos = DB::table('sos_personas_telefonos')
                    ->insert(array(
                      "token_telefono" => Str::uuid()->toString(),
                      "contacto_cliente_prov" => $id_contacto_main_in_egr,
                      //"icono" => $personalTelefonos[$t]["icon"],	
                      "etiqueta" => $personalTelefonos[$t]["etiqueta"],
                      "cod_pais" => 52,
                      "telefono" => $contTelefono,
                      "principal" => $principal,
                      "extension" => $contExtension,
                      "status_telefono" => TRUE,
                      "fecha_delete_tel" => NULL,
                    ));
                    
                    if (!$insert_contacto_telefonos) {
                      $dataMensaje = array(
                        "status" => "error",
                        "code" => 200,
                        "message" => "No se pudieron registrar los teléfonos de contacto para $name_cliente."
                      );
                      throw new \Exception("No se pudieron registrar los teléfonos de contacto para $name_cliente.");
                    }
                    ++$cont_list_phone;
                  }
                }

                $personalEmails = $listaContactoPersonal[$i]['emails'];
                $cont_list_mails = 0;
                if (count($personalEmails) != 0) {
                  for ($m = 0; $m < count($personalEmails); $m++) {
                    $correo = $personalEmails[$m]["email"];
                    $contEmail = $JwtAuth->encriptar($correo);
                    $insert_contacto_emails = DB::table('sos_personas_correos')
                    ->insert(array(
                      "token_correo" => Str::uuid()->toString(),
                      "contacto_cliente_prov" => $id_contacto_main_in_egr,
                      "correo" => $contEmail,
                      "status_correo" => TRUE,
                      "fecha_delete_correo" => NULL,
                    ));
                    if (!$insert_contacto_emails) {
                      $dataMensaje = array(
                        "status" => "error",
                        "code" => 200,
                        "message" => "No se pudieron registrar los emails de contacto para $name_cliente."
                      );
                      throw new \Exception("No se pudieron registrar los emails de contacto para $name_cliente.");
                    }
                    ++$cont_list_mails;
                  }
                }

                if ($cont_list_phone > 0 || $cont_list_mails > 0) {
                  ++$contadorInsertContacto;
                }
              }
            }

            $data_moneda_decimales = $JwtAuth->getMonedaAPI($data_moneda_code);
            $cred_registrado = DB::table("in_egr_creditos")
            ->insert(array(
              "token_creditos" => Str::uuid()->toString(),
              "cliente" => $selectClientCat,
              "aceptacredito" => $creditoAsignado == 'true' ? TRUE : FALSE,
              "moneda_code" => $creditoAsignado == 'true' ? $data_moneda_code : NULL,
              "moneda_decimales" => $creditoAsignado == 'true' ? $data_moneda_decimales : NULL,
              "limite" => $creditoAsignado == 'true' ? $txtlimiteCredito : NULL,
              "dias" => $creditoAsignado == 'true' ? $txtdiasCobroCredit : NULL,
              "comienza" => $creditoAsignado == 'true' ? $comienzaCobroClient : NULL,
            ));
            if (!$cred_registrado) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "Datos crediticios de este cliente no fueron guardados debido a problemas internos, comuniquese a soporte para más información."
              );
              throw new \Exception("Datos crediticios de este cliente no fueron guardados debido a problemas internos, comuniquese a soporte para más información.");
            }

            //return response()->json(["message" => "prueba25","code" => 200,"status" => "error"]);
            //return response()->json(["message" => "prueba26","code" => 200,"status" => "error"]);
            $filepath = $vEmp->root_tkn . "/0001-cpc/catalogos/clientes/$folio_client-$fechaAlta/";
            //return response()->json(["message" => "prueba27","code" => 200,"status" => "error"]);
            if (!file_exists(storage_path("/root/" . $filepath))) {
              Storage::disk("root")->makeDirectory($filepath, 0777, true, true);
            }
            if ($request->hasFile('docSituacionFiscal') && $request->file('docSituacionFiscal')->isValid()) {
              $docSitFiscFile = $request->file('docSituacionFiscal');
              $namesitfiscal = $fechaAlta . '-' . $docSitFiscFile->getClientOriginalName();
              $typesitfiscal = $JwtAuth->getExtensionDoc($docSitFiscFile->getClientMimeType());

              $tkn_doc_sitfiscal = Str::uuid()->toString();
              $JwtAuth->registraDocsCliente($selectClientCat, $tkn_doc_sitfiscal, "fcsf", $namesitfiscal, $typesitfiscal);
              Storage::putFileAs("/public/root/" . $filepath, $docSitFiscFile, $namesitfiscal);
            }

            if ($request->hasFile('docCumplimientoObFiscales') && $request->file('docCumplimientoObFiscales')->isValid()) {
              $docObligFiscFile = $request->file('docCumplimientoObFiscales');
              $namecumplimiento = $fechaAlta . '-' . $docObligFiscFile->getClientOriginalName();
              $typecumplimiento = $JwtAuth->getExtensionDoc($docObligFiscFile->getClientMimeType());

              $tkn_doc_cumplimiento = Str::uuid()->toString();
              $JwtAuth->registraDocsCliente($selectClientCat, $tkn_doc_cumplimiento, "cuof", $namecumplimiento, $typecumplimiento);
              Storage::putFileAs("/public/root/" . $filepath, $docObligFiscFile, $namecumplimiento);
            }

            if ($request->hasFile('docContratos') && $request->file('docContratos')->isValid()) {
              $docContratFile = $request->file('docContratos');
              $namecontrato = $fechaAlta . '-' . $docContratFile->getClientOriginalName();
              $typecontrato = $JwtAuth->getExtensionDoc($docContratFile->getClientMimeType());

              $tkn_doc_contrato = Str::uuid()->toString();
              $JwtAuth->registraDocsCliente($selectClientCat, $tkn_doc_contrato, "fcnt", $namecontrato, $typecontrato);
              Storage::putFileAs("/public/root/" . $filepath, $docContratFile, $namecontrato);
            }

            if ($request->hasFile('docEstadoCuenta') && $request->file('docEstadoCuenta')->isValid()) {
              $docEstadoCuentaFile = $request->file('docEstadoCuenta');
              $nameEstadoCuenta = $fechaAlta . '-' . $docEstadoCuentaFile->getClientOriginalName();
              $typeEstadoCuenta = $JwtAuth->getExtensionDoc($docEstadoCuentaFile->getClientMimeType());

              $tkn_doc_est_cuenta = Str::uuid()->toString();
              $JwtAuth->registraDocsCliente($selectClientCat, $tkn_doc_est_cuenta, "pecu", $nameEstadoCuenta, $typeEstadoCuenta);
              Storage::putFileAs("/public/root/" . $filepath, $docEstadoCuentaFile, $nameEstadoCuenta);
            }

            if (isset($_FILES['files_anexos']) && !empty($_FILES['files_anexos'])) {
              $anexo_archivos = $_FILES["files_anexos"];
              $anexo_archivos_strings = json_decode(json_encode($_FILES["files_anexos"]["name"]));
              if (count($anexo_archivos_strings) > 0) {
                for ($i = 0; $i < count($anexo_archivos_strings); $i++) {
                  $docAnexo_temporal = $anexo_archivos["tmp_name"][$i];
                  $docAnexo_name = "anexos/" . $anexo_archivos["name"][$i];
                  $docAnexo_type = $JwtAuth->getExtensionDoc($anexo_archivos["type"][$i]);
                  $docAnexo_tknn = Str::uuid()->toString();
                  $JwtAuth->registraDocsCliente($selectClientCat, $docAnexo_tknn, "anex", $docAnexo_name, $docAnexo_type);
                  Storage::putFileAs("/public/root/" . $filepath, $docAnexo_temporal, $docAnexo_name);
                }
              }
            }

            //return response()->json(["message" => "prueba31","code" => 200,"status" => "error"]);
            QRCode::text($tokenClient)->setOutfile(Storage::path("public/root/" . $filepath . $folio_client . " - " . $fechaAlta . "-QRCode.png"))->png();
            //$cumplimiento;
            //$formaPagoClabeInterbank;
            //return response()->json(["message" => "prueba32","code" => 200,"status" => "error"]);
            $JwtAuth->insertBitacoraActividad(
              "egresos",
              "catalogos",
              "clientes",
              $folio_client,
              "registro en el catalogo de clientes",
              $empresa,
              $usuario
            );
            //return response()->json(["message" => "prueba33","code" => 200,"status" => "error"]);
            if (count($folioSistema) == 0) {
              $insertSistema = DB::table("sos_last_folders")
                ->insert(array(
                  "ing_clientes" => TRUE,
                  "folder" => 1,
                  "post_folder" => $post_folio,
                  "empresa" => $vEmp->id,
                ));
            } else {
              $regFolder = DB::table("sos_last_folders AS last")
                ->join("main_empresas AS emp", "last.empresa", "=", "emp.id")
                ->where([
                  'last.ing_clientes' => TRUE,
                  'emp.empresa_token' => $empresa,
                ])
                ->limit(1)->update(
                  array(
                    'last.folder' => $folio_nuevo,
                    'last.post_folder' => $post_folio,
                  )
                );
            }
            
            DB::commit();
            //return response()->json(["message" => "prueba34","code" => 200,"status" => "error"]);
            $dataMensaje = array(
              "status" => 'success',
              "code" => 200,
              "message" => "Cliente registrado satisfactoriamente con el folio $folio_client y cuenta contable $cuenta_clave_registrada"
            );
          } catch (\Exception $e) {
            DB::rollBack();
            //Log::error('Error en carga/conciliación CFDI: ' . $e->getMessage());
      
            $dataMensaje = array(
              'status' => 'error',
              'code' => 500,
              'message' => 'Error al procesar el lote en el servidor.' . $e->getMessage(),
              'line' => $e->getLine()
            );
          }
        } else {
          $dataMensaje = array(
            'status' => 'error',
            'code' => 200,
            'message' => 'ya existe un cliente con esta información'
          );
        }
      } else {
        $mensaje_error_main = '';
        if (!$permisosCreacion) {$mensaje_error_main = 'No tiene permisos para registrar esta compra';}
        if (!$vEmp) {$mensaje_error_main = 'La empresa seleccionada es invalida';}
        $dataMensaje = array('status' => 'error','code' => 200,'message' => $mensaje_error_main);
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }
}

te paso la función que uso para el registro del cliente

Tu función registrarClienteMX ya genera el PNG del QR con $tokenClient dentro de la transacción (QRCode::text($tokenClient)->setOutfile(...)->png()), pero hay varios puntos críticos en el flujo actual que conviene corregir antes de depender de ese QR para auditoría o validación
.   
registrarClienteMX.txt
Problemas críticos que detecté en registrarClienteMX

    Validación que no corta el flujo ($validate->fails()): Cuando falla \Validator::make(...), solo armas $dataMensaje y no haces return ni else, por lo que el código sigue ejecutándose y al final revienta o devuelve un error confuso
    .

    Bloque de crédito que siempre sobreescribe $dataMensaje: En if ($creditoAsignado == 'true'), al final asignas $dataMensaje = array("status" => "error", ...) aunque no haya habido error, pisando el éxito o validaciones previas
    .

    Duplicado de nombre_extendido encriptado: En $clienteExiste, comparas LOWER(client.nombre_extendido) = ? contra $sql_cliente (que ya pasó por $JwtAuth->encriptar(...)); si tu cifrado usa IV aleatorio (como AES-256-CBC), esa comparación nunca hará match exacto
    .

    QR acoplado a archivo y ruta inconsistente: El QR se genera con $tokenClient plano y se escribe en Storage::path("public/root/" . $filepath . ...) mientras arriba creas directorios con Storage::disk("root")
    . Además, si el catch hace DB::rollBack(), el archivo .png ya escrito en disco no se borra (queda huérfano).

    Seguridad del QR y referencia en BD: Meter solo $tokenClient en el QR no incluye versión ni firma HMAC, y en ingr_catalogo_clientes no veo una columna dedicada para el qr_hash / qr_version o qr_path (si decides conservar referencia del archivo)
    .

registrarClienteMX.txt
Ajustes recomendados para el QR en tu función

    Payload firmado (manteniendo el UUID del cliente): Construye un string con versión y HMAC (ej. SOS|v1|CLI|{$tokenClient}|{$sig}) en vez de solo $tokenClient
    .   
    registrarClienteMX.txt

    Guardar metadatos mínimos en ingr_catalogo_clientes (o tabla clientes_qr):

        token_cat_clientes (ya existe)
           
        registrarClienteMX.txt

        qr_version (1)

        qr_payload_hash (hash('sha256', $payload))

        qr_storage_path (opcional, solo si necesitas descargar/auditar el PNG exacto del alta)

    Limpieza en catch / generación diferida: Si escribes el PNG dentro de la transacción, guarda la ruta en una variable y, si ocurre una excepción, elimina el archivo en el catch (o genera el QR en un job/endpoint bajo demanda leyendo token_cat_clientes).

Ejemplo puntual del bloque QR (reemplazando la línea actual)
PHP

$qrSecret = config('services.qr.secret', config('app.key'));
$qrVersion = 'v1';
$qrSig = substr(hash_hmac('sha256', "{$qrVersion}|CLI|{$tokenClient}", $qrSecret), 0, 16);
$qrPayload = "SOS|{$qrVersion}|CLI|{$tokenClient}|{$qrSig}";

$qrRelativePath = $filepath . $folio_client . '-' . $fechaAlta . '-QRCode.png';
$qrFullPath = Storage::disk('root')->path($qrRelativePath);

QRCode::text($qrPayload)->setOutfile($qrFullPath)->png();

(Asegúrate de que Storage::disk('root') apunte a la misma raíz que usas al leerlo, y si actualizas ingr_catalogo_clientes, guarda qr_version y qr_payload_hash junto con el registro.)

Muéstrame cómo validar ese QR firmado desde el endpoint de Laravel para el checador o clientes.

Para validar el QR firmado con el formato SOS|v1|CLI|<uuid>|<hmac_corto> en Laravel (alineado con tu esquema de ingr_catalogo_clientes y DB::table con bloqueo de concurrencia), conviene centralizar la verificación en un servicio o Action y exponer un endpoint que resuelva tanto el flujo de clientes como el flujo de checador/acceso.
1. Configuración (config/services.php y .env)

Usa una clave dedicada para QR (si no existe, cae a app.key):
PHP

// config/services.php
'qr' => [
    'secret' => env('QR_SIGNING_SECRET'),
],

2. Servicio de firma y verificación (app/Services/QrPayloadService.php)

Mantiene el formato de 5 segmentos, valida Str::isUuid() y compara firmas con hash_equals() para evitar ataques de temporización:
PHP

<?php

namespace App\Services;

use Illuminate\Support\Str;

class QrPayloadService
{
    public function build(string $type, string $uuid): string
    {
        $sig = $this->sign($type, $uuid);

        return "SOS|v1|{$type}|{$uuid}|{$sig}";
    }

    /**
     * @return array{type: string, uuid: string, payload_hash: string}|null
     */
    public function verify(string $payload): ?array
    {
        $parts = explode('|', trim($payload));
        if (count($parts) !== 5 || $parts[0] !== 'SOS' || $parts[1] !== 'v1') {
            return null;
        }

        [, , $type, $uuid, $sig] = $parts;

        if (!in_array($type, ['CLI', 'EMP'], true) || !Str::isUuid($uuid)) {
            return null;
        }

        $expected = $this->sign($type, $uuid);
        if (!hash_equals($expected, $sig)) {
            return null;
        }

        return [
            'type' => $type,
            'uuid' => $uuid,
            'payload_hash' => hash('sha256', $payload),
        ];
    }

    private function sign(string $type, string $uuid): string
    {
        $secret = config('services.qr.secret') ?: config('app.key');

        return substr(hash_hmac('sha256', "v1|{$type}|{$uuid}", $secret), 0, 16);
    }
}

3. Controlador del endpoint (app/Http/Controllers/QrVerificationController.php)

Resuelve la empresa activa desde el contexto (malchut_ctx / user_auth como en registrarClienteMX
), valida el cliente en ingr_catalogo_clientes con lockForUpdate() dentro de una transacción y registra la auditoría en bitácora (por ejemplo bitacora_qr_accesos con timestamp Unix):   
registrarClienteMX.txt
PHP

<?php

namespace App\Http\Controllers;

use App\Services\QrPayloadService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class QrVerificationController extends Controller
{
    public function verify(Request $request, QrPayloadService $qrService): JsonResponse
    {
        $empresaToken = $request->get('malchut_ctx')->malchut_hotam ?? null;
        $usuarioToken = $request->get('user_auth')->keter_davidic ?? null;

        if (!$empresaToken) {
            return response()->json([
                'status' => 'error',
                'message' => 'Usuario no autenticado, debe seleccionar una empresa',
            ], 428);
        }

        if (!$usuarioToken) {
            return response()->json([
                'status' => 'error',
                'message' => 'Usuario no autenticado',
            ], 401);
        }

        $validated = $request->validate([
            'payload' => ['required', 'string', 'max:255'],
            'contexto' => ['required', 'in:cliente,checador'],
            'evento' => ['nullable', 'in:entrada,salida,consulta'],
        ]);

        $parsed = $qrService->verify($validated['payload']);
        if (!$parsed) {
            return response()->json([
                'status' => 'error',
                'code' => 'QR_INVALID_OR_TAMPERED',
                'message' => 'El código QR no es válido o fue alterado.',
            ], 422);
        }

        $now = time();

        try {
            $resultado = DB::transaction(function () use ($empresaToken, $usuarioToken, $validated, $parsed, $request, $now) {
                $empresaId = DB::table('main_empresas')
                    ->where('empresa_token', $empresaToken)
                    ->value('id');

                if (!$empresaId) {
                    return ['ok' => false, 'http' => 404, 'message' => 'Empresa no encontrada.'];
                }

                // Flujo principal para clientes (token_cat_clientes en ingr_catalogo_clientes)
                $cliente = DB::table('ingr_catalogo_clientes as cli')
                    ->join('sos_personas as per', 'cli.cliente', '=', 'per.id')
                    ->where('cli.token_cat_clientes', $parsed['uuid'])
                    ->where('cli.administrador', $empresaId)
                    ->lockForUpdate()
                    ->select(
                        'cli.id',
                        'cli.token_cat_clientes',
                        'cli.folio',
                        'cli.post_folio',
                        'cli.status',
                        'cli.authorized',
                        'per.rfc_generico'
                    )
                    ->first();

                $estadoValidacion = 'VALIDO';
                if (!$cliente) {
                    $estadoValidacion = 'NO_ENCONTRADO';
                } elseif (!(bool) $cliente->status) {
                    $estadoValidacion = 'INACTIVO';
                } elseif (!(bool) $cliente->authorized) {
                    $estadoValidacion = 'NO_AUTORIZADO';
                }

                // Auditoría de lectura (no expone datos sensibles en el QR)
                DB::table('bitacora_qr_accesos')->insert([
                    'empresa_id' => $empresaId,
                    'usuario_token' => $usuarioToken,
                    'contexto' => $validated['contexto'],
                    'evento' => $validated['evento'] ?? 'consulta',
                    'entidad_tipo' => $parsed['type'],
                    'entidad_uuid' => $parsed['uuid'],
                    'payload_hash' => $parsed['payload_hash'],
                    'resultado' => $estadoValidacion,
                    'ip' => $request->ip(),
                    'user_agent' => substr((string) $request->userAgent(), 0, 255),
                    'creado_en' => $now,
                ]);

                if ($estadoValidacion !== 'VALIDO') {
                    return [
                        'ok' => false,
                        'http' => 409,
                        'code' => $estadoValidacion,
                        'message' => "QR rechazado por estado: {$estadoValidacion}.",
                    ];
                }

                // Si el contexto es checador/acceso, aquí registras el movimiento de asistencia/visita
                if ($validated['contexto'] === 'checador') {
                    DB::table('checador_registros_qr')->insert([
                        'empresa_id' => $empresaId,
                        'cliente_id' => $cliente->id,
                        'evento' => $validated['evento'] ?? 'entrada',
                        'payload_hash' => $parsed['payload_hash'],
                        'registrado_en' => $now,
                    ]);
                }

                return [
                    'ok' => true,
                    'http' => 200,
                    'data' => [
                        'cliente_id' => $cliente->id,
                        'token_cat_clientes' => $cliente->token_cat_clientes,
                        'folio' => $cliente->folio,
                        'post_folio' => $cliente->post_folio,
                        'contexto' => $validated['contexto'],
                        'verificado_en' => $now,
                    ],
                ];
            });

            if (!$resultado['ok']) {
                return response()->json([
                    'status' => 'error',
                    'code' => $resultado['code'] ?? 'QR_REJECTED',
                    'message' => $resultado['message'],
                ], $resultado['http']);
            }

            return response()->json([
                'status' => 'success',
                'message' => 'QR validado correctamente.',
                'data' => $resultado['data'],
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Error al validar el código QR.',
            ], 500);
        }
    }
}

4. Ruta (routes/api.php)
PHP

Route::post('/qr/verificar', [QrVerificationController::class, 'verify'])
    ->middleware(['auth.jwt', 'malchut.ctx']); // ajusta a tus middlewares reales

Verificación rápida del endpoint

    Firma alterada: Cambia un carácter del <hmac_corto> en payload; debe responder 422 con QR_INVALID_OR_TAMPERED y no insertar en checador_registros_qr.

    Cliente de otra empresa: Envía un UUID válido perteneciente a otro administrador; debe responder 409 con NO_ENCONTRADO y dejar registro en bitacora_qr_accesos.

    Doble escaneo rápido: Dispara dos peticiones concurrentes con contexto: "checador"; lockForUpdate() serializa la lectura y evita estados inconsistentes.

¿Qué ajuste necesitas para integrarlo a tu flujo actual? 