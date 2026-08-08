import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideZonelessChangeDetection } from '@angular/core';
import { AuthGuardService } from './auth-guard.service';
import { SessionContextService } from './session-context';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('AuthGuardService', () => {
  let service: AuthGuardService;
  let router: Router;
  let sessionContext: SessionContextService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AuthGuardService,
        provideZonelessChangeDetection(),
        {
          provide: Router,
          useValue: jasmine.createSpyObj('Router', ['navigate'])
        }
      ]
    });
    service = TestBed.inject(AuthGuardService);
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

    const result = service.canActivate({} as any, { url: '/plataformas/home' } as any);
    expect(result).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });

  it('should redirect to "/plataformas/selecciona_empresa" if logged in but no company is selected', () => {
    localStorage.setItem('user_token', 'mock_token');
    spyOnProperty(sessionContext, 'empresa_data', 'get').and.returnValue(null);

    const result = service.canActivate({} as any, { url: '/plataformas/home' } as any);
    expect(result).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['/plataformas/selecciona_empresa']);
  });

  it('should return true if logged in and navigating to "/plataformas/selecciona_empresa"', () => {
    localStorage.setItem('user_token', 'mock_token');
    spyOnProperty(sessionContext, 'empresa_data', 'get').and.returnValue(null);

    const result = service.canActivate({} as any, { url: '/plataformas/selecciona_empresa' } as any);
    expect(result).toBeTrue();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should return true if logged in and company is selected', () => {
    localStorage.setItem('user_token', 'mock_token');
    spyOnProperty(sessionContext, 'empresa_data', 'get').and.returnValue({ name_abrev: 'My Company' });

    const result = service.canActivate({} as any, { url: '/plataformas/home' } as any);
    expect(result).toBeTrue();
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
