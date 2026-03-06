#!/bin/bash
# Opens iTerm2, optionally with a Python API script.
if [ -z "$1" ]; then
  open -a "iTerm"
else
  python3 "$1"
fi
