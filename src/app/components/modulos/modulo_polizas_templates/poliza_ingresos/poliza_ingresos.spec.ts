import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PolizaDeIngresos } from './poliza_ingresos';

describe('PolizaDeIngresos', () => {
  let component: PolizaDeIngresos;
  let fixture: ComponentFixture<PolizaDeIngresos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PolizaDeIngresos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PolizaDeIngresos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
