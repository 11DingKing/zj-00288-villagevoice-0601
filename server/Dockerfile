FROM node:20-alpine
RUN apk add --no-cache python3 make g++
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev --registry=https://registry.npmmirror.com
COPY . .
RUN mkdir -p uploads/images
ENV SERVER_PORT=3002
EXPOSE 3002
CMD ["node", "src/index.js"]
