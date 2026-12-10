import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NominaInfoDatosGenerales } from './nomina-info-datos-generales';

describe('NominaInfoDatosGenerales', () => {
  let component: NominaInfoDatosGenerales;
  let fixture: ComponentFixture<NominaInfoDatosGenerales>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NominaInfoDatosGenerales]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NominaInfoDatosGenerales);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
