import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { CatSoliFactComponent } from './cat-soli-fact.component';
import { CFDIService } from '../../../../../servicios/shared/integraciones/xml/cfdi.service';
import { FacturacionSatService } from '../../../../../servicios/modulo_ssic_ingresos/facturacion-sat.service';

describe('CatSoliFactComponent', () => {
  let component: CatSoliFactComponent;
  let fixture: ComponentFixture<CatSoliFactComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CatSoliFactComponent ],
      providers: [
        {
          provide: CFDIService,
          useValue: { list_soli_facturacion: () => of({ status: 'success', listSoliCFDI: [] }) }
        },
        {
          provide: FacturacionSatService,
          useValue: {
            configuracion: () => of({
              status: 'success',
              configuracion: {
                configured: false,
                environment: 'sandbox',
                issuer: null,
                missing_configuration: []
              }
            }),
            lista: () => of({
              status: 'success',
              facturas: [],
              pagination: { current_page: 1, per_page: 50, total: 0, last_page: 1 }
            }),
            descargarXml: () => of(new Blob())
          }
        }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CatSoliFactComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
