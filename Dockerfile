# Build stage
FROM node:22-alpine AS builder
# Vite inlines VITE_* at build time. Empty means "call /api on the same
# origin", which the bundled nginx proxies to the backend.
ARG VITE_API_URL=
ENV VITE_API_URL=$VITE_API_URL
WORKDIR /app
RUN npm install -g pnpm@11.15.1

COPY admin_panel/package.json admin_panel/pnpm-lock.yaml* ./
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --config.dangerously-allow-all-builds=true

COPY admin_panel/ ./
RUN pnpm run build

# Production stage with nginx
FROM nginx:1.25-alpine AS runner
COPY --from=builder /app/dist /usr/share/nginx/html
COPY admin_panel/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]