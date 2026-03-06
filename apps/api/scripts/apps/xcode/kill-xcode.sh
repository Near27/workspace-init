#/bin/bash

killall Xcode || true
xcrun simctl shutdown all || true