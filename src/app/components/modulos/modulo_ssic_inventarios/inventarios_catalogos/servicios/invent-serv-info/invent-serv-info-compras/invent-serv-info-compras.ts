import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ServiciosService } from '../../../../../../../servicios/modulo_ssic_inventarios/servicios.service';
import { ClasificacionService } from '../../../../../../../servicios/modulo_ssic_inventarios/clasificacion.service';
import { ValidatorServService } from '../../../../../../../servicios/shared/forms/validator-serv.service';
import { UniMedServService } from '../../../../../../../servicios/shared/catalogos/uni-med-serv.service';
import { MonedasService } from '../../../../../../../servicios/shared/catalogos/monedas.service';
import { ComunicacionInternaService } from '../../../../../../../servicios/shared/communications/comunicacion-interna.service';
import { ProveedoresService } from '../../../../../../../servicios/modulo_ssic_egresos/proveedores.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { servicioAngularModelo } from '../../../../../../../modelos/servicioAngularModelo';

@Component({
  selector: 'inventarios_serv_desglose_compras',
  standalone: false,
  templateUrl: './invent-serv-info-compras.html',
  styleUrl: './invent-serv-info-compras.css'
})
export class InventServInfoCompras implements OnInit{
  public servicioModelo: servicioAngularModelo;
  public modelServ: servicioAngularModelo;
  public modelServBack: servicioAngularModelo;
  infoForm: FormGroup;
  datosDetalleServCompras:any = [];
  catProvLista:any = [];
  catProvNewClaves:any = [];

  constructor(
    private translate:TranslateService,
    private _servicioServ:ServiciosService,
    private _clasifServ: ClasificacionService,
    private validator:ValidatorServService,
    private uni_med:UniMedServService,
    private _monedasServ: MonedasService,
    private relInterna:ComunicacionInternaService,
    private _provServ: ProveedoresService,
    private fb: FormBuilder) {
    this.servicioModelo = new servicioAngularModelo('','','L1IzLzhPMTFRSmhMeDMvY1E3ZnhkZz09OjoxMjM0NTY3ODEyMzQ1Njc4','','','ZG5IOHVYOU13QjlqaW1McmwvZ0E5Zz09OjoxMjM0NTY3ODEyMzQ1Njc4','',[],0.00,'','','');
    this.modelServ = new servicioAngularModelo('','','L1IzLzhPMTFRSmhMeDMvY1E3ZnhkZz09OjoxMjM0NTY3ODEyMzQ1Njc4','','','','',[],0.00,'','','');
    this.modelServBack = new servicioAngularModelo('','','L1IzLzhPMTFRSmhMeDMvY1E3ZnhkZz09OjoxMjM0NTY3ODEyMzQ1Njc4','','','','',[],0.00,'','','');

    this.infoForm = this.fb.group({
      serv_medida_unidad: [this.servicioModelo.unidad_medida_clave || null],
    });
  }

  ngOnInit(): void {
    
  }

  verServicioCompras(token_cat_servicios:any){
    this._servicioServ.viewServEgresosVigentes(token_cat_servicios).subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response.datosServicio);
          this.datosDetalleServCompras = response.datosServicio;
          this.datosDetalleServCompras.forEach((row:any) => {
            this.servicioModelo.concepto = row.servicio;
            this.servicioModelo.clasificacion = row.clasificacion_token;
            this.servicioModelo.genero = row.genero_token;
            //console.log(this.servicioModelo.genero);
            this.servicioModelo.unidad_medida_clave = row.unidad_medida_clave;

            this.infoForm.patchValue({serv_medida_unidad: row.unidad_medida_clave});
            //this.infoForm = this.fb.group({
            //  serv_medida_unidad: [this.modeloTrab.contratacion_tipo || null],
            //});
            
            this.servicioModelo.unidad_medida_homologada = row.unidad_medida_homologada;
            this.servicioModelo.clave_sat = row.sat_clave_code;
            this.servicioModelo.proveedor = row.proveedores;
            //console.log(this.catProvLista);
          });
          this.llenarProvClavesNuevasList();
        }
      },
      error => {
        console.log(error);
      }
    )
  }

  llenarProvClavesNuevasList(){
    this.catProvNewClaves = [];
    this._provServ.catalogoProveedoresForProcesos().subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response.proveedores);
          this.catProvLista = response.proveedores;
          this.catProvLista.forEach((rowMax:any) => {
            let coinciden:any = this.servicioModelo.proveedor.find((rowMin:any) => rowMin.token_cat_proveedores === rowMax.token_cat_proveedores);
            if (!coinciden) {
              //console.log(rowMax)
              this.catProvNewClaves.push(rowMax);
            }
          });
        }
      },
      error => {
        console.log(error);
      }
    )
  }
}
