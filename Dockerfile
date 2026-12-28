# syntax=docker/dockerfile:1
# Node and npm for ./dev.sh. Nothing is installed on your machine.
# The full image, since mica installs from GitHub and that needs git.
FROM node:22

# Runs as you, so the files it writes into the repo are yours.
ARG UID=1000
ARG GID=1000
ENV HOME=/tmp/home npm_config_update_notifier=false
RUN mkdir -p /app "$HOME" && chown "$UID:$GID" /app "$HOME"
USER $UID:$GID
WORKDIR /app

COPY --chown=$UID:$GID package.json package-lock.json ./
RUN --mount=type=secret,id=ca,mode=0444 \
    NODE_EXTRA_CA_CERTS=/run/secrets/ca npm ci
