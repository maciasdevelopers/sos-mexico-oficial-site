import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotaDeVentaRegistro } from './nota-de-venta-registro';

describe('NotaDeVentaRegistro', () => {
  let component: NotaDeVentaRegistro;
  let fixture: ComponentFixture<NotaDeVentaRegistro>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NotaDeVentaRegistro]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NotaDeVentaRegistro);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
