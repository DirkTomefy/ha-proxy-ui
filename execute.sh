#!/bin/bash
set -e
cd "$(dirname "$(readlink -f "$0")")"
./mvnw -q clean package -Dmaven.test.skip=true
exec java -jar target/ui-0.0.1-SNAPSHOT.war "$@"
