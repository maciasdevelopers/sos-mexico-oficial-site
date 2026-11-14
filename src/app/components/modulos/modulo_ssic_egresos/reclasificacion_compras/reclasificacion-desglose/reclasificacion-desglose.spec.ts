import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReclasificacionDesglose } from './reclasificacion-desglose';

describe('ReclasificacionDesglose', () => {
  let component: ReclasificacionDesglose;
  let fixture: ComponentFixture<ReclasificacionDesglose>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ReclasificacionDesglose]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReclasificacionDesglose);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
