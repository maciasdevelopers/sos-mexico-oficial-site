import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogisticaComprasContinuarRutaComponent } from './logistica-compras-continuar-ruta-component';

describe('LogisticaComprasContinuarRutaComponent', () => {
  let component: LogisticaComprasContinuarRutaComponent;
  let fixture: ComponentFixture<LogisticaComprasContinuarRutaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LogisticaComprasContinuarRutaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LogisticaComprasContinuarRutaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
