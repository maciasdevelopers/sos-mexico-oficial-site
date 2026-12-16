import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { takeUntil } from 'rxjs';
import { EmpresasServService } from '../../../../../servicios/modulo_configuracion_general/empresas-serv.service';
import { SessionContextService } from '../../../../../servicios/shared/security/session-context';

@Component({
  selector: 'app-perfil-usuario-empresas',
  standalone: false,
  templateUrl: './perfil-usuario-empresas.html',
  styleUrls: [
    '../../../../../styles/navegador.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/login.css',
    '../../../../../styles/images.css',
    '../../../../../styles/field_header.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/collection.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/passValidate.css',
    '../../../../../styles/parallax.css',
    '../../../../../styles/modals.css',
    './perfil-usuario-empresas.css'
  ],
})
export class PerfilUsuarioEmpresas implements OnInit{
  listEmpresasUserVinculadas: any = [];

  constructor(
    private cd: ChangeDetectorRef,
    protected readonly sessionContext: SessionContextService,
    private empService: EmpresasServService
  ) {
  }

  ngOnInit(): void {
    this.listaEmpresasVinculadasUser();
  }

  listaEmpresasVinculadasUser() {
    this.empService.listaEmpresasVinc().subscribe(
      response => {
        if (response.status == 'success') {
          this.listEmpresasUserVinculadas = response.emp_result;
          this.cd.detectChanges();
          //console.log(this.listEmpresasUserVinculadas);

          for (let i = 0; i < this.listEmpresasUserVinculadas.length; i++) {
            const emp = this.listEmpresasUserVinculadas[i];
            if (emp["emp_token"] == this.sessionContext.empresa_data?.empresa_token) {
              emp["active_class"] = "active";
            } else {
              emp["active_class"] = "";
            }
          }
        }
      }, error => { console.log(error); }
    );
  }
}
