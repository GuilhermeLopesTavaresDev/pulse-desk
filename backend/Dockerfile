FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci || npm install

COPY tsconfig.json ./
COPY scripts ./scripts
COPY src ./src

RUN npm run check:sql && npm run build

FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev || npm install --omit=dev

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/logs ./logs

RUN chown -R node:node /app
USER node

EXPOSE 3002

CMD ["node", "dist/server.js"]
