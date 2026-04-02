import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DispersionNominasPagos } from './dispersion-nominas-pagos';

describe('DispersionNominasPagos', () => {
  let component: DispersionNominasPagos;
  let fixture: ComponentFixture<DispersionNominasPagos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DispersionNominasPagos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DispersionNominasPagos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
