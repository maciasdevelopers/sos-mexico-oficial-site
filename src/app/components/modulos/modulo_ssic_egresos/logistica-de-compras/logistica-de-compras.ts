import { Component, OnDestroy, OnInit } from '@angular/core';
import { Usuarios } from '../../../../modelos/Usuarios';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { SentinelArkManager } from '../../../../servicios/sentinel-ark-manager';
import { ValidatorServService } from '../../../../servicios/validator-serv.service';
import { OrdenesProduccionService } from '../../../../servicios/logistica/ordenes-produccion.service';
import { DomSanitizer } from '@angular/platform-browser';
import Swal from 'sweetalert2';
import { ComprasServService } from '../../../../servicios/ssic/compras-serv.service';

@Component({
  selector: 'app-logistica-de-compras',
  standalone: false,
  templateUrl: './logistica-de-compras.html',
  styleUrl: './logistica-de-compras.css'
})
export class EgresosLogisticaDeCompras implements OnInit, OnDestroy {
  searchComprasGeneral:any = [];
  arrayComprasGeneral:any = [];
  indicadorComprasGeneral:'hoy'|'esta_semana'|'este_mes'|'mes_anterior'|'otras_fechas'|'all_partidas' = 'hoy';
  rangoPeriodoCompras: Date[] | undefined;
  constructor(
    private validator:ValidatorServService,
    private _comprServ: ComprasServService,
    private translate:TranslateService,
    private relInterna:ComunicacionInternaService,
    private servXlsx:DescargaExcel,
    private cd: ChangeDetectorRef, 
    private fb: FormBuilder
  ) {}
  ngOnInit(): void { }  
  ngOnDestroy(): void { }
}
