# 1. Build the React frontend.
FROM node:22-alpine AS client
WORKDIR /app/client
COPY client/package.json client/package-lock.json ./
RUN npm ci
COPY client ./
RUN npm run build

# 2. The final image: the server, its production packages and the built frontend.
FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app/server
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev
COPY server/src ./src
COPY --from=client /app/client/dist /app/client/dist

# Do not run as root.
USER node
EXPOSE 5000
CMD ["node", "src/server.js"]
