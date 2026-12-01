# Build the Vite application with Bun
FROM oven/bun:1 AS builder

WORKDIR /app

# Install dependencies using the repository's Bun lockfile
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Copy the application source and build it
COPY . .
RUN bun run build

# Serve the production build with Nginx
FROM nginx:alpine AS runner

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
