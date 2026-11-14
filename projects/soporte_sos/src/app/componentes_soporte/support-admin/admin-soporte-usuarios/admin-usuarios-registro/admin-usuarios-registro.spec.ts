import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminUsuariosRegistro } from './admin-usuarios-registro';

describe('AdminUsuariosRegistro', () => {
  let component: AdminUsuariosRegistro;
  let fixture: ComponentFixture<AdminUsuariosRegistro>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AdminUsuariosRegistro]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminUsuariosRegistro);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
