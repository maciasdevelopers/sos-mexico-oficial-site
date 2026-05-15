import { CommonModule } from '@angular/common';
import { NgModule,LOCALE_ID } from '@angular/core';
//https://chatgpt.com/c/67724322-11d8-800e-b8a0-07914749fccb
////import { NgxSearchFilterModule } from 'ngx-search-filter';
import { RouterModule } from '@angular/router';
import { FullCalendarModule } from '@fullcalendar/angular';
import { HttpClientModule, HttpClient, HTTP_INTERCEPTORS, provideHttpClient } from '@angular/common/http';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { NgxCaptureModule } from 'ngx-capture';
import { NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxFileDropModule } from 'ngx-file-drop';
import { FormsModule } from '@angular/forms';
//import { TooltipModule } from 'ng2-tooltip-directive-ng13fix';
//import { SocketIoModule, SocketIoConfig } from 'ngx-socket-io';
//import { BrowserModule } from '@angular/platform-browser';
import { NgOptimizedImage } from '@angular/common';
import { FooterComponent } from './footer_inside/footer_inside.component';


@NgModule({
  declarations: [
    FooterComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    NgbPaginationModule,
    NgxCaptureModule,
    ////NgxSearchFilterModule,
    //NgxFileDropModule,
    //BrowserModule,
    //FullCalendarModule,
    //TooltipModule,
    NgOptimizedImage
    ////RouterModule.forChild(rou
  ],
  providers: [
    provideHttpClient(),
  ],
  exports:[
    FormsModule,
    FooterComponent
  ],
})
export class FooterModule { }
