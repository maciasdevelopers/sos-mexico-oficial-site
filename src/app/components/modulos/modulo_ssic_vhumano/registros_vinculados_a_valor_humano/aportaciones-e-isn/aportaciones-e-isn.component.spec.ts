import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AportacionesEIsnComponent } from './aportaciones-e-isn.component';

describe('AportacionesEIsnComponent', () => {
  let component: AportacionesEIsnComponent;
  let fixture: ComponentFixture<AportacionesEIsnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AportacionesEIsnComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AportacionesEIsnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
