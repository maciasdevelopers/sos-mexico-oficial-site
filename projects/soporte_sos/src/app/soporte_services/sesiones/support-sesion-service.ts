import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, map, Observable, of, Subscription, switchMap, tap, timer } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SupportSesionService {
  private apiUrl = environment.apiUrl;
  private lenguajeSubject = new BehaviorSubject<any>(localStorage.getItem('system_lenguaje') || 'es');

  public lenguaje$ = this.lenguajeSubject.asObservable();

  constructor(private http: HttpClient) {}

  recargarSesionHeartbeat(): Observable<any> {
    const url_completa = `${this.apiUrl}session_heartbeat`;
    return this.http.get<any>(url_completa);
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

  loadContext(): Observable<any> {
    return this.http.get<any>('/api/session/context');
  }

  setContext(context: any): void {
    this.lenguajeSubject.next(context.permisos ?? null);
  }

  recuperarSession(): Observable<any>{
    const esProbableQueTengaSesion = localStorage.getItem('session_active');

    // Si no hay bandera, retornamos 'null' inmediatamente sin tocar el backend.
    // Esto evita el error 401 en consola para usuarios nuevos/invitados.
    if (!esProbableQueTengaSesion) {
      //console.log('No hay bandera de sesión, saltando recuperación.');
      return of(null);
    }

    const url_completa = `${this.apiUrl}usuario_recupera_user_empresa`;
    return this.http.post<any>(url_completa,{withCredentials:true})
    .pipe(
      tap((data) => {
        if (data.status === 'success') {
          console.log('Sesión recuperada:', data);
          this.lenguajeSubject.next(data.lenguaje);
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
    this.lenguajeSubject.next(null);
  }
}
