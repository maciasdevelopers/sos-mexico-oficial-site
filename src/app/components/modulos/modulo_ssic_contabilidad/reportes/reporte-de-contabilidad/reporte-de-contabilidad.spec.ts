import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReporteDeContabilidad } from './reporte-de-contabilidad';

describe('ReporteDeContabilidad', () => {
  let component: ReporteDeContabilidad;
  let fixture: ComponentFixture<ReporteDeContabilidad>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ReporteDeContabilidad]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReporteDeContabilidad);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
