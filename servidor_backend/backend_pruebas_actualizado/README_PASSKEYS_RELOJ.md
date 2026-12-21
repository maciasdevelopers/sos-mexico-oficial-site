# Passkeys del reloj checador

El API implementa registro mediante invitación y autenticación sin nombre de usuario:

- `POST /api/valor_humano_catalogos_trabajador_passkey_registro_opciones`
- `POST /api/valor_humano_catalogos_trabajador_passkey_registro_verificar`
- `POST /api/valor_humano_catalogos_trabajador_passkey_login_opciones`
- `POST /api/valor_humano_catalogos_trabajador_passkey_login_verificar`
- `GET /api/valor_humano_catalogos_trabajador_passkeys` (sesión autenticada; lista sólo las passkeys propias de la empresa activa)
- `DELETE /api/valor_humano_catalogos_trabajador_passkeys/{id}` (revocación propia)
- `POST /api/valor_humano_catalogos_trabajador_passkeys_revocar_trabajador` (requiere permiso de edición en Valor Humano; revoca todas las passkeys de un trabajador en la empresa activa)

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
RELOJ_WEBAUTHN_ORIGINS=https://sos-mexico.com.mx
RELOJ_WEBAUTHN_CHALLENGE_TTL=180
```

`RP_ID` es el dominio registrado del relying party, sin protocolo ni ruta. `ORIGINS` debe contener los orígenes exactos del cliente web y/o Android. Para Android, la huella debe corresponder al certificado que firma el APK que se distribuirá y ese mismo certificado debe estar publicado en `/.well-known/assetlinks.json`. No usar la huella del APK como sustituto de la huella del certificado. En producción, el sitio y API deben servirse por HTTPS.

Para habilitar Android, agrega a `RELOJ_WEBAUTHN_ORIGINS` el origen `android:apk-key-hash:<HUELLA_SHA256_BASE64URL>` calculado desde el certificado de firma final. Debe publicarse `/.well-known/assetlinks.json` para `com.sosmexico.relojchecador` con esa misma huella. No uses la huella del APK como sustituto de la huella del certificado.

También se necesita `APP_ENCRYPTION_KEY`, hexadecimal de 64 caracteres, porque el alta utiliza el formato de cifrado de cuentas existente. Se lee desde la configuración de Laravel para que siga disponible tras `config:cache`. En el hosting, conserva exactamente la clave que ya usa ese backend: no la regeneres ni la reemplaces, pues dejarían de poder leerse los datos cifrados previamente.

Después de cambiar el `.env`, limpiar/reconstruir la configuración de Laravel:

```sh
php artisan config:clear
php artisan config:cache
```

Los desafíos son aleatorios, expiran en un máximo de cinco minutos y se consumen al verificar. Las respuestas sólo se aceptan contra los orígenes configurados y el RP ID indicado.

## Actualización del backend de pruebas

Al replicar este backend en el hosting, copia los cambios relacionados con reloj/passkeys y ejecuta:

1. Verifica PHP 8.2 o superior y OpenSSL. En pruebas, instala dependencias con `composer install` para incluir PHPUnit.
2. Conserva el valor existente de `APP_ENCRYPTION_KEY`; configura las cuatro variables `RELOJ_WEBAUTHN_*` de arriba, incluyendo el origen Android cuando tengas el certificado de firma definitivo.
3. Publica `assetlinks.json` Android en el dominio web y confirma HTTPS, CORS para el cliente y el encabezado `X-SOS-Client-App`.
4. Copia las migraciones de invitaciones y passkeys, ejecuta `php artisan migrate --force`, luego `php artisan config:clear` y `php artisan config:cache`.
5. Ejecuta `php artisan test --filter=RelojPasskeysTest` y `php artisan test --filter=RelojInvitacionesTest` en el ambiente de prueba. En producción, instala con `composer install --no-dev --optimize-autoloader`.

No copies un `.env` completo ni sustituyas secretos existentes. Configura los valores directamente en el hosting y verifica que el origen HTTPS coincida exactamente con el sitio de activación.

El logout actual del reloj elimina los tokens locales, pero el backend heredado no mantiene una lista revocable de sesiones JWT. Revocar una passkey impide nuevos inicios con esa credencial; no invalida de inmediato un JWT que ya fue emitido. Para cierre remoto inmediato se requiere implementar sesiones revocables en una actualización aparte del mecanismo JWT compartido.

## Pruebas

```sh
php artisan test --filter=RelojPasskeysTest
```
