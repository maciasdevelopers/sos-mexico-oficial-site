import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NominaSoliCancelacion } from './nomina-soli-cancelacion';

describe('NominaSoliCancelacion', () => {
  let component: NominaSoliCancelacion;
  let fixture: ComponentFixture<NominaSoliCancelacion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NominaSoliCancelacion]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NominaSoliCancelacion);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
