import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AsistenciaDashboardComponent } from './asistencia-dashboard/asistencia-dashboard.component';
import { RelojLoginComponent } from './login/reloj-login.component';
import { relojAuthGuard, relojLoginGuard } from './reloj-auth.guard';

const routes: Routes = [
  { path: 'login', component: RelojLoginComponent, canActivate: [relojLoginGuard] },
  { path: '', component: AsistenciaDashboardComponent, canActivate: [relojAuthGuard] },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { useHash: true })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
