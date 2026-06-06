import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PagoNominaEfectivoComponent } from './pago-nomina-efectivo-component';

describe('PagoNominaEfectivoComponent', () => {
  let component: PagoNominaEfectivoComponent;
  let fixture: ComponentFixture<PagoNominaEfectivoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PagoNominaEfectivoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PagoNominaEfectivoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
