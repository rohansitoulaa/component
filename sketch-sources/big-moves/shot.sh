cd C:/Users/rohan/AppData/Local/Temp/claude/s/604152632095/scratchpad/big-moves
timeout 240 "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$(cygpath -w $PWD/prof)" --window-size=$3 --virtual-time-budget=5000 --screenshot="$(cygpath -w $PWD/$2)" "http://127.0.0.1:8791/$1&v=$RANDOM" 2>&1 | grep -c written
