// importacion necesaria
import {ModuleWithProviders, NgModule} from "@angular/core";
import {Routes, RouterModule} from '@angular/router';
import { global } from "../../../servicios/shared/configuracion/global_ssic";
import { AuthGuardService } from "../../../servicios/shared/security/auth-guard.service";
import { DisAuthGuardService } from "../../../servicios/shared/security/disauth-guard.service";

//importacion de componentes
	import { SoporteComponent } from "../modulo_ssic_tecinfo/soporte/menu_soporte/soporte.component";

//console.log(sessionStorage.length);//sessionStorage.length
//console.log(localStorage.length);
const sosRutas: Routes = [
	//{path:'',component: ListaProdIngresosComponent,canActivate:[AuthGuardService]},
	{path:'',redirectTo:'soporte_admin',pathMatch:'full',resolve:[AuthGuardService]},
	{path:'soporte_admin',component: SoporteComponent,canActivate:[AuthGuardService]},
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
