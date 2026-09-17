import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SoporteInicioSesion } from './soporte-inicio-sesion';

describe('SoporteInicioSesion', () => {
  let component: SoporteInicioSesion;
  let fixture: ComponentFixture<SoporteInicioSesion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SoporteInicioSesion]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SoporteInicioSesion);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
