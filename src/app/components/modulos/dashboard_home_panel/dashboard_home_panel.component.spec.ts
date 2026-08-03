import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardHomePanelComponent } from './dashboard_home_panel.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TranslateModule } from '@ngx-translate/core';
import { provideZonelessChangeDetection } from '@angular/core';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('DashboardHomePanelComponent', () => {
  let component: DashboardHomePanelComponent;
  let fixture: ComponentFixture<DashboardHomePanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DashboardHomePanelComponent ],
      imports: [ HttpClientTestingModule, TranslateModule.forRoot() ],
      providers: [ provideZonelessChangeDetection() ],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardHomePanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
