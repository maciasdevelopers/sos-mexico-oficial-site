import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeguimientoWebOrdenPagoCompraComponent } from './seguim_orden_pago_web.component';

describe('SeguimientoWebOrdenPagoCompraComponent', () => {
  let component: SeguimientoWebOrdenPagoCompraComponent;
  let fixture: ComponentFixture<SeguimientoWebOrdenPagoCompraComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SeguimientoWebOrdenPagoCompraComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeguimientoWebOrdenPagoCompraComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
