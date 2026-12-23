FROM node:26-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

FROM node:26-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps /app/node_modules node_modules
COPY package.json ./
COPY src src
COPY public public
USER node
HEALTHCHECK --interval=5s --retries=10 CMD wget -qO- http://127.0.0.1:3000/ready || exit 1
CMD ["node", "src/main.js"]
