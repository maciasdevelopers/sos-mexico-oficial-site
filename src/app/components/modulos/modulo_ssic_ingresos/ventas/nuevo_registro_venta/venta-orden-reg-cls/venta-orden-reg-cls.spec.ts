import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VentaOrdenRegCls } from './venta-orden-reg-cls';

describe('VentaOrdenRegCls', () => {
  let component: VentaOrdenRegCls;
  let fixture: ComponentFixture<VentaOrdenRegCls>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VentaOrdenRegCls]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VentaOrdenRegCls);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
