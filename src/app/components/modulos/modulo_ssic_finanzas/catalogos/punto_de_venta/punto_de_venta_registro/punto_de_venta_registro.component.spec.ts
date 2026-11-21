import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PuntoVentaRegistroComponent } from './punto_de_venta_registro.component';

describe('PuntoVentaRegistroComponent', () => {
  let component: PuntoVentaRegistroComponent;
  let fixture: ComponentFixture<PuntoVentaRegistroComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PuntoVentaRegistroComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PuntoVentaRegistroComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
