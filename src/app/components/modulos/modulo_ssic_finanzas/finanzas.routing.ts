// importacion necesaria
import {ModuleWithProviders, NgModule} from "@angular/core";
import {Routes, RouterModule} from '@angular/router';
import { global } from "../../../servicios/shared/configuracion/global_ssic";
import { AuthGuardService } from "../../../servicios/shared/security/auth-guard.service";
import { DisAuthGuardService } from "../../../servicios/shared/security/disauth-guard.service";
import { ComingSoonComponent } from "../../coming-soon/coming-soon.component";

// importacion de componentes
	//ordenes de cobros
		import { ListaOrdenesCobroComponent } from "./ordenes-cobro/lista-ordenes-cobro.component";
	//ordenes de pagos
		import { ListaOrdenesPagoComponent } from './ordenes-pago/lista-ordenes-pago.component';
		//import { OrdenPagoProvDetTesComponent } from "./ordenes-pago/detalle-orden-pago-prov/orden-pago-prov-tes-det.component";
		//import { OrdenPagoClientDetTesComponent } from "./ordenes-pago/detalle-orden-pago-cliente/orden-pago-client-tes-det.component";
		//import { OrdenPagoJustDetTesComponent } from "./ordenes-pago/detalle-orden-pago-just/orden-pago-just-tes-det.component";
		//import { OrdenPagoReemDetTesComponent } from "./ordenes-pago/detalle-orden-pago-reem/orden-pago-reem-tes-det.component";
	//ordenes de pagos
		import { DispersionNominasComponent } from "./dispersion-nominas/dispersion-nominas";
	//catalogos
		//Acreedores		
		import { AcreedoresListaComponent } from './catalogos/acreedores/acreedores-lista/acreedores-lista.component';
		//Deudores		
		import { DeudoresListaComponent } from './catalogos/deudores/deudores-lista/deudores-lista.component';
		//puntos de venta
		import { PuntoVentaListaComponent } from "./catalogos/punto_de_venta/punto_de_venta_lista/punto_de_venta_lista.component";
		//cuentas
		import { ListaCuentasTesoreriaComponent } from "./catalogos/cuentas_bancarias/cuentas_bank_lista/cuentas_bank_lista.component";
		//cajas
		import { ListaCajasTesoreriaComponent } from "./catalogos/cajas/lista/tes_listacajas.component";
		//monederos
		import { ListaMonederoTesoreriaComponent } from "./catalogos/monederos/lista/tes_listamon.component";
		//federación estados y municipios
		import { FederacionEstadosMunicipios } from './catalogos/federacion-estados-municipios/federacion-estados-municipios';
		//movimientos
		import { ControlMovBancComponent } from "./registro_de_movimientos_financieros/control-mov-banc/control-mov-banc.component";
		import { ControlMovEfectComponent } from "./registro_de_movimientos_financieros/control-mov-efect/control-mov-efect.component";
		//dispositivos
		import { ListaDevicesTesoreriaComponent } from "./catalogos/dispositivos/lista/tes_listadevices.component";
		//indicadores
		import { IndicadoresEconomicosComponent } from "./catalogos/indicadores-economicos/indicadores-economicos.component";
		import { MovimientosCuentasPropiasComponent } from './registro_de_movimientos_financieros/movimientos-cuentas-propias/movimientos-cuentas-propias.component';
	//reportes
		import { EstadoMovimientosFinancierosComponent } from "./reportes/estado-movim-financieros/estado-movimientos-financieros.component";
	//cancelaciones
		import { FinanzasSolicitudesDeCancelacion } from "./finanzas-solicitudes-cancelacion/cancelacion_lista_solicitudes/cancelacion_lista_solicitudes";
import { pagosGuard } from "../../../seguridad_escudo/pagos-guard";
import { FinanzasGuard } from "../../../servicios/modulo_ssic_finanzas/guards/finanzas-guard";


//console.log(sessionStorage.length);//sessionStorage.length
//console.log(localStorage.length);
const sosRutas: Routes = [
  //ordenes de cobro
		{path:'ordenes_de_cobro',component:ListaOrdenesCobroComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		//{path:'ordenes_de_cobro',component:ListaOrdenesCobroComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		//{path:'ordendepago_prov_detalle/:token_ordenPago',component:OrdenPagoProvDetTesComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		//{path:'ordendepago_client_detalle/:token_ordenPago',component:OrdenPagoClientDetTesComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		//{path:'ordendepago_reem_detalle/:tknReem',component:OrdenPagoReemDetTesComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		//{path:'ordendepago_just_detalle/:tknJust',component:OrdenPagoJustDetTesComponent,canActivate:[AuthGuardService,FinanzasGuard]},
	//ordenes de pagos
		{path:'ordenes_de_pago',component:ListaOrdenesPagoComponent,canActivate:[AuthGuardService,pagosGuard]},
		//{path:'ordendepago_prov_detalle/:token_ordenPago',component:OrdenPagoProvDetTesComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		//{path:'ordendepago_client_detalle/:token_ordenPago',component:OrdenPagoClientDetTesComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		//{path:'ordendepago_reem_detalle/:tknReem',component:OrdenPagoReemDetTesComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		//{path:'ordendepago_just_detalle/:tknJust',component:OrdenPagoJustDetTesComponent,canActivate:[AuthGuardService,FinanzasGuard]},
	//ordenes de pagos
		{path:'ordenes_de_dispersion_de_nomina',component:DispersionNominasComponent,canActivate:[AuthGuardService,FinanzasGuard]},
	//Registro de movimientos financieros
		{path:'registro_de_entrada_de_dinero',component:ComingSoonComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		{path:'registro_de_salida_de_dinero',component:ComingSoonComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		//{path:'control_movimientos_en_efectivo',component:ControlMovEfectComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		{path:'movimientos_entre_cuentas_propias',component:MovimientosCuentasPropiasComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		//{path:'control_movimientos_bancarios',component:ControlMovBancComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		{path:'reconciliacion_interna_financiera',component:ComingSoonComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		{path:'registro_manual_de_ajustes',component:ComingSoonComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		{path:'corte_financiero_de_punto_de_notas_de_venta_mostrador',component:ComingSoonComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		{path:'conciliacion_de_fondo_de_caja',component:ComingSoonComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		{path:'conciliacion_bancaria',component:ComingSoonComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		{path:'conciliacion_de_monederos_electronicos',component:ComingSoonComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		{path:'conciliacion_de_plataformas_electronicas',component:ComingSoonComponent,canActivate:[AuthGuardService,FinanzasGuard]},
	//catalogos
		{path:'acreedores',component:AcreedoresListaComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		{path:'deudores',component:DeudoresListaComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		//puntos de venta
		{path:'punto_de_venta',component:PuntoVentaListaComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		//cajas
		{path:'cajas',component:ListaCajasTesoreriaComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		//cuentas
		{path:'cuentas_bancarias',component:ListaCuentasTesoreriaComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		//dispositivos
		{path:'dispositivos',component:ListaDevicesTesoreriaComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		//monederos electrónicos
		{path:'monederos_electronicos',component:ListaMonederoTesoreriaComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		//plataformas electrónicas
		{path:'plataformas_electronicas',component:ComingSoonComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		//federación estados y municipios
		{path:'federacion_estados_y_municipios',component:FederacionEstadosMunicipios,canActivate:[AuthGuardService,FinanzasGuard]},
		//Indicadores económicos
		{path:'indicadores_economicos',component:IndicadoresEconomicosComponent,canActivate:[AuthGuardService,FinanzasGuard]},
		//Monedas y divisas
		{path:'monedas_y_divisas',component:ComingSoonComponent,canActivate:[AuthGuardService,FinanzasGuard]},
	//Reportes
		//Estado de movimientos financieros
		{path:'estado_de_movimientos_financieros',component:EstadoMovimientosFinancierosComponent,canActivate:[AuthGuardService,FinanzasGuard]},
	//cancelaciones
		{path:'solicitudes_de_cancelacion',component:FinanzasSolicitudesDeCancelacion,canActivate:[AuthGuardService,FinanzasGuard]},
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
