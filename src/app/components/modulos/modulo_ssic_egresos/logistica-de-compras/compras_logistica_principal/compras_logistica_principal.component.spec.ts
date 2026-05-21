import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComprasDashboardPrincipalComponent } from './compras_logistica_principal.component';

describe('ComprasDashboardPrincipalComponent', () => {
  let component: ComprasDashboardPrincipalComponent;
  let fixture: ComponentFixture<ComprasDashboardPrincipalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ComprasDashboardPrincipalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ComprasDashboardPrincipalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
