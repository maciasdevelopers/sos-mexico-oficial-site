import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CuentasBankInfo } from './cuentas-bank-info';

describe('CuentasBankInfo', () => {
  let component: CuentasBankInfo;
  let fixture: ComponentFixture<CuentasBankInfo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CuentasBankInfo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CuentasBankInfo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
