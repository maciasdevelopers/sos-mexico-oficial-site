import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RelojAuthService } from '../../servicios/reloj-auth.service';
import { RelojChecadorService } from '../../servicios/reloj-checador.service';
import { RelojPushService } from '../../servicios/reloj-push.service';
import { RelojEstado } from '../../interfaces/reloj-checador.interface';

@Component({
  selector: 'app-reloj-layout',
  templateUrl: './reloj-layout.component.html',
  standalone: false
})
export class RelojLayoutComponent implements OnInit, OnDestroy {
  estado: RelojEstado | null = null;
  error = '';
  errorNotificaciones = '';
  cargando = true;
  progreso = 0;
  private registroPushEnCurso = false;
  private progresoTimer: ReturnType<typeof setInterval> | null = null;
  private progresoFinTimer: ReturnType<typeof setTimeout> | null = null;
  constructor(
    public readonly auth: RelojAuthService,
    private readonly reloj: RelojChecadorService,
    private readonly push: RelojPushService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.cargarEstado();
  }

  ngOnDestroy(): void {
    this.detenerProgreso();
  }

  cargarEstado(): void {
    this.error = '';
    this.cargando = true;
    this.progreso = 0;
    this.iniciarProgreso();
    this.reloj.estado().subscribe({
      next: response => {
        this.detenerProgreso();
        this.progreso = 100;
        this.estado = response;
        this.registrarNotificaciones();
        this.progresoFinTimer = setTimeout(() => {
          this.cargando = false;
          this.progresoFinTimer = null;
        }, 250);
      },
      error: error => {
        this.detenerProgreso();
        this.cargando = false;
        this.error = this.mensajeError(error);
      }
    });
  }

  cerrarSesion(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  registrarNotificaciones(): void {
    if (!this.auth.hasEmployeeSession || this.registroPushEnCurso) {
      return;
    }

    this.registroPushEnCurso = true;
    void this.push.registrarToken()
      .then(() => {
        this.errorNotificaciones = '';
      })
      .catch(error => {
        console.error(
          'No se pudo registrar el token push del trabajador.',
          error instanceof Error ? error.name : 'Error desconocido'
        );
        this.errorNotificaciones = 'No se pudieron habilitar las notificaciones. Puedes volver a intentarlo.';
      })
      .finally(() => {
        this.registroPushEnCurso = false;
      });
  }

  private iniciarProgreso(): void {
    this.detenerProgreso();
    this.progresoTimer = setInterval(() => {
      this.progreso = Math.min(92, this.progreso + 4);
    }, 100);
  }

  private detenerProgreso(): void {
    if (this.progresoTimer !== null) {
      clearInterval(this.progresoTimer);
      this.progresoTimer = null;
    }
    if (this.progresoFinTimer !== null) {
      clearTimeout(this.progresoFinTimer);
      this.progresoFinTimer = null;
    }
  }

  private mensajeError(error: { error?: { message?: string }; message?: string }): string {
    return error?.error?.message ?? error?.message ?? 'No se pudo cargar la información del usuario.';
  }
}
