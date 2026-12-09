FROM node:22-alpine

WORKDIR /app

# Корневые сертификаты корпоративной сети: положите *.crt / *.cer / *.pem (Base-64) в certs/
COPY certs/ /tmp/corp-certs/
RUN find /tmp/corp-certs -type f \( -name '*.crt' -o -name '*.cer' -o -name '*.pem' \) \
      -exec sh -c 'sed "s/\r$//" "$1"; echo' _ {} \; >> /etc/ssl/certs/ca-certificates.crt && \
    rm -rf /tmp/corp-certs
ENV NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt

COPY docker/openssl-legacy.cnf /etc/ssl/openssl-legacy.cnf
ENV OPENSSL_CONF=/etc/ssl/openssl-legacy.cnf

# Prisma engines: берутся из prisma-engines/ или скачиваются wget
COPY docker/download-prisma-engines.sh /tmp/download-prisma-engines.sh
COPY prisma-engines/ /tmp/local-engines/
RUN export WGET_INSECURE=1 && \
    sed -i 's/\r$//' /tmp/download-prisma-engines.sh && sh /tmp/download-prisma-engines.sh && \
    rm -rf /tmp/local-engines

COPY package*.json ./
# TLS-инспекция в корпоративной сети подменяет сертификаты и рвет соединения:
# strict-ssl выключен, загрузки повторяются (как в airport)
RUN npm config set strict-ssl false \
    && npm config set fetch-retries 5 \
    && npm config set fetch-retry-mintimeout 15000 \
    && npm config set fetch-retry-maxtimeout 120000 \
    && npm ci --no-audit --no-fund --ignore-scripts

COPY prisma ./prisma
ENV PRISMA_QUERY_ENGINE_LIBRARY=/opt/prisma-engines/libquery_engine-linux-musl-openssl-3.0.x.so.node
ENV PRISMA_SCHEMA_ENGINE_BINARY=/opt/prisma-engines/schema-engine-linux-musl-openssl-3.0.x
RUN NODE_TLS_REJECT_UNAUTHORIZED=0 npx prisma generate

COPY . .
RUN mkdir -p uploads

EXPOSE 3000

CMD ["sh", "-c", "npx prisma migrate deploy && node scripts/initialize-db.js && node ./bin/www"]
