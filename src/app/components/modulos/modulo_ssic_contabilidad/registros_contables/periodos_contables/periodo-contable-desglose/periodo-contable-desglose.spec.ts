import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PeriodoContableDesglose } from './periodo-contable-desglose';

describe('PeriodoContableDesglose', () => {
  let component: PeriodoContableDesglose;
  let fixture: ComponentFixture<PeriodoContableDesglose>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PeriodoContableDesglose]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PeriodoContableDesglose);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
