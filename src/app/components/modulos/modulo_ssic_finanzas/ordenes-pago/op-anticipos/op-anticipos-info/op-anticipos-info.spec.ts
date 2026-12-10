import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpAnticiposInfo } from './op-anticipos-info';

describe('OpAnticiposInfo', () => {
  let component: OpAnticiposInfo;
  let fixture: ComponentFixture<OpAnticiposInfo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpAnticiposInfo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpAnticiposInfo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
