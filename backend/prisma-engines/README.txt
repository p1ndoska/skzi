Здесь лежат движки Prisma 6.13.0 (linux-musl-openssl-3.0.x), чтобы сборка Docker
ничего не скачивала с binaries.prisma.sh (в корпоративной сети загрузка не проходит).

Если версия prisma в package.json изменится, файлы нужно заменить на новые:
https://binaries.prisma.sh/all_commits/<commit>/linux-musl-openssl-3.0.x/schema-engine.gz
https://binaries.prisma.sh/all_commits/<commit>/linux-musl-openssl-3.0.x/libquery_engine.so.node.gz
(<commit> — значение COMMIT в backend/docker/download-prisma-engines.sh)
