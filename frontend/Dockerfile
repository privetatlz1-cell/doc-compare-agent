FROM node:20-alpine AS builder

ARG VITE_API_URL=http://backend:5001/api
ENV VITE_API_URL=$VITE_API_URL

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run build

FROM node:20-alpine

WORKDIR /app

ARG VITE_API_URL=http://backend:5001/api
ENV VITE_API_URL=$VITE_API_URL

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

RUN npm install --global serve

ENV NODE_ENV=production

EXPOSE 4173

CMD ["npx", "serve", "-s", "dist", "-l", "4173"]

