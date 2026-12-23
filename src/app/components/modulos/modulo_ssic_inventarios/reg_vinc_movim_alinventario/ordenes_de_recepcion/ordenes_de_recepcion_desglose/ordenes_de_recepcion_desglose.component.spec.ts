import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InventOrdenesRecepDesgloseComponent } from './ordenes_de_recepcion_desglose.component';

describe('InventOrdenesRecepDesgloseComponent', () => {
  let component: InventOrdenesRecepDesgloseComponent;
  let fixture: ComponentFixture<InventOrdenesRecepDesgloseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InventOrdenesRecepDesgloseComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InventOrdenesRecepDesgloseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
