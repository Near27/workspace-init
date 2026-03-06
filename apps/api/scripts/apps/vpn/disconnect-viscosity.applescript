set vpnName to do shell script "echo $VPN_CONNECTION_NAME"
if vpnName is "" then set vpnName to "My VPN"
tell application "Viscosity" to disconnect vpnName