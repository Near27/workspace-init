#!/bin/bash

# The full URL for the note passed as the first argument
# (e.g. notes://showNote?identifier=XXX). A bare note ID is also accepted
# and wrapped as notes://x-callback-url/view?note=<id>. Empty opens Notes.
note_url="$1"

if [ -z "$note_url" ]; then
  note_url="notes://"
elif [[ "$note_url" != notes://* ]]; then
  note_url="notes://x-callback-url/view?note=${note_url}"
fi

# Print the command being run
echo "Running command: open \"$note_url\""

# Open the Notes app with the specified note
open "$note_url"

echo "Opening Apple Notes with URL: $note_url"
