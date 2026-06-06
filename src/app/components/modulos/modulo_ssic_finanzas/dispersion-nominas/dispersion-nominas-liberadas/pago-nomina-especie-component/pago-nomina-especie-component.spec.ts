import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PagoNominaEspecieComponent } from './pago-nomina-especie-component';

describe('PagoNominaEspecieComponent', () => {
  let component: PagoNominaEspecieComponent;
  let fixture: ComponentFixture<PagoNominaEspecieComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PagoNominaEspecieComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PagoNominaEspecieComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
