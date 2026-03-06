#!/bin/bash
# Finder auto-relaunches on macOS, so we just close all windows.
osascript -e 'tell application "Finder" to close every window'
