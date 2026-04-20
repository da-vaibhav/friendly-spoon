FROM node:22-alpine AS base
WORKDIR /app
RUN mkdir -p /app/apps/api && chown -R node:node /app

COPY --chown=node:node package.json package-lock.json tsconfig.base.json ./
COPY --chown=node:node apps/api/package.json apps/api/package.json
USER node
RUN npm ci

FROM base AS dev
COPY --chown=node:node apps/api apps/api
CMD ["npm", "run", "dev", "--workspace", "@storefront/api"]

FROM base AS builder
COPY --chown=node:node apps/api apps/api
RUN npm run build --workspace @storefront/api

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production

RUN mkdir -p /app/apps/api && chown -R node:node /app
COPY --chown=node:node package.json package-lock.json ./
COPY --chown=node:node apps/api/package.json apps/api/package.json
USER node
RUN npm ci --omit=dev --workspace @storefront/api

COPY --from=builder --chown=node:node /app/apps/api/dist apps/api/dist

WORKDIR /app/apps/api
EXPOSE 3001
CMD ["node", "dist/index.js"]
