import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RelojAuthService } from '../../servicios/reloj-auth.service';

@Component({
  selector: 'app-reloj-home-redirect',
  template: '',
  standalone: false
})
export class RelojHomeRedirectComponent implements OnInit {
  constructor(
    private readonly auth: RelojAuthService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    const destino = this.auth.hasEmployeeSession ? '/asistencia' : '/administracion';
    void this.router.navigateByUrl(destino, { replaceUrl: true });
  }
}
