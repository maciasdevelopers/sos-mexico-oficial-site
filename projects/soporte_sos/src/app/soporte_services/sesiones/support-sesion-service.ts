import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, map, Observable, of, Subscription, switchMap, tap, timer } from 'rxjs';
import { HttpClient } from '@angular/common/http';
const ROLES_ADMINISTRATIVOS = ['MADM','ONWR','RADM'];

@Injectable({
  providedIn: 'root'
})
export class SupportSesionService {
  public url: string = "https://testsistemas.sos-mexico.com.mx/api/";
  private jerarquiaSubject = new BehaviorSubject<any>(null);
  private lenguajeSubject = new BehaviorSubject<any>(localStorage.getItem('system_lenguaje') || 'es');
  private privilegio_crearSubject = new BehaviorSubject<any>(null);
  private privilegio_editarSubject = new BehaviorSubject<any>(null);
  private privilegio_consultaSubject = new BehaviorSubject<any>(null);
  private privilegio_eliminaSubject = new BehaviorSubject<any>(null);
  private privilegio_ver_docsSubject = new BehaviorSubject<any>(null);

  public lenguaje$ = this.lenguajeSubject.asObservable();

  constructor(private http: HttpClient) {}

  recargarSesionHeartbeat(): Observable<any> {
    const url_completa = this.url + 'session_heartbeat';
    return this.http.get<any>(url_completa);
  }

  get jerarquia(): any {
    return this.jerarquiaSubject.value;
  }

  /**
   * Getter booleano directo para usar en TypeScript / Guards
   */
  get canManageSettings(): boolean {
    const jerarquiaActual = this.jerarquiaSubject.value;
    return jerarquiaActual ? ROLES_ADMINISTRATIVOS.includes(jerarquiaActual) : false;
  }

  /**
   * Observable booleano para usar en Templates HTML mediante el pipe async
   */
  get canManageSettings$(): Observable<boolean> {
    return this.jerarquiaSubject.pipe(
      map(jerarquia => jerarquia ? ROLES_ADMINISTRATIVOS.includes(jerarquia) : false)
    );
  }

  /**
   * Opcional: Si deseas exponer la capacidad de autorizar compras (SNR2, MSTR, etc.)
   */
  get canAuthorizePurchases(): boolean {
    const jerarquiaActual = this.jerarquiaSubject.value;
    const rolesSupervisores = ['SNR2', ...ROLES_ADMINISTRATIVOS];
    return jerarquiaActual ? rolesSupervisores.includes(jerarquiaActual) : false;
  }

  get lenguaje(): any {
    return this.lenguajeSubject.value;
  }

  setLenguaje(lang: string): void {
    if (lang) {
      localStorage.setItem('system_lenguaje', lang);
      this.lenguajeSubject.next(lang);
    }
  }

  get privilegio_crear(): any {
    return this.privilegio_crearSubject.value;
  }

  get privilegio_editar(): any {
    return this.privilegio_editarSubject.value;
  }
      
  get privilegio_consulta(): any {
    return this.privilegio_consultaSubject.value;
  }

  get privilegio_elimina(): any {
    return this.privilegio_eliminaSubject.value;
  }

  get privilegio_ver_docs(): any {
    return this.privilegio_ver_docsSubject.value;
  }

  get user_inside(): any {
    return this.privilegio_ver_docsSubject.value;
  }

  loadContext(): Observable<any> {
    return this.http.get<any>('/api/session/context');
  }

  setContext(context: any): void {
    this.jerarquiaSubject.next(context.permisos ?? null);
    this.lenguajeSubject.next(context.permisos ?? null);
    this.privilegio_crearSubject.next(context.permisos ?? null);
    this.privilegio_editarSubject.next(context.permisos ?? null);
    this.privilegio_consultaSubject.next(context.permisos ?? null);
    this.privilegio_eliminaSubject.next(context.permisos ?? null);
    this.privilegio_ver_docsSubject.next(context.permisos ?? null);
  }

  recuperarSession(): Observable<any>{
    const esProbableQueTengaSesion = localStorage.getItem('session_active');

    // Si no hay bandera, retornamos 'null' inmediatamente sin tocar el backend.
    // Esto evita el error 401 en consola para usuarios nuevos/invitados.
    if (!esProbableQueTengaSesion) {
      //console.log('No hay bandera de sesión, saltando recuperación.');
      return of(null);
    }

    const url_completa = this.url + 'usuario_recupera_user_empresa';
    return this.http.post<any>(url_completa,{withCredentials:true})
    .pipe(
      tap((data) => {
        if (data.status === 'success') {
          console.log('Sesión recuperada:', data);
          this.jerarquiaSubject.next(data.main_jerarquia);
          this.lenguajeSubject.next(data.lenguaje);
          this.privilegio_crearSubject.next(data.main_privilegio_crear);
          this.privilegio_editarSubject.next(data.main_privilegio_editar);
          this.privilegio_consultaSubject.next(data.main_privilegio_consulta);
          this.privilegio_eliminaSubject.next(data.main_privilegio_elimina);
          this.privilegio_ver_docsSubject.next(data.main_privilegio_ver_docs);
        }
      }),
      catchError((err) => {
        // Si falla (401/403), no rompemos la app, solo iniciamos sin sesión (null)
        console.warn('Sesión no activa o expirada');
        return of(null);
      })
    );
  }

  clear(): void {
    this.jerarquiaSubject.next(null);
    this.lenguajeSubject.next(null);
    this.privilegio_crearSubject.next(null);
    this.privilegio_editarSubject.next(null);
    this.privilegio_consultaSubject.next(null);
    this.privilegio_eliminaSubject.next(null);
    this.privilegio_ver_docsSubject.next(null);
  }
}
