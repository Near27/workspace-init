#!/bin/bash
if [ -z "$1" ]; then
  open -a "Android Studio"
else
  open -a "Android Studio" "$1"
fi
