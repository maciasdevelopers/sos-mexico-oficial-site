import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RelojLayoutComponent } from './components/layout/reloj-layout.component';
import { RelojHomeRedirectComponent } from './components/layout/reloj-home-redirect.component';
import { RelojLoginComponent } from './components/login/reloj-login.component';
import { RelojInvitationActivationComponent } from './components/login/reloj-invitation-activation.component';
import {
  relojAdminGuard,
  relojAuthGuard,
  relojEmployeeGuard,
  relojLoginGuard
} from './seguridad_escudo/reloj-auth.guard';

const routes: Routes = [
  { path: 'activar', component: RelojInvitationActivationComponent },
  { path: 'login', component: RelojLoginComponent, canActivate: [relojLoginGuard] },
  {
    path: '',
    component: RelojLayoutComponent,
    canActivate: [relojAuthGuard],
    children: [
      { path: '', pathMatch: 'full', component: RelojHomeRedirectComponent },
      {
        path: 'asistencia',
        canActivate: [relojEmployeeGuard],
        loadChildren: () => import('./components/modulos/reloj_asistencia/asistencia.module')
          .then(module => module.AsistenciaModule)
      },
      {
        path: 'solicitudes',
        canActivate: [relojEmployeeGuard],
        loadChildren: () => import('./components/modulos/reloj_solicitudes/solicitudes.module')
          .then(module => module.SolicitudesModule)
      },
      { path: 'evidencias', pathMatch: 'full', redirectTo: 'solicitudes' },
      {
        path: 'administracion',
        canActivate: [relojAdminGuard],
        loadChildren: () => import('./components/modulos/reloj_administracion/administracion.module')
          .then(module => module.AdministracionModule)
      }
    ]
  },
  { path: '**', redirectTo: 'asistencia' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { useHash: true })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
