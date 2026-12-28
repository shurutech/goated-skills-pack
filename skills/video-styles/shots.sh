#!/bin/bash
# shots.sh <style> <film folder> <seconds,...> : rebuild and make one contact sheet, shots.jpg, in the film folder
set -e; D="$(cd "$2" && pwd)"; cd "$(dirname "$0")"; rm -f "$D/shots.jpg"; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
./make.sh "$1" "$D" still > "$T/log" 2>&1 || { grep -E -m1 "^([A-Za-z]*Error|AssertionError):" "$T/log" | cut -c1-300 || tail -3 "$T/log" | cut -c1-300; exit 1; }
cd "$D"; node ~/.agents/skills/hyperframes/scripts/plugin-cli.mjs snapshot --no-end --at "$3" > "$T/out" 2>&1 || { tail -15 "$T/out" | cut -c1-300; exit 1; }
i=0; while IFS= read -r f; do cp "$f" "$T/$(printf %02d $i).png"; i=$((i+1)); done < <(grep -o '/.*/frame-[^/]*\.png' "$T/out" | sort -u)
[ $i -gt 0 ] || { tail -15 "$T/out" | cut -c1-300; exit 1; }
ffmpeg -v error -y -i "$T/%02d.png" -vf "scale=960:-2,tile=2x$(((i+1)/2))" -frames:v 1 shots.jpg; grep -iE "error|warn" "$T/out" | head -5 | cut -c1-300 || true
