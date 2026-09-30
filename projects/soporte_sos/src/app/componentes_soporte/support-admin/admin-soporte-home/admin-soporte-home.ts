import { Component, OnDestroy, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { SupportSesionService } from '../../../soporte_services/sesiones/support-sesion-service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'soporte_admin_home',
  standalone: false,
  templateUrl: './admin-soporte-home.html',
  styleUrls:[
    '../../../../css_soporte/input_group.css',
    '../../../../css_soporte/buttons.css',
    '../../../../css_soporte/login.css',
    './admin-soporte-home.css'
  ],
})
export class AdminSoporteHome{
  seccion_navegacion: string = 'inicio';
  mostrarBienvenida: boolean = true;

  finalizarBienvenida(): void {
    // Al recibir el evento del 100%, ocultamos el componente de bienvenida
    this.mostrarBienvenida = false;
  }
}
