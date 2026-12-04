# Stage 1: Build the production static bundles
FROM node:20-alpine AS builder

WORKDIR /app

# Cache package installation
COPY package*.json ./
RUN npm install

# Build static assets
COPY . .
RUN npm run build

# Stage 2: Serve using Nginx
FROM nginx:alpine

# Refresh Alpine packages in the runtime image so fixed OS CVEs are not
# retained from the base-image snapshot.
# Remove the default Nginx page before adding the application bundle.
RUN apk upgrade --no-cache && \
    rm -rf /usr/share/nginx/html/*

# Copy build artifacts
COPY --from=builder /app/dist /usr/share/nginx/html

# Replace default Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

