import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InventServInfoVentas } from './invent-serv-info-ventas';

describe('InventServInfoVentas', () => {
  let component: InventServInfoVentas;
  let fixture: ComponentFixture<InventServInfoVentas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InventServInfoVentas]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InventServInfoVentas);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
