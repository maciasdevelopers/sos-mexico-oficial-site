import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogisticaAgregarNuevaRutaComponent } from './logistica-agregar-nueva-ruta-component';

describe('LogisticaAgregarNuevaRutaComponent', () => {
  let component: LogisticaAgregarNuevaRutaComponent;
  let fixture: ComponentFixture<LogisticaAgregarNuevaRutaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LogisticaAgregarNuevaRutaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LogisticaAgregarNuevaRutaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
