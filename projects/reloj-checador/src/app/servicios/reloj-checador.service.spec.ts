import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RelojApiConfigService } from './reloj-api-config.service';
import { RelojChecadorService } from './reloj-checador.service';

describe('RelojChecadorService session routes', () => {
  let service: RelojChecadorService;
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        RelojChecadorService,
        { provide: RelojApiConfigService, useValue: { apiUrl: 'https://api.test/api/' } }
      ]
    });
    service = TestBed.inject(RelojChecadorService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  it('uses the worker-only API for an employee session', () => {
    sessionStorage.setItem('reloj_employee_session_code', 'employee-token');
    service.estado().subscribe();

    const request = http.expectOne(
      'https://api.test/api/vhum_reloj_checador_trabajador/estado'
    );
    expect(request.request.method).toBe('GET');
    request.flush({});
  });

  it('keeps the existing API route for system-user sessions', () => {
    service.estado().subscribe();

    const request = http.expectOne('https://api.test/api/vhum_reloj_checador/estado');
    expect(request.request.method).toBe('GET');
    request.flush({});
  });
});
