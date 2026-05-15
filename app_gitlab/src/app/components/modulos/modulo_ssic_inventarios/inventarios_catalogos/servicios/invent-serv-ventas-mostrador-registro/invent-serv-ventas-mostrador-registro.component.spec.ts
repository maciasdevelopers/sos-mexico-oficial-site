import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InventServVentasAltaComponent } from './invent-serv-ventas-mostrador-registro.component';

describe('InventServVentasAltaComponent', () => {
  let component: InventServVentasAltaComponent;
  let fixture: ComponentFixture<InventServVentasAltaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InventServVentasAltaComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InventServVentasAltaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
