import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AjyCPComponent } from './ajy-cp.component';

describe('AjyCPComponent', () => {
  let component: AjyCPComponent;
  let fixture: ComponentFixture<AjyCPComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AjyCPComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AjyCPComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
