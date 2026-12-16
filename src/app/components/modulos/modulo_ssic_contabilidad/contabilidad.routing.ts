// importacion necesaria
import {ModuleWithProviders, NgModule} from "@angular/core";
import {Routes, RouterModule} from '@angular/router';
import { global } from "../../../servicios/shared/configuracion/global_ssic";
import { AuthGuardService } from "../../../servicios/shared/security/auth-guard.service";
import { DisAuthGuardService } from "../../../servicios/shared/security/disauth-guard.service";
import { ComingSoonComponent } from "../../coming-soon/coming-soon.component";
import { CargaMasivaCFDI } from "./carga-masiva-cfdi/carga-masiva-cfdi";

// importacion de componentes
	import { App } from "../../../app";
  import { CatalogoGeneralImpuestosComponent } from "./catalogos/impuestos/cat_impuestos_main/catalogo_general_impuestos.component";
	import { CuentasContablesListaComponent } from "./catalogos/cuentas_contables/cuentas_contables_lista/cuentas_contables_lista.component";
  //Aportaciones
  import { CalculoAportacionesSegSocialComponent } from "./catalogos/calculo_aport_seg_social/calculo_aport_seg_social.component";

  //derechos y mejoras
  import { CalculoDeDerechosComponent } from "./catalogos/calculo_de_derechos/calculo_de_derechos.component";
  import { CalculoDeOtrasContribucionesComponent } from "./catalogos/calculo_de_otras_contribuciones/calculo_de_otras_contribuciones.component";

  //Politicas
  import { ContabilidadPoliticasHomeComponent } from './politicas/politicas_home/politicas_home.component';
  import { ContabPoliticDetalleComponent } from "./politicas/politicas_detalle/politicas_detalle.component";
  import { RegistrosParaAutorizarComponent } from './registros_contables/registros_para_autorizar/registros_para_autorizar.component';
  import { DeclaracionesListaComponent } from "./registros_fiscales/declaraciones/declaraciones_lista/declaraciones-component";
  import { ContActFijosComponent } from './catalogos/cont-act-fijos/cont-act-fijos-component';
  import { ContActDiferidosComponent } from './catalogos/cont-act-diferidos/cont-act-diferidos-component';
  
  // Asientos contables
  import { AsientosContablesListaComponent } from './registros_contables/asientos_contables/lista/asientos_contables_lista.component';
  import { AsientosContablesRegistroComponent } from './registros_contables/asientos_contables/registro/asientos_contables_registro.component';
  import { AsientosContablesConsultaComponent } from './registros_contables/asientos_contables/consulta/asientos_contables_consulta.component';
  import { AsientosContablesConfiguracionComponent } from './registros_contables/asientos_contables/configuracion/asientos_contables_configuracion.component';
  import { ContabilidadOrdenesDevengacionComponent } from "./registros_contables/contabilidad_ordenes_devengacion/contabilidad_ordenes_devengacion.component";
  import { CruceXmlinternosVsXmlsat } from './registros_fiscales/cruce-xmlinternos-vs-xmlsat/cruce-xmlinternos-vs-xmlsat';
import { ReporteDeContabilidad } from "./reportes/reporte-de-contabilidad/reporte-de-contabilidad";
import { ContabilidadGuard } from "../../../servicios/modulo_ssic_contabilidad/guards/contabilidad-guard";
import { ContabilidadSolicitudesCancelacion } from "./contabilidad-solicitudes-cancelacion/contabilidad_cancel_soli_list/contabilidad_cancel_soli_list";
import { PeriodosContablesHistorico } from "./registros_contables/periodos_contables/periodos-contables-historico/periodos-contables-historico";


//console.log(sessionStorage.length);//sessionStorage.length
//console.log(localStorage.length);
const sosRutas: Routes = [
  //politicas
  //{path:'politicas',component:ContabilidadPoliticasHomeComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
  //{path:'politicas_info/:tknPolit',component:ContabPoliticDetalleComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
  //Registros contables
    {path:'periodos_contables',component:PeriodosContablesHistorico,canActivate:[AuthGuardService,ContabilidadGuard] },
    {path:'registros_contables_para_autorizar',component:RegistrosParaAutorizarComponent,canActivate:[AuthGuardService,ContabilidadGuard] }, 
    {path:'asientos_contables',component:AsientosContablesListaComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
    {path:'devengacion_de_servicios',component:ContabilidadOrdenesDevengacionComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
    {path:'asientos_contables_registro',component:AsientosContablesRegistroComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
    {path:'asientos_contables_registro/:token_asiento',component:AsientosContablesRegistroComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
    //{path:'asientos_contables_consulta/:token_asiento',component:AsientosContablesConsultaComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
    {path:'asientos_contables_configuracion',component:AsientosContablesConfiguracionComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
    {path:'ejecucion_de_depreciaciones_contables',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] }, 
    {path:'ejecucion_de_amortizaciones_contables',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] }, 
    {path:'reconciliacion_interna_contables',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] }, 
    {path:'registro_diario',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
  //Registros fiscales
	  {path:'cruce_de_xml_internos_vs_xml_sat',component:CruceXmlinternosVsXmlsat,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'ingresos_acumulables',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'deducciones_autorizadas',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'declaraciones_anuales',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'declaraciones',component:DeclaracionesListaComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'calculo_de_isr_federal',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'calculo_de_iva',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'calculo_de_ieps',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'calculo_de_retenciones_a_terceros',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'calculo_de_retenciones_a_la_nomina',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'calculo_de_isn',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'calculo_de_aportaciones_de_seguridad_social',component:CalculoAportacionesSegSocialComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'calculo_de_derechos',component:CalculoDeDerechosComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'calculo_de_otras_contribuciones',component:CalculoDeOtrasContribucionesComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'calculo_de_actualizaciones_y_recargos',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'movimientos_ante_autoridades_fiscales',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'opinion_de_cumplimiento',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'casos_de_aclaracion',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'perdidas_fiscales',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'seguimiento_de_saldos_a_favor_de_iva',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'seguimiento_de_saldos_a_favor_de_isr',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'seguimiento_a_casos_de_pago_de_lo_indebido',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'seguimiento_a_cartas_de_invitacion',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'seguimiento_a_requerimientos',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
	  {path:'seguimiento_a_creditos_fiscales',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
  //Catálogos
    {path:'cuentas_contables',component:CuentasContablesListaComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
    {path:'cuentas_fiscales',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
    {path:'catalogo_de_productos_y_servicios_sat',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
    {path:'catalogo_para_diot',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
    {path:'catalogo_general_impuestos',component:CatalogoGeneralImpuestosComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
    {path:'catalogo_de_deducciones_para_inversiones',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
    {path:'catalogo_de_obligaciones_fiscales',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
    {path:'catalogo_de_registros_fiscales',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
    {path:'indicadores_fiscales',component:ComingSoonComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
    {path:'catalogos/activos_fijos',component:ContActFijosComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
    {path:'catalogos/activos_diferidos',component:ContActDiferidosComponent,canActivate:[AuthGuardService,ContabilidadGuard] },
  //Reporte
    {path:'reporte_de_contabilidad',component:ReporteDeContabilidad,canActivate:[AuthGuardService,ContabilidadGuard] },
    {path:'carga_masiva_de_cfdi',component:CargaMasivaCFDI,canActivate:[AuthGuardService,ContabilidadGuard] },
    //solicitudes_de_cancelacion
    {path:'solicitudes_de_cancelacion',component: ContabilidadSolicitudesCancelacion,canActivate:[AuthGuardService,ContabilidadGuard]},
];

NgModule({
  imports:[RouterModule.forRoot(sosRutas,{useHash:true}),],
  exports:[RouterModule],
  providers: [
    AuthGuardService,
    DisAuthGuardService
  ]
})

//exportar rutas
export const appRoutingProviders: any[] = [];
export const routing: ModuleWithProviders<any> = RouterModule.forChild(sosRutas);
