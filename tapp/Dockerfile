FROM node:16-alpine

RUN apk add --update --no-cache openssl1.1-compat

COPY package.json .
COPY yarn.lock .

RUN yarn install

COPY . .

RUN npx prisma generate
RUN yarn build

CMD [ "yarn", "start" ]