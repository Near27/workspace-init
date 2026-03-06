#!/bin/bash

# Base URL for the Apple Note
# https://www.icloud.com/notes/
base_url="notes://x-callback-url/view?note="

# The unique identifier for the note passed as the first argument
note_id="$1"

# Full URL by concatenating the base URL with the note ID
note_url="${base_url}${note_id}"

# Open the Notes app with the specified note
open "$note_url"
