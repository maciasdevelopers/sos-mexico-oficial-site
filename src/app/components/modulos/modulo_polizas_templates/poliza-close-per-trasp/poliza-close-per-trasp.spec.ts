import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PolizaClosePerTrasp } from './poliza-close-per-trasp';

describe('PolizaClosePerTrasp', () => {
  let component: PolizaClosePerTrasp;
  let fixture: ComponentFixture<PolizaClosePerTrasp>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PolizaClosePerTrasp]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PolizaClosePerTrasp);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
