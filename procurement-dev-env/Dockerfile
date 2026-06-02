FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies from the lockfile for repeatable candidate setup
RUN npm ci

# Copy server code
COPY server ./server

EXPOSE 3001

CMD ["npm", "run", "dev"]
