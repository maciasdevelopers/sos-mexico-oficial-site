import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NominaEfectivoPagSeg } from './nomina-efectivo-pag-seg';

describe('NominaEfectivoPagSeg', () => {
  let component: NominaEfectivoPagSeg;
  let fixture: ComponentFixture<NominaEfectivoPagSeg>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NominaEfectivoPagSeg]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NominaEfectivoPagSeg);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
