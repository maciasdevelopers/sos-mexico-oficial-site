import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IsnSoliCancelacion } from './isn-soli-cancelacion';

describe('IsnSoliCancelacion', () => {
  let component: IsnSoliCancelacion;
  let fixture: ComponentFixture<IsnSoliCancelacion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [IsnSoliCancelacion]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IsnSoliCancelacion);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
