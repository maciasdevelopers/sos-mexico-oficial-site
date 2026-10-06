import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { SessionContextService } from './session-context';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

describe('SessionContextService', () => {
  let service: SessionContextService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [provideZonelessChangeDetection()]
    });
    service = TestBed.inject(SessionContextService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should ignore status 0 error in loadModulosList gracefully', () => {
    service.loadModulosList();
    const req = httpMock.expectOne(req => req.url.includes('modulos_principales_de_acceso'));
    req.error(new ProgressEvent('error'), { status: 0, statusText: 'Unknown Error' });
    expect(service.modulos_data).toEqual([]);
  });

  it('should ignore status 0 error in loadSettingsList gracefully', () => {
    service.loadSettingsList();
    const req = httpMock.expectOne(req => req.url.includes('settings_de_usuario'));
    req.error(new ProgressEvent('error'), { status: 0, statusText: 'Unknown Error' });
    expect(service.jerarquia).toBeNull();
  });
});
