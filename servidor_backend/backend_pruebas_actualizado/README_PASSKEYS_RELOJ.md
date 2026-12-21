# Passkeys del reloj checador

El API implementa registro mediante invitación y autenticación sin nombre de usuario:

- `POST /api/valor_humano_catalogos_trabajador_passkey_registro_opciones`
- `POST /api/valor_humano_catalogos_trabajador_passkey_registro_verificar`
- `POST /api/valor_humano_catalogos_trabajador_passkey_login_opciones`
- `POST /api/valor_humano_catalogos_trabajador_passkey_login_verificar`

La respuesta de verificación devuelve `large_token_access` y `dataUsers.name`, compatibles con el cliente reloj-checador. La passkey se asocia al trabajador de la invitación y el login vuelve a comprobar que usuario, empresa y trabajador sigan activos.

## Instalación

Usar PHP 8.2 o superior con OpenSSL habilitado. Instalar dependencias y ejecutar la migración:

```sh
composer install
php artisan migrate --force
```

La cuenta creada en la primera attestation es de uso passkey; los campos heredados de código y contraseña reciben valores aleatorios cifrados que no se entregan al cliente.

## Configuración requerida

Definir en el `.env` del servidor:

```dotenv
RELOJ_WEBAUTHN_RP_ID=sos-mexico.com.mx
RELOJ_WEBAUTHN_RP_NAME="SOS México - Reloj Checador"
RELOJ_WEBAUTHN_ORIGINS=https://reloj.sos-mexico.com.mx,android:apk-key-hash:<HUELLA_SHA256_BASE64URL>
RELOJ_WEBAUTHN_CHALLENGE_TTL=180
```

`RP_ID` es el dominio registrado del relying party, sin protocolo ni ruta. `ORIGINS` debe contener los orígenes exactos del cliente web y/o Android. Para Android, la huella debe corresponder al certificado que firma el APK que se distribuirá y ese mismo certificado debe estar publicado en `/.well-known/assetlinks.json`. No usar la huella del APK como sustituto de la huella del certificado. En producción, el sitio y API deben servirse por HTTPS.

También se necesita la variable existente `APP_ENCRYPTION_KEY`, hexadecimal de 64 caracteres, porque el alta utiliza el formato de cifrado de cuentas existente.

Después de cambiar el `.env`, limpiar/reconstruir la configuración de Laravel:

```sh
php artisan config:clear
php artisan config:cache
```

Los desafíos son aleatorios, expiran en un máximo de cinco minutos y se consumen al verificar. Las respuestas sólo se aceptan contra los orígenes configurados y el RP ID indicado.

## Pruebas

```sh
php artisan test --filter=RelojPasskeysTest
```
