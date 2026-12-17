FROM node:22-bookworm-slim AS development

WORKDIR /app
EXPOSE 4200 4201 4202

FROM node:22-bookworm-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build \
    && npx ng build soporte_sos --configuration production \
    && npm run build:reloj-checador -- --configuration production --base-href=/reloj-checador/

FROM nginx:stable-alpine AS production

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/browser/ /usr/share/nginx/html/
COPY --from=build /app/dist/soporte_sos/browser/ /usr/share/nginx/html/soporte_sos/
COPY --from=build /app/dist/reloj-checador/browser/ /usr/share/nginx/html/reloj-checador/

EXPOSE 80
