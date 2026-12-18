# Production image for self-hosting (Dokploy or any Docker host). Vercel ignores this file.
#
# Build argument (set it in Dokploy → Environment → Build-time arguments):
#   NEXT_PUBLIC_SITE_URL  the public address, e.g. https://almursheduae.com
#                         Baked into canonical links, the sitemap and JSON-LD at build time.
# Runtime variable (optional, Dokploy → Environment):
#   CONSULTATION_WEBHOOK_URL  where consultation requests are POSTed (see README).
# The server listens on port 3000.

FROM node:24-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM node:24-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
ARG NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:24-slim AS run
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
# Standalone output: a minimal server plus only the node_modules it needs.
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
