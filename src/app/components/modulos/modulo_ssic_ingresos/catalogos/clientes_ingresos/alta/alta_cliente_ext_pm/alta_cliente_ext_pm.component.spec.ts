import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AltaClienteExtPMComponent } from './alta_cliente_ext_pm.component';

describe('AltaClienteExtPMComponent', () => {
  let component: AltaClienteExtPMComponent;
  let fixture: ComponentFixture<AltaClienteExtPMComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AltaClienteExtPMComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AltaClienteExtPMComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
