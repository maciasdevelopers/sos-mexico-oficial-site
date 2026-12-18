import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RelojPasskeyService } from '../../../../projects/reloj-checador/src/app/reloj-passkey.service';
import { global } from '../shared/configuracion/global_ssic';
import { RelojInvitacionService } from './reloj-invitacion.service';

describe('RelojInvitacionService', () => {
  let service: RelojInvitacionService;
  let http: HttpTestingController;

  beforeEach(() => {
    const passkeys = jasmine.createSpyObj<RelojPasskeyService>(
      'RelojPasskeyService',
      ['createPasskey', 'isAvailable']
    );

    TestBed.configureTestingModule({
      providers: [
        provideHttpClientTesting(),
        RelojInvitacionService,
        { provide: RelojPasskeyService, useValue: passkeys }
      ]
    });

    service = TestBed.inject(RelojInvitacionService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('valida la invitación y devuelve solo los datos de presentación', () => {
    let result: unknown;
    service.validarInvitacion('invitation-token').subscribe(value => result = value);

    const request = http.expectOne(
      `${global.urlApi}valor_humano_catalogos_trabajador_invitacion_validar`
    );
    expect(request.request.body).toEqual({ token: 'invitation-token' });
    expect(request.request.withCredentials).toBeFalse();
    request.flush({
      status: 'success',
      data: {
        employee_name: 'María Pérez',
        company_name: 'SOS-México',
        masked_email: 'm***@empresa.com'
      }
    });

    expect(result).toEqual({
      nombreEmpleado: 'María Pérez',
      nombreEmpresa: 'SOS-México',
      correoEnmascarado: 'm***@empresa.com'
    });
  });

  it('prepara el grant y las opciones antes de pedir la passkey al dispositivo', () => {
    let result: unknown;
    service.prepararRegistro('invitation-token').subscribe(value => result = value);

    const startRequest = http.expectOne(
      `${global.urlApi}valor_humano_catalogos_trabajador_invitacion_registro_iniciar`
    );
    expect(startRequest.request.body).toEqual({ token: 'invitation-token' });
    startRequest.flush({
      status: 'success',
      registration_grant: 'short-lived-grant'
    });

    const optionsRequest = http.expectOne(
      `${global.urlApi}valor_humano_catalogos_trabajador_passkey_registro_opciones`
    );
    expect(optionsRequest.request.body).toEqual({
      registration_grant: 'short-lived-grant'
    });
    optionsRequest.flush({
      status: 'success',
      options: { challenge: 'challenge' }
    });

    expect(result).toEqual({
      registrationGrant: 'short-lived-grant',
      options: { challenge: 'challenge' }
    });
  });
});
