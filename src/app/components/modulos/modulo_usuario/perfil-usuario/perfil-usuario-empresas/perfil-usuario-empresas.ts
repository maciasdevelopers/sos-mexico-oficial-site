import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { takeUntil } from 'rxjs';
import { EmpresasServService } from '../../../../../servicios/ssic/empresas-serv.service';
import { SessionContextService } from '../../../../../servicios/session-context';

@Component({
  selector: 'app-perfil-usuario-empresas',
  standalone: false,
  templateUrl: './perfil-usuario-empresas.html',
  styleUrl: './perfil-usuario-empresas.css'
})
export class PerfilUsuarioEmpresas implements OnInit{
  listEmpresasUserVinculadas: any = [];

  constructor(
    private cd: ChangeDetectorRef,
    public sessionContext: SessionContextService,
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
