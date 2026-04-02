import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DispersionNominasPendientes } from './dispersion-nominas-pendientes';

describe('DispersionNominasPendientes', () => {
  let component: DispersionNominasPendientes;
  let fixture: ComponentFixture<DispersionNominasPendientes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DispersionNominasPendientes]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DispersionNominasPendientes);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
