# syntax=docker/dockerfile:1

FROM node:24-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

FROM base AS build
WORKDIR /app
ARG NUXT_PUBLIC_ROOT_DOMAIN=apidocs.ar
ENV NUXT_PUBLIC_ROOT_DOMAIN=$NUXT_PUBLIC_ROOT_DOMAIN
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm generate

FROM nginx:1.27-alpine AS runner
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist-static/shared /srv/shared
COPY --from=build /app/dist-static/sites /srv/sites

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
