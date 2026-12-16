// importacion necesaria
import {ModuleWithProviders, NgModule} from "@angular/core";
import {Routes, RouterModule} from '@angular/router';
import { global } from "../../../servicios/shared/configuracion/global_ssic";
//import { EmploGuardService } from "../../../servicios/modulo_terceros_asociados/employees/auth_emplo.service";
//import { EmploDisGuardService } from "../../../servicios/modulo_terceros_asociados/employees/disauth_emplo.service";
import { AuthGuardService } from "../../../servicios/shared/security/auth-guard.service";
import { DisAuthGuardService } from "../../../servicios/shared/security/disauth-guard.service";
// importacion de componentes
import { PerfilEmpresaComponent } from './perfil-empresa/perfil-empresa.component';
//console.log(sessionStorage.length);//sessionStorage.length
//console.log(localStorage.length);
const empresaRutas: Routes = [
  {path:'',component: PerfilEmpresaComponent,canActivate:[AuthGuardService]},
];

NgModule({
  imports:[RouterModule.forRoot(empresaRutas,{useHash:true}),],
  exports:[RouterModule],
  providers: [
    AuthGuardService,
    DisAuthGuardService
  ]
})

//exportar rutas
export const appRoutingProviders: any[] = [];
export const routing: ModuleWithProviders<any> = RouterModule.forChild(empresaRutas);
