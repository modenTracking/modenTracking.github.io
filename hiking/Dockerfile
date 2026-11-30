# Production static web build — much faster than `expo start`
FROM node:22-bookworm-slim AS build

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ENV EXPO_NO_TELEMETRY=1
ENV CI=1
ENV NODE_ENV=production

RUN npx expo export -p web

FROM node:22-bookworm-slim

WORKDIR /app

RUN npm install -g serve@14

COPY --from=build /app/dist ./dist

ENV EXPO_NO_TELEMETRY=1

EXPOSE 8081

CMD ["serve", "-s", "dist", "-l", "8081", "--no-port-switching"]
