FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

RUN npm run build
RUN npm run build:lib
RUN npm run build:backend

FROM node:20-alpine AS production

WORKDIR /app

COPY --from=builder /app/dist /app/dist
COPY --from=builder /app/api/dist /app/api/dist
COPY package*.json ./

RUN npm ci --only=production

EXPOSE 3000

CMD ["node", "api/dist/server.js"]
