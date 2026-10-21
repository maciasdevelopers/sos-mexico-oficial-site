import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PolizaDeEgresos } from './poliza_egresos';

describe('PolizaDeEgresos', () => {
  let component: PolizaDeEgresos;
  let fixture: ComponentFixture<PolizaDeEgresos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PolizaDeEgresos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PolizaDeEgresos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
