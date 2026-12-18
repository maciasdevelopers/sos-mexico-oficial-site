import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MiAsistenciaComponent } from './mi-asistencia.component';

@NgModule({
  declarations: [MiAsistenciaComponent],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild([{ path: '', component: MiAsistenciaComponent }])
  ]
})
export class AsistenciaModule { }
