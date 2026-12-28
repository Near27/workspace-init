#!/bin/bash
# Opens Ghostty terminal
# Usage: ghostty.sh [working_directory]
# If a directory is provided, opens Ghostty and changes to that directory.
#
# Requires this block in ~/.zshrc for the cd to take effect:
#   if [[ -n "$START_IN_DIR" ]]; then
#     cd "$START_IN_DIR"
#     unset START_IN_DIR
#   fi
TARGET="$1"

if [ -z "$TARGET" ]; then
  open -na "Ghostty"
else
  open -na "Ghostty" --env "START_IN_DIR=$TARGET"
fi
