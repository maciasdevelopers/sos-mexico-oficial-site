import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CargaMasivaCFDI } from './carga-masiva-cfdi';

describe('CargaMasivaCFDI', () => {
  let component: CargaMasivaCFDI;
  let fixture: ComponentFixture<CargaMasivaCFDI>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CargaMasivaCFDI]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CargaMasivaCFDI);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
