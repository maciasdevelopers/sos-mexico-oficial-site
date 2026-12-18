import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { EmpresaVinculada, RelojAuthService } from '../reloj-auth.service';
import { RelojPasskeyService } from '../reloj-passkey.service';

@Component({
  selector: 'app-reloj-login',
  templateUrl: './reloj-login.component.html',
  styleUrl: './reloj-login.component.css',
  standalone: false
})
export class RelojLoginComponent implements OnInit {
  codigoAcceso = '';
  contrasena = '';
  empresas: EmpresaVinculada[] = [];
  empresaSeleccionada = '';
  cargando = false;
  error = '';
  passkeyDisponible = false;
  passkeyAviso = '';
  mostrarLoginTradicional = false;

  constructor(
    private readonly auth: RelojAuthService,
    private readonly passkeys: RelojPasskeyService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.passkeys.isAvailable().then(available => {
      this.passkeyDisponible = available;
      this.mostrarLoginTradicional = !available;
      if (!available) {
        this.passkeyAviso = 'Este dispositivo no tiene disponible el acceso con passkey.';
      }
    }).catch(() => {
      this.passkeyDisponible = false;
      this.mostrarLoginTradicional = true;
      this.passkeyAviso = 'No se pudo comprobar el acceso con passkey. Puedes usar tu cuenta habitual.';
    });

    if (this.auth.hasUserSession && !this.auth.isAuthenticated) {
      this.cargarEmpresas();
    }
  }

  iniciarConPasskey(): void {
    if (this.cargando || !this.passkeyDisponible) {
      return;
    }
    this.error = '';
    this.cargando = true;
    this.auth.loginConPasskey().subscribe({
      next: () => {
        this.cargando = false;
        this.cargarEmpresas();
      },
      error: error => {
        this.cargando = false;
        this.mostrarError(error);
      }
    });
  }

  iniciarSesion(): void {
    if (this.cargando || !this.codigoAcceso.trim() || !this.contrasena) {
      return;
    }
    this.error = '';
    this.cargando = true;
    this.auth.login(this.codigoAcceso, this.contrasena).subscribe({
        next: () => {
          this.cargando = false;
          this.contrasena = '';
          this.cargarEmpresas();
        },
        error: error => {
          this.cargando = false;
          this.mostrarError(error);
        }
      });
  }

  cargarEmpresas(): void {
    this.error = '';
    this.cargando = true;
    this.auth.empresasVinculadas().subscribe({
        next: empresas => {
          this.cargando = false;
          this.empresas = empresas;
          if (empresas.length === 0) {
            this.error = 'Tu usuario no tiene empresas vinculadas para acceder al reloj checador.';
          } else if (empresas.length === 1) {
            this.empresaSeleccionada = empresas[0].empresa_token;
            this.seleccionarEmpresa();
          }
        },
        error: error => {
          this.cargando = false;
          this.mostrarError(error);
        }
      });
  }

  seleccionarEmpresa(): void {
    if (!this.empresaSeleccionada || this.cargando) {
      return;
    }
    this.error = '';
    this.cargando = true;
    this.auth.seleccionarEmpresa(this.empresaSeleccionada).subscribe({
        next: () => this.router.navigate(['/']),
        error: error => {
          this.cargando = false;
          this.mostrarError(error);
        }
      });
  }

  cambiarUsuario(): void {
    this.auth.logout();
    this.empresas = [];
    this.empresaSeleccionada = '';
    this.error = '';
    this.mostrarLoginTradicional = !this.passkeyDisponible;
  }

  private mostrarError(error: { error?: { message?: string }; message?: string }): void {
    this.error = error?.error?.message ?? error?.message ?? 'No se pudo completar el inicio de sesión.';
  }
}
