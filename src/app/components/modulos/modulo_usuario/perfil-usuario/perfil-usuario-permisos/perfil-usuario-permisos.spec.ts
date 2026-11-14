import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PerfilUsuarioPermisos } from './perfil-usuario-permisos';

describe('PerfilUsuarioPermisos', () => {
  let component: PerfilUsuarioPermisos;
  let fixture: ComponentFixture<PerfilUsuarioPermisos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PerfilUsuarioPermisos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PerfilUsuarioPermisos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
