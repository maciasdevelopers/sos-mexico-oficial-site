// importacion necesaria
import {ModuleWithProviders, NgModule} from "@angular/core";
import {Routes, RouterModule} from '@angular/router';
import { AuthGuardService } from "../../../servicios/shared/security/auth-guard.service";
import { DisAuthGuardService } from "../../../servicios/shared/security/disauth-guard.service";
import { AdminGuardService } from "../../../servicios/modulo_configuracion_general/security/admin-guard.service";

import { ConfigGralEmpresasComponent } from "./empresas/empresas_catalogos/empresas_catalogos.component";
import { ConfigGralUsuariosComponent } from "./usuarios/catalogo-usuarios/catalogo-usuarios";
  
//console.log(sessionStorage.length);//sessionStorage.length
//console.log(localStorage.length);
const sosRutas: Routes = [
	{path:'empresas',component: ConfigGralEmpresasComponent,canActivate:[AuthGuardService, AdminGuardService]},
  {path:'usuarios',component: ConfigGralUsuariosComponent,canActivate:[AuthGuardService, AdminGuardService]},
];

NgModule({
  imports:[RouterModule.forRoot(sosRutas,{useHash:true}),],
  exports:[RouterModule],
  providers: [
    AuthGuardService,
    DisAuthGuardService,
    AdminGuardService
  ]
})

//exportar rutas
export const appRoutingProviders: any[] = [];
export const routing: ModuleWithProviders<any> = RouterModule.forChild(sosRutas);
