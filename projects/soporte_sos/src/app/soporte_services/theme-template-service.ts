import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeTemplateService {
  private readonly THEME_KEY = 'app_theme';
  private currentTheme: 'light' | 'dark' = 'light';

  constructor(){
    this.cargarTema();
  }
  
  private cargarTema(): void {
    const savedTema = localStorage.getItem(this.THEME_KEY) as 'light' | 'dark' | null;

    if (savedTema) {
      this.currentTheme = savedTema;
    } else {
      // Si el SO del usuario prefiere modo oscuro por defecto
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.currentTheme = prefersDark ? 'dark' : 'light';
    }

    this.aplicarTema(this.currentTheme);
  }

  // Obtiene el tema activo actual
  getTemaActual(): 'light' | 'dark' {
    return this.currentTheme;
  }

// Alterna entre claro y oscuro
  toggleTheme(): void {
    this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
    localStorage.setItem(this.THEME_KEY, this.currentTheme);
    this.aplicarTema(this.currentTheme);
  }

  // Asigna el atributo nativo de Bootstrap 5 al HTML
  private aplicarTema(theme: 'light' | 'dark'): void {
    document.documentElement.setAttribute('data-bs-theme', theme);
  }
}
