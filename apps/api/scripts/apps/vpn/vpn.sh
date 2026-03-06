#!/bin/bash
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
STATS=$(osascript "$SCRIPT_DIR/connect-viscosity.applescript")
echo "${STATS}"
