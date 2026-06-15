FROM node:20-alpine
WORKDIR /app

COPY package.json package.json
COPY package-lock.json package-lock.json

RUN npm install

COPY index.js index.js

EXPOSE 5000

CMD [ "node", "index.js" ]
