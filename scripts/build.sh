#!/bin/sh
set -e

# --network=host avoids intermittent DNS issues inside Docker build containers.
# Optional env overrides: ASTRO_BASE, SITE_URL, YANDEX_METRIKA_ID
docker build --network=host \
  --target build \
  ${ASTRO_BASE:+--build-arg ASTRO_BASE="$ASTRO_BASE"} \
  ${SITE_URL:+--build-arg SITE_URL="$SITE_URL"} \
  ${YANDEX_METRIKA_ID:+--build-arg YANDEX_METRIKA_ID="$YANDEX_METRIKA_ID"} \
  -t moryana-site:build .

CONTAINER=$(docker create moryana-site:build)
rm -rf ./dist
docker cp "$CONTAINER:/app/dist" ./dist
docker rm "$CONTAINER"

echo "Build complete. dist/ has been extracted."
