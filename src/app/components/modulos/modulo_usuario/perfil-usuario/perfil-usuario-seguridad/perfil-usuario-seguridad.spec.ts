import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PerfilUsuarioSeguridad } from './perfil-usuario-seguridad';

describe('PerfilUsuarioSeguridad', () => {
  let component: PerfilUsuarioSeguridad;
  let fixture: ComponentFixture<PerfilUsuarioSeguridad>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PerfilUsuarioSeguridad]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PerfilUsuarioSeguridad);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
