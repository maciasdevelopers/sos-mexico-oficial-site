import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpAcreeRegMovim } from './op-acree-reg-movim';

describe('OpAcreeRegMovim', () => {
  let component: OpAcreeRegMovim;
  let fixture: ComponentFixture<OpAcreeRegMovim>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpAcreeRegMovim]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpAcreeRegMovim);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
