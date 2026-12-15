import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductoInfoMostradorGenerales } from './producto-info-mostrador-generales';

describe('ProductoInfoMostradorGenerales', () => {
  let component: ProductoInfoMostradorGenerales;
  let fixture: ComponentFixture<ProductoInfoMostradorGenerales>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductoInfoMostradorGenerales]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductoInfoMostradorGenerales);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
