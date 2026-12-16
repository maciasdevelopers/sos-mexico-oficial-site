import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';

import { NewFactComponent } from './new-fact.component';
import { FacturacionSatService } from '../../../../../servicios/modulo_ssic_ingresos/facturacion-sat.service';

describe('NewFactComponent', () => {
  let component: NewFactComponent;
  let fixture: ComponentFixture<NewFactComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NewFactComponent ],
      imports: [FormsModule],
      providers: [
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
            emitir: () => of({ status: 'success', message: '', factura: {} }),
            descargarXml: () => of(new Blob())
          }
        },
        { provide: Router, useValue: { navigate: jasmine.createSpy('navigate') } }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NewFactComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
