// importacion necesaria
import {ModuleWithProviders, NgModule} from "@angular/core";
import {Routes, RouterModule} from '@angular/router';
import { global } from "../../../servicios/shared/configuracion/global_ssic";
//import { EmploGuardService } from "../../../servicios/modulo_terceros_asociados/employees/auth_emplo.service";
//import { EmploDisGuardService } from "../../../servicios/modulo_terceros_asociados/employees/disauth_emplo.service";
import { AuthGuardService } from "../../../servicios/shared/security/auth-guard.service";
import { DisAuthGuardService } from "../../../servicios/shared/security/disauth-guard.service";
// importacion de componentes
import { PerfilUsuarioComponent } from "./perfil-usuario/perfil_usuario_main/perfil-usuario.component";
//console.log(sessionStorage.length);//sessionStorage.length
//console.log(localStorage.length);
const userRutas: Routes = [
  {path:'',component: PerfilUsuarioComponent,canActivate:[AuthGuardService]},
];

NgModule({
  imports:[RouterModule.forRoot(userRutas,{useHash:true}),],
  exports:[RouterModule],
  providers: [
    AuthGuardService,
    DisAuthGuardService
  ]
})

//exportar rutas
export const appRoutingProviders: any[] = [];
export const routing: ModuleWithProviders<any> = RouterModule.forChild(userRutas);
