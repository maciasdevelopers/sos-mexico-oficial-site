// importacion necesaria
import {ModuleWithProviders, NgModule} from "@angular/core";
import {Routes, RouterModule} from '@angular/router';
import { AdminSoporteHome } from './admin-soporte-home/admin-soporte-home';
import { AuthSupportGuardService } from "../../soporte_services/auth-support-guard-service";
//import { DisAuthGuardService } from "../../servicios/disauth-guard.service";
//import { SelectWorkspaceGuardService } from "../../servicios/select-workspace-guard.service";
//import { DashboardSelectWorkspaceComponent } from "./dashboard_select_workspace/dashboard_select_workspace.component";
//import { DashboardHomePanelComponent } from "./dashboard_home_panel/dashboard_home_panel.component";

const sosRutas: Routes = [
  {path:'',component: AdminSoporteHome,canActivate:[AuthSupportGuardService]},//
];

NgModule({
  imports:[RouterModule.forRoot(sosRutas,{useHash:true}),],
  exports:[RouterModule],
  providers: [
    //AuthGuardService,
    //DisAuthGuardService,
    //SelectWorkspaceGuardService
  ]
})

//exportar rutas
export const appRoutingProviders: any[] = [];
export const routing: ModuleWithProviders<any> = RouterModule.forChild(sosRutas);