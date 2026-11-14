import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NavegadorSoporte } from './navegador-soporte';

describe('NavegadorSoporte', () => {
  let component: NavegadorSoporte;
  let fixture: ComponentFixture<NavegadorSoporte>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NavegadorSoporte]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NavegadorSoporte);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
