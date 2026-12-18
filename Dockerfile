# Stage 1: Dependencies
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# Stage 2: Build
FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG YANDEX_METRIKA_ID=""
ARG ASTRO_BASE="/moryana_site/"
ARG SITE_URL="https://timashkov.github.io"
ENV YANDEX_METRIKA_ID=${YANDEX_METRIKA_ID}
ENV PUBLIC_YANDEX_METRIKA_ID=${YANDEX_METRIKA_ID}
ENV ASTRO_BASE=${ASTRO_BASE}
ENV SITE_URL=${SITE_URL}
RUN npm run build

# Stage 3: Serve (for local preview)
FROM nginx:alpine AS serve
COPY --from=build /app/dist /usr/share/nginx/html
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
