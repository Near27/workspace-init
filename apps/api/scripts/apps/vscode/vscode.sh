#!/bin/bash
# Opens VS Code with a workspace/folder.
# Usage: vscode.sh "/path/to/workspace"
# Requires `code` on PATH (VS Code: "Shell Command: Install 'code' command in PATH").
if [ -z "$1" ]; then
  code
else
  code "$1"
fi
