import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PolizaDeDiarioPagos } from './poliza_diario_pagos';

describe('PolizaDeDiarioPagos', () => {
  let component: PolizaDeDiarioPagos;
  let fixture: ComponentFixture<PolizaDeDiarioPagos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PolizaDeDiarioPagos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PolizaDeDiarioPagos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
