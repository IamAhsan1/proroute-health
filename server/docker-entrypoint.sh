#!/bin/sh
set -e

if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
  echo "🔄 Running Prisma production migrations (prisma migrate deploy)..."
  node ./node_modules/prisma/build/index.js migrate deploy --schema=./server/prisma/schema.prisma
  echo "✅ Prisma migrations applied successfully."
else
  echo "⏭️  Skipping migrations (RUN_MIGRATIONS=${RUN_MIGRATIONS})."
fi

echo "🚀 Starting CuraLink API server..."
# Use exec so Node replaces sh as PID 1 and directly receives SIGTERM for graceful shutdown
exec node ./server/dist/server.js
