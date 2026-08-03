import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideZonelessChangeDetection } from '@angular/core';
import { SelectWorkspaceGuardService } from './select-workspace-guard.service';
import { SessionContextService } from './session-context';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('SelectWorkspaceGuardService', () => {
  let service: SelectWorkspaceGuardService;
  let router: Router;
  let sessionContext: SessionContextService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        SelectWorkspaceGuardService,
        provideZonelessChangeDetection(),
        {
          provide: Router,
          useValue: jasmine.createSpyObj('Router', ['navigate'])
        }
      ]
    });
    service = TestBed.inject(SelectWorkspaceGuardService);
    router = TestBed.inject(Router);
    sessionContext = TestBed.inject(SessionContextService);
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should redirect to "/" if not logged in', () => {
    localStorage.clear();

    const result = service.canActivate({} as any, {} as any);
    expect(result).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });

  it('should redirect to "/plataformas/home" if logged in and company is selected', () => {
    localStorage.setItem('user_token', 'mock_token');
    spyOnProperty(sessionContext, 'empresa_data', 'get').and.returnValue({ name_abrev: 'My Company' });

    const result = service.canActivate({} as any, {} as any);
    expect(result).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['/plataformas/home']);
  });

  it('should return true if logged in and no company is selected', () => {
    localStorage.setItem('user_token', 'mock_token');
    spyOnProperty(sessionContext, 'empresa_data', 'get').and.returnValue(null);

    const result = service.canActivate({} as any, {} as any);
    expect(result).toBeTrue();
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
