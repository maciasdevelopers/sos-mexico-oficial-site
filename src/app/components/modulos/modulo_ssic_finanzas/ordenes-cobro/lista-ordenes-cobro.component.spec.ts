import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { ListaOrdenesCobroComponent } from './lista-ordenes-cobro.component';

describe('ListaOrdenesCobroComponent', () => {
  let component: ListaOrdenesCobroComponent;
  let fixture: ComponentFixture<ListaOrdenesCobroComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ListaOrdenesCobroComponent],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListaOrdenesCobroComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('starts on the general orders view', () => {
    expect(component.seccionActiva).toBe('general');
    expect(component.seccionActual.titulo).toBe('Resumen de órdenes de cobro');
  });

  it('changes the active collection section', () => {
    component.seleccionarSeccion('vencidas');

    expect(component.seccionActiva).toBe('vencidas');
    expect(component.seccionActual.titulo).toBe('Cuentas vencidas');
  });

  it('opens the payment-complement collection section', () => {
    component.seleccionarSeccion('cfdi');

    expect(component.seccionActiva).toBe('cfdi');
    expect(component.seccionActual.titulo).toBe('CFDI de complemento de pago');
  });

  it('ignores unknown sections', () => {
    component.seleccionarSeccion('desconocida');

    expect(component.seccionActiva).toBe('general');
  });
});
