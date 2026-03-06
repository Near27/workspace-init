#!/bin/bash
# Open Chrome with a specific profile directory.
# Usage: chrome-open.sh "Profile 1"
PROFILE="${1:-Default}"
open -na "Google Chrome" --args --profile-directory="$PROFILE"
