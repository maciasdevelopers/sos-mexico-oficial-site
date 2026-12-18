import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MisSolicitudesComponent } from './mis-solicitudes.component';

@NgModule({
  declarations: [MisSolicitudesComponent],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild([{ path: '', component: MisSolicitudesComponent }])
  ]
})
export class SolicitudesModule { }
