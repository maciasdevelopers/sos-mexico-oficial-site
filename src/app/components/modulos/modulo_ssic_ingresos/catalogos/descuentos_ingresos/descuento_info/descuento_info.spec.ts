import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DescuentoInfo } from './descuento_info';

describe('DescuentoInfo', () => {
  let component: DescuentoInfo;
  let fixture: ComponentFixture<DescuentoInfo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DescuentoInfo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DescuentoInfo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
