import { Component } from '@angular/core';
import { ThemeTemplateService } from '../../../soporte_services/theme-template-service';

@Component({
  selector: 'soporte_admin_navegador',
  standalone: false,
  templateUrl: './navegador-soporte.html',
  styleUrl: './navegador-soporte.css'
})
export class NavegadorSoporte {

  constructor(public themeService: ThemeTemplateService) {}

  cambiarTema(): void {
    this.themeService.toggleTheme();
  }
}
