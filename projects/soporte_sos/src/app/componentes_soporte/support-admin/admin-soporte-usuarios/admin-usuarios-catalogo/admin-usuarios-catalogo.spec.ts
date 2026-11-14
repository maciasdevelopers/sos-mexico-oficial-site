import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminSoporteUsuarios } from './admin-soporte-usuarios';

describe('AdminSoporteUsuarios', () => {
  let component: AdminSoporteUsuarios;
  let fixture: ComponentFixture<AdminSoporteUsuarios>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AdminSoporteUsuarios]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminSoporteUsuarios);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
