#!/bin/bash
# Opens VS Code Insiders with a workspace/folder.
# Usage: vscode.sh "/path/to/workspace"
if [ -z "$1" ]; then
  code-insiders
else
  code-insiders "$1"
fi
