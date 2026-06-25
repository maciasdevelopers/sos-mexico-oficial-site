import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CalcAportacionesComponent } from './calc-aportaciones.component';

describe('CalcAportacionesComponent', () => {
  let component: CalcAportacionesComponent;
  let fixture: ComponentFixture<CalcAportacionesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CalcAportacionesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CalcAportacionesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
