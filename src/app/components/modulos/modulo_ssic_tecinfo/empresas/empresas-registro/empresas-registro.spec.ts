import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmpresasRegistro } from './empresas-registro';

describe('EmpresasRegistro', () => {
  let component: EmpresasRegistro;
  let fixture: ComponentFixture<EmpresasRegistro>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EmpresasRegistro]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmpresasRegistro);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
