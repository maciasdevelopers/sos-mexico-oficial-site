import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, from, map, of, switchMap, tap, throwError } from 'rxjs';
import * as CryptoJS from 'crypto-js';
import { EmpresaVinculada, InvitacionReloj } from '../interfaces/reloj-auth.interface';
import { PasskeyOptions } from '../interfaces/reloj-passkey.interface';
import { RelojApiConfigService } from './reloj-api-config.service';
import { RelojPasskeyService } from './reloj-passkey.service';
import { RELOJ_SKIP_AUTH } from '../interceptores/reloj-auth.interceptor';

interface LoginResponse {
  status: string;
  message?: string;
  auth_type?: 'employee';
  large_token_access: string;
  dataUsers?: { name?: string };
}

interface PasskeyOptionsResponse {
  status: string;
  message?: string;
  options?: PasskeyOptions;
}

interface InvitationValidationResponse {
  status: string;
  message?: string;
  data?: {
    employee_name?: string;
    company_name?: string;
  };
}

interface RegistrationStartResponse {
  status: string;
  message?: string;
  registration_grant?: string;
}

@Injectable({ providedIn: 'root' })
export class RelojAuthService {
  private readonly apiUrl: string;

  constructor(
    private readonly http: HttpClient,
    private readonly passkeys: RelojPasskeyService,
    apiConfig: RelojApiConfigService
  ) {
    this.apiUrl = apiConfig.apiUrl;
  }

  get hasUserSession(): boolean {
    return !!sessionStorage.getItem('reloj_inside_session_code');
  }

  get hasEmployeeSession(): boolean {
    return !!sessionStorage.getItem('reloj_employee_session_code');
  }

  get isAuthenticated(): boolean {
    return this.hasEmployeeSession
      || (this.hasUserSession && !!sessionStorage.getItem('reloj_moriah_key'));
  }

  get userName(): string {
    return localStorage.getItem('reloj_user_name') ?? 'Usuario';
  }

  login(codigoAcceso: string, contrasena: string): Observable<void> {
    const body = {
      codigo_acceso: this.hash(codigoAcceso.trim()),
      contrasena: this.hash(contrasena),
      token_device: ''
    };

    return this.http.post<LoginResponse>(`${this.apiUrl}usuario_login_main`, body).pipe(
      switchMap(response => this.requireLoginResponse(response)),
      tap(response => this.storeUserSession(response)),
      map(() => undefined)
    );
  }

  loginConPasskey(): Observable<void> {
    return this.postPublic<PasskeyOptionsResponse>(
      'valor_humano_catalogos_trabajador_passkey_login_opciones',
      {}
    ).pipe(
      switchMap(response => this.requireOptions(response)),
      switchMap(options => from(this.passkeys.getPasskey(options))),
      switchMap(assertion => this.postPublic<LoginResponse>(
        'valor_humano_catalogos_trabajador_passkey_login_verificar',
        { assertion }
      )),
      switchMap(response => this.requireLoginResponse(response)),
      tap(response => this.storeUserSession(response)),
      map(() => undefined)
    );
  }

  validarInvitacion(token: string): Observable<InvitacionReloj> {
    return this.postPublic<InvitationValidationResponse>(
      'valor_humano_catalogos_trabajador_invitacion_validar',
      { token }
    ).pipe(
      switchMap(response => {
        const employeeName = response.data?.employee_name?.trim();
        const companyName = response.data?.company_name?.trim();
        return response.status === 'success' && employeeName && companyName
          ? of({ nombreEmpleado: employeeName, nombreEmpresa: companyName })
          : throwError(() => new Error(response.message ?? 'La invitación no es válida o ya venció.'));
      })
    );
  }

  activarInvitacion(token: string): Observable<void> {
    return this.postPublic<RegistrationStartResponse>(
      'valor_humano_catalogos_trabajador_invitacion_registro_iniciar',
      { token }
    ).pipe(
      switchMap(response => response.status === 'success' && response.registration_grant
        ? of(response.registration_grant)
        : throwError(() => new Error(response.message ?? 'No se pudo iniciar la activación.'))),
      switchMap(registrationGrant => this.postPublic<PasskeyOptionsResponse>(
        'valor_humano_catalogos_trabajador_passkey_registro_opciones',
        { registration_grant: registrationGrant }
      ).pipe(
        switchMap(response => this.requireOptions(response)),
        switchMap(options => from(this.passkeys.createPasskey(options)).pipe(
          map(attestation => ({ registrationGrant, attestation }))
        ))
      )),
      switchMap(({ registrationGrant, attestation }) => this.postPublic<LoginResponse>(
        'valor_humano_catalogos_trabajador_passkey_registro_verificar',
        { registration_grant: registrationGrant, attestation }
      )),
      switchMap(response => this.requireLoginResponse(response)),
      tap(response => this.storeUserSession(response)),
      map(() => undefined)
    );
  }

  empresasVinculadas(): Observable<EmpresaVinculada[]> {
    return this.http.post<{ status: string; emp_result?: EmpresaVinculada[]; message?: string }>(
      `${this.apiUrl}catalogo_empresas_vinculadas`,
      {}
    ).pipe(
      switchMap(response => response.status === 'success'
        ? of(response.emp_result ?? [])
        : throwError(() => new Error(response.message ?? 'No se pudieron cargar las empresas vinculadas.')))
    );
  }

  seleccionarEmpresa(empresaToken: string): Observable<void> {
    return this.http.post<{ status: string; message?: string; large_token_access?: string; company_name?: string }>(
      `${this.apiUrl}select_empresa_vinculada`,
      { empresa_token: empresaToken }
    ).pipe(
      switchMap(response => response.status === 'success' && response.large_token_access
        ? of(response)
        : throwError(() => new Error(response.message ?? 'No se pudo seleccionar la empresa.'))),
      tap(response => {
        const token = response.large_token_access!;
        sessionStorage.setItem('reloj_inside_session_code', token);
        sessionStorage.setItem('reloj_moriah_key', token);
        localStorage.setItem('reloj_company_name', response.company_name ?? '');
      }),
      map(() => undefined)
    );
  }

  logout(): void {
    sessionStorage.removeItem('reloj_inside_session_code');
    sessionStorage.removeItem('reloj_moriah_key');
    sessionStorage.removeItem('reloj_employee_session_code');
    localStorage.removeItem('reloj_user_code');
    localStorage.removeItem('reloj_user_info');
    localStorage.removeItem('reloj_user_name');
    localStorage.removeItem('reloj_session_active');
    localStorage.removeItem('reloj_moriah_key');
    localStorage.removeItem('reloj_company_name');
  }

  private postPublic<T>(endpoint: string, body: unknown): Observable<T> {
    return this.http.post<T>(
      `${this.apiUrl}${endpoint}`,
      body,
      {
        context: new HttpContext().set(RELOJ_SKIP_AUTH, true),
        withCredentials: false
      }
    );
  }

  private requireOptions(response: PasskeyOptionsResponse): Observable<PasskeyOptions> {
    return response.status === 'success' && response.options
      ? of(response.options)
      : throwError(() => new Error(response.message ?? 'El servidor no devolvió opciones para la passkey.'));
  }

  private requireLoginResponse(response: LoginResponse): Observable<LoginResponse> {
    return response.status === 'success' && response.large_token_access
      ? of(response)
      : throwError(() => new Error(response.message ?? 'No fue posible iniciar sesión.'));
  }

  private storeUserSession(response: LoginResponse): void {
    if (response.auth_type === 'employee') {
      sessionStorage.setItem('reloj_employee_session_code', response.large_token_access);
      sessionStorage.removeItem('reloj_inside_session_code');
      sessionStorage.removeItem('reloj_moriah_key');
      localStorage.setItem('reloj_user_info', JSON.stringify(response.dataUsers ?? {}));
      localStorage.setItem('reloj_user_name', response.dataUsers?.name ?? 'Trabajador');
      localStorage.setItem('reloj_session_active', 'true');
      localStorage.removeItem('reloj_moriah_key');
      localStorage.removeItem('reloj_company_name');
      return;
    }

    sessionStorage.removeItem('reloj_employee_session_code');
    sessionStorage.setItem('reloj_inside_session_code', response.large_token_access);
    localStorage.setItem('reloj_user_info', JSON.stringify(response.dataUsers ?? {}));
    localStorage.setItem('reloj_user_name', response.dataUsers?.name ?? 'Usuario');
    localStorage.setItem('reloj_session_active', 'true');
    sessionStorage.removeItem('reloj_moriah_key');
    localStorage.removeItem('reloj_moriah_key');
  }

  private hash(value: string): string {
    const md5 = CryptoJS.MD5(value).toString();
    const sha256 = CryptoJS.SHA256(md5).toString();
    return CryptoJS.SHA512(sha256).toString();
  }
}
