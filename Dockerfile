# Build stage
FROM node:24-alpine AS build
WORKDIR /app

# Install separately so packages stay cached until the lockfile changes
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

# Runtime stage: nginx as a non-root user (uid 101)
FROM nginxinc/nginx-unprivileged:stable-alpine AS final

# host:port of the ToDo API. The default is its Kubernetes Service name.
ENV API_UPSTREAM=todo-devops-aspnet-api-service:80

# The base image fills in ${API_UPSTREAM} when the container starts
COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist/todo-devops-aspnet.ui/browser /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
    CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
