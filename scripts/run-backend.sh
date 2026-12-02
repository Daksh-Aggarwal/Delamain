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
MYSQL_LOG="$MYSQL_DIR/mysqld.log"
STARTED_MYSQL=false
MYSQL_PID=""

cleanup() {
  local exit_code=$?
  trap - INT TERM EXIT
  echo ""
  echo "Shutting down backend and database..."
  if [ "$STARTED_MYSQL" = true ] && [ -n "$MYSQL_PID" ] && kill -0 "$MYSQL_PID" 2>/dev/null; then
    if [ -x "/usr/local/mysql/bin/mysqladmin" ]; then
      /usr/local/mysql/bin/mysqladmin -u root -proot shutdown 2>/dev/null || kill "$MYSQL_PID" 2>/dev/null || true
    else
      kill "$MYSQL_PID" 2>/dev/null || true
    fi
    for _ in {1..20}; do
      kill -0 "$MYSQL_PID" 2>/dev/null || break
      sleep 0.25
    done
  fi
  exit "$exit_code"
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
    # Recover from unclean shutdown where InnoDB leaves undo_*_trunc.log alongside undo_00*
    if ls "$MYSQL_DIR"/undo_*_trunc.log >/dev/null 2>&1; then
      rm -f "$MYSQL_DIR"/undo_00*
    fi
    /usr/local/mysql/bin/mysqld \
      --no-defaults \
      --datadir="$MYSQL_DIR" \
      --basedir=/usr/local/mysql \
      --port=3306 \
      --socket=/tmp/mysql.sock \
      --pid-file=/tmp/mysql.pid >"$MYSQL_LOG" 2>&1 &
    MYSQL_PID=$!
    STARTED_MYSQL=true

    # Wait for MySQL to respond
    echo -n "Waiting for MySQL to accept connections"
    MYSQL_READY=false
    for i in {1..30}; do
      if nc -z 127.0.0.1 3306 2>/dev/null; then
        echo " - connected!"
        MYSQL_READY=true
        break
      fi
      if ! kill -0 "$MYSQL_PID" 2>/dev/null; then
        echo " - failed!"
        echo "ERROR: Local MySQL exited unexpectedly. Last log lines from $MYSQL_LOG:"
        tail -n 20 "$MYSQL_LOG" || true
        exit 1
      fi
      echo -n "."
      sleep 0.5
    done

    if [ "$MYSQL_READY" != true ]; then
      echo " - timed out!"
      echo "ERROR: Local MySQL did not accept connections on port 3306. Check $MYSQL_LOG."
      tail -n 20 "$MYSQL_LOG" || true
      exit 1
    fi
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
