import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserPermisosInventarios } from './user-permisos-inventarios';

describe('UserPermisosInventarios', () => {
  let component: UserPermisosInventarios;
  let fixture: ComponentFixture<UserPermisosInventarios>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserPermisosInventarios]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserPermisosInventarios);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
