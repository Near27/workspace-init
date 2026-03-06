#!/bin/bash
# Opens Finder at the given path.
# Usage: finder.sh "/path/to/folder"
if [ -z "$1" ]; then
  open ~/Documents
else
  open "$1"
fi
