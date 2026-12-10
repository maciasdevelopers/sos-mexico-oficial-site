import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpAnticiposListGralComponent } from './op_anticipos_list_gral.component';

describe('OpAnticiposListGralComponent', () => {
  let component: OpAnticiposListGralComponent;
  let fixture: ComponentFixture<OpAnticiposListGralComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpAnticiposListGralComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpAnticiposListGralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
