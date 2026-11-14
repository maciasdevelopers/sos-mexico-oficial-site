import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserPermisosProdprocess } from './user-permisos-prodprocess';

describe('UserPermisosProdprocess', () => {
  let component: UserPermisosProdprocess;
  let fixture: ComponentFixture<UserPermisosProdprocess>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserPermisosProdprocess]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserPermisosProdprocess);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
