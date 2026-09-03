import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NominaDesglose } from './nomina-desglose';

describe('NominaDesglose', () => {
  let component: NominaDesglose;
  let fixture: ComponentFixture<NominaDesglose>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NominaDesglose]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NominaDesglose);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
