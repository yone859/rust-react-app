# Frontend-only Dockerfile
FROM node:18-slim

WORKDIR /app

# Copy package files first for better caching
COPY package*.json ./

# Install dependencies (including dev dependencies for TypeScript build)
# Set timeout for Docker network environment
RUN npm config set fetch-timeout 300000 && npm install

# Copy frontend source code
COPY src ./src
COPY .env.dev .env
COPY next.config.mjs tailwind.config.js postcss.config.mjs tsconfig.json ./

# Build the frontend application
RUN npm run build

# Expose port
EXPOSE 3000

# Set environment for production
ENV NODE_ENV=production

# Start the application
CMD ["npm", "start"]