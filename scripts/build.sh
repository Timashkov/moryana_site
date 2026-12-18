#!/bin/sh
set -e

# --network=host avoids intermittent DNS issues inside Docker build containers.
docker build --network=host --target build -t moryana-site:build .

CONTAINER=$(docker create moryana-site:build)
rm -rf ./dist
docker cp "$CONTAINER:/app/dist" ./dist
docker rm "$CONTAINER"

echo "Build complete. dist/ has been extracted."
