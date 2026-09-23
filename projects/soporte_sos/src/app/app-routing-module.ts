import { ModuleWithProviders, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { IniciarSesionComponent } from './componentes_soporte/iniciar_sesion_component/iniciar_sesion_component';

const rutas: Routes = [
  {path:'',component:IniciarSesionComponent}
]; 
@NgModule({
  imports: [RouterModule.forRoot(rutas)],
  exports: [RouterModule]
})

export class AppRoutingModule { }
export const appRoutingProviders: any[] = [];
export const routing: ModuleWithProviders<any> = RouterModule.forRoot(rutas);
export const routingDos: ModuleWithProviders<any> = RouterModule.forChild(rutas);
