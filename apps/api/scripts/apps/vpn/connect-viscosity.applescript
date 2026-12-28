# Display state of the first connection - Can actually show totp token
tell application "Viscosity"
    set connectionState to state of the first connection
    display dialog connectionState
end tell

tell application "Viscosity"
    if the state of the first connection is "Connected" then
        # logging 
        display dialog "viscosity connected"

        return "CONNECTED_0"
    end if
end tell

# logging 
display dialog "viscosity NOT connected, try connect"

set vpnName to do shell script "echo $VPN_CONNECTION_NAME"
if vpnName is "" then set vpnName to "My VPN"
tell application "Viscosity" to connect vpnName

tell application "Viscosity"

    # wait for 20 seconds
    set wait_time to 20
    set {i, loop_count} to {1, wait_time * 10}

    repeat until the state of the first connection is "Connected" or i >= loop_count

        # logging - repeat until
        do shell script "echo \" logging repeat until \""

        set i to i + 1

        delay 0.1

    end repeat

    # open Gitlab if viscosity is connected
    tell application "Viscosity"
        if the state of the first connection is "Connected" then
            display dialog "viscosity connected"
            return "CONNECTED_1"
        end if
    end tell

    return "Connecting failed or timed out"
end tell