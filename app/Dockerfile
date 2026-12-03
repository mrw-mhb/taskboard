# Stage 1 : installation des dépendances
FROM node:24-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci --omit=dev


# Stage 2 : image finale de production
FROM node:24-alpine AS runtime

WORKDIR /app

ENV NODE_ENV=production

# Mise à jour des paquets système
RUN apk upgrade --no-cache

# Suppression des gestionnaires de paquets inutiles
RUN rm -rf /usr/local/lib/node_modules/npm \
    /usr/local/bin/npm \
    /usr/local/bin/npx \
    /usr/local/bin/yarn \
    /usr/local/bin/yarnpkg \
    /opt/yarn*

COPY --from=build --chown=1000:1000 /app/node_modules ./node_modules

COPY --chown=1000:1000 package.json package-lock.json ./
COPY --chown=1000:1000 server.js db.js ./
COPY --chown=1000:1000 public ./public

USER 1000:1000

EXPOSE 3000

CMD ["node", "server.js"]