#!/bin/bash
# The whole board, in order, one at a time.
#
# Never two browser suites at once: they fight for the CPU and go flaky, which
# wastes more time than running them serially ever costs. Never rebuild docs/
# while this is running either - the suites are reading it.
#
#   ./tests/board.sh            everything
#   ./tests/board.sh segue      just the ones whose name contains "segue"
#
cd "$(dirname "$0")/.." || exit 1

ALL="dead_css one_tool_only tutti_check tempo_check tempo09_check tempo011_check
     rubato_features rubato_regress segue_check segue_ui_check segue_beat_check segue_canvas_check segue_over_check segue_17_check segue_18_check
     licence_check split_check corner_check"

KEEP='^(FAIL|PASS)|passed|pass\.|identical|stray|elements read|checks|belong to one tool|lost the other half'
PICK="${1:-}"
log=$(mktemp)
fails=0

for s in $ALL; do
  [ -n "$PICK" ] && case "$s" in *"$PICK"*) ;; *) continue ;; esac
  [ -f "tests/$s.py" ] || { echo "### $s ### (no such suite)"; continue; }
  echo "### $s ###"
  timeout 2400 python3 "tests/$s.py" > "$log" 2>&1
  code=$?
  grep -E "$KEEP" "$log" | tail -9
  if [ "$code" -ne 0 ]; then
    echo "   ^^ $s FAILED (exit $code)"
    fails=$((fails+1))
  fi
done
rm -f "$log"

echo
if [ "$fails" -eq 0 ]; then echo "BOARD GREEN"; else echo "BOARD: $fails suite(s) failed"; fi
exit "$fails"
