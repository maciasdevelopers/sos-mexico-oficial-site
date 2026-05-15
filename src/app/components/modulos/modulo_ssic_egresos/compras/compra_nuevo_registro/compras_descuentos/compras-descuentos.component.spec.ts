import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComprasDescuentosComponent } from './compras-descuentos.component';

describe('ComprasDescuentosComponent', () => {
  let component: ComprasDescuentosComponent;
  let fixture: ComponentFixture<ComprasDescuentosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ComprasDescuentosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ComprasDescuentosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
