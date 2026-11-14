import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeguimientoInsideOrdenPagoCompraComponent } from './seguim_orden_pago_inside.component';

describe('SeguimientoInsideOrdenPagoCompraComponent', () => {
  let component: SeguimientoInsideOrdenPagoCompraComponent;
  let fixture: ComponentFixture<SeguimientoInsideOrdenPagoCompraComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SeguimientoInsideOrdenPagoCompraComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeguimientoInsideOrdenPagoCompraComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
