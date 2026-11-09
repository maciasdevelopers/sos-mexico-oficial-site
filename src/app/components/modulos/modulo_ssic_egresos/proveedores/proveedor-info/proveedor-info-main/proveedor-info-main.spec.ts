import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProveedorInfo } from './proveedor-info';

describe('ProveedorInfo', () => {
  let component: ProveedorInfo;
  let fixture: ComponentFixture<ProveedorInfo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProveedorInfo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProveedorInfo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
