import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PeriodoContableRegistro } from './periodo-contable-registro';

describe('PeriodoContableRegistro', () => {
  let component: PeriodoContableRegistro;
  let fixture: ComponentFixture<PeriodoContableRegistro>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PeriodoContableRegistro]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PeriodoContableRegistro);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
