import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { InvitacionReloj } from '../../interfaces/reloj-auth.interface';
import { RelojAuthService } from '../../servicios/reloj-auth.service';

@Component({
  selector: 'app-reloj-invitation-activation',
  templateUrl: './reloj-invitation-activation.component.html',
  styleUrl: './reloj-invitation-activation.component.css',
  standalone: false
})
export class RelojInvitationActivationComponent implements OnInit {
  invitacion: InvitacionReloj | null = null;
  cargando = true;
  activando = false;
  completada = false;
  error = '';
  private token = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly auth: RelojAuthService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') ?? '';
    this.limpiarTokenDeUrl();

    if (!this.token) {
      this.cargando = false;
      this.error = 'El enlace no contiene una invitación válida.';
      return;
    }

    this.auth.validarInvitacion(this.token).subscribe({
      next: invitacion => {
        this.invitacion = invitacion;
        this.cargando = false;
      },
      error: error => {
        this.cargando = false;
        this.mostrarError(error);
      }
    });
  }

  activar(): void {
    if (this.activando || !this.invitacion || !this.token) {
      return;
    }

    this.error = '';
    this.activando = true;
    this.auth.activarInvitacion(this.token).subscribe({
      next: () => {
        this.activando = false;
        this.completada = true;
      },
      error: error => {
        this.activando = false;
        this.mostrarError(error);
      }
    });
  }

  irAlAcceso(): void {
    this.router.navigate(['/login']);
  }

  private limpiarTokenDeUrl(): void {
    if (this.route.snapshot.queryParamMap.has('token')) {
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { token: null },
        queryParamsHandling: 'merge',
        replaceUrl: true
      });
    }
  }

  private mostrarError(error: { error?: { message?: string }; message?: string }): void {
    this.error = error?.error?.message ?? error?.message ?? 'No se pudo validar la invitación.';
  }
}
