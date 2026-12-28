set myURLs to {}
tell application "Safari" to set myURLs to the URL of every tab of every window
set text item delimiters to linefeed
set myURLs to myURLs as text
set text item delimiters to {}
if not myURLs is equal to "" then
    # later modify to have title and when google url, extract the search term from the querystring
    -- do shell script "echo " & myURLs's quoted form & "> $HOME/initialize-folder/safari-tabs/$(date +\"%m_%d_%Y\").txt"
    do shell script "echo " & myURLs's quoted form & "> $HOME/initialize-folder/all-workspaces/src/init-be/scripts/node/tabs_groups/test.txt"
end if
