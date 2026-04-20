FROM node:22-alpine AS base
WORKDIR /app
RUN mkdir -p /app/apps/web && chown -R node:node /app

COPY --chown=node:node package.json package-lock.json tsconfig.base.json ./
COPY --chown=node:node apps/web/package.json apps/web/package.json
USER node
RUN npm ci

FROM base AS dev
COPY --chown=node:node apps/web apps/web
CMD ["npm", "run", "dev", "--workspace", "@storefront/web", "--", "--host", "0.0.0.0", "--port", "5173"]

FROM base AS builder
COPY --chown=node:node apps/web apps/web
RUN npm run build --workspace @storefront/web

FROM nginx:1.27-alpine
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/apps/web/dist /usr/share/nginx/html
EXPOSE 8080
