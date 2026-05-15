import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListaActivoIntangibleEgresosComponent } from './listaactivointangegresos.component';

describe('ListaActivoIntangibleEgresosComponent', () => {
  let component: ListaActivoIntangibleEgresosComponent;
  let fixture: ComponentFixture<ListaActivoIntangibleEgresosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ListaActivoIntangibleEgresosComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ListaActivoIntangibleEgresosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
