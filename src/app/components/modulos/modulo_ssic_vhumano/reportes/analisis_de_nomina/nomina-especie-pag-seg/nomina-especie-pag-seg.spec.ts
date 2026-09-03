import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NominaEspeciePagSeg } from './nomina-especie-pag-seg';

describe('NominaEspeciePagSeg', () => {
  let component: NominaEspeciePagSeg;
  let fixture: ComponentFixture<NominaEspeciePagSeg>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NominaEspeciePagSeg]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NominaEspeciePagSeg);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
