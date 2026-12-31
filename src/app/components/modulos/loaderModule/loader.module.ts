import { TooltipModule } from 'primeng/tooltip';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoaderComponent } from './loader_component/loader.component';

@NgModule({
  declarations: [LoaderComponent],
  imports: [
    TooltipModule,CommonModule],
  exports:[CommonModule, LoaderComponent],
})
export class LoaderModule { }
