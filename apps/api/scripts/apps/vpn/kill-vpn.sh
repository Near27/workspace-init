#!/bin/bash
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
STATS=$(osascript "$SCRIPT_DIR/disconnect-viscosity.applescript")
echo "${STATS}_dis"
