FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./
COPY client/package.json ./client/package.json
COPY server/package.json ./server/package.json
RUN npm ci --workspace server --omit=dev

COPY server ./server

WORKDIR /app/server
ENV NODE_ENV=production
EXPOSE 3001

CMD ["npm", "start"]
