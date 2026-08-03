import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardSelectWorkspaceComponent } from './dashboard_select_workspace.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TranslateModule } from '@ngx-translate/core';
import { provideZonelessChangeDetection } from '@angular/core';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormsModule } from '@angular/forms';

describe('DashboardSelectWorkspaceComponent', () => {
  let component: DashboardSelectWorkspaceComponent;
  let fixture: ComponentFixture<DashboardSelectWorkspaceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DashboardSelectWorkspaceComponent ],
      imports: [ HttpClientTestingModule, TranslateModule.forRoot(), FormsModule ],
      providers: [ provideZonelessChangeDetection() ],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardSelectWorkspaceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
