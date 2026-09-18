import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PerfilUsuarioEmpresas } from './perfil-usuario-empresas';

describe('PerfilUsuarioEmpresas', () => {
  let component: PerfilUsuarioEmpresas;
  let fixture: ComponentFixture<PerfilUsuarioEmpresas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PerfilUsuarioEmpresas]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PerfilUsuarioEmpresas);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
