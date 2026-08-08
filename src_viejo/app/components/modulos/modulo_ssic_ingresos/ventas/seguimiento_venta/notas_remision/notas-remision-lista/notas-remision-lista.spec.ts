import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotasRemisionLista } from './notas-remision-lista';

describe('NotasRemisionLista', () => {
  let component: NotasRemisionLista;
  let fixture: ComponentFixture<NotasRemisionLista>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NotasRemisionLista]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NotasRemisionLista);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
