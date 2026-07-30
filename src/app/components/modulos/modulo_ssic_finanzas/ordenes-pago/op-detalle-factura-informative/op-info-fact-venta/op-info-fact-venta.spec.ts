import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpDetalleFactVenta } from './op-info-fact-venta';

describe('OpDetalleFactVenta', () => {
  let component: OpDetalleFactVenta;
  let fixture: ComponentFixture<OpDetalleFactVenta>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpDetalleFactVenta]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpDetalleFactVenta);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
