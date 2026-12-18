import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RelojLayoutComponent } from './layout/reloj-layout.component';
import { RelojLoginComponent } from './login/reloj-login.component';
import { RelojInvitationActivationComponent } from './login/reloj-invitation-activation.component';
import { relojAdminGuard, relojAuthGuard, relojLoginGuard } from './reloj-auth.guard';

const routes: Routes = [
  { path: 'activar', component: RelojInvitationActivationComponent },
  { path: 'login', component: RelojLoginComponent, canActivate: [relojLoginGuard] },
  {
    path: '',
    component: RelojLayoutComponent,
    canActivate: [relojAuthGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'asistencia' },
      {
        path: 'asistencia',
        loadChildren: () => import('./features/asistencia/asistencia.module')
          .then(module => module.AsistenciaModule)
      },
      {
        path: 'solicitudes',
        loadChildren: () => import('./features/solicitudes/solicitudes.module')
          .then(module => module.SolicitudesModule)
      },
      {
        path: 'administracion',
        canActivate: [relojAdminGuard],
        loadChildren: () => import('./features/administracion/administracion.module')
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
