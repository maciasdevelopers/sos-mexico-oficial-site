import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminSoporteEmpresas } from './admin-soporte-empresas';

describe('AdminSoporteEmpresas', () => {
  let component: AdminSoporteEmpresas;
  let fixture: ComponentFixture<AdminSoporteEmpresas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AdminSoporteEmpresas]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminSoporteEmpresas);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
