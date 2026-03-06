#!/bin/bash
# Opens DataSpell with a project path.
if [ -z "$1" ]; then
  open -a "DataSpell"
else
  open -na "DataSpell.app" --args "$1"
fi
