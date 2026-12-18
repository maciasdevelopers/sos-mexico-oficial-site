import { isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RelojInvitacionService } from '../../servicios/modulo_ssic_vhumano/reloj-invitacion.service';
import type { InvitacionRelojPrincipal, RegistroPasskeyPreparado } from '../../servicios/modulo_ssic_vhumano/reloj-invitacion.service';

@Component({
  selector: 'app-reloj-invitacion-activacion',
  templateUrl: './reloj-invitacion-activacion.component.html',
  styleUrls: ['./reloj-invitacion-activacion.component.css'],
  standalone: false
})
export class RelojInvitacionActivacionComponent implements OnInit {
  invitacion: InvitacionRelojPrincipal | null = null;
  registro: RegistroPasskeyPreparado | null = null;
  cargando = true;
  procesando = false;
  confirmoIdentidad = false;
  passkeyDisponible = false;
  completada = false;
  error = '';

  private token = '';
  private readonly esNavegador: boolean;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly invitaciones: RelojInvitacionService,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.esNavegador = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') ?? '';

    if (!this.token) {
      this.cargando = false;
      this.error = 'El enlace no contiene una invitación válida.';
      return;
    }

    if (!this.esNavegador) {
      return;
    }

    this.limpiarTokenDeUrl();

    this.invitaciones.passkeyDisponible().then(disponible => {
      this.passkeyDisponible = disponible;
    }).catch(() => {
      this.passkeyDisponible = false;
    });

    this.invitaciones.validarInvitacion(this.token).subscribe({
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

  prepararRegistro(): void {
    if (this.procesando || !this.confirmoIdentidad || !this.invitacion || !this.token) {
      return;
    }

    this.error = '';
    this.procesando = true;
    this.invitaciones.prepararRegistro(this.token).subscribe({
      next: registro => {
        this.registro = registro;
        this.procesando = false;
      },
      error: error => {
        this.procesando = false;
        this.mostrarError(error);
      }
    });
  }

  async registrarPasskey(): Promise<void> {
    if (this.procesando || !this.registro) {
      return;
    }

    this.error = '';
    this.procesando = true;

    try {
      const attestation = await this.invitaciones.crearPasskey(this.registro.options);
      this.invitaciones.verificarRegistro(
        this.registro.registrationGrant,
        attestation
      ).subscribe({
        next: () => {
          this.procesando = false;
          this.completada = true;
          this.token = '';
        },
        error: error => {
          this.procesando = false;
          this.mostrarError(error);
        }
      });
    } catch (error) {
      this.procesando = false;
      this.mostrarError(error);
    }
  }

  volverAlInicio(): void {
    this.router.navigate(['/']);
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

  private mostrarError(error: unknown): void {
    const apiMessage = typeof error === 'object' && error !== null
      ? (error as { error?: { message?: string }; message?: string }).error?.message
        ?? (error as { message?: string }).message
      : undefined;

    this.error = apiMessage
      ?? 'No se pudo completar la activación. Solicita una nueva invitación al administrador.';
  }
}
