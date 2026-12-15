import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductoInfoGeneral } from './producto-info-general';

describe('ProductoInfoGeneral', () => {
  let component: ProductoInfoGeneral;
  let fixture: ComponentFixture<ProductoInfoGeneral>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductoInfoGeneral]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductoInfoGeneral);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
