import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CatGeneralImpuestos } from './cat-general-impuestos';

describe('CatGeneralImpuestos', () => {
  let component: CatGeneralImpuestos;
  let fixture: ComponentFixture<CatGeneralImpuestos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CatGeneralImpuestos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CatGeneralImpuestos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
