#!/bin/bash
# Usage: tests/eval/run.sh   (from anywhere) — runs every brief without and with Diet DS, in parallel.
cd "$(dirname "$0")"
DS="$(cd ../.. && pwd)"
mkdir -p out
while IFS=$'\t' read -r name brief; do
  base="Design $brief Output one complete HTML file and nothing else: no explanation, no markdown fences."
  with="$base Use the Diet DS design system in $DS. Before you start, read $DS/RULES.md and $DS/dist/diet.css. Link the stylesheet as ../../../dist/diet.css. Follow the rules exactly."
  (claude -p --allowedTools Read --add-dir "$DS" -- "$base" < /dev/null > "out/$name-without.html" 2> "out/$name-without.err") &
  (claude -p --allowedTools Read --add-dir "$DS" -- "$with" < /dev/null > "out/$name-with.html" 2> "out/$name-with.err") &
done < briefs.txt
wait
for f in out/*.html; do perl -0pi -e 's/\A.*?(<!doctype|<html)/$1/is; s/(<\/html>).*\z/$1/is' "$f"; done
ls -la out
