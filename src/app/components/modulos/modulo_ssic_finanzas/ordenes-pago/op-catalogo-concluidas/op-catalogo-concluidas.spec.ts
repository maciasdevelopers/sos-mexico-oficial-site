import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpCatalogoConcluidas } from './op-catalogo-concluidas';

describe('OpCatalogoConcluidas', () => {
  let component: OpCatalogoConcluidas;
  let fixture: ComponentFixture<OpCatalogoConcluidas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpCatalogoConcluidas]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpCatalogoConcluidas);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
