// importacion necesaria
import { ModuleWithProviders, NgModule } from "@angular/core";
import { Routes, RouterModule } from '@angular/router';
import { global } from "../../../servicios/shared/configuracion/global_ssic";
import { AuthGuardService } from "../../../servicios/shared/security/auth-guard.service";
import { DisAuthGuardService } from "../../../servicios/shared/security/disauth-guard.service";
import { ComingSoonComponent } from "../../coming-soon/coming-soon.component";
// importacion de componentes
import { App } from "../../../app";
//catalogos
//proveedores
import { ListaProvEgresosComponent } from "./proveedores/proveedores_catalogo_egresos/proveedores_catalogo_egresos.component";
//Impuestos aplicables a las compras
//Encargos o comisiones
//import { TercComisionesListasComponent } from "./seccion_empleados/terc_comi_listas/terc_comi_listas.component";
//import { TercComisionesDetailComponent } from "./seccion_empleados/terc_comi_det/terc_comi_det.component";
//compras
//Requisición
import { ListaRequisicionComponent } from "./compras/instruccion_para_orden_de_compra/compras_requisicion/lista/listarequisicion.component";
import { AltaRequisicionComponent } from "./compras/instruccion_para_orden_de_compra/compras_requisicion/alta/altarequisicion.component";
//Cotización
import { ListaCotizacionComponent } from "./compras/instruccion_para_orden_de_compra/compras_cotizaciones/lista/listacotizacion.component";
import { AltaCotizacionComponent } from "./compras/instruccion_para_orden_de_compra/compras_cotizaciones/nuevo_registro/altacotizacion.component";
//Instrucción para la orden de compra
import { InstruccionCompraComponent } from "./compras/instruccion_para_orden_de_compra/compras_instruccion/instruccion-compra.component";
//orden de compra
import { ComprasMainComponent } from "./compras/compras-main.component";
//logistica de compras
import { EgresosLogisticaDeCompras } from "./logistica-de-compras/logistica-de-compras";
//Anticipo para proveedores
import { ProveedoresAnticipoComponent } from "./compras/compra_nuevo_registro/compras_anticipo_proveedor/proveedores-anticipo.component";
//Recepción de productos
//import { RecepcionproductosComponent } from "./compras/compras_recepcion_productos/compras_recepcion_productos.component";
//Facturación del proveedor
import { FacturacionproveedorComponent } from "./compras/compra_nuevo_registro/compras_facturacion/facturacionproveedor.component";
//Devolución de productos al proveedor
//Notas de crédito del proveedor
//import { NotascreditoprovComponent } from "./compras/compras_notas_de_credito_prov/notascreditoprov.component";
//Notas de debito del proveedor
//import { NotasdebitoprovComponent } from "./compras/compras_notas_de_debito_prov/notasdebitoprov.component";
//reembolsos
//import { EEGRComisionesAvisosComponent } from './eegr_comisiones/comisiones-avisos/comisiones-avisos.component';
import { ComisionesYReembolsosComponent } from './comisiones_y_reembolsos/comisiones_y_reembolsos.component';
import { EgresosSolicitudesDeCancelacion } from "./egresos-solicitudes-de-cancelacion/egresos-solicitudes-de-cancelacion";
import { TercReemListasComponent } from "./seccion_empleados/terc_reem_lista/terc_reem_lista.component";
import { EgresosGuard } from "../../../servicios/modulo_ssic_egresos/guards/egresos-guard";
import { ReclasificacionMain } from './reclasificacion_compras/reclasificacion-main/reclasificacion-main';
import { SeguimientoWebOrdenPagoCompraComponent } from "./compras/compra_segumiento/compra_seguimiento_orden_pago/seguim_orden_pago_web/seguim_orden_pago_web.component";

//console.log(sessionStorage.length);//sessionStorage.length
//console.log(localStorage.length);
const sosRutas: Routes = [
  //compras
  //Requisición
  { path: 'compras/requisiciones/catalogo', component: ListaRequisicionComponent, canActivate: [AuthGuardService,EgresosGuard]},
  { path: 'compras/requisiciones/registro', component: AltaRequisicionComponent, canActivate: [AuthGuardService,EgresosGuard]},
  //Cotización
  { path: 'compras/cotizaciones/lista', component: ListaCotizacionComponent, canActivate: [AuthGuardService,EgresosGuard]},
  { path: 'compras/cotizaciones/registro', component: AltaCotizacionComponent, canActivate: [AuthGuardService,EgresosGuard]},
  //Instrucción para la orden de compra
  { path: 'compras/instruccion_compra', component: InstruccionCompraComponent, canActivate: [AuthGuardService,EgresosGuard]},
  //orden de compra
  { path: 'ordenes_de_compra', component: ComprasMainComponent, canActivate: [AuthGuardService,EgresosGuard]},
  { path: 'ordenes_de_compra/seguimiento_orden_pago', component: SeguimientoWebOrdenPagoCompraComponent, canActivate: [AuthGuardService,EgresosGuard]},
  //Logistica de compras
  { path: 'logistica_de_compras', component: EgresosLogisticaDeCompras, canActivate: [AuthGuardService,EgresosGuard]},
  //{path:'catalogode_erogacionesygastos',component: AltaComprasComponent,canActivate:[AuthGuardService,EgresosGuard]},
  //{path:'altade_erogacionesygastos',component: SeguimientoComprasComponent,canActivate:[AuthGuardService,EgresosGuard]},
  //{path:'seguimientodecompras_recepcion/:tknCompra',component: RecibeCompraComponent,canActivate:[AuthGuardService,EgresosGuard]},
  //Anticipo para proveedores
  { path: 'compras/proveedores/anticipo', component: ProveedoresAnticipoComponent, canActivate: [AuthGuardService,EgresosGuard]},
  //Recepción de productos
  //{path:'compras/productos/recepcion',component: RecepcionproductosComponent,canActivate:[AuthGuardService,EgresosGuard]},
  //Facturación del proveedor
  { path: 'compras/proveedores/facturacion', component: FacturacionproveedorComponent, canActivate: [AuthGuardService,EgresosGuard]},
  //Devolución de productos al proveedor
  //Notas de crédito del proveedor
  //{path:'compras/proveedores/notas_de_credito',component: NotascreditoprovComponent,canActivate:[AuthGuardService,EgresosGuard]},
  //Notas de debito del proveedor
  //{path:'compras/proveedores/notas_de_debito',component: NotasdebitoprovComponent,canActivate:[AuthGuardService,EgresosGuard]},
  //catalogos
  //proveedores
  { path: 'proveedores', component: ListaProvEgresosComponent, canActivate: [AuthGuardService,EgresosGuard]},
  //Impuestos aplicables a las compras
  //reembolsos
  { path: 'comisiones_y_reembolsos', component: ComisionesYReembolsosComponent, canActivate: [AuthGuardService,EgresosGuard]},
  { path: 'solicitudes_de_cancelacion', component: EgresosSolicitudesDeCancelacion, canActivate: [AuthGuardService,EgresosGuard]},
  //{path:'comisiones_registro/:tknComi',component: EEGRComisionesAvisosComponent,canActivate:[AuthGuardService,EgresosGuard]},
  { path: 'reembolsos/empleado/catalogo', component: TercReemListasComponent, canActivate: [AuthGuardService,EgresosGuard]},
  //Reportes
  { path: 'lista_general_de_partidas', component: ComingSoonComponent, canActivate: [AuthGuardService,EgresosGuard]},
  { path: 'lista_de_partidas_abiertas', component: ComingSoonComponent, canActivate: [AuthGuardService,EgresosGuard]},
  { path: 'lista_de_partidas_cerradas', component: ComingSoonComponent, canActivate: [AuthGuardService,EgresosGuard]},
  { path: 'reporte_de_compra_de_productos', component: ComingSoonComponent, canActivate: [AuthGuardService,EgresosGuard]},
  { path: 'reporte_de_contratacion_de_servicios', component: ComingSoonComponent, canActivate: [AuthGuardService,EgresosGuard]},
  { path: 'antigüedad_de_saldos_por_pagar', component: ComingSoonComponent, canActivate: [AuthGuardService,EgresosGuard]},
  { path: 'conciliacion_fiscal-contable_relacionada_con_compras', component: ComingSoonComponent, canActivate: [AuthGuardService,EgresosGuard]},
  { path: 'reclasificacion_compras',component:ReclasificacionMain,canActivate:[AuthGuardService,EgresosGuard] },
];

NgModule({
  imports: [RouterModule.forRoot(sosRutas),],
  exports: [RouterModule],
  providers: [
    AuthGuardService,
    DisAuthGuardService
  ]
})

//exportar rutas
export const appRoutingProviders: any[] = [];
export const routing: ModuleWithProviders<any> = RouterModule.forChild(sosRutas);
