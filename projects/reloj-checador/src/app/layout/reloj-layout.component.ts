import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Capacitor } from '@capacitor/core';
import { RelojAuthService } from '../reloj-auth.service';
import { RelojChecadorService, RelojEstado } from '../reloj-checador.service';

@Component({
  selector: 'app-reloj-layout',
  templateUrl: './reloj-layout.component.html',
  standalone: false
})
export class RelojLayoutComponent implements OnInit {
  estado: RelojEstado | null = null;
  error = '';
  apkDisponible = false;
  readonly esNativo = Capacitor.isNativePlatform();

  constructor(
    public readonly auth: RelojAuthService,
    private readonly reloj: RelojChecadorService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.cargarEstado();
    if (!this.esNativo) {
      this.reloj.verificarApk('/downloads/reloj-checador.apk').subscribe({
        next: () => this.apkDisponible = true,
        error: () => this.apkDisponible = false
      });
    }
  }

  cargarEstado(): void {
    this.error = '';
    this.reloj.estado().subscribe({
      next: response => this.estado = response,
      error: error => this.error = this.mensajeError(error)
    });
  }

  cerrarSesion(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  private mensajeError(error: { error?: { message?: string }; message?: string }): string {
    return error?.error?.message ?? error?.message ?? 'No se pudo cargar la información del usuario.';
  }
}
