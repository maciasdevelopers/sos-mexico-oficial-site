import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EstadoMovimientosFinancieroComponent } from './estado-movimientos-financieros.component';

describe('EstadoMovimientosFinancieroComponent', () => {
  let component: EstadoMovimientosFinancieroComponent;
  let fixture: ComponentFixture<EstadoMovimientosFinancieroComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EstadoMovimientosFinancieroComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EstadoMovimientosFinancieroComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
