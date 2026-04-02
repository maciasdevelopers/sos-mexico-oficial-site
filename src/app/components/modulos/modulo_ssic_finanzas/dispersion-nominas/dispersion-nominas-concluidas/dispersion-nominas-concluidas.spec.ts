import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DispersionNominasConcluidas } from './dispersion-nominas-concluidas';

describe('DispersionNominasConcluidas', () => {
  let component: DispersionNominasConcluidas;
  let fixture: ComponentFixture<DispersionNominasConcluidas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DispersionNominasConcluidas]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DispersionNominasConcluidas);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
