import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VentaOrdenRegMostrador } from './venta-orden-reg-mostrador';

describe('VentaOrdenRegMostrador', () => {
  let component: VentaOrdenRegMostrador;
  let fixture: ComponentFixture<VentaOrdenRegMostrador>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VentaOrdenRegMostrador]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VentaOrdenRegMostrador);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
