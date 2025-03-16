FROM node:20.10.0-alpine AS build

WORKDIR /app/tapp-rest

COPY ./tapp-rest/package*.json ./
COPY ./tapp-rest/pnpm-lock.yaml ./

RUN npm install -g pnpm
RUN pnpm install

COPY ./tapp-rest/. .

RUN npm run build

FROM node:20.10.0-alpine

WORKDIR /app/tapp-rest

COPY --from=build /app/tapp-rest/build ./build
COPY --from=build /app/tapp-rest/node_modules ./node_modules
COPY --from=build /app/tapp-rest/package*.json ./

EXPOSE 5003

CMD ["npm", "run", "start"]
