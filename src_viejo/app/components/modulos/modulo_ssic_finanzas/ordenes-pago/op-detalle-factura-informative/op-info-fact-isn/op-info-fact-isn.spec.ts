import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpDetalleFactISN } from './op-info-fact-isn';

describe('OpDetalleFactISN', () => {
  let component: OpDetalleFactISN;
  let fixture: ComponentFixture<OpDetalleFactISN>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpDetalleFactISN]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpDetalleFactISN);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
