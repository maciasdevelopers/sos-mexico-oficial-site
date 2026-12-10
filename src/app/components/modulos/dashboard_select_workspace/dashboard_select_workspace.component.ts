import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { EmpresasServService } from '../../../servicios/ssic/empresas-serv.service';
import { ChatServService } from '../../../servicios/ssic/chat-serv.service';
import { SentinelArkManager } from '../../../servicios/sentinel-ark-manager';
import { TranslateService } from '@ngx-translate/core';
import { FnzsIndicadoresService } from '../../../servicios/ssic/fnzs-indicadores.service';
import "bootstrap";
import { SessionContextService } from '../../../servicios/session-context';
import { Subject, takeUntil } from 'rxjs';
import { Router } from '@angular/router';
import { UserRoleService } from '../../../servicios/user-role.service';

@Component({
  selector: 'modulo_inside_home_englobe',
  templateUrl: './dashboard_select_workspace.component.html',
  standalone: false,
  styleUrls: [
    './dashboard_select_workspace.component.css',
    '../../../styles/navegador.css',
    '../../../styles/landing.css',
    '../../../styles/datatable.css',
    '../../../styles/colores.css',
    '../../../styles/images.css',
    '../../../styles/buttons.css',
    '../../../styles/loading.css',
    '../../../styles/collection.css',
    '../../../styles/collapsible.css',
    '../../../styles/passValidate.css',
    '../../../styles/parallax.css',
    '../../../styles/tooltips.css',
    '../../../styles/modals.css',
    '../../../styles/switches.css',
    '../../../styles/field_header.css',
    '../../../styles/cards.css',
    '../../../styles/page_landing_index.css',
  ]
})
export class DashboardSelectWorkspaceComponent implements OnInit, OnDestroy {
  busqueda_empresa: string = '';
  listEmpresasVinc: any = [];
  private destroy$ = new Subject<void>();

  constructor(
    private sentinela: SentinelArkManager,
    private chatServ: ChatServService,
    private indicadores_serv: FnzsIndicadoresService,
    private cd: ChangeDetectorRef,
    private sessionContext: SessionContextService,
    private empService: EmpresasServService,
    private userRoleService: UserRoleService,
    public router: Router,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.listaEmpresasVinculadasUser();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  listaEmpresasVinculadasUser() {
    this.empService.listaEmpresasVinc().subscribe(
      response => {
        if (response.status == 'success') {
          this.listEmpresasVinc = response.emp_result || [];
          this.cd.detectChanges();

          // If user is Owner (level >= 3) and has no registered or linked companies, redirect to register company
          if (this.userRoleService.isOwner() && this.listEmpresasVinc.length === 0) {
            this.router.navigate(['/plataformas/ssic/tecnologias_de_la_informacion/empresas']);
          }
        }
      }, error => {
        console.log(error);
      }
    );
  }

  get empresasFiltradas() {
    const termino = this.busqueda_empresa.toLowerCase().trim();
    if (!termino) return this.listEmpresasVinc;

    return this.listEmpresasVinc.filter((emp: any) =>
      emp.name_abrev?.toLowerCase().includes(termino) ||
      emp.company_name?.toLowerCase().includes(termino)
    );
  }

  seleccionarEmpresaEspacioTrabajo(empresa_token: any) {
    this.sessionContext.selectEmpresaVinc(empresa_token).subscribe({
      next: (context) => {
        //console.log(context);
        // Guardar token nuevo
        localStorage.setItem('user_code', context.large_token_access);
        sessionStorage.setItem('inside_session_code', context.large_token_access);
        this.sessionContext.setEmpresa(context);
        // Redireccionar al panel principal
        this.router.navigate(['/plataformas/home']);
      }
    });
  }
}
