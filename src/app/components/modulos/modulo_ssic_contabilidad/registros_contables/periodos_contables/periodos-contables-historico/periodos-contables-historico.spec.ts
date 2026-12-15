import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PeriodosContablesHistorico } from './periodos-contables-historico';

describe('PeriodosContablesHistorico', () => {
  let component: PeriodosContablesHistorico;
  let fixture: ComponentFixture<PeriodosContablesHistorico>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PeriodosContablesHistorico]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PeriodosContablesHistorico);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
