percent=$((points * 100 / total))
echo; echo "Score: $points / $total ($percent%)"
if [ $percent -ge 90 ]; then echo "Ready, if you also stayed inside the time."
elif [ $percent -ge 70 ]; then echo "Close. Repeat the labs of the tasks you missed."
else echo "Not yet. Go back to the labs of the tasks you missed."; fi
