import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { NgxFileDropEntry } from 'ngx-file-drop';
import { DeudoresService } from '../../../../../../servicios/deudores.service';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import Swal from 'sweetalert2';
import { TranslateService } from '@ngx-translate/core';
import { OrdenPagoService } from '../../../../../../servicios/ssic/orden-pago.service';
import { CajaServService } from '../../../../../../servicios/ssic/caja-serv.service';
import { CuentbancService } from '../../../../../../servicios/ssic/cuentbanc.service';
import { MonederoElectService } from '../../../../../../servicios/ssic/monedero-elect.service';
import { MonedasService } from '../../../../../../servicios/monedas.service';
import { Usuarios } from '../../../../../../modelos/Usuarios';
import { SentinelArkManager } from '../../../../../../servicios/sentinel-ark-manager';
import numeral from 'numeral';
import { ComunicacionInternaService } from '../../../../../../servicios/comunicacion-interna.service';
import { ExcelColumnas } from '../../../../../../interfaces/ExcelColumnas';
import { DescargaExcel } from '../../../../../../servicios/descarga-excel';
import { AcreedoresService } from '../../../../../../servicios/acreedores.service';
import { SessionContextService } from '../../../../../../servicios/session-context';

@Component({
  selector: 'app_ordenes_pago_op_deudor_desg_deuda',
  standalone: false,

  templateUrl: './op-deudor-deuda.html',
  styleUrls : [
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/datatable.css',
    '../../../../../../styles/tabs.css',
    '../../../../../../styles/input_group.css',
    '../../../../../../styles/buttons.css',
    '../../../../../../styles/modals.css',
    '../../../../../../styles/cabecera.css',
    '../../../../../../styles/clientes.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/buscador.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/breadcrumb.css',
    '../../../../../../styles/dropdown.css',
    '../../../../../../styles/canvas.css',
    '../../../../../../styles/loading.css',
    '../../../../../../styles/navegador.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/field_header.css',
    '../../../../../../styles/switches.css',
    '../../../finanzas.css',
    './op-deudor-deuda.css',
  ]
})
export class OpDeudorDeuda {

}
