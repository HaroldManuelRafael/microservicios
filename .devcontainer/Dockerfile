FROM mcr.microsoft.com/devcontainers/typescript-node:24-bookworm

USER root
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl git unzip ca-certificates postgresql-client \
    python3 python3-pip python3-venv \
    php8.2-cli php8.2-common php8.2-pgsql php8.2-mbstring \
    php8.2-xml php8.2-curl php8.2-zip php8.2-soap php8.2-bcmath \
    && rm -rf /var/lib/apt/lists/*
COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer

USER node