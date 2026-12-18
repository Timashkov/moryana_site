#!/bin/sh
set -e

# --network=host avoids intermittent DNS issues inside Docker build containers.
docker build --network=host --build-arg ASTRO_BASE="/" -t moryana-site:latest .

docker run --rm -p 8080:80 moryana-site:latest
