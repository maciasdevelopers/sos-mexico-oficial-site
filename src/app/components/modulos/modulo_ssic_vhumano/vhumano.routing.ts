// importacion necesaria
import {ModuleWithProviders, NgModule} from "@angular/core";
import {Routes, RouterModule} from '@angular/router';
import { global } from "../../../servicios/shared/configuracion/global_ssic";
import { AuthGuardService } from "../../../servicios/shared/security/auth-guard.service";
import { DisAuthGuardService } from "../../../servicios/shared/security/disauth-guard.service";
import { ComingSoonComponent } from "../../coming-soon/coming-soon.component";

import { VHCentrosTrabajoAltaComponent } from "./catalogos/centros_de_trabajo/alta/alta_centros_de_trabajo.component";
import { VHCentrosTrabajoListaComponent } from "./catalogos/centros_de_trabajo/lista/lista_centros_de_trabajo.component";

import { VHTrabajadoresListaComponent } from "./catalogos/trabajadores/trabajadores_lista/trabajadores_lista.component";
import { VHumReembolsosComponent } from "./otros/reembolsos/vh-reembolsos/vh-reembolsos.component"; 
import { VHumReemDetComponent } from './otros/reembolsos/det-reembolsos/det-reembolsos.component';
import { AportacionesEIsnComponent } from './registros_vinculados_a_valor_humano/aportaciones-e-isn/aportaciones-e-isn.component';
import { VHReportesNominaAnalisisComponent } from "./reportes/analisis_de_nomina/analisis_de_nomina.component";
import { VHReportesAsimiladosAnalisisComponent } from './reportes/analisis_de_asimilados/analisis_de_asimilados';
import { VHumanoSolicitudesCancelacion } from "./vhumano-solicitudes-cancelacion/vhumano_cancel_solicitudes/vhumano-solicitudes-cancelacion";
import { VhumanoGuard } from "../../../servicios/modulo_ssic_vhumano/guards/vhumano-guard";

//console.log(localStorage.length);
const sosRutas: Routes = [
  //Registros vinculados con valor humano
	  {path:'aportaciones_e_isn',component: AportacionesEIsnComponent,canActivate:[AuthGuardService,VhumanoGuard]},
	  {path:'resposivas_de_equipo_herremientas_y_otros',component: ComingSoonComponent,canActivate:[AuthGuardService,VhumanoGuard]},
	  {path:'asistencias_e_incidencias',component: ComingSoonComponent,canActivate:[AuthGuardService,VhumanoGuard]},
	  {path:'solicitud_de_vacaciones',component: ComingSoonComponent,canActivate:[AuthGuardService,VhumanoGuard]},
	  {path:'permisos_laborales',component: ComingSoonComponent,canActivate:[AuthGuardService,VhumanoGuard]},
	  {path:'incapacidades',component: ComingSoonComponent,canActivate:[AuthGuardService,VhumanoGuard]},
	  {path:'incidencia_laboral',component: ComingSoonComponent,canActivate:[AuthGuardService,VhumanoGuard]},
	  {path:'acta_administrativa_laboral',component: ComingSoonComponent,canActivate:[AuthGuardService,VhumanoGuard]},
	  {path:'descuentos_a_la_nomina',component: ComingSoonComponent,canActivate:[AuthGuardService,VhumanoGuard]},
    //reembolsos
    {path:'reembolsos',component: VHumReembolsosComponent,canActivate:[AuthGuardService,VhumanoGuard]},
    {path:'reembolso_detalle/:tknReem',component: VHumReemDetComponent,canActivate:[AuthGuardService,VhumanoGuard]},
  //Catálogos
    //trabajadores
    {path:'trabajadores',component: VHTrabajadoresListaComponent,canActivate:[AuthGuardService,VhumanoGuard]},
    //Centro de trabajo
    {path:'centro_de_trabajo',component: VHCentrosTrabajoListaComponent,canActivate:[AuthGuardService,VhumanoGuard]},
    {path:'centros_de_trabajo_alta',component: VHCentrosTrabajoAltaComponent,canActivate:[AuthGuardService,VhumanoGuard]},
    //Jornadas de trabajo
    {path:'jornadas_de_trabajo',component: ComingSoonComponent,canActivate:[AuthGuardService,VhumanoGuard]},
  //Reportes
    //Analisis de nomina
    {path:'analisis_de_nomina',component: VHReportesNominaAnalisisComponent,canActivate:[AuthGuardService,VhumanoGuard]},
    //Analisis de asimilados
    {path:'analisis_de_asimilados',component: VHReportesAsimiladosAnalisisComponent,canActivate:[AuthGuardService,VhumanoGuard]},
    //solicitudes_de_cancelacion
    {path:'solicitudes_de_cancelacion',component: VHumanoSolicitudesCancelacion,canActivate:[AuthGuardService,VhumanoGuard]},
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
