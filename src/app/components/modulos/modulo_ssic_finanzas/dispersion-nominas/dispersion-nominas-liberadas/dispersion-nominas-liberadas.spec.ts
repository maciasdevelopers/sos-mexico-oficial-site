import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DispersionNominasLiberadas } from './dispersion-nominas-liberadas';

describe('DispersionNominasLiberadas', () => {
  let component: DispersionNominasLiberadas;
  let fixture: ComponentFixture<DispersionNominasLiberadas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DispersionNominasLiberadas]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DispersionNominasLiberadas);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
