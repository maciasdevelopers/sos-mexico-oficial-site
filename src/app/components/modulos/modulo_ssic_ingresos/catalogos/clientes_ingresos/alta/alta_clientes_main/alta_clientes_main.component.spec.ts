import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AltaClientesIngresosMAINComponent } from './alta_clientes_main.component';

describe('AltaClientesIngresosMAINComponent', () => {
  let component: AltaClientesIngresosMAINComponent;
  let fixture: ComponentFixture<AltaClientesIngresosMAINComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AltaClientesIngresosMAINComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AltaClientesIngresosMAINComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
