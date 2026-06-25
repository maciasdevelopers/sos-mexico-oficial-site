import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CalcNominasComponent } from './calc-nominas.component';

describe('CalcNominasComponent', () => {
  let component: CalcNominasComponent;
  let fixture: ComponentFixture<CalcNominasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CalcNominasComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CalcNominasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
