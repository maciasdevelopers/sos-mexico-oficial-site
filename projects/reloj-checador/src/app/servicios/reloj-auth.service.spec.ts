import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { fakeAsync, flushMicrotasks, TestBed } from '@angular/core/testing';
import { RelojApiConfigService } from './reloj-api-config.service';
import { RelojAuthService } from './reloj-auth.service';
import { RelojPasskeyService } from './reloj-passkey.service';

describe('RelojAuthService passkeys', () => {
  let service: RelojAuthService;
  let http: HttpTestingController;
  let passkeys: jasmine.SpyObj<RelojPasskeyService>;

  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    passkeys = jasmine.createSpyObj<RelojPasskeyService>(
      'RelojPasskeyService',
      ['createPasskey', 'getPasskey']
    );
    passkeys.getPasskey.and.resolveTo({ id: 'assertion' });
    passkeys.createPasskey.and.resolveTo({ id: 'attestation' });

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        RelojAuthService,
        { provide: RelojApiConfigService, useValue: { apiUrl: 'https://api.test/api/' } },
        { provide: RelojPasskeyService, useValue: passkeys }
      ]
    });

    service = TestBed.inject(RelojAuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('verifies a passkey assertion and stores an employee-only session', fakeAsync(() => {
    let completed = false;
    service.loginConPasskey().subscribe(() => completed = true);

    const optionsRequest = http.expectOne(
      'https://api.test/api/valor_humano_catalogos_trabajador_passkey_login_opciones'
    );
    expect(optionsRequest.request.method).toBe('POST');
    optionsRequest.flush({ status: 'success', options: { challenge: 'challenge' } });
    flushMicrotasks();

    const verificationRequest = http.expectOne(
      'https://api.test/api/valor_humano_catalogos_trabajador_passkey_login_verificar'
    );
    expect(verificationRequest.request.body).toEqual({ assertion: { id: 'assertion' } });
    verificationRequest.flush({
      status: 'success',
      auth_type: 'employee',
      large_token_access: 'session-token',
      dataUsers: { name: 'Empleado' }
    });

    expect(completed).toBeTrue();
    expect(sessionStorage.getItem('reloj_employee_session_code')).toBe('session-token');
    expect(sessionStorage.getItem('reloj_inside_session_code')).toBeNull();
    expect(service.isAuthenticated).toBeTrue();
    expect(localStorage.getItem('reloj_user_code')).toBeNull();
  }));

  it('uses the temporary registration grant through passkey verification', fakeAsync(() => {
    let completed = false;
    service.activarInvitacion('invitation-token').subscribe(() => completed = true);

    const startRequest = http.expectOne(
      'https://api.test/api/valor_humano_catalogos_trabajador_invitacion_registro_iniciar'
    );
    expect(startRequest.request.body).toEqual({ token: 'invitation-token' });
    startRequest.flush({ status: 'success', registration_grant: 'short-lived-grant' });

    const optionsRequest = http.expectOne(
      'https://api.test/api/valor_humano_catalogos_trabajador_passkey_registro_opciones'
    );
    expect(optionsRequest.request.body).toEqual({ registration_grant: 'short-lived-grant' });
    optionsRequest.flush({ status: 'success', options: { challenge: 'challenge' } });
    flushMicrotasks();

    const verificationRequest = http.expectOne(
      'https://api.test/api/valor_humano_catalogos_trabajador_passkey_registro_verificar'
    );
    expect(verificationRequest.request.body).toEqual({
      registration_grant: 'short-lived-grant',
      attestation: { id: 'attestation' }
    });
    verificationRequest.flush({
      status: 'success',
      auth_type: 'employee',
      large_token_access: 'session-token',
      dataUsers: { name: 'Empleado' }
    });

    expect(completed).toBeTrue();
    expect(sessionStorage.getItem('reloj_employee_session_code')).toBe('session-token');
    expect(passkeys.createPasskey).toHaveBeenCalledWith({ challenge: 'challenge' });
  }));
});
