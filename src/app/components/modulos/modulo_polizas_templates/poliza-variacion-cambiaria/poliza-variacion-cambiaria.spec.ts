import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PolizaVariacionCambiaria } from './poliza-variacion-cambiaria';

describe('PolizaVariacionCambiaria', () => {
  let component: PolizaVariacionCambiaria;
  let fixture: ComponentFixture<PolizaVariacionCambiaria>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PolizaVariacionCambiaria]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PolizaVariacionCambiaria);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
