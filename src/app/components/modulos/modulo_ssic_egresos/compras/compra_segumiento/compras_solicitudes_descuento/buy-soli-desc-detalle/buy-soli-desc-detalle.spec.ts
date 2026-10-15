import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BuySoliDescDetalle } from './buy-soli-desc-detalle';

describe('BuySoliDescDetalle', () => {
  let component: BuySoliDescDetalle;
  let fixture: ComponentFixture<BuySoliDescDetalle>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BuySoliDescDetalle]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BuySoliDescDetalle);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
