import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InventServInfoMostradorVent } from './invent-serv-info-mostrador-vent';

describe('InventServInfoMostradorVent', () => {
  let component: InventServInfoMostradorVent;
  let fixture: ComponentFixture<InventServInfoMostradorVent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InventServInfoMostradorVent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InventServInfoMostradorVent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
