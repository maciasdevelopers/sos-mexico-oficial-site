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
  selector: 'inventarios_serv_ventas_mostrador_desglose',
  standalone: false,
  templateUrl: './invent-serv-info-mostrador-vent.html',
  styleUrl: './invent-serv-info-mostrador-vent.css'
})
export class InventServInfoMostradorVent implements OnInit{
  public servicioModelo: servicioAngularModelo;
  public modelServ: servicioAngularModelo;
  public modelServBack: servicioAngularModelo;
  infoForm: FormGroup;
  datosDetalleServMostrador:any = [];
  catProvLista:any = [];
  catProvNewClaves:any = [];
  catalogoMonedasApi:any = [];
  public data_moneda:string = "";
  public data_moneda_back:string = "";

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

  monedasCatalogoApi(){
    this._monedasServ.getApiMonedasCatalogo().subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response.monedas);
          this.catalogoMonedasApi = response.monedas;
        }
      },
      error => {
        console.log(error);
      }
    );
  }


  verServicioVentasMostrador(token_cat_servicios:any){
    this._servicioServ.InventariosCatalogosMostradorServicioPerfil(token_cat_servicios).subscribe(
      response => {
        if (response.status == 'success') {
          //console.log(response.datosServicio);
          this.datosDetalleServMostrador = response.datosServicio;
          this.modelServ.concepto = response.datosServicio[0]['servicio'];
          this.modelServ.fechaAlta = response.datosServicio[0]['fechaAlta'];
          this.modelServ.precio_aplicable = response.datosServicio[0]['precioBase'];          
          this.modelServ.unidad_medida_clave = response.datosServicio[0]['unidad_medida_clave'];
          this.modelServ.moneda_codigo = response.datosServicio[0]['moneda_clave_code'];
          this.modelServBack.moneda_codigo = response.datosServicio[0]['moneda_clave_code'];
          this.modelServBack.concepto = response.datosServicio[0]['servicio'];
          this.modelServBack.fechaAlta = response.datosServicio[0]['fechaAlta'];
          this.modelServBack.precio_aplicable = response.datosServicio[0]['precioBase'];
          this.modelServBack.unidad_medida_clave = response.datosServicio[0]['unidad_medida_clave'];

          const persona = this.catalogoMonedasApi.find((p:any) => p.code === 'MXN');
          this.data_moneda = persona.langEN;
          this.data_moneda_back = persona.langEN;
        }
      },
      error => {
        console.log(error);
      }
    )
  }
}
