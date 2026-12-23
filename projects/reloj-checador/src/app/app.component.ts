import { Component, OnInit, signal } from '@angular/core';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  standalone: false,
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  protected readonly title = signal('reloj-checador');

  constructor(private readonly router: Router) {}

  ngOnInit(): void {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    void CapacitorApp.addListener('appUrlOpen', ({ url }) => this.abrirEnlaceInvitacion(url));
    void CapacitorApp.getLaunchUrl().then(result => {
      if (result?.url) {
        this.abrirEnlaceInvitacion(result.url);
      }
    });
  }

  private abrirEnlaceInvitacion(enlace: string): void {
    const url = new URL(enlace);
    const hashQuery = url.hash.includes('?') ? url.hash.substring(url.hash.indexOf('?') + 1) : '';
    const token = url.searchParams.get('token') ?? new URLSearchParams(hashQuery).get('token');
    if (token) {
      this.router.navigate(['/activar'], { queryParams: { token } });
    }
  }
}
