#!/bin/bash
# Opens Microsoft Outlook
# Usage: outlook.sh [mailto_url]
# Examples:
#   - Open Outlook: outlook.sh
#   - Compose email: outlook.sh "mailto:user@example.com?subject=Hello"

if [ -z "$1" ]; then
  open -a "Microsoft Outlook"
else
  # If it's a mailto: URL, open it directly
  if [[ "$1" == mailto:* ]]; then
    open "$1"
  else
    open -a "Microsoft Outlook"
  fi
fi
