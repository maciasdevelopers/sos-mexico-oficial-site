import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ImpuestosServService } from '../../../../../../servicios/ssic/impuestos-serv.service';
import { ValidatorServService } from '../../../../../../servicios/validator-serv.service';
import { SentinelArkManager } from '../../../../../../servicios/sentinel-ark-manager';
import { DescargaExcel } from '../../../../../../servicios/descarga-excel';
import { Usuarios } from '../../../../../../modelos/Usuarios';
import Swal from 'sweetalert2';
import { ComunicacionInternaService } from '../../../../../../servicios/comunicacion-interna.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'contabilidad_esquemas_impuestos',
  standalone: false,
  templateUrl: './esquemas-impuestos.html',
  styleUrls: [
    '../../../../../../styles/loading.css',
    '../../../../../../styles/listas_ps.css',
    '../../../../../../styles/datatable.css',
    '../../../../../../styles/dropdown.css',
    '../../../../../../styles/tabs.css',
    '../../../../../../styles/input_group.css',
    '../../../../../../styles/file_input.css',
    '../../../../../../styles/buttons.css',
    '../../../../../../styles/modals.css',
    '../../../../../../styles/cabecera.css',
    '../../../../../../styles/cards.css',
    '../../../../../../styles/clientes.css',
    '../../../../../../styles/collapsible.css',
    '../../../../../../styles/row.css',
    '../../../../../../styles/encabezados.css',
    '../../../../../../styles/buscador.css',
    '../../../../../../styles/radioButtons.css',
    '../../../../../../styles/paginador.css',
    '../../../../../../styles/landing.css',
    '../../../../../../styles/colores.css',
    '../../../../../../styles/switches.css',
    '../../../../../../styles/navegador.css',
    './esquemas-impuestos.css'
  ],
})
export class EsquemasImpuestos implements OnInit, OnDestroy {
  public usuario: Usuarios;
  public identidad: any;
  
  public impuestosListaEnabled:any = [];
  public impuesto_esquema:string = "";

  public impEsquemasListaTrue:any = [];

  public window_detalle_esquema:boolean = false;
  public impEsquemasDetalle:any = [];
  
  public window_lista_esquemas_delete:boolean = false;
  public impEsquemasListaFalse:any = [];
  private destruir$ = new Subject<void>();

  constructor(
    private translate:TranslateService,
    private _catImp: ImpuestosServService,
    private validator:ValidatorServService,
    private sentinela: SentinelArkManager,
    private relInterna: ComunicacionInternaService,
    private servXlsx:DescargaExcel,
    private cd: ChangeDetectorRef
  ) {
    this.usuario = new Usuarios(1,"","","","","","","",1,1,"","","","");
    this.identidad = this.sentinela.getIdentifUsuario();
  }

  ngOnInit(): void {
    this.getRespuestaImpDisabledEnabled();
    this.catalogoGeneralImpuestosEnabled();

    //$('.tooltipped').tooltip();
    var elems = document.querySelectorAll('.tooltipped');
    //var instances = M.Tooltip.init(elems, this.options);
    this.esquemaImpuestosCatalogoTrue();
    this.esquemaImpuestosCatalogoFalse();
  }

  getRespuestaImpDisabledEnabled() {
    this.relInterna.mensajeImpEnabledDisabled$.pipe(takeUntil(this.destruir$)).subscribe(
      (mensaje: any) => {
        if (mensaje == "habilitacion_modificada") {
          this.catalogoGeneralImpuestosEnabled();
        }
      }
    );
  }

  catalogoGeneralImpuestosEnabled(){
    this._catImp.catalogoGeneralImpuestosEnabled().subscribe(
      response => {
        if (response.status == 'success') {
          this.impuestosListaEnabled = response.impuestos;
          //console.log(this.impuestosListaEnabled);
        }
      }, 
      error => {
        //console.log(error);
      }
    );
  }

  //registro
  keyupImpuestoEsquemaDescripcion(event:any){
    if (event.value != "" && this.validator.filtroAlfaNumerico(event.value)) {
      this.impuesto_esquema = event.value;
      this.validator.correctoTextareaRow(event);
    } else  {
      this.impuesto_esquema = "";
      this.validator.errorTextareaRow(event);
    }
  }

  seleccionarImpuestoForEsquemas(impVig:any,event:any){
    impVig.vinculacion = event.checked == true ? true : false; 
    //console.log(this.impuestosListaEnabled);
  }

  get validaEsquemaNuevo():Boolean{
    let buscadorSelect = this.impuestosListaEnabled.filter((row:any) => row.vinculacion == true);
    return this.impuesto_esquema != "" && this.validator.filtroAlfaNumerico(this.impuesto_esquema) && buscadorSelect.length > 0;
  }

  registraEsquemaImpuesto(){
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

        const impuesto_esquema_selection = this.impuestosListaEnabled.filter((row:any) => row.vinculacion == true);

        this._catImp.esquemaImpuestosRegistro(
          this.impuesto_esquema,
          impuesto_esquema_selection
        ).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function(){
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              },1000);
              this.impuesto_esquema = "";
              this.impuestosListaEnabled.forEach((imp:any) => {
                imp.vinculacion = false;
              });
              
              this.esquemaImpuestosCatalogoTrue();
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
            //console.log(error);
          }
        )
      }
    });
  }

  //catalogos
  esquemaImpuestosCatalogoTrue(){
    this._catImp.esquemaImpuestosCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          this.impEsquemasListaTrue = response.esquemas;
          //console.log(this.impEsquemasListaTrue);
        }
      }, 
      error => {
        //console.log(error);
      }
    );
  }

  verDetalleEsquemaImpuesto(esquema_token:any){
    this._catImp.seleccionarEsquemaImpuestosInfo(esquema_token).subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response.esquemas);
          this.window_detalle_esquema = true;
          this.impEsquemasDetalle = response.esquemas; 
        }
      }, 
      error => {
        //console.log(error);
      }
    )
  }

  habilitaEsquemaImpuesto(esquema_token:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._catImp.enableEsquemaImpuestos(esquema_token).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function(){
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              },1000);
              this.esquemaImpuestosCatalogoTrue();
              this.verDetalleEsquemaImpuesto(esquema_token);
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
            //console.log(error);
          }
        )
      }
    });
  }

  deshabilitaEsquemaImpuesto(esquema_token:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_update"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_update"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._catImp.disableEsquemaImpuestos(esquema_token).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function(){
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              },1000);
              this.esquemaImpuestosCatalogoTrue();
              this.verDetalleEsquemaImpuesto(esquema_token);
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
            //console.log(error);
          }
        )
      }
    });
  }

  keyupUpdateImpuestoEsquemaDescripcion(detEsq:any,event:any){
    const validacion = event.value != "" && this.validator.filtroAlfaNumerico(event.value);
    detEsq.esquema_concepto_respaldo = validacion ? event.value : "";
    validacion ? this.validator.correctoTextareaRow(event) : this.validator.errorTextareaRow(event);
    //console.log(detEsq);
  }

  updateConceptoEsquemaImpuesto(esquema_token:any,esquema_concepto:any){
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
        this._catImp.actualizarEsquemaImpuestosSelected(esquema_token,esquema_concepto).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function(){
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              },1000);
              this.esquemaImpuestosCatalogoTrue();
              this.verDetalleEsquemaImpuesto(esquema_token);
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
            //console.log(error);
          }
        )
      }
    });
  }

  seleccionarImpuestoForUpdateEsquemas(event:any,esquema_token:any,token_catalogo_impuesto:any){
    var esq = this.impEsquemasDetalle[0];
    //imp["vinculacion"] = event.checked == true ? true : false; 
    if (event.checked == true) {
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: this.translate.instant("swal_update"),
        icon: 'warning',
        confirmButtonColor: '#388E3C',
        confirmButtonText: this.translate.instant("swal_yes_update"),
        showCancelButton: true,
        cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
      }).then((result) => {
        if (result.isConfirmed) {
          this._catImp.actualizarEsquemaImpuestosAadSelected(esquema_token,token_catalogo_impuesto).subscribe(
            response => {
              let translate_response = this.translate.instant(response.message);
              if (response.status == 'success') {
                esq["vinculado"] = true;
                setTimeout(function(){
                  Swal.fire({
                    position:'center',
                    icon: 'success',
                    title: translate_response,
                    showConfirmButton:false,
                    timer: 3000
                  })
                },1000);
                this.verDetalleEsquemaImpuesto(esquema_token);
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
              //console.log(error);
            }
          )
        } else {
          esq["vinculado"] = false;
        }
      });
    } else {
      Swal.fire({
        title: this.translate.instant("swal_attenc"),
        text: this.translate.instant("swal_update"),
        icon: 'warning',
        confirmButtonColor: '#388E3C',
        confirmButtonText: this.translate.instant("swal_yes_update"),
        showCancelButton: true,
        cancelButtonColor: '#D32F2F',
        cancelButtonText: this.translate.instant("swal_cancel"),
      }).then((result) => {
        if (result.isConfirmed) {
          this._catImp.actualizarEsquemaImpuestosRemoveSelected(esquema_token,token_catalogo_impuesto).subscribe(
            response => {
              let translate_response = this.translate.instant(response.message);
              if (response.status == 'success') {
                esq["vinculado"] = true;
                setTimeout(function(){
                  Swal.fire({
                    position:'center',
                    icon: 'success',
                    title: translate_response,
                    showConfirmButton:false,
                    timer: 3000
                  })
                },1000);
                this.verDetalleEsquemaImpuesto(esquema_token);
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
              //console.log(error);
            }
          )
        } else {
          esq["vinculado"] = true;
        }
      });
    }
  }

  eliminaEsquemaImpuesto(esquema_token:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_delete"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._catImp.papeleraSaveEsquemaImpuestosSelected(esquema_token).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function(){
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              },1000);
              this.esquemaImpuestosCatalogoTrue();
              this.esquemaImpuestosCatalogoFalse();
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
            //console.log(error);
          }
        )
      }
    });
  }

  ver_esquemas_eliminados(){
    this.window_lista_esquemas_delete = true;
  }

  esquemaImpuestosCatalogoFalse(){
    this._catImp.esquemaImpuestosCatalogoEliminados().subscribe(
      response => {
        if (response.status == 'success') {
          this.impEsquemasListaFalse = response.esquemas;
          //console.log(this.impEsquemasListaFalse);
        }
      }, 
      error => {
        //console.log(error);
      }
    );
  }

  restauraEsquemaImpuestos(esquema_token:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_restore"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_restore"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._catImp.restaurarEsquemaImpuestosSelected(esquema_token).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function(){
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              },1000);
              this.esquemaImpuestosCatalogoTrue();
              this.esquemaImpuestosCatalogoFalse();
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
            //console.log(error);
          }
        )
      }
    });
  }

  eliminaPermEsquemaImpuestos(esquema_token:any){
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_delete"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_delete"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        this._catImp.eliminarPermEsquemaImpuestosSelected(esquema_token).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              setTimeout(function(){
                Swal.fire({
                  position:'center',
                  icon: 'success',
                  title: translate_response,
                  showConfirmButton:false,
                  timer: 3000
                })
              },1000);
              this.esquemaImpuestosCatalogoTrue();
              this.esquemaImpuestosCatalogoFalse();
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
            //console.log(error);
          }
        )
      }
    });
  }
  
  ngOnDestroy(): void {
    this.destruir$.next();
    this.destruir$.complete();
  }
}
