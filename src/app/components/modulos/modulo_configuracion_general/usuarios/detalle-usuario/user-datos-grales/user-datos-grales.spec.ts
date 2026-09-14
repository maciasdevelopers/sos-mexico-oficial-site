import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserDatosGrales } from './user-datos-grales';

describe('UserDatosGrales', () => {
  let component: UserDatosGrales;
  let fixture: ComponentFixture<UserDatosGrales>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserDatosGrales]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserDatosGrales);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
