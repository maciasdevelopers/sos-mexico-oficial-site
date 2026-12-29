import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InventServInfoCompras } from './invent-serv-info-compras';

describe('InventServInfoCompras', () => {
  let component: InventServInfoCompras;
  let fixture: ComponentFixture<InventServInfoCompras>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InventServInfoCompras]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InventServInfoCompras);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
