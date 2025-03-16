FROM node:20.10.0-alpine AS build

WORKDIR /app

COPY ./package*.json ./

RUN npm install -g pnpm
RUN pnpm install

COPY ./. .

RUN npm run build

FROM node:20.10.0-alpine

WORKDIR /app

COPY --from=build /app/build ./build
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package*.json ./

EXPOSE 5003

CMD ["npm", "run", "start"]
