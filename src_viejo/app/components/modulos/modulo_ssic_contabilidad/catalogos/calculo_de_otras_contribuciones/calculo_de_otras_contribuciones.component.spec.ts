import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CalculoDeOtrasContribucionesComponent } from './calculo_de_otras_contribuciones.component';

describe('CatalogosComponent', () => {
  let component: CalculoDeOtrasContribucionesComponent;
  let fixture: ComponentFixture<CalculoDeOtrasContribucionesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CalculoDeOtrasContribucionesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CalculoDeOtrasContribucionesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
