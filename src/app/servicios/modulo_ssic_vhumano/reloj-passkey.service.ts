import { Injectable } from '@angular/core';

export type PasskeyOptions = Record<string, unknown>;

@Injectable({ providedIn: 'root' })
export class RelojPasskeyService {
  async isAvailable(): Promise<boolean> {
    return typeof window !== 'undefined'
      && window.isSecureContext
      && typeof PublicKeyCredential !== 'undefined'
      && 'credentials' in navigator;
  }

  async createPasskey(options: PasskeyOptions): Promise<Record<string, unknown>> {
    const user = this.asRecord(options['user'], 'La respuesta del servidor no contiene el usuario WebAuthn.');
    const rp = this.asRecord(options['rp'], 'La respuesta del servidor no contiene el RP WebAuthn.');
    const parameters = options['pubKeyCredParams'];
    if (!Array.isArray(parameters) || parameters.length === 0) {
      throw new Error('La respuesta del servidor no contiene algoritmos WebAuthn.');
    }

    if (!await this.isAvailable()) {
      throw new Error('Este navegador no permite crear passkeys en este contexto.');
    }

    const selection = this.asOptionalRecord(options['authenticatorSelection']);
    const authenticatorSelection = selection as AuthenticatorSelectionCriteria | undefined;
    const extensionValues = this.asOptionalRecord(options['extensions']);
    const extensions = extensionValues as AuthenticationExtensionsClientInputs | undefined;
    const creationOptions: PublicKeyCredentialCreationOptions = {
      challenge: this.decodeBase64Url(this.requiredString(options['challenge'], 'challenge')),
      rp: {
        id: typeof rp['id'] === 'string' ? rp['id'] : undefined,
        name: this.requiredString(rp['name'], 'rp.name')
      },
      user: {
        id: this.decodeBase64Url(this.requiredString(user['id'], 'user.id')),
        name: this.requiredString(user['name'], 'user.name'),
        displayName: this.requiredString(user['displayName'], 'user.displayName')
      },
      pubKeyCredParams: parameters.map(parameter => {
        const item = this.asRecord(parameter, 'Parámetro de algoritmo WebAuthn inválido.');
        if (item['type'] !== 'public-key' || typeof item['alg'] !== 'number') {
          throw new Error('Parámetro de algoritmo WebAuthn inválido.');
        }
        return { type: 'public-key', alg: item['alg'] };
      }),
      timeout: typeof options['timeout'] === 'number' ? options['timeout'] : undefined,
      excludeCredentials: this.toCredentialDescriptors(options['excludeCredentials']),
      authenticatorSelection,
      attestation: typeof options['attestation'] === 'string'
        ? options['attestation'] as AttestationConveyancePreference
        : undefined,
      extensions
    };

    const credential = await navigator.credentials.create({
      publicKey: creationOptions
    });

    if (!(credential instanceof PublicKeyCredential)
      || !(credential.response instanceof AuthenticatorAttestationResponse)) {
      throw new Error('No se obtuvo una credencial de registro válida.');
    }

    const response: Record<string, unknown> = {
      clientDataJSON: this.encodeBase64Url(credential.response.clientDataJSON),
      attestationObject: this.encodeBase64Url(credential.response.attestationObject)
    };
    if (typeof credential.response.getTransports === 'function') {
      response['transports'] = credential.response.getTransports();
    }

    return {
      id: credential.id,
      rawId: this.encodeBase64Url(credential.rawId),
      type: credential.type,
      authenticatorAttachment: credential.authenticatorAttachment,
      clientExtensionResults: credential.getClientExtensionResults(),
      response
    };
  }

  private toCredentialDescriptors(value: unknown): PublicKeyCredentialDescriptor[] | undefined {
    if (value === undefined) {
      return undefined;
    }
    if (!Array.isArray(value)) {
      throw new Error('La lista de credenciales WebAuthn no es válida.');
    }

    return value.map(descriptor => {
      const item = this.asRecord(descriptor, 'Descriptor de credencial WebAuthn inválido.');
      if (item['type'] !== 'public-key') {
        throw new Error('Tipo de credencial WebAuthn inválido.');
      }
      const transports = item['transports'];
      return {
        id: this.decodeBase64Url(this.requiredString(item['id'], 'credential.id')),
        type: 'public-key',
        transports: Array.isArray(transports)
          ? transports.filter((transport): transport is AuthenticatorTransport =>
            typeof transport === 'string')
          : undefined
      };
    });
  }

  private asRecord(value: unknown, message: string): Record<string, unknown> {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      throw new Error(message);
    }
    return value as Record<string, unknown>;
  }

  private asOptionalRecord(value: unknown): Record<string, unknown> | undefined {
    return value === undefined ? undefined : this.asRecord(value, 'Opciones WebAuthn inválidas.');
  }

  private requiredString(value: unknown, field: string): string {
    if (typeof value !== 'string' || !value) {
      throw new Error(`El campo WebAuthn ${field} no es válido.`);
    }
    return value;
  }

  private decodeBase64Url(value: string): ArrayBuffer {
    const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const binary = window.atob(padded);
    const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
    return bytes.buffer;
  }

  private encodeBase64Url(value: ArrayBuffer): string {
    const bytes = new Uint8Array(value);
    let binary = '';
    bytes.forEach(byte => binary += String.fromCharCode(byte));
    return window.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }
}
