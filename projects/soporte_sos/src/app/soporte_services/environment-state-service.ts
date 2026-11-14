import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class EnvironmentStateService {
private currentEnv = signal<string>(localStorage.getItem('app_env') || 'production');

  get environment() {
    return this.currentEnv();
  }

  setEnvironment(env: 'production' | 'testing') {
    localStorage.setItem('app_env', env);
    this.currentEnv.set(env);
    window.location.reload(); // Recarga la app para limpiar estados o caché
  }
}
