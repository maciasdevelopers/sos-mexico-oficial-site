import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AltaClienteMxPMComponent } from './alta_cliente_mx_pm.component';

describe('AltaClienteMxPMComponent', () => {
  let component: AltaClienteMxPMComponent;
  let fixture: ComponentFixture<AltaClienteMxPMComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AltaClienteMxPMComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AltaClienteMxPMComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
