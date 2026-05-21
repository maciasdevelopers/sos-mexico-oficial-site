import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComprasDashboardMaquiladorComponent } from './compras_logistica_maquilador.component';

describe('ComprasDashboardMaquiladorComponent', () => {
  let component: ComprasDashboardMaquiladorComponent;
  let fixture: ComponentFixture<ComprasDashboardMaquiladorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ComprasDashboardMaquiladorComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ComprasDashboardMaquiladorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
