import {
  HttpClient,
  HttpContext,
  HTTP_INTERCEPTORS,
  provideHttpClient,
  withInterceptorsFromDi
} from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RelojApiConfigService } from '../servicios/reloj-api-config.service';
import { RELOJ_SKIP_AUTH, RelojAuthInterceptor } from './reloj-auth.interceptor';

describe('RelojAuthInterceptor', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.setItem('reloj_inside_session_code', 'session-token');
    sessionStorage.setItem('reloj_moriah_key', 'company-token');

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        { provide: HTTP_INTERCEPTORS, useClass: RelojAuthInterceptor, multi: true },
        { provide: RelojApiConfigService, useValue: { apiUrl: 'https://api.test/api/' } }
      ]
    });

    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  it('does not send session tokens to resources outside the API', () => {
    const client = TestBed.inject(HttpClient);
    client.head('/downloads/reloj-checador.apk').subscribe();

    const request = http.expectOne('/downloads/reloj-checador.apk');
    expect(request.request.headers.has('Authorization')).toBeFalse();
    expect(request.request.headers.has('X-Moriah-Key')).toBeFalse();
    expect(request.request.headers.has('X-SOS-Client-App')).toBeFalse();
    expect(request.request.withCredentials).toBeFalse();
    request.flush(null, {
      headers: { 'X-Refreshed-Token': 'unexpected-token' }
    });
    expect(sessionStorage.getItem('reloj_inside_session_code')).toBe('session-token');
  });

  it('continues authenticating API requests with both session tokens', () => {
    const client = TestBed.inject(HttpClient);
    client.get('https://api.test/api/vhum_reloj_checador/estado').subscribe();

    const request = http.expectOne('https://api.test/api/vhum_reloj_checador/estado');
    expect(request.request.headers.get('Authorization')).toBe('Bearer session-token');
    expect(request.request.headers.get('X-SOS-Client-App')).toBe('reloj-checador');
    expect(request.request.headers.get('X-Moriah-Key')).toBe('company-token');
    expect(request.request.withCredentials).toBeTrue();
    request.flush({});
  });

  it('sends an employee session only to the worker self-service API', () => {
    sessionStorage.removeItem('reloj_inside_session_code');
    sessionStorage.removeItem('reloj_moriah_key');
    sessionStorage.setItem('reloj_employee_session_code', 'employee-token');

    const client = TestBed.inject(HttpClient);
    const url = 'https://api.test/api/vhum_reloj_checador_trabajador/estado';
    client.get(url).subscribe();

    const request = http.expectOne(url);
    expect(request.request.headers.get('Authorization')).toBe('Bearer employee-token');
    expect(request.request.headers.has('X-SOS-Client-App')).toBeFalse();
    expect(request.request.headers.has('X-Moriah-Key')).toBeFalse();
    expect(request.request.withCredentials).toBeTrue();
    request.flush({});
  });

  it('does not attach app or session headers to public API requests', () => {
    const client = TestBed.inject(HttpClient);
    const url = 'https://api.test/api/valor_humano_catalogos_trabajador_passkey_login_opciones';
    client.post(url, {}, {
      context: new HttpContext().set(RELOJ_SKIP_AUTH, true),
      withCredentials: false
    }).subscribe();

    const request = http.expectOne(url);
    expect(request.request.headers.has('X-SOS-Client-App')).toBeFalse();
    expect(request.request.headers.has('Authorization')).toBeFalse();
    expect(request.request.headers.has('X-Moriah-Key')).toBeFalse();
    expect(request.request.withCredentials).toBeFalse();
    request.flush({ status: 'success' });
  });
});
