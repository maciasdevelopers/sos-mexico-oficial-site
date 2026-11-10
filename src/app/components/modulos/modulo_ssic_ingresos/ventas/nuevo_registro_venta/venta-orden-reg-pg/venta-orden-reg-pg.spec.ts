import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VentaOrdenRegPg } from './venta-orden-reg-pg';

describe('VentaOrdenRegPg', () => {
  let component: VentaOrdenRegPg;
  let fixture: ComponentFixture<VentaOrdenRegPg>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VentaOrdenRegPg]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VentaOrdenRegPg);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
