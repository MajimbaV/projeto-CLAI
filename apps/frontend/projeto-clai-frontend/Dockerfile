FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

RUN npm install -g serve

COPY . .

ARG VITE_API_URL
RUN if [ -z "$VITE_API_URL" ]; then \
      echo "VITE_API_URL must be set when building the frontend." >&2; \
      exit 1; \
    fi && npm run build

EXPOSE 5173

USER node

CMD ["serve", "-s", "dist", "-l", "5173"]