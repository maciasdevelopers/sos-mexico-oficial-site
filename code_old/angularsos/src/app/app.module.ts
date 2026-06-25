import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { routing, appRoutingProviders } from './sos.routing';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpHeaders } from '@angular/common/http';

import { ServLandCSSService } from './serv-land-css.service';
import { IndexComponent } from './app.component';
import { SolucionesComponent } from './components/landing/soluciones/soluciones.component';
import { ErrorComponent } from './components/error/error.component';
import { ClientesComponent } from './components/landing/clientes/clientes.component';
import { PrincipalComponent } from './components/interno/principal/principal.component';
import { NavSuperiorComponent } from './components/interno/nav-superior/nav-superior.component';
import { NavLateralComponent } from './components/interno/nav-lateral/nav-lateral.component';
import { ContabilidadComponent } from './components/interno/contabilidad/contabilidad.component';

import { CatalogosIngresosComponent } from './components/interno/ingresos/catalogos/catalogos.component';
import { VentasComponent } from './components/interno/ingresos/ventas/ventas.component';
import { ReportesIngresosComponent } from './components/interno/ingresos/reportes/reportes.component';

import { CatalogosComponent } from './components/interno/egresos/catalogos/catalogos.component';
import { ComprasComponent } from './components/interno/egresos/compras/compras.component';
import { ReportesComponent } from './components/interno/egresos/reportes/reportes.component';

import { TesoreriaCatalogosComponent } from './components/interno/tesoreria/catalogos/catalogos.component'; 
import { ControlMovBancComponent } from './components/interno/tesoreria/control-mov-banc/control-mov-banc.component';
import { ControlMovEfectComponent } from './components/interno/tesoreria/control-mov-efect/control-mov-efect.component';
import { OrdenesPagoComponent } from './components/interno/tesoreria/ordenes-pago/ordenes-pago.component';
import { AjyCPComponent } from './components/interno/tesoreria/ajy-cp/ajy-cp.component';
import { InfoBancariaComponent } from './components/interno/tesoreria/info-bancaria/info-bancaria.component';

import { VhumanoCatalogosComponent } from './components/interno/vhumano/catalogos/catalogos.component';
import { AsistenciasComponent } from './components/interno/vhumano/asistencias/asistencias.component';
import { CalcNominasComponent } from './components/interno/vhumano/calc-nominas/calc-nominas.component';
import { CalcAportacionesComponent } from './components/interno/vhumano/calc-aportaciones/calc-aportaciones.component';
import { VhumanoReportesComponent } from './components/interno/vhumano/reportes/reportes.component';

import { AppsComComponent } from './components/interno/tecinfo/apps-com/apps-com.component';
import { SoporteComponent } from './components/interno/tecinfo/soporte/soporte.component';
import { ComunicacionComponent } from './components/interno/tecinfo/comunicacion/comunicacion.component'; 
import { PublicacionesComponent } from './components/interno/tecinfo/publicaciones/publicaciones.component'; 
import { style } from '@angular/animations';

@NgModule({
  declarations: [
    IndexComponent,
    ClientesComponent,
    SolucionesComponent,
    ErrorComponent,
    PrincipalComponent,
    NavSuperiorComponent,
    NavLateralComponent,

    CatalogosComponent,
    ComprasComponent,
    ReportesComponent,
    
    CatalogosIngresosComponent,
    VentasComponent,
    ReportesIngresosComponent,
    
    TesoreriaCatalogosComponent,
    ControlMovBancComponent,
    ControlMovEfectComponent,
    OrdenesPagoComponent,
    AjyCPComponent,
    InfoBancariaComponent,
    
    VhumanoCatalogosComponent,
    AsistenciasComponent,
    CalcNominasComponent,
    CalcAportacionesComponent,
    VhumanoReportesComponent,
    
    ContabilidadComponent,

    AppsComComponent,
    SoporteComponent,
    ComunicacionComponent,
    PublicacionesComponent,
  ],
  imports: [
    BrowserModule,
    routing,
    HttpClientModule,
    FormsModule
  ],
  providers: [appRoutingProviders,ServLandCSSService],
  bootstrap: [IndexComponent]
})
export class AppModule { }
