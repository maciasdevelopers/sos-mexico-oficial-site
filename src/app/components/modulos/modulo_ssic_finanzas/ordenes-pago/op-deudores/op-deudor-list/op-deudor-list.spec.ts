import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpDeudorList } from './op-deudor-list';

describe('OpDeudorList', () => {
  let component: OpDeudorList;
  let fixture: ComponentFixture<OpDeudorList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpDeudorList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpDeudorList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
