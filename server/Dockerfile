FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
RUN mkdir -p uploads/images
ENV SERVER_PORT=3002
EXPOSE 3002
CMD ["node", "src/index.js"]
