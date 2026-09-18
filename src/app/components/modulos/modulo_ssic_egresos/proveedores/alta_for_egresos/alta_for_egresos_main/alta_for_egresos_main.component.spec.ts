import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AltaProvEgresosMAINComponent } from './alta_for_egresos_main.component';

describe('AltaProvEgresosMAINComponent', () => {
  let component: AltaProvEgresosMAINComponent;
  let fixture: ComponentFixture<AltaProvEgresosMAINComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AltaProvEgresosMAINComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AltaProvEgresosMAINComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
