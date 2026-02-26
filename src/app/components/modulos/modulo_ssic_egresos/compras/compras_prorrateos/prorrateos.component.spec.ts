import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProrrateosComponent } from './prorrateos.component';

describe('ProrrateosComponent', () => {
  let component: ProrrateosComponent;
  let fixture: ComponentFixture<ProrrateosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProrrateosComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProrrateosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
