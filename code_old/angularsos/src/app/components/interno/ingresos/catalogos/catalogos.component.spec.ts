import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CatalogosIngresosComponent } from './catalogos.component';

describe('CatalogosComponent', () => {
  let component: CatalogosIngresosComponent;
  let fixture: ComponentFixture<CatalogosIngresosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CatalogosIngresosComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CatalogosIngresosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
