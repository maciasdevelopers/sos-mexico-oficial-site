import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpAnticiposListAutorizar } from './op-anticipos-list-autorizar';

describe('OpAnticiposListAutorizar', () => {
  let component: OpAnticiposListAutorizar;
  let fixture: ComponentFixture<OpAnticiposListAutorizar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpAnticiposListAutorizar]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpAnticiposListAutorizar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
