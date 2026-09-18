import { Component, OnInit } from '@angular/core';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'app-perfil-usuario',
  templateUrl: './../perfil-usuario.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../styles/navegador.css',
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/file_input.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/cabecera.css',
    '../../../../../styles/cards.css',
    '../../../../../styles/clientes.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/row.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/buscador.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/switches.css',
    '../../../../../styles/telefonos.css',
    './perfil-usuario.component.css',
  ]
})
export class PerfilUsuarioComponent implements OnInit {
  sidebarVisible: boolean = true;
  projectItems: MenuItem[] = [];
  constructor() { }

  ngOnInit() {
    this.projectItems = [
      {
        label: 'Analytics',
        icon: 'pi pi-chart-bar',
        expanded: true,
        items: [
          { label: 'Overview', routerLink: '/overview' },
          { label: 'Reports', routerLink: '/reports' },
          { label: 'Real-time', routerLink: '/realtime' }
        ]
      },
      { label: 'Team', icon: 'pi pi-users', routerLink: '/team' },
      { label: 'Calendar', icon: 'pi pi-calendar', routerLink: '/calendar' },
      { label: 'Documents', icon: 'pi pi-folder', routerLink: '/documents' }
    ];
  }

}
