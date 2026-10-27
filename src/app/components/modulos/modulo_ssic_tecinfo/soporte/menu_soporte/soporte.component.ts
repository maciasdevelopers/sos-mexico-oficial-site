import { Component, OnInit } from '@angular/core';
import { SoporteServiceService } from '../../../../../servicios/ssic/soporte-service.service';
import { EmpleadosService } from '../../../../../servicios/ssic/empleados.service';
import { ServEncryptService } from '../../../../../servicios/ssic/serv-encrypt.service';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { EmpresasServService } from '../../../../../servicios/ssic/empresas-serv.service';
import { PaisService } from '../../../../../servicios/ssic/pais.service';
import { InterfPais } from "../../../../../interfaces/interf-pais";
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { RegimenFiscalService } from '../../../../../servicios/regimen-fiscal.service';

@Component({
  selector: 'app-soporte',
  templateUrl: './soporte.component.html',
  standalone:false,
  styleUrls: [
    '../../../../../styles/field_header.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/file_input.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/navegador.css',
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/tabs.css',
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
    '../../../../../styles/landing.css',
    '../../../../../styles/colores.css',
    './soporte.component.css',
    './../../tec_info.css'
  ]
})
export class SoporteComponent implements OnInit {
  constructor(
    private soporteServ:SoporteServiceService,
    private trab_serv:EmpleadosService,
    private encryptor:ServEncryptService,
    public validator:ValidatorServService,
    public emp_serv:EmpresasServService,
    private translate:TranslateService,
    public _pais:PaisService,
    private _regimen:RegimenFiscalService
    ) { }

  ngOnInit(): void {
  }
}
