import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EsquemasImpuestos } from './esquemas-impuestos';

describe('EsquemasImpuestos', () => {
  let component: EsquemasImpuestos;
  let fixture: ComponentFixture<EsquemasImpuestos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EsquemasImpuestos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EsquemasImpuestos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
