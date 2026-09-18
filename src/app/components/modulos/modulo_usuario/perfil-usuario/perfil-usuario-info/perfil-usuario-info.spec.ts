import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PerfilUsuarioInfo } from './perfil-usuario-info';

describe('PerfilUsuarioInfo', () => {
  let component: PerfilUsuarioInfo;
  let fixture: ComponentFixture<PerfilUsuarioInfo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PerfilUsuarioInfo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PerfilUsuarioInfo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
