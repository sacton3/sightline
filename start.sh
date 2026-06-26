#!/usr/bin/env bash
set -e

cd "$(dirname "$0")"

if ! command -v pnpm &> /dev/null; then
  echo "pnpm not found — installing via npm..."
  npm install -g pnpm
fi

echo "Installing dependencies..."
pnpm install

echo "Starting Sightline dev server..."
pnpm dev
