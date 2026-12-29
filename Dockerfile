# Build the browser bundle, then run the small Node server as a non-root user.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY shared ./shared
COPY src ./src
COPY public ./public
RUN npm run build

FROM node:22-alpine
ENV NODE_ENV=production PORT=3000
WORKDIR /app
COPY package.json server.js stats.js ./
COPY shared ./shared
COPY views ./views
COPY data ./data
COPY --from=build /app/public ./public
RUN mkdir -p /stats && chown node /stats
ENV STATS_DIR=/stats
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s CMD wget -qO- http://127.0.0.1:3000/healthz >/dev/null || exit 1
CMD ["node", "server.js"]
