import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImssSoliCancelacion } from './imss-soli-cancelacion';

describe('ImssSoliCancelacion', () => {
  let component: ImssSoliCancelacion;
  let fixture: ComponentFixture<ImssSoliCancelacion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ImssSoliCancelacion]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ImssSoliCancelacion);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
