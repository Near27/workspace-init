#!/bin/bash
# Opens Safari, optionally to a URL.
if [ -z "$1" ]; then
  open -a "Safari"
else
  open -a "Safari" "$1"
fi
