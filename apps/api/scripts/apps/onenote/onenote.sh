#!/bin/bash
# Opens OneNote to a specific notebook/section via onenote: URL.
# Usage: onenote.sh "onenote:https://..."
if [ -z "$1" ]; then
  open -a "Microsoft OneNote"
else
  open "$1"
fi
