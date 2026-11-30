import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, of, switchMap, tap, throwError } from 'rxjs';
import * as CryptoJS from 'crypto-js';
import { Capacitor } from '@capacitor/core';
import { global } from '../../../../src/app/servicios/global_ssic';

export interface EmpresaVinculada {
  empresa_token: string;
  company_name: string;
  name_abrev: string;
}

interface LoginResponse {
  status: string;
  message?: string;
  large_token_access: string;
  dataUsers: { name: string };
}

@Injectable({ providedIn: 'root' })
export class RelojAuthService {
  private readonly apiUrl = !Capacitor.isNativePlatform()
    && ['localhost', '127.0.0.1'].includes(location.hostname)
    ? '/api/'
    : global.urlApi;

  constructor(private readonly http: HttpClient) {}

  get hasUserSession(): boolean {
    return !!sessionStorage.getItem('reloj_inside_session_code');
  }

  get isAuthenticated(): boolean {
    return this.hasUserSession && !!sessionStorage.getItem('reloj_moriah_key');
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
      switchMap(response => response.status === 'success' && response.large_token_access
        ? of(response)
        : throwError(() => new Error(response.message ?? 'No fue posible iniciar sesión.'))),
      tap(response => {
        sessionStorage.setItem('reloj_inside_session_code', response.large_token_access);
        localStorage.setItem('reloj_user_code', response.large_token_access);
        localStorage.setItem('reloj_user_info', JSON.stringify(response.dataUsers));
        localStorage.setItem('reloj_user_name', response.dataUsers?.name ?? 'Usuario');
        localStorage.setItem('reloj_session_active', 'true');
        sessionStorage.removeItem('reloj_moriah_key');
        localStorage.removeItem('reloj_moriah_key');
      }),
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
        localStorage.setItem('reloj_moriah_key', token);
        localStorage.setItem('reloj_company_name', response.company_name ?? '');
      }),
      map(() => undefined)
    );
  }

  logout(): void {
    sessionStorage.removeItem('reloj_inside_session_code');
    sessionStorage.removeItem('reloj_moriah_key');
    localStorage.removeItem('reloj_user_code');
    localStorage.removeItem('reloj_user_info');
    localStorage.removeItem('reloj_user_name');
    localStorage.removeItem('reloj_session_active');
    localStorage.removeItem('reloj_moriah_key');
    localStorage.removeItem('reloj_company_name');
  }

  private hash(value: string): string {
    const md5 = CryptoJS.MD5(value).toString();
    const sha256 = CryptoJS.SHA256(md5).toString();
    return CryptoJS.SHA512(sha256).toString();
  }
}
