import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AsimiladosSoliCancelacion } from './asimilados-soli-cancelacion';

describe('AsimiladosSoliCancelacion', () => {
  let component: AsimiladosSoliCancelacion;
  let fixture: ComponentFixture<AsimiladosSoliCancelacion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AsimiladosSoliCancelacion]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AsimiladosSoliCancelacion);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
