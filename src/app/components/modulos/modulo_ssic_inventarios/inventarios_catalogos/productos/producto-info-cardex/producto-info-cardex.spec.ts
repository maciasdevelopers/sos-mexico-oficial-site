import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductoInfoCardex } from './producto-info-cardex';

describe('ProductoInfoCardex', () => {
  let component: ProductoInfoCardex;
  let fixture: ComponentFixture<ProductoInfoCardex>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductoInfoCardex]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductoInfoCardex);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
