import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpCatalogoPendientes } from './op-catalogo-pendientes';

describe('OpCatalogoPendientes', () => {
  let component: OpCatalogoPendientes;
  let fixture: ComponentFixture<OpCatalogoPendientes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpCatalogoPendientes]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpCatalogoPendientes);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
