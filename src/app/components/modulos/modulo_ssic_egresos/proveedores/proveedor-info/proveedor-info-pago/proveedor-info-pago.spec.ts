import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProveedorInfoPago } from './proveedor-info-pago';

describe('ProveedorInfoPago', () => {
  let component: ProveedorInfoPago;
  let fixture: ComponentFixture<ProveedorInfoPago>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProveedorInfoPago]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProveedorInfoPago);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
