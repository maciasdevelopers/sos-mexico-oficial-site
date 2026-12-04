import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SoliCancelacionMovDeu } from './soli-cancelacion-mov-deu';

describe('SoliCancelacionMovDeu', () => {
  let component: SoliCancelacionMovDeu;
  let fixture: ComponentFixture<SoliCancelacionMovDeu>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SoliCancelacionMovDeu]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SoliCancelacionMovDeu);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
