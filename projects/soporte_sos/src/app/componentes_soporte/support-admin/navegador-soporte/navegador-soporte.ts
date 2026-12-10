import { Component, OnDestroy, OnInit } from '@angular/core';
import { ThemeTemplateService } from '../../../soporte_services/theme-template-service';
import Swal from 'sweetalert2';
import { TranslateService } from '@ngx-translate/core';
import { SecurityArkManager } from '../../../soporte_services/sesiones/security-ark-manager';
import { Router } from '@angular/router';
import { Subject, takeUntil, timer } from 'rxjs';
import { SupportSesionService } from '../../../soporte_services/sesiones/support-sesion-service';

@Component({
  selector: 'soporte_admin_navegador',
  standalone: false,
  templateUrl: './navegador-soporte.html',
  styleUrl: './navegador-soporte.css'
})
export class NavegadorSoporte implements OnInit, OnDestroy {
  private destruiyeAdmiNavBar$ = new Subject<void>();

  constructor(
    private routerr: Router,
    public themeService: ThemeTemplateService,
    private translate: TranslateService,
    private ark_security:SecurityArkManager,
    private sessionContext: SupportSesionService
  ) {
    // //console.log(this.sessionContext.lenguaje);
    // this.translate.use(this.sessionContext.lenguaje/*this.settings_lenguaje_string*/);
  }

  ngOnInit(): void {
    this.sessionContext.lenguaje$.pipe(takeUntil(this.destruiyeAdmiNavBar$)).subscribe(lang => {
      if (lang) {
        //console.log(lang);
        this.translate.use(lang);
      }
    });
  }

  cambiarTema(): void {
    this.themeService.toggleTheme();
  }

  logOutSupport() {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_logout"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_logout"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        
        this.ark_security.support_logout().subscribe({
          next: (response: any) => {
            if (response.status === 'success') {
              this.ejecutarCierreSesionLocal();
            } else {
              console.warn('Respuesta inesperada en logout:', response);
              // Por seguridad, limpiamos la sesión local de todos modos
              this.ejecutarCierreSesionLocal();
            }
          },
          error: (error: any) => {
            console.error('Error durante el logout en backend:', error);
            // Si el token ya caducó en el backend (401), forzamos la salida local
            this.ejecutarCierreSesionLocal();
          }
        });
      }
    });
  }
  
  private ejecutarCierreSesionLocal(): void {
    this.sessionContext.setLenguaje('es');
    this.sessionContext.clear();
    localStorage.clear();
    sessionStorage.clear();
    this.routerr.navigate(['/']);
  }

  ngOnDestroy() {
    this.destruiyeAdmiNavBar$.next();
    this.destruiyeAdmiNavBar$.complete();
  }
}
