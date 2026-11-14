import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserPermisosTecInfo } from './user-permisos-tec-info';

describe('UserPermisosTecInfo', () => {
  let component: UserPermisosTecInfo;
  let fixture: ComponentFixture<UserPermisosTecInfo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserPermisosTecInfo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserPermisosTecInfo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
