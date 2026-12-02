import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SoliCancelacionMovAcree } from './soli-cancelacion-mov-acree';

describe('SoliCancelacionMovAcree', () => {
  let component: SoliCancelacionMovAcree;
  let fixture: ComponentFixture<SoliCancelacionMovAcree>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SoliCancelacionMovAcree]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SoliCancelacionMovAcree);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
