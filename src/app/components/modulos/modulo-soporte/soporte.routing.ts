// importacion necesaria
import {ModuleWithProviders, NgModule} from "@angular/core";
import {Routes, RouterModule} from '@angular/router';
import { AuthGuardService } from "../../../servicios/auth-guard.service";
import { DisAuthGuardService } from "../../../servicios/disauth-guard.service";
import { ComingSoonComponent } from "../../coming-soon/coming-soon.component";

import { SoporteInicioSesion } from "./soporte-inicio-sesion/soporte-inicio-sesion";


console.log(localStorage.length);
const sosRutas: Routes = [
  //Registros contables
    {path:'',component:SoporteInicioSesion,canActivate:[AuthGuardService]}, 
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
export const soporteRutas: ModuleWithProviders<any> = RouterModule.forChild(sosRutas);
