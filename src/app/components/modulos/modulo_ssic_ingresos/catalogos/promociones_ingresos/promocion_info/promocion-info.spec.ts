import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PromocionInfo } from './promocion-info';

describe('PromocionInfo', () => {
  let component: PromocionInfo;
  let fixture: ComponentFixture<PromocionInfo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PromocionInfo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PromocionInfo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
