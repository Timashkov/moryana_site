#!/bin/sh
set -e

# --network=host avoids intermittent DNS issues inside Docker build containers.
docker build --network=host -f Dockerfile.dev -t moryana-site:dev .

docker run --rm -it \
  -v "$(pwd)":/app \
  -v moryana-site-node_modules:/app/node_modules \
  -p 4321:4321 \
  moryana-site:dev
