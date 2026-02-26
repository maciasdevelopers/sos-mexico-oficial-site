import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NavegadorPrincipalComponent } from './navegador_principal.component';

describe('NavegadorPrincipalComponent', () => {
  let component: NavegadorPrincipalComponent;
  let fixture: ComponentFixture<NavegadorPrincipalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NavegadorPrincipalComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NavegadorPrincipalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
