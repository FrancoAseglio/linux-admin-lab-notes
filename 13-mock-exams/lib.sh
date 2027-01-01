# Sent to server1 before each check.sh
points=0; total=0
task() { echo; echo "Task $1: $2"; }
# ok POINTS "what is checked" 'command that must succeed'
ok() {
  total=$((total + $1))
  if timeout 20 bash -c "$3" >/dev/null 2>&1 </dev/null; then
    points=$((points + $1)); echo "  [ OK ] $2"
  else
    echo "  [FAIL] $2"
  fi
}
