# SosAngularV20

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 20.2.2.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Ejecutar las aplicaciones con Docker

La imagen de producción compila y sirve las tres aplicaciones Angular del repositorio:

- Aplicación principal: `http://localhost:8080/`
- Soporte: `http://localhost:8080/soporte_sos/`
- Reloj checador: `http://localhost:8080/reloj-checador/`

Desde la raíz del repositorio, construye y levanta el contenedor:

```bash
docker compose up --build -d
```

Para revisar su estado y los registros:

```bash
docker compose ps
docker compose logs -f frontend
```

Para detenerlo:

```bash
docker compose down
```

La imagen solo contiene el frontend estático; Laravel/API continúa ejecutándose en el servidor configurado en `src/app/servicios/shared/configuracion/global_ssic.ts`. Para usar la cámara del reloj checador en un dominio real, publica el sitio detrás de HTTPS.

La compilación de las tres aplicaciones puede consumir bastante memoria. En una Chromebook con 2 GB de RAM, es preferible construir la imagen en otra PC y usar la Chromebook para ejecutar el contenedor o conectarse a un entorno remoto.

### Desarrollo con recarga en vivo

El servicio de desarrollo monta el código local y guarda `node_modules` en un volumen de Docker. Instala dependencias una vez y luego inicia Angular:

```bash
docker compose -f compose.dev.yaml run --rm frontend-dev npm ci
docker compose -f compose.dev.yaml up --build
```

La aplicación principal queda disponible en `http://localhost:4200/`. Si cambias `package-lock.json`, vuelve a ejecutar `npm ci` con el primer comando. Para detener el servidor usa `Ctrl+C`.

Los otros proyectos también se pueden servir en modo desarrollo, uno a la vez:

```bash
docker compose -f compose.dev.yaml run --rm -p 4201:4201 frontend-dev npx ng serve soporte_sos --host 0.0.0.0 --port 4201 --poll 2000
docker compose -f compose.dev.yaml run --rm -p 4202:4202 frontend-dev npx ng serve reloj-checador --host 0.0.0.0 --port 4202 --poll 2000
```

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
