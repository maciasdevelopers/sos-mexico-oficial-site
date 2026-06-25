import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppsComComponent } from './apps-com.component';

describe('AppsComComponent', () => {
  let component: AppsComComponent;
  let fixture: ComponentFixture<AppsComComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AppsComComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AppsComComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
