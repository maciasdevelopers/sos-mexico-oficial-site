import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InventServGeneralLista } from './invent-serv-general-lista';

describe('InventServGeneralLista', () => {
  let component: InventServGeneralLista;
  let fixture: ComponentFixture<InventServGeneralLista>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InventServGeneralLista]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InventServGeneralLista);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
