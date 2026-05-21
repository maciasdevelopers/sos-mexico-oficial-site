import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComprasDashboardLogisticaComponent } from './compras_logistica_dashboard.component';

describe('ComprasDashboardLogisticaComponent', () => {
  let component: ComprasDashboardLogisticaComponent;
  let fixture: ComponentFixture<ComprasDashboardLogisticaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ComprasDashboardLogisticaComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ComprasDashboardLogisticaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
