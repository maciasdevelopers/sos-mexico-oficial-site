import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserPermisosEgresos } from './user-permisos-egresos';

describe('UserPermisosEgresos', () => {
  let component: UserPermisosEgresos;
  let fixture: ComponentFixture<UserPermisosEgresos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserPermisosEgresos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserPermisosEgresos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
