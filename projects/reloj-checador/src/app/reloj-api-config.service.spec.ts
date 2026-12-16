import { global } from '../../../../src/app/servicios/shared/configuracion/global_ssic';
import { relojApiUrlForDevice } from './reloj-api-config.service';

describe('RelojApiConfigService', () => {
  it('uses the test API on an Android emulator', () => {
    expect(relojApiUrlForDevice(true)).toBe('https://testsistemas.sos-mexico.com.mx/api/');
  });

  it('uses the production API on a physical Android device', () => {
    expect(relojApiUrlForDevice(false)).toBe(global.urlApi);
  });
});
