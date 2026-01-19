FROM node:18-alpine

WORKDIR /app

# Install deps first (better caching)
COPY package*.json ./
RUN npm install

# Copy source
COPY . .

# Build if needed (TypeScript)
# RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "dev"]
