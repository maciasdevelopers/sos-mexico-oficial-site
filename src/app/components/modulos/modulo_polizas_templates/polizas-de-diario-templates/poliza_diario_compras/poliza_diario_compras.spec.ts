import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PolizaDeDiarioCompras } from './poliza_diario_compras';

describe('PolizaDeDiario', () => {
  let component: PolizaDeDiarioCompras;
  let fixture: ComponentFixture<PolizaDeDiarioCompras>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PolizaDeDiarioCompras]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PolizaDeDiarioCompras);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
