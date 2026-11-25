#!/usr/bin/env bash
set -e

SOURCE="${BASH_SOURCE[0]}"
while [ -L "$SOURCE" ]; do
  DIR="$(cd -P "$(dirname "$SOURCE")" >/dev/null 2>&1 && pwd)"
  SOURCE="$(readlink "$SOURCE")"
  [[ $SOURCE != /* ]] && SOURCE="$DIR/$SOURCE"
done
SCRIPT_DIR="$(cd -P "$(dirname "$SOURCE")" >/dev/null 2>&1 && pwd)"

if [ -d "$SCRIPT_DIR/../backend" ]; then
  PROJECT_ROOT="$(cd -P "$SCRIPT_DIR/.." >/dev/null 2>&1 && pwd)"
elif [ -d "$SCRIPT_DIR/backend" ]; then
  PROJECT_ROOT="$SCRIPT_DIR"
elif [ -d "./backend" ]; then
  PROJECT_ROOT="$(pwd -P)"
else
  PROJECT_ROOT="$SCRIPT_DIR"
fi

MYSQL_DIR="$HOME/.mysql_carpool"
STARTED_MYSQL=false

cleanup() {
  echo ""
  echo "Shutting down backend and database..."
  if [ "$STARTED_MYSQL" = true ]; then
    if [ -x "/usr/local/mysql/bin/mysqladmin" ]; then
      /usr/local/mysql/bin/mysqladmin -u root -proot shutdown 2>/dev/null || true
    fi
  fi
  exit 0
}

trap cleanup INT TERM EXIT

echo "=== 1. Checking Database ==="

if nc -z 127.0.0.1 3306 2>/dev/null; then
  echo "MySQL is already running on port 3306."
else
  if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
    echo "Starting MySQL via Docker Compose..."
    docker compose up -d --wait
  elif [ -x "/usr/local/mysql/bin/mysqld" ]; then
    echo "Starting local MySQL service..."
    mkdir -p "$MYSQL_DIR"
    rm -f "$MYSQL_DIR"/*.pid 2>/dev/null || true
    /usr/local/mysql/bin/mysqld \
      --no-defaults \
      --datadir="$MYSQL_DIR" \
      --basedir=/usr/local/mysql \
      --port=3306 \
      --socket=/tmp/mysql.sock \
      --pid-file=/tmp/mysql.pid >/dev/null 2>&1 &
    
    STARTED_MYSQL=true

    # Wait for MySQL to respond
    echo -n "Waiting for MySQL to accept connections"
    for i in {1..30}; do
      if nc -z 127.0.0.1 3306 2>/dev/null; then
        echo " - connected!"
        break
      fi
      echo -n "."
      sleep 0.5
    done
  else
    echo "ERROR: Neither Docker nor /usr/local/mysql/bin/mysqld was found."
    exit 1
  fi
fi

# Ensure carpool database exists
if [ -x "/usr/local/mysql/bin/mysql" ]; then
  /usr/local/mysql/bin/mysql -u root -proot -e "CREATE DATABASE IF NOT EXISTS carpool;" 2>/dev/null || \
  /usr/local/mysql/bin/mysql -u root -e "CREATE DATABASE IF NOT EXISTS carpool; ALTER USER 'root'@'localhost' IDENTIFIED BY 'root'; FLUSH PRIVILEGES;" 2>/dev/null || true
fi

# Free port 8080 if an old instance is lingering
if lsof -ti :8080 >/dev/null 2>&1; then
  echo "Port 8080 is already in use. Stopping previous backend process..."
  kill -9 $(lsof -ti :8080) 2>/dev/null || true
  sleep 1
fi

echo "=== 2. Starting Spring Boot Backend API (port 8080) ==="
cd "$PROJECT_ROOT/backend"
./mvnw spring-boot:run
