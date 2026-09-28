import { ModuleWithProviders, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { IniciarSesionComponent } from './componentes_soporte/iniciar_sesion_component/iniciar_sesion_component';

const rutas: Routes = [
  {path:'',component:IniciarSesionComponent},
  {path:'home_admin_support',loadChildren: () => import('./componentes_soporte/support-admin/support-admin-module').then(m => m.SupportAdminModule)}
]; 
@NgModule({
  imports: [RouterModule.forRoot(rutas)],
  exports: [RouterModule]
})

export class AppRoutingModule { }
export const appRoutingProviders: any[] = [];
export const routing: ModuleWithProviders<any> = RouterModule.forRoot(rutas);
export const routingDos: ModuleWithProviders<any> = RouterModule.forChild(rutas);
