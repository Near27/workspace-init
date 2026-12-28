tell application "Viscosity"
    if the state of the first connection is "Connected" then
        do shell script "open -a \"Gitlab\""
        return "Done connecting. Open Gitlab"
    end if

    display dialog "viscosity not connected, please connect"
    return "Not connected, not opening Gitlab"
end tell