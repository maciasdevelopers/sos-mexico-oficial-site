import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AltaProvEgresosExtranjerosComponent } from './alta_proveedor_ext.component';

describe('AltaProvEgresosExtranjerosComponent', () => {
  let component: AltaProvEgresosExtranjerosComponent;
  let fixture: ComponentFixture<AltaProvEgresosExtranjerosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AltaProvEgresosExtranjerosComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AltaProvEgresosExtranjerosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
