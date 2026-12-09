import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DecImpFedCancelacion } from './dec-imp-fed-cancelacion';

describe('DecImpFedCancelacion', () => {
  let component: DecImpFedCancelacion;
  let fixture: ComponentFixture<DecImpFedCancelacion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DecImpFedCancelacion]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DecImpFedCancelacion);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
