import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpCatalogoGeneral } from './op-catalogo-general';

describe('OpCatalogoGeneral', () => {
  let component: OpCatalogoGeneral;
  let fixture: ComponentFixture<OpCatalogoGeneral>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpCatalogoGeneral]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpCatalogoGeneral);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
