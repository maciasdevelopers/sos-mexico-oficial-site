import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CalculoDeDerechosComponent } from './calculo_de_derechos.component';

describe('CatalogosComponent', () => {
  let component: CalculoDeDerechosComponent;
  let fixture: ComponentFixture<CalculoDeDerechosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CalculoDeDerechosComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CalculoDeDerechosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
