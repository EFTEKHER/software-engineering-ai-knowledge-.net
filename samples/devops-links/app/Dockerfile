FROM node:26-alpine AS test
WORKDIR /app
COPY . .
RUN node --test

FROM node:26-alpine
ARG VERSION=dev
ENV NODE_ENV=production VERSION=$VERSION
WORKDIR /app
COPY --from=test /app/package.json /app/links.js /app/redis.js /app/server.js ./
USER node
EXPOSE 3000
CMD ["node", "server.js"]
