import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductoInfoAlmacen } from './producto-info-almacen';

describe('ProductoInfoAlmacen', () => {
  let component: ProductoInfoAlmacen;
  let fixture: ComponentFixture<ProductoInfoAlmacen>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductoInfoAlmacen]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductoInfoAlmacen);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
