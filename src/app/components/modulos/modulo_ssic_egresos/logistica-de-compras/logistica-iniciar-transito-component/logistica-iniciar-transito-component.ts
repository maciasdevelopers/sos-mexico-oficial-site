import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { ComprasServService } from '../../../../../servicios/ssic/compras-serv.service';
import { LogisticaService } from '../../../../../servicios/ssic/logistica-service';
import { TranslateService } from '@ngx-translate/core';
import { ComunicacionInternaService } from '../../../../../servicios/comunicacion-interna.service';
import { DescargaExcel } from '../../../../../servicios/descarga-excel';
import { FormBuilder } from '@angular/forms';
import { logisticaCompraModelo } from '../../../../../modelos/logistica/logisticaCompraModelo';
import Swal from 'sweetalert2';
import { NgxFileDropEntry } from 'ngx-file-drop';
import { Subscription } from 'rxjs';

@Component({
  selector: 'logistica_compras_iniciar_transito_component',
  standalone: false,
  templateUrl: './logistica-iniciar-transito-component.html',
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
    './logistica-iniciar-transito-component.css'
  ]
})
export class LogisticaIniciarTransitoComponent {
  public logisticBuyModel:logisticaCompraModelo;
  detalleCompra: any = [];
  listado_articulos: any = [];
  public compra_estab_direccion: string = '';
  public view_form_inicio_logistica = true;
  public tokenCompraRealizaLogistica: string = '';
  public anexosLogisticaFiles: NgxFileDropEntry[] = [];
  public anexosLogisticaDocs: any[] = [];
  public anexosLogisticaNames: any = [];
  private subs: Subscription = new Subscription();

  constructor(
    private validator:ValidatorServService,
    private _comprServ: ComprasServService,
    private logisticServ: LogisticaService,
    private translate:TranslateService,
    private relInterna:ComunicacionInternaService,
    private servXlsx:DescargaExcel,
    private cd: ChangeDetectorRef, 
    private fb: FormBuilder
  ) {
    this.translate.setDefaultLang('en');
    this.logisticBuyModel = new logisticaCompraModelo('','','','','','','','','');
  }

  @Input() set tokenCompra(value: string) {
    if (value) {
      this.logisticBuyModel.compra_relacionada_token = value;
      this.verfInfoCompra();
    }
  }

  verfInfoCompra() {
    this.subs.add(
      this.logisticServ.logisticaCompraDesglosePartidas(this.logisticBuyModel.compra_relacionada_token).subscribe(response => {
        if (response.status === 'success') {
          this.detalleCompra = response.compra;
          this.listado_articulos = [];
          response.compra.forEach((buy: any) => {
            this.compra_estab_direccion = buy.recepcion_estab_direccion;
            this.listado_articulos = buy.compra_partidas;
          });
          this.cd.detectChanges();
        }
      })
    );
  }

  select_fecha_tentativa_salida(event: any): void {
    const validacion = event.value != "" && this.validator.filtroFecha(event.value);
    this.logisticBuyModel.fecha_real_salida = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  salida_nombre_chofer(event: any): void {
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    this.logisticBuyModel.operador_nombre = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  tipoDireccionDestino(event: any) {
    this.logisticBuyModel.tipoLugarDestino = event.value;
    if (this.logisticBuyModel.tipoLugarDestino == 'establecimiento_final') {
      this.logisticBuyModel.descripcionLugarDestino = '';
    }
  }

  public droppedLogistica(files: NgxFileDropEntry[]) {
    // 1. Limpiamos estados para recibir el nuevo set de archivos
    this.anexosLogisticaFiles = files;
    this.anexosLogisticaNames = [];
    this.anexosLogisticaDocs = [];

    for (let i = 0; i < files.length; i++) {
      const droppedFile = files[i];

      if (droppedFile.fileEntry.isFile) {
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;

        fileEntry.file((file: File) => {
          const typoElement = file.type;
          const nameFile = file.name;
          const sizeFile = file.size;

          // 2. Validación de tipos y tamaño (2MB)
          const allowedTypes = ['application/pdf', 'text/xml', 'image/jpeg', 'image/jpg', 'image/png'];
          const isAllowedType = allowedTypes.includes(typoElement);
          const isAllowedSize = sizeFile <= 2000000;

          if (isAllowedType && isAllowedSize) {
            // 3. Inserción directa y limpia
            // Ya no necesitamos el ciclo for (j...) porque limpiamos al inicio
            this.anexosLogisticaNames.push({ "typoElement": typoElement, "nameFile": nameFile });
            this.anexosLogisticaDocs.push(file);

            console.log(`Archivo aceptado: ${nameFile}`);
          } else {
            // 4. Manejo de errores específico
            let mensajeError = '';
            if (!isAllowedSize) {
              mensajeError = `El archivo ${nameFile} excede el tamaño permitido (2MB)`;
            } else if (!isAllowedType) {
              mensajeError = `El archivo ${nameFile} tiene un formato no permitido (PDF, XML, JPG, PNG)`;
            }

            Swal.fire({
              position: 'top-end',
              icon: 'warning',
              title: mensajeError,
              showConfirmButton: false,
              timer: 3000
            });

            // Opcional: Remover de la lista de visualización si falló la validación técnica
            const index = this.anexosLogisticaFiles.findIndex(f => f.relativePath === droppedFile.relativePath);
            if (index > -1) this.anexosLogisticaFiles.splice(index, 1);
          }
        });
      }
    }
  }

  public fileOverLogistica(event: any) {
    console.log(event);
  }

  public fileLeaveLogistica(event: any) {
    console.log(event);
  }

  deleteAnexosLogistica(posicion: number) {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: "¿Desea eliminar el archivo seleccionado?",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"), // Asegúrate de tener esta llave en tu i18n
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        // Eliminamos de los 3 arreglos usando el mismo índice
        this.anexosLogisticaFiles.splice(posicion, 1);
        this.anexosLogisticaNames.splice(posicion, 1);
        this.anexosLogisticaDocs.splice(posicion, 1);

        Swal.fire({
          position: 'center',
          icon: 'success',
          title: 'Archivo eliminado correctamente',
          showConfirmButton: false,
          timer: 1500
        });
      }
    });
  }

  get validaFormInicioTransitoCompra():boolean{
    return false;
  }

  registraInicioTransitoCompra(form:{reset:() => void;}):void{
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_insert"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_insert"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        /*this.verFormAlta = false;
        this.cajaServ.registraCaja(this.caja).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.verFormAlta = true;
              Swal.fire({
                position:'center',
                icon: 'success',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
              form.reset();
              this.caja = new cajaAngularModelo('','','','','','','',false,false,false,false,false,false,'');
              this.relInterna.mensajeCAJAInsert("registro aprobado");
            }
            if (response.status == 'error') {
              Swal.fire({
                position:'top-end',
                icon: 'warning',
                title: translate_response,
                showConfirmButton:false,
                timer: 3000
              })
            }
          },
          error => {
            console.log(error);

          }
        );*/
      }
    });
  }
}
