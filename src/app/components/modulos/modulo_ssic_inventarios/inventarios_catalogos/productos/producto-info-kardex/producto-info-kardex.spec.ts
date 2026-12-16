import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductoInfoKardex } from './producto-info-kardex';

describe('ProductoInfoKardex', () => {
  let component: ProductoInfoKardex;
  let fixture: ComponentFixture<ProductoInfoKardex>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductoInfoKardex]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductoInfoKardex);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
