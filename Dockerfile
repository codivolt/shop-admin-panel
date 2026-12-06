# Build stage
FROM node:20-alpine AS builder
# Vite inlines VITE_* at build time. Empty means "call /api on the same
# origin", which the bundled nginx proxies to the backend.
ARG VITE_API_URL=
ENV VITE_API_URL=$VITE_API_URL
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@latest --activate

COPY admin_panel/package.json admin_panel/pnpm-lock.yaml* ./
RUN pnpm install --frozen-lockfile

COPY admin_panel/ ./
RUN pnpm run build

# Production stage with nginx
FROM nginx:alpine AS runner
COPY --from=builder /app/dist /usr/share/nginx/html
COPY admin_panel/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]