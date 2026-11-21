import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PuntoDeVentaInfo } from './punto-de-venta-info';

describe('PuntoDeVentaInfo', () => {
  let component: PuntoDeVentaInfo;
  let fixture: ComponentFixture<PuntoDeVentaInfo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PuntoDeVentaInfo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PuntoDeVentaInfo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
