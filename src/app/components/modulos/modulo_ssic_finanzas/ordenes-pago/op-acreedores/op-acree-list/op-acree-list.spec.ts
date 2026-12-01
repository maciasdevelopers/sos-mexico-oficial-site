import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpAcreeList } from './op-acree-list';

describe('OpAcreeList', () => {
  let component: OpAcreeList;
  let fixture: ComponentFixture<OpAcreeList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpAcreeList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpAcreeList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
