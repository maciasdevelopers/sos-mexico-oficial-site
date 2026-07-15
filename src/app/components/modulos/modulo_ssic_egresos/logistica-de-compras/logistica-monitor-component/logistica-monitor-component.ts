import { ChangeDetectorRef, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { ComprasServService } from '../../../../../servicios/ssic/compras-serv.service';
import { LogisticaService } from '../../../../../servicios/ssic/logistica-service';
import { TranslateService } from '@ngx-translate/core';
import { ComunicacionInternaService } from '../../../../../servicios/comunicacion-interna.service';
import { DescargaExcel } from '../../../../../servicios/descarga-excel';
import { ConnectableObservable, Subscription } from 'rxjs';
import { MessageService } from 'primeng/api';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';

interface Hito {
  clave: string;
  valor: string;
}

@Component({
  selector: 'logistica_monitor_rutas',
  standalone: false,
  templateUrl: './logistica-monitor-component.html',
  styleUrls: [
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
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
    '../../../../../styles/landing.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/div_explain.css',
    '../../../../../styles/explain.css',
    '../../../../../styles/switches.css',
    '../../../../../styles/navegador.css',
    '../../egresos.css',
    './logistica-monitor-component.css'
  ]
})
export class LogisticaMonitorComponent implements OnInit, OnDestroy{
  //Subscription
  private subs: Subscription = new Subscription();
  public logistica_seguimiento_token:string = "";
  caminoRecorrido: any = [];
  verLateralUnidad: boolean = false;
  unidadSeleccionada: any = [];
  verLateralTransbordo: boolean = false;
  transbordoSeleccionado: any = [];

  constructor(
    private logisticaService: LogisticaService,
    private validator: ValidatorServService,
    private _comprServ: ComprasServService,
    private translate: TranslateService,
    private relInterna: ComunicacionInternaService,
    private servXlsx: DescargaExcel,
    private cd: ChangeDetectorRef,
    private primeAlerts: MessageService,
    private fb: FormBuilder
  ) {

  }

  @Input() set seguimiento_token(value: string) {
    if (value) {
      this.logistica_seguimiento_token = value;
      this.verfInfoCompra();
    }
  }

  ngOnInit(): void {
    // Al arrancar, inicializamos el formulario con el primer camión obligatorio
    //this.anadirTransporte();
  }

  verfInfoCompra() {
    this.subs.add(
      this.logisticaService.monitorRutasLogistica(this.logistica_seguimiento_token).subscribe({
        next: (res: any) => {
          if (res.status === 'success') {
            this.caminoRecorrido = res.camino_recorrido;
          }
        }
      })
    );
  }

  verDetalleUnidad(nodo:any){
    this.verLateralUnidad = true;
    this.unidadSeleccionada = nodo;
  }

  verDetalleTransbordo(nodo:any){
    this.verLateralTransbordo = true;
    this.transbordoSeleccionado = nodo;
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
