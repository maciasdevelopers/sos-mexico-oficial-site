import { HttpBackend, HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of, switchMap, throwError } from 'rxjs';
import { RelojPasskeyService, type PasskeyOptions } from '../../../../projects/reloj-checador/src/app/reloj-passkey.service';
import { global } from '../shared/configuracion/global_ssic';

interface ApiResponse {
  status: string;
  message?: string;
}

interface InvitationValidationResponse extends ApiResponse {
  data?: {
    employee_name?: string;
    company_name?: string;
    masked_email?: string;
  };
}

interface RegistrationStartResponse extends ApiResponse {
  registration_grant?: string;
}

interface RegistrationOptionsResponse extends ApiResponse {
  options?: PasskeyOptions;
}

export interface InvitacionRelojPrincipal {
  nombreEmpleado: string;
  nombreEmpresa: string;
  correoEnmascarado?: string;
}

export interface RegistroPasskeyPreparado {
  registrationGrant: string;
  options: PasskeyOptions;
}

@Injectable({ providedIn: 'root' })
export class RelojInvitacionService {
  private readonly http: HttpClient;
  private readonly apiUrl = global.urlApi;

  constructor(
    backend: HttpBackend,
    private readonly passkeys: RelojPasskeyService
  ) {
    this.http = new HttpClient(backend);
  }

  validarInvitacion(token: string): Observable<InvitacionRelojPrincipal> {
    return this.post<InvitationValidationResponse>(
      'valor_humano_catalogos_trabajador_invitacion_validar',
      { token }
    ).pipe(
      switchMap(response => {
        const nombreEmpleado = response.data?.employee_name?.trim();
        const nombreEmpresa = response.data?.company_name?.trim();
        const correoEnmascarado = response.data?.masked_email?.trim();

        return response.status === 'success' && nombreEmpleado && nombreEmpresa
          ? of({ nombreEmpleado, nombreEmpresa, correoEnmascarado })
          : throwError(() => new Error(
            response.message ?? 'La invitación no es válida, expiró o ya fue utilizada.'
          ));
      })
    );
  }

  prepararRegistro(token: string): Observable<RegistroPasskeyPreparado> {
    return this.post<RegistrationStartResponse>(
      'valor_humano_catalogos_trabajador_invitacion_registro_iniciar',
      { token }
    ).pipe(
      switchMap(response => response.status === 'success' && response.registration_grant
        ? of(response.registration_grant)
        : throwError(() => new Error(
          response.message ?? 'No se pudo iniciar la activación.'
        ))),
      switchMap(registrationGrant => this.post<RegistrationOptionsResponse>(
        'valor_humano_catalogos_trabajador_passkey_registro_opciones',
        { registration_grant: registrationGrant }
      ).pipe(
        switchMap(response => response.status === 'success' && response.options
          ? of({ registrationGrant, options: response.options })
          : throwError(() => new Error(
            response.message ?? 'No se pudieron preparar las opciones de seguridad.'
          )))
      ))
    );
  }

  crearPasskey(options: PasskeyOptions): Promise<Record<string, unknown>> {
    return this.passkeys.createPasskey(options);
  }

  verificarRegistro(
    registrationGrant: string,
    attestation: Record<string, unknown>
  ): Observable<void> {
    return this.post<ApiResponse>(
      'valor_humano_catalogos_trabajador_passkey_registro_verificar',
      { registration_grant: registrationGrant, attestation }
    ).pipe(
      switchMap(response => response.status === 'success'
        ? of(undefined)
        : throwError(() => new Error(
          response.message ?? 'No se pudo completar el registro de la passkey.'
        )))
    );
  }

  passkeyDisponible(): Promise<boolean> {
    return this.passkeys.isAvailable();
  }

  private post<T>(endpoint: string, body: unknown): Observable<T> {
    return this.http.post<T>(`${this.apiUrl}${endpoint}`, body, {
      withCredentials: false
    });
  }
}
