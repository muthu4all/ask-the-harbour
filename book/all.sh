set -e; python build.py; node print.js; python pages.py > /dev/null; python build.py > /dev/null; node print.js; python pages.py | cut -c1-14
n=$(python -c "import fitz;print(len(fitz.open('../ask-the-harbour.pdf')))"); h=$((n/2)); python look.py a.jpg 1 $h 8 330 & python look.py b.jpg $((h+1)) $n 8 330 & wait
