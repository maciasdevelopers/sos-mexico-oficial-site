import { relojApiUrlForDevice } from './reloj-api-config.service';

describe('RelojApiConfigService', () => {
  it('uses the production API on an Android emulator', () => {
    expect(relojApiUrlForDevice(true)).toBe('https://backend.sos-mexico.com.mx/api/');
  });

  it('uses the production API on a physical Android device', () => {
    expect(relojApiUrlForDevice(false)).toBe('https://backend.sos-mexico.com.mx/api/');
  });
});
