import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpAcreeDesgDeuda } from './op-acree-desg-deuda';

describe('OpAcreeDesgDeuda', () => {
  let component: OpAcreeDesgDeuda;
  let fixture: ComponentFixture<OpAcreeDesgDeuda>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpAcreeDesgDeuda]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpAcreeDesgDeuda);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
