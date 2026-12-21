<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use App\Models\ProveedoresModelo;
use App\Services\UserConfigService;
use App\Services\ConfigServiceEgresos;
use Illuminate\Support\Str;

class EGRE_ProveedoresMXController extends Controller{
  protected $userConfigService;
  protected $configServiceEgresos;
  
  public function __construct(UserConfigService $userConfigService,ConfigServiceEgresos $configServiceEgresos) {
    $this->userConfigService = $userConfigService;
    $this->configServiceEgresos = $configServiceEgresos;
  }
  
  public function buscaExistenciaProveedorMX(Request $request){
    $empresa = $request->get('malchut_ctx')->malchut_hotam;
    $usuario = $request->get('user_auth')->keter_davidic;

    if (!$empresa) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado, debe seleccionar una empresa'], 428);
    }

    if (!$usuario) {
      return response()->json(['status' => 'error','message' => 'Usuario no autenticado'], 401);
    }

    $validate = \Validator::make($request->all(),[
      'radioProv' => 'required|string',
      'subtipoProv' => 'required|string',
      'rfc_generico' => 'required|string',
      'prov_rfc' => 'nullable|string',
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
      $paramradioProv = $request->input('radioProv');
      $subtipoProv = $request->input('subtipoProv');
      $paramNombreProv = strtolower($request->input('nombre'));
      $paramProvRfcGenerico = strtolower($request->input('rfc_generico'));
      $paramProvRfc = strtolower($request->input('prov_rfc'));
      
      if ($empresa == "") {
        $empresa = "bkdERG1KRUF2Ui9IdnNTUkcxSXJQNytmbHlFclQwc2RXMWw0SGlvWndSTnp3N3NYNUJGUlVQVFNscTUrYnVROG4zQW96UDlEWnJMWUR0MU1RNklxa0I5M0pqOW8xanhaZFM3b3E3Q29ROWFiR0tSZm4vb2psbkx0REZwNzNlQk9jVUNxWjM1Wnp6c3FOa0t6STNUcUFnRTI4dkdMNVNGclNSQmpqeVRRTUc5VlgyWVFhMzZxQWF0QlpLMWgxem5BZ1ZkV0ovYVMrL0kvYjRIWlV6WElZdlNGbUdxdEFhdUtqdjlmbkFxcG1qcXVsK05BQVBHNytPaG9nQ2RCazA2US9zV0hBa2JLTnVXK0poWUhsU1JpYlE9PTo6MTIzNDU2NzgxMjM0NTY3OA==";
      } else {
        $empresa = $empresa;
      }

      $OKTipoProv = isset($paramradioProv) && !empty($paramradioProv) && preg_match($JwtAuth->filtroRfc(), $paramradioProv);
      $OKRfcGenerico = isset($paramProvRfcGenerico) && !empty($paramProvRfcGenerico) && preg_match($JwtAuth->filtroRfc(), $paramProvRfcGenerico);
      $OKNombreProv = isset($paramNombreProv) && !empty($paramNombreProv) && preg_match($JwtAuth->filtroAlfabetico(), $paramNombreProv);
      if ($OKTipoProv && $OKRfcGenerico && $OKNombreProv) {
        $vEmp = DB::table("main_empresas")->where('empresa_token',$empresa)->first();

        $arrayProveedores = array();
        $listaProveedores = ProveedoresModelo::join("sos_personas AS prov", "eegr_catalogo_proveedores.proveedor", "prov.id")
        ->join("teci_pais AS ps", "prov.nacionalidad", "ps.id")
        //->join("main_empresas AS emp", "eegr_catalogo_proveedores.administrador", "=", "emp.id")
        ->where(['eegr_catalogo_proveedores.administrador' => $vEmp->id, 'eegr_catalogo_proveedores.status' => true])
        ->get();

        $invalidName = '';

        foreach ($listaProveedores as $resListProv) {
          $rfc_prov = '';
          $nombreProv = strtolower($JwtAuth->desencriptar($resListProv->nombre_extendido));

          $rfc_generico = strtolower($resListProv->rfc_generico);

          if ($resListProv->rfc != NULL) $rfc_prov = strtolower($JwtAuth->desencriptar($resListProv->rfc));

          $row_prov = array(
            "nombre_prov" => $nombreProv,
            "rfc_generico" => $rfc_generico,
            "rfc_prov" => $rfc_prov,
          );
          $arrayProveedores[] = $row_prov;
        }
        $search_by_nombre = array_column($arrayProveedores, "nombre_prov");
        $search_by_rfc_generico = array_column($arrayProveedores, "rfc_generico");
        $search_by_rfc_prov = array_column($arrayProveedores, "rfc_prov");
        
        $esPF = ($subtipoProv === 'provFisica');
        //cuenta contable nativa
        $cCon2Nivel = $esPF ? "2000-001-0000" : "2000-005-0000";
        $prefijoClave = $esPF ? "2000-001-" : "2000-005-";
        $bd_c_contable = DB::table("cont_cuentas_contables_catalogo")->where("cuenta_clave",$cCon2Nivel)->first();
        $maxAuxiliar = DB::table('cont_cuentas_contables_auxiliares_acumulados')
        ->where([
          "tipo_acumulado" => "proveedor",
          "empresa" => $vEmp->id,
          "nivel_uno_id" => $bd_c_contable->nivel_uno_id,
          "nivel_dos_id" => $bd_c_contable->id,
        ])
        ->lockForUpdate()->max('consecutivo_auxiliar');
        $folioAuxiliar = $maxAuxiliar ? $maxAuxiliar + 1 : 1;
        $cuenta_clave_consecutivo = $JwtAuth->generar($folioAuxiliar);
        $cuenta_clave_preliminar = $prefijoClave.$cuenta_clave_consecutivo;
        
        //cuenta contable de anticipos 
        $segNivelAnt = $esPF ? "1990-001-0000" : "1990-005-0000";
        $prefijoAntClave = $esPF ? "1990-001-" : "1990-005-";
        $bd_c_ant_cont = DB::table("cont_cuentas_contables_catalogo")->where("cuenta_clave",$segNivelAnt)->first();
        $maxAntAuxiliar = DB::table('cont_cuentas_contables_auxiliares_acumulados')
        ->where([
          "tipo_acumulado" => "prov_anticipos",
          "empresa" => $vEmp->id,
          "nivel_uno_id" => $bd_c_ant_cont->nivel_uno_id,
          "nivel_dos_id" => $bd_c_ant_cont->id,
        ])
        ->lockForUpdate()->max('consecutivo_auxiliar');
        $folioAntAuxiliar = $maxAntAuxiliar ? $maxAntAuxiliar + 1 : 1;
        $cclave_ant_consecutivo = $JwtAuth->generar($folioAntAuxiliar);
        $cclave_prelim_ant = $prefijoAntClave.$cclave_ant_consecutivo;

        if (array_search($paramProvRfc, $search_by_rfc_prov) == "") {
          $dataMensaje = array(
            'status' => 'success',
            'code' => 200,
            'message' => 'El proveedor con el nombre ' . strtoupper($paramNombreProv) . ' no ha sido registrado',
            'cuenta_clave_preliminar' => $cuenta_clave_preliminar,
            'cuenta_clave_anticipos' => $cclave_prelim_ant
          );
        } else {
          $invalidName = $arrayProveedores[array_search($paramProvRfc, array_column($arrayProveedores, "rfc_prov"))]["nombre_prov"];
          $dataMensaje = array(
            'status' => 'error',
            'code' => 200,
            'message' => 'El proveedor verificado ya ha sido registrado con nombre ' . strtoupper($invalidName)
          );
          return response()->json($dataMensaje, $dataMensaje['code']);
        }

        if (array_search($paramNombreProv, $search_by_nombre) == "") {
          $dataMensaje = array(
            'status' => 'success',
            'code' => 200,
            'message' => 'El proveedor con el nombre ' . strtoupper($paramNombreProv) . ' no ha sido registrado',
            'cuenta_clave_preliminar' => $cuenta_clave_preliminar,
            'cuenta_clave_anticipos' => $cclave_prelim_ant
          );
        } else {
          $invalidRfc = $arrayProveedores[array_search($paramNombreProv, array_column($arrayProveedores, "nombre_prov"))]["rfc_prov"];
          $dataMensaje = array(
            'status' => 'error',
            'code' => 200,
            'message' => 'El proveedor verificado ya ha sido registrado con rfc ' . strtoupper($invalidRfc)
          );
          return response()->json($dataMensaje, $dataMensaje['code']);
        }
      } else {
        $dataMensaje = array('status' => 'error', 'code' => 200, 'message' => 'Nombre ó rfc generico del proveedor son incorrectos');
      }
    }
    return response()->json($dataMensaje, $dataMensaje['code']);
  }

  public function registraProveedorMX(Request $request){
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
      'prov_rfc' => 'nullable|string',
      'radioProv' => 'required|string',
      'subtipoProv' => 'required|string',
      'name_prov' => 'required|string',
      'habilitado_para_reembolsos' => 'required|string',
      'email_para_reembolsos' => 'nullable|string',
      'info_comparativa' => 'nullable|string',
      'comercial_nombre' => 'nullable|string',
      'curp' => 'nullable|string',
      'sitio_web' => 'nullable|string',
      'tknRegimenFiscal' => 'nullable|string',
      'decideinfocontacto' => 'required|string',
      'arrayContactoPersonal' => 'nullable|json',
      'tiene_docs_fiscales' => 'required|string',
      'valnoCargaDocsFiscalesRazon' => 'nullable|string',
      'aceptaCredito' => 'required|string',
      'data_moneda_code' => 'nullable|string',
      'txtlimiteCredito' => 'nullable|string',
      'txtdiaspagoCredit' => 'nullable|numeric',
      'selectComienzaPagoProv' => 'nullable|string',
      'decideformapago' => 'nullable|string',
      'formaPagoAltaProv' => 'nullable|string', //"token_forma_pago" => "string",
      'tipoReferenciaPago' => 'nullable|string',
      'clabeIntBanc' => 'nullable|string',
      'receptFactura' => 'nullable|string',
      'classRecibeArtPago' => 'nullable|string',
      'dipomex_cod_postal_estado' => 'nullable|string',
      'dipomex_cod_postal_municipio' => 'nullable|string',
      'dipomex_cod_postal_cp' => 'nullable|string',
      'dipomex_cod_postal_colonia_vinculada' => 'nullable|string',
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
      $prov_rfc = $request->input('prov_rfc');
      $radioProv = $request->input('radioProv');
      $subtipoProv = $request->input('subtipoProv');
      $name_prov = $request->input('name_prov');
      $habilitado_para_reembolsos = $request->input('habilitado_para_reembolsos');
      $email_para_reembolsos = $request->input('email_para_reembolsos');
      $info_comparativa = $request->input('info_comparativa');
      $comercial_nombre = $request->input('comercial_nombre');
      $curp = $request->input('curp');
      $sitio_web = $request->input('sitio_web');
      $tknRegimenFiscal = $request->input('tknRegimenFiscal');

      $decideinfocontacto = $request->input('decideinfocontacto');
      $listaContactoPersonal = json_decode($request->input('arrayContactoPersonal'), true);
      $tiene_docs_fiscales = $request->input('tiene_docs_fiscales');
      $valnoCargaDocsFiscalesRazon = $request->input('valnoCargaDocsFiscalesRazon');
      $aceptaCredito = $request->input('aceptaCredito');
      $data_moneda_code = $request->input('data_moneda_code');
      $txtlimiteCredito = $request->input('txtlimiteCredito');
      $txtdiaspagoCredit = $request->input('txtdiaspagoCredit');
      $comienzaPagoProv = $request->input('selectComienzaPagoProv');
      $decideformapago = $request->input('decideformapago');
      $token_forma_pago = $request->input('formaPagoAltaProv'); //"token_forma_pago" => "string",
      $tipoReferenciaPago = $request->input('tipoReferenciaPago');
      $clabeIntBanc = $request->input('clabeIntBanc');
      $receptFactura = $request->input('receptFactura');
      $classRecibeArtPago = $request->input('classRecibeArtPago');
      $dipomex_cod_postal_estado = $request->input('dipomex_cod_postal_estado');
      $dipomex_cod_postal_municipio = $request->input('dipomex_cod_postal_municipio');
      $dipomex_cod_postal_cp = $request->input('dipomex_cod_postal_cp');
      $dipomex_cod_postal_colonia_vinculada = $request->input('dipomex_cod_postal_colonia_vinculada');
      $listnewdireccionNac = $request->input('listnewdireccionNac');

      $permisosCreacion = $this->configServiceEgresos->permisosCreacionEgresos($empresa,$usuario);
      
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
        $folio_prov = NULL;

        $folioSistema = DB::select("SELECT fold.folder+1 AS folio,post_folder FROM sos_last_folders AS fold JOIN main_empresas AS emp 
          JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users WHERE fold.egr_proveedores = TRUE AND fold.empresa = emp.id 
          AND emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ?",
          [$empresa, $usuario]
        );

        if ($userAutorizado) {
          $post_folio_db = DB::select(
            "SELECT post_folio FROM eegr_catalogo_proveedores WHERE id = (SELECT Max(catprov.id) FROM eegr_catalogo_proveedores AS catprov 
            JOIN main_empresas AS emp JOIN main_empresa_usuario AS empuser JOIN teci_usuarios_catalogo AS users WHERE catprov.administrador = emp.id 
            AND emp.empresa_token = ? AND emp.id = empuser.empresa AND empuser.usuario = users.id AND users.usuario_token = ?)",
            [$empresa, $usuario]
          );

          $folio_nuevo = count($folioSistema) != 1 || $folioSistema[0]->folio == 1000000000 ? 1 : $folioSistema[0]->folio;
          $post_folio = count($folioSistema) != 1 || (count($folioSistema) == 1 && $folioSistema[0]->folio != 1000000000) ? NULL : $JwtAuth->generarPostFolio($post_folio_db[0]->post_folio);
          $folio_prov = $post_folio == NULL ? 'PRV-' . $JwtAuth->generarFolio($folio_nuevo) : 'PRV-' . $JwtAuth->generarFolio($folio_nuevo) . '-' . $post_folio;
          $autorizacion_fecha = time();
        } else {
          $folioSistemaTemp = DB::select("SELECT temp_folio FROM eegr_catalogo_proveedores WHERE temp_folio IS NOT NULL AND administrador = (SELECT id FROM main_empresas WHERE empresa_token = ?)", [$empresa]);
          if (count($folioSistemaTemp) > 0) {
            $queryFolioTmpPrv = DB::select("SELECT temp_folio+1 AS temp_folio FROM eegr_catalogo_proveedores 
              WHERE id = (SELECT Max(catprov.id) FROM eegr_catalogo_proveedores AS catprov 
              JOIN main_empresas AS emp WHERE temp_folio IS NOT NULL AND catprov.administrador = emp.id 
              AND emp.empresa_token = ?)", [$empresa]);

            foreach ($queryFolioTmpPrv as $vTemp) {
              $folio_temporal = $vTemp->temp_folio;
            }
          } else {
            $folio_temporal = 1;
          }
          $folio_prov = 'PROV-TEMP-' . $JwtAuth->generarFolio($folio_temporal);
        }

        $fechaAlta = time();

        if ($prov_rfc != "") {
          if (isset($prov_rfc) && isset($prov_rfc) && preg_match($JwtAuth->filtroRfc(), $prov_rfc)) {
            $rfc_prov = $JwtAuth->encriptar(strtoupper($prov_rfc));
          } else {
            $dataMensaje = array(
              'status' => 'error',
              'code' => 200,
              'message' => 'error al registrar rfc del proveedor'
            );
          }
        } else {
          $rfc_prov = NULL;
        }

        $sql_proveedor = NULL;
        $comercial_nombre_txt = NULL;
        $curp_txt = NULL;
        $pais_txt = NULL;
        $sitio_web_txt = NULL;

        if (isset($radioProv) && isset($radioProv) && preg_match($JwtAuth->filtroAlfaNumerico(), $radioProv)) {
          if (isset($name_prov) && !empty($name_prov) && preg_match($JwtAuth->filtroAlfaNumerico(), $name_prov)) {
            $sql_proveedor = $JwtAuth->encriptar($name_prov);
          } else {
            $dataMensaje = array(
              "status" => "error",
              "code" => 200,
              "codeProvGenError" => "nomemp",
              "message" => "Error en nombre de empresa de su proveedor"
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
                'message' => 'Error en nombre comercial de su proveedor'
              );
            }
          } else {
            $comercial_nombre_txt = NULL;
          }

          $pais_txt = '118';
          if (isset($subtipoProv) && isset($subtipoProv) && preg_match($JwtAuth->filtroAlfaNumerico(), $subtipoProv)) {
            if ($subtipoProv == 'provMoral') {
              if (isset($sitio_web) && !empty($sitio_web)) {
                if (preg_match($JwtAuth->filtroUrl(), $sitio_web)) {
                  $sitio_web_txt = $JwtAuth->encriptar($sitio_web);
                } else {
                  $dataMensaje = array(
                    'status' => 'error',
                    'code' => 200,
                    'codeProvGenError' => 'websitio',
                    'message' => 'Error en sitio web de su proveedor'
                  );
                }
              } else {
                $sitio_web_txt = NULL;
              }
            }

            if ($subtipoProv == 'provFisica') {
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
              'status' => 'error',
              'code' => 200,
              'codeProvGenError' => 'clbint',
              'message' => 'Seleccione subtipo de proveedor (persona física o moral)'
            );
          }
        } else {
          $dataMensaje = array(
            'status' => 'error',
            'code' => 200,
            'codeProvGenError' => 'clbint',
            'message' => 'Seleccione tipo de proveedor (nacional)'
          );
        }

        $sql_regimen_fiscal = DB::table("sos_regimen_fiscal")->where("token_regimen_fiscal", $tknRegimenFiscal)->value("id");

        $contadorContacto = 0;
        if ($decideinfocontacto == 'true') {
          for ($i = 0; $i < count($listaContactoPersonal); $i++) {
            $cont_paterno = preg_match($JwtAuth->filtroAlfaNumerico(), $listaContactoPersonal[$i]['paterno']);
            $cont_materno = preg_match($JwtAuth->filtroAlfaNumerico(), $listaContactoPersonal[$i]['materno']);
            $cont_nombre = preg_match($JwtAuth->filtroAlfaNumerico(), $listaContactoPersonal[$i]['nombre']); 
            $cont_area = preg_match($JwtAuth->filtroAlfaNumerico(), $listaContactoPersonal[$i]['area']);
            $cont_cargo = preg_match($JwtAuth->filtroAlfaNumerico(), $listaContactoPersonal[$i]['cargo']);

            if ($cont_paterno && $cont_materno && $cont_nombre && $cont_area && $cont_cargo) {
              if (count($listaContactoPersonal[$i]['emails']) == 0 && count($listaContactoPersonal[$i]['telefonos']) == 0) {
                $contadorContacto++;
              } else {
                $contadorMails = 0;
                $personalEmails = $listaContactoPersonal[$i]['emails'];
                for ($m = 0; $m < count($personalEmails); $m++) {
                  $correo = $personalEmails[$m]["email"];
                  if (preg_match($JwtAuth->filtroMail(), $correo)) {
                    $contadorMails++;
                  } else {
                    $dataMensaje = array(
                      'status' => 'error',
                      'code' => 200,
                      'positionErrorCode' => $m,
                      'message' => 'Error en correo electrónico de personal de contacto'
                    );
                    break;
                  }
                }

                $contadorTelefonos = 0;
                $personalTelefonos = $listaContactoPersonal[$i]['telefonos'];
                for ($t = 0; $t < count($personalTelefonos); $t++) {
                  if (
                    preg_match($JwtAuth->filtroAlfaNumerico(), $personalTelefonos[$t]['etiqueta']) &&
                    preg_match($JwtAuth->filtroNumerico(), $personalTelefonos[$t]['telefono_complete']) &&
                    preg_match($JwtAuth->filtroCpostal(), $personalTelefonos[$t]['extension'])
                  ) {
                    $contadorTelefonos++;
                  } else {
                    $dataMensaje = array(
                      'status' => 'error',
                      'code' => 200,
                      'positionErrorCode' => $m,
                      'message' => 'Error en teléfono de personal de contacto'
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
                  'status' => 'error',
                  'code' => 200,
                  'positionErrorCode' => $i,
                  'message' => 'Error en apellido paterno de personal de contacto'
                );
              }
              if (!$cont_materno) {
                $dataMensaje = array(
                  'status' => 'error',
                  'code' => 200,
                  'positionErrorCode' => $i,
                  'message' => 'Error en apellido materno de personal de contacto'
                );
              }
              if (!$cont_nombre) {
                $dataMensaje = array(
                  'status' => 'error',
                  'code' => 200,
                  'positionErrorCode' => $i,
                  'message' => 'Error en nombre de personal de contacto'
                );
              }
              if (!$cont_area) {
                $dataMensaje = array(
                  'status' => 'error',
                  'code' => 200,
                  'positionErrorCode' => $i,
                  'message' => 'Error en area de trabajo de personal de contacto'
                );
              }
              if (!$cont_cargo) {
                $dataMensaje = array(
                  'status' => 'error',
                  'code' => 200,
                  'positionErrorCode' => $i,
                  'message' => 'Error en cargo de trabajo de personal de contacto'
                );
              }
            }
          }
        }

        if ($aceptaCredito == 'true') {
          if (!isset($data_moneda_code)) {
            $dataMensaje = array(
              'status' => 'error',
              'code' => 200,
              'message' => 'Error en seleccion de moneda'
            );
          }
          if (!preg_match($JwtAuth->filtroCostoPrecio(), $txtlimiteCredito)) {
            $dataMensaje = array(
              'status' => 'error',
              'code' => 200,
              'message' => 'Error en limite de credito'
            );
          }

          if (!preg_match($JwtAuth->filtroNumerico(), $txtdiaspagoCredit)) {
            $dataMensaje = array(
              'status' => 'error',
              'code' => 200,
              'message' => 'Error en seleccion de dias de pago'
            );
          }
          if (!preg_match($JwtAuth->filtroAlfaNumerico(), $comienzaPagoProv)) {
            $dataMensaje = array(
              'status' => 'error',
              'code' => 200,
              'message' => 'Error en seleccion de comienzo de pago'
            );
          }
        }

        $forma_pago_ident = $decideformapago == 'true' ? DB::table("teci_forma_pago")->where("token_formapago", $token_forma_pago)->value("id") : NULL;

        $proveedorExiste = ProveedoresModelo::join("sos_personas AS prov", "eegr_catalogo_proveedores.proveedor", "prov.id")
        ->join("teci_pais AS ps", "prov.nacionalidad", "ps.id")
        ->join("main_empresas AS emp", "eegr_catalogo_proveedores.administrador", "=", "emp.id")
        ->where('emp.empresa_token', $empresa)
        ->where('eegr_catalogo_proveedores.status', TRUE)
        ->where(function ($query) use ($rfc_prov, $sql_proveedor) {
          if ($rfc_prov) {
            $query->orWhere('prov.rfc', $rfc_prov);
          }
          if (!empty($sql_proveedor)) {
            $query->orWhereRaw('LOWER(prov.nombre_extendido) = ?', [strtolower($sql_proveedor)]);
          }
        })->exists();
        
        if (!$proveedorExiste) {
          DB::beginTransaction();
          try {
            $tkn_people_prov = Str::uuid()->toString();
  
            $identProv = DB::table('sos_personas')
            ->insertGetId([
              "token_personas" => $tkn_people_prov,
              "nombre_extendido" => $sql_proveedor,
              "nombre_com" => $comercial_nombre_txt,
              "sitio_web" => $sitio_web_txt,
              "nacionalidad" => $pais_txt,
              "rfc_generico" => $rfc_generico,
              "rfc" => $rfc_prov,
              "curp" => $curp_txt,
            ]);
            if (!$identProv) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "Datos generales de este proveedor no fueron guardados debido a problemas internos, comuniquese a soporte para más información"
              );
              throw new \Exception("Error al guardar la cabecera del descuento.");
            }

            $tokenProv = Str::uuid()->toString();
            $esPF = ($subtipoProv === 'provFisica');
            //cuenta contable nativa
            $cCon2Nivel = $esPF ? "2000-001-0000" : "2000-005-0000";
            $prefijoClave = $esPF ? "2000-001-" : "2000-005-";
            $bd_c_contable = DB::table("cont_cuentas_contables_catalogo")->where("cuenta_clave",$cCon2Nivel)->first();
            
            $maxAuxiliar = DB::table('cont_cuentas_contables_auxiliares_acumulados')
            ->where([
              "tipo_acumulado" => "proveedor",
              "empresa" => $vEmp->id,
              "nivel_uno_id" => $bd_c_contable->nivel_uno_id,
              "nivel_dos_id" => $bd_c_contable->id,
            ])
            ->lockForUpdate()->max('consecutivo_auxiliar');
            $folioAuxiliar = $maxAuxiliar ? $maxAuxiliar + 1 : 1;
            $cuenta_clave_consecutivo = $JwtAuth->generar($folioAuxiliar);
            $cuenta_clave_registrada = $prefijoClave.$cuenta_clave_consecutivo;

            $id_cuenta_contable_prov = DB::table('cont_cuentas_contables_auxiliares_acumulados')
            ->insertGetId([
              'token_cuenta_acumulativa' => Str::uuid()->toString(),
              'nivel_uno_id'             => $bd_c_contable->nivel_uno_id,
              'nivel_dos_id'             => $bd_c_contable->id,
              "tipo_acumulado"           => "proveedor",
              'consecutivo_auxiliar'     => $folioAuxiliar,
              'asses_estado_validacion'  => 'APROBADA',
              'observaciones'            => "cuenta contable para el proveedor con folio $folio_prov",
              'empresa'                  => $vEmp->id,
              'evaluado_por'             => 'ADMIN_SISTEMA'
            ]);
            if (!$id_cuenta_contable_prov) {
              $dataMensaje = array(
                'message' => 'Cuenta contable del proveedor no fue registrada debido a errores internos, intente nuevamente ó comuniquese a soporte.',
                'code' => 200,
                'status' => 'error'
              );
              throw new \Exception("Cuenta contable del proveedor no fue registrada debido a errores internos, intente nuevamente ó comuniquese a soporte.");
            }

            //cuenta contable de anticipos 
            $segNivelAnt = $esPF ? "1990-001-0000" : "1990-005-0000";
            $prefijoAntClave = $esPF ? "1990-001-" : "1990-005-";
            $bd_c_ant_cont = DB::table("cont_cuentas_contables_catalogo")->where("cuenta_clave",$segNivelAnt)->first();
            
            $maxAntAuxiliar = DB::table('cont_cuentas_contables_auxiliares_acumulados')
            ->where([
              "tipo_acumulado" => "prov_anticipos",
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
              "tipo_acumulado"           => "prov_anticipos",
              'consecutivo_auxiliar'     => $folioAntAuxiliar,
              'asses_estado_validacion'  => 'APROBADA',
              'observaciones'            => "cuenta contable de anticipos para el proveedor con folio $folio_prov",
              'empresa'                  => $vEmp->id,
              'evaluado_por'             => 'ADMIN_SISTEMA'
            ]);
            if (!$id_cuenta_contable_anticipos) {
              $dataMensaje = array(
                'message' => 'Cuenta contable de anticipos del proveedor no fue registrada debido a errores internos, intente nuevamente ó comuniquese a soporte.',
                'code' => 200,
                'status' => 'error'
              );
              throw new \Exception("Cuenta contable de anticipos del proveedor no fue registrada debido a errores internos, intente nuevamente ó comuniquese a soporte.");
            }

            
            $creaCatProv = new ProveedoresModelo();
            $creaCatProv->token_cat_proveedores  = $tokenProv;
            $creaCatProv->folio = $folio_nuevo;
            $creaCatProv->post_folio  = $post_folio;
            $creaCatProv->temp_folio  = $folio_temporal;
            $creaCatProv->authorized  = $autorizado;
            $creaCatProv->authorized_fecha  = $autorizacion_fecha;
            $creaCatProv->authorized_by  = $autorizacion_user;
            $creaCatProv->fechaAlta = $fechaAlta;
            $creaCatProv->proveedor = $identProv;
            $creaCatProv->subClase = $subtipoProv == "provMoral" ? "PM" : "PF";
            $creaCatProv->regimen_fiscal = $sql_regimen_fiscal;
            $creaCatProv->habilitado_para_reembolsos = $subtipoProv == "provFisica" && $habilitado_para_reembolsos == 'true' ? TRUE : FALSE;
            $creaCatProv->lista_precios = NULL;
            $creaCatProv->tiene_docs_fiscales = $tiene_docs_fiscales == 'true' ? TRUE : FALSE;
            $creaCatProv->no_cuenta_fiscales = $tiene_docs_fiscales == 'true' ? $valnoCargaDocsFiscalesRazon : NULL;
            $creaCatProv->forma_pago = $forma_pago_ident;
            $creaCatProv->tipo_referencia_pago = $decideformapago == 'true' ? $tipoReferenciaPago : NULL;
            $creaCatProv->clabe_interbancaria = $decideformapago == 'true' ? $clabeIntBanc : NULL;
            $creaCatProv->receptFactura = $receptFactura == 'true' ? TRUE : FALSE;
            $creaCatProv->classRecibeArtPago = $classRecibeArtPago == 'true' ? TRUE : FALSE;
            $creaCatProv->cuenta_contable_homologada = $id_cuenta_contable_prov;
            $creaCatProv->cuenta_contable_anticipos = $id_cuenta_contable_anticipos;
            $creaCatProv->utilizado = FALSE;
            $creaCatProv->status = TRUE;
            $creaCatProv->administrador = $vEmp->id;
            $savednewProv = $creaCatProv->save();

            if (!$savednewProv) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "Datos generales de este proveedor no fueron guardados debido a problemas internos, comuniquese a soporte para más información."
              );
              throw new \Exception("Datos generales de este proveedor no fueron guardados debido a problemas internos, comuniquese a soporte para más información.");
            }

            $selectProvCat = $creaCatProv->id;
            
            if ($subtipoProv == "provFisica" && $habilitado_para_reembolsos == 'true') {
              $select_fol_emp = DB::selectOne("SELECT COALESCE(MAX(folio_soli_vinculo) + 1, 1) AS folio FROM eegr_catalogo_proveedores_soli_vinc_usuario where empresa = ?", [1]);
              $vincReembolsosProv = DB::table("eegr_catalogo_proveedores_soli_vinc_usuario")
              ->insert(array(
                "token_soli_vinculo" => Str::uuid()->toString(),
                "folio_soli_vinculo" => $select_fol_emp->folio,
                "fecha_soli_vinculo" => $fechaAlta,
                "proveedor" => $selectProvCat,
                "email_vinculo" => $JwtAuth->encriptar($email_para_reembolsos),
                "info_comparativa" => $JwtAuth->encriptar($info_comparativa),
                "empresa" => $vEmp->id,
                "aprobada" => FALSE
              ));
              if (!$vincReembolsosProv) {
                $dataMensaje = array(
                  "status" => "error",
                  "code" => 200,
                  "message" => "Datos para reembolsos de este proveedor no fueron guardados debido a problemas internos, comuniquese a soporte para más información."
                );
                throw new \Exception("Datos para reembolsos de este proveedor no fueron guardados debido a problemas internos, comuniquese a soporte para más información.");
              }
            }
            
            $tipo_direccion = 'dirección fiscal';
            if ($listnewdireccionNac) {
              for ($nd = 0; $nd < count($listnewdireccionNac); $nd++) {
                $listnew_estado = $listnewdireccionNac[$nd]["estado"];
                $listnew_municipio = $listnewdireccionNac[$nd]["municipio"];
                $listnew_codigo_postal = $listnewdireccionNac[$nd]["codigo_postal"];
                $listnew_colonia = $listnewdireccionNac[$nd]["colonia"];

                $tipo_direccion = "dirección fiscal";
                $clasificacionDir = $JwtAuth->encriptar("matriz");
                $tokenCDir = Str::uuid()->toString();
                $listLocationsProv = DB::table("teci_direcciones")
                ->insert(array(
                  "token_direccion" => $tokenCDir,
                  "tipo_direccion" => $tipo_direccion,
                  "clase" => $clasificacionDir,
                  "pais" => 118,
                  "estado_edit" => $JwtAuth->encriptar($listnew_estado),
                  "municipio_edit" => $JwtAuth->encriptar($listnew_municipio),
                  "c_postal_edit" => $listnew_codigo_postal,
                  "colonia_edit" => $JwtAuth->encriptar($listnew_colonia),
                  "adicional" => "no_api_found",
                  "proveedor" => $selectProvCat,
                  "status" => TRUE,
                  "administrador" => $vEmp->id,
                ));

                if (!$listLocationsProv) {
                  $dataMensaje = array(
                    "status" => "error",
                    "code" => 200,
                    "message" => "No se pudo generar la ubicación para $name_prov."
                  );
                  throw new \Exception("No se pudo generar la ubicación para $name_prov.");
                }
              }
            } else {
              $clasificacionDir = $JwtAuth->encriptar("matriz");
              $tokenCDir = Str::uuid()->toString();
              $dipoMexLocationProv = DB::table("teci_direcciones")
              ->insert(array(
                "token_direccion" => $tokenCDir,
                "tipo_direccion" => $tipo_direccion,
                "clase" => $clasificacionDir,
                "pais" => 118,
                "pais_code" => "MEX",
                "estado_edit" => $JwtAuth->encriptar($dipomex_cod_postal_estado),
                "municipio_edit" => $JwtAuth->encriptar($dipomex_cod_postal_municipio),
                "c_postal_edit" => $dipomex_cod_postal_cp,
                "colonia_edit" => $JwtAuth->encriptar($dipomex_cod_postal_colonia_vinculada),
                "adicional" => "api",
                "proveedor" => $selectProvCat,
                "status" => TRUE,
                "administrador" => $vEmp->id,
              ));

              if (!$dipoMexLocationProv) {
                $dataMensaje = array(
                  "status" => "error",
                  "code" => 200,
                  "message" => "No se pudo generar la ubicación para $name_prov."
                );
                throw new \Exception("No se pudo generar la ubicación para $name_prov.");
              }
            }
            
            $contadorInsertContacto = 0;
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
                    "message" => "No se pudieron registrar los nombres de contacto para $name_prov."
                  );
                  throw new \Exception("No se pudieron registrar los nombres de contacto para $name_prov.");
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
                  "cat_proveedores" => $selectProvCat,
                  "status" => TRUE,
                  "fecha_delete" => NULL
                ]);
                if (!$id_contacto_main_in_egr) {
                  $dataMensaje = array(
                    "status" => "error",
                    "code" => 200,
                    "message" => "No se pudieron registrar los datos de contacto para $name_prov."
                  );
                  throw new \Exception("No se pudieron registrar los datos de contacto para $name_prov.");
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
                        "message" => "No se pudieron registrar los teléfonos de contacto para $name_prov."
                      );
                      throw new \Exception("No se pudieron registrar los teléfonos de contacto para $name_prov.");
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
                        "message" => "No se pudieron registrar los emails de contacto para $name_prov."
                      );
                      throw new \Exception("No se pudieron registrar los emails de contacto para $name_prov.");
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

            $tokenCreditos = Str::uuid()->toString();
            $cred_registrado = DB::table('in_egr_creditos')
            ->insert(array(
              "token_creditos" => $tokenCreditos,
              "proveedor" => $selectProvCat,
              "aceptacredito" => $aceptaCredito == 'true' ? TRUE : FALSE,
              "moneda_code" => $aceptaCredito == 'true' ? $data_moneda_code : NULL,
              "moneda_decimales" => $aceptaCredito == 'true' ? $data_moneda_decimales : NULL,
              "limite" => $aceptaCredito == 'true' ? $txtlimiteCredito : NULL,
              "dias" => $aceptaCredito == 'true' ? $txtdiaspagoCredit : NULL,
              "comienza" => $aceptaCredito == 'true' ? $comienzaPagoProv : NULL,
            ));
            if (!$cred_registrado) {
              $dataMensaje = array(
                "status" => "error",
                "code" => 200,
                "message" => "Datos crediticios de este proveedor no fueron guardados debido a problemas internos, comuniquese a soporte para más información."
              );
              throw new \Exception("Datos crediticios de este proveedor no fueron guardados debido a problemas internos, comuniquese a soporte para más información.");
            }
            
            $filepath = $vEmp->root_tkn . "/0002-cpp/catalogos/proveedores/$fechaAlta/";
            if (!file_exists(storage_path("/root/" . $filepath))) {
              Storage::disk("root")->makeDirectory($filepath, 0777, true, true);
            }
            if (file_exists($request->file('docSituacionFiscal'))) {
              $docSitFiscFile = $request->file('docSituacionFiscal');
              $namesitfiscal = $fechaAlta . '-' . $docSitFiscFile->getClientOriginalName();
              $typesitfiscal = $JwtAuth->getExtensionDoc($docSitFiscFile->getClientMimeType());

              $tkn_doc_sitfiscal = Str::uuid()->toString();
              $JwtAuth->registraDocsProveedor($selectProvCat, $tkn_doc_sitfiscal, "fcsf", $namesitfiscal, $typesitfiscal);
              Storage::putFileAs("/public/root/" . $filepath, $docSitFiscFile, $namesitfiscal);
            }

            if (file_exists($request->file('docCumplimientoObFiscales'))) {
              $docObligFiscFile = $request->file('docCumplimientoObFiscales');
              $namecumplimiento = $fechaAlta . '-' . $docObligFiscFile->getClientOriginalName();
              $typecumplimiento = $JwtAuth->getExtensionDoc($docObligFiscFile->getClientMimeType());

              $tkn_doc_cumplimiento = Str::uuid()->toString();
              $JwtAuth->registraDocsProveedor($selectProvCat, $tkn_doc_cumplimiento, "cuof", $namecumplimiento, $typecumplimiento);
              Storage::putFileAs("/public/root/" . $filepath, $docObligFiscFile, $namecumplimiento);
            }

            if (file_exists($request->file('docContrato'))) {
              $docContratFile = $request->file('docContratos');
              $namecontrato = $fechaAlta . '-' . $docContratFile->getClientOriginalName();
              $typecontrato = $JwtAuth->getExtensionDoc($docContratFile->getClientMimeType());

              $tkn_doc_contrato = Str::uuid()->toString();
              $JwtAuth->registraDocsProveedor($selectProvCat, $tkn_doc_contrato, "fcnt", $namecontrato, $typecontrato);
              Storage::putFileAs("/public/root/" . $filepath, $docContratFile, $namecontrato);
            }

            if (isset($_FILES['files_anexos']) && !empty($_FILES['files_anexos'])) {
              $anexo_archivos = $_FILES["files_anexos"];
              $anexo_archivos_strings = json_decode(json_encode($_FILES["files_anexos"]["name"]));
              if (count($anexo_archivos_strings) > 0) {
                for ($i = 0; $i < count($anexo_archivos_strings); $i++) {
                  $docAnexo_temporal = $anexo_archivos["tmp_name"][$i];
                  $docAnexo_name = "anexos/" . $anexo_archivos["name"][$i];
                  $docAnexo_type = $JwtAuth->getExtensionDoc($anexo_archivos["type"][$i]);

                  $docAnexo_tkn = Str::uuid()->toString();
                  $JwtAuth->registraDocsProveedor($selectProvCat, $docAnexo_tkn, "anex", $docAnexo_name, $docAnexo_type);
                  Storage::putFileAs("/public/root/" . $filepath, $docAnexo_temporal, $docAnexo_name);
                }
              }
            }

            if (file_exists($request->file('docEstadoCuenta'))) {
              $docEstadoCuentaFile = $request->file('docEstadoCuenta');
              $nameEstadoCuenta = $fechaAlta . '-' . $docEstadoCuentaFile->getClientOriginalName();
              $typeEstadoCuenta = $JwtAuth->getExtensionDoc($docEstadoCuentaFile->getClientMimeType());

              $tkn_doc_est_cuenta = Str::uuid()->toString();
              $JwtAuth->registraDocsProveedor($selectProvCat, $tkn_doc_est_cuenta, "pecu", $nameEstadoCuenta, $typeEstadoCuenta);
              Storage::putFileAs("/public/root/" . $filepath, $docEstadoCuentaFile, $nameEstadoCuenta);
            }
            
            $JwtAuth->insertBitacoraActividad(
              "egresos",
              "catalogos",
              "proveedores",
              $folio_prov,
              "registro en el catalogo de proveedores",
              $empresa,
              $usuario
            );
            //return response()->json(['message' => 'gantt_diagram','code' => 200,'status' => 'error']);
            //return response()->json(["message" => "prueba33","code" => 200,"status" => "error"]);

            if ($userAutorizado) {
              if (count($folioSistema) == 0) {
                $insertSistema = DB::table("sos_last_folders")
                  ->insert(
                    array(
                      "egr_proveedores" => TRUE,
                      "folder" => 1,
                      "post_folder" => $post_folio,
                      "empresa" => $vEmp->id,
                    )
                  );
              } else {
                $regFolder = DB::table("sos_last_folders AS fold")
                  ->join("main_empresas AS emp", "fold.empresa", "=", "emp.id")
                  ->join("main_empresa_usuario AS empuser", "emp.id", "empuser.empresa")
                  ->join("teci_usuarios_catalogo AS users", "empuser.usuario", "users.id")
                  ->where([
                    "fold.egr_proveedores" => TRUE,
                    "emp.empresa_token" => $empresa,
                    "users.usuario_token" => $usuario,
                  ])
                  ->limit(1)->update(
                    array(
                      "fold.folder" => $folio_nuevo,
                      "fold.post_folder" => $post_folio,
                    )
                  );
              }
            }

            DB::commit();

            $dataMensaje = array(
              'status' => 'success',
              'code' => 200,
              'message' => "Proveedor registrado satisfactoriamente con el folio $folio_prov y cuenta contable $cuenta_clave_registrada"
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
            'message' => 'ya existe un proveedor con esta información'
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