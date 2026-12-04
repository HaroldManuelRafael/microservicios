FROM mcr.microsoft.com/devcontainers/typescript-node:24-bookworm

USER root

RUN apt-get update \
    && apt-get install --yes --no-install-recommends \
        curl \
        postgresql-client \
        python3 \
        python3-pip \
        python3-venv \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

USER node