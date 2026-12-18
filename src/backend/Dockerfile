FROM node:22-bookworm-slim

WORKDIR /home/node/app

COPY package.json package-lock.json ./

RUN npm ci

RUN npm install -g nodemon@3.1.10

CMD ["nodemon", "--legacy-watch", "--watch", "src", "src/index.js"]