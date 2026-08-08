import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotasDeVentaLista } from './notas-de-venta-lista';

describe('NotasDeVentaLista', () => {
  let component: NotasDeVentaLista;
  let fixture: ComponentFixture<NotasDeVentaLista>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NotasDeVentaLista]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NotasDeVentaLista);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
