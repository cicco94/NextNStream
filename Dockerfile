# ==========================================
# NextNStream frontend: ONE image with the shell and all its micro-frontends.
#   docker build -t nextnstream-frontend .
#   docker run -p 4200:8080 nextnstream-frontend   → http://localhost:4200
# The backend is not included: the browser calls the one already deployed on Cloud Run.
# ==========================================

# ---------- BUILD STAGE ----------
FROM node:24-slim AS build

WORKDIR /app

# Install dependencies first: this layer is cached until package*.json change
COPY package.json package-lock.json ./
RUN npm ci

# Build both apps (production) → dist/score-manager/browser and dist/shell/browser
COPY angular.json tsconfig.json ./
COPY projects ./projects
RUN npm run build


# ---------- RUNTIME STAGE ----------
FROM nginx:stable-alpine

# nginx listens on $PORT: 8080 by default, Cloud Run sets it automatically
ENV PORT=8080

# The official nginx image runs envsubst on /etc/nginx/templates/*.template at startup
COPY docker/nginx.conf.template /etc/nginx/templates/default.conf.template
RUN sed -i 's/\r$//' /etc/nginx/templates/default.conf.template

# Shell at "/", micro-frontends under "/mfe/<name>/"
COPY --from=build /app/dist/shell/browser /usr/share/nginx/html
COPY --from=build /app/dist/score-manager/browser /usr/share/nginx/html/mfe/score-manager
COPY --from=build /app/dist/observability/browser /usr/share/nginx/html/mfe/observability
COPY --from=build /app/dist/contacts/browser /usr/share/nginx/html/mfe/contacts

EXPOSE 8080
