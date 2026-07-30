import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpDetalleFactCompra } from './op-info-fact-compra';

describe('OpDetalleFactCompra', () => {
  let component: OpDetalleFactCompra;
  let fixture: ComponentFixture<OpDetalleFactCompra>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpDetalleFactCompra]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpDetalleFactCompra);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
