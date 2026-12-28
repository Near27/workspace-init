#!/bin/bash
# Opens Microsoft Teams
# Usage: teams.sh [deep_link_url]
# Deep links: https://learn.microsoft.com/en-us/microsoftteams/platform/concepts/build-and-test/deep-links
# Examples:
#   - Open chat:    msteams://teams.microsoft.com/l/chat/0/0?users=user@example.com
#   - Open channel: msteams://teams.microsoft.com/l/channel/CHANNEL_ID/CHANNEL_NAME?groupId=GROUP_ID
#   - Open meeting: msteams://teams.microsoft.com/l/meetup-join/MEETING_ID

if [ -z "$1" ]; then
  open -a "Microsoft Teams"
else
  # If it's a teams:// or msteams:// URL, open it directly
  if [[ "$1" == teams://* ]] || [[ "$1" == msteams://* ]] || [[ "$1" == https://teams.microsoft.com/* ]]; then
    open "$1"
  else
    open -a "Microsoft Teams"
  fi
fi
