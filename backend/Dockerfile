FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
RUN mkdir -p uploads logs && chown -R node:node /app
USER node
EXPOSE 5000
CMD ["node", "src/server.js"]
