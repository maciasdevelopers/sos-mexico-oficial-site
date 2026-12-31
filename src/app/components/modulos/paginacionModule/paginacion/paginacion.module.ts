import { TooltipModule } from 'primeng/tooltip';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PaginacionComponent } from './paginacion.component';



@NgModule({
  declarations: [PaginacionComponent],
  imports: [
    TooltipModule,
    CommonModule
  ],
  exports:[PaginacionComponent],
})
export class PaginacionModule { }
