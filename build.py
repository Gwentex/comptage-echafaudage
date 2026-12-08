#!/usr/bin/env python3
"""Assemble index.html (appli autonome, hors ligne) à partir de src/."""
import pathlib
src = pathlib.Path(__file__).parent / 'src'
s = (src / 'app.html').read_text(encoding='utf-8')
s = s.replace('/*DETECTOR*/', (src / 'detector.js').read_text(encoding='utf-8'))
s = s.replace('/*METRIX*/', (src / 'metrix.js').read_text(encoding='utf-8'))
s = s.replace('/*SEEDS*/', (src / 'seeds.json').read_text(encoding='utf-8'))
s = s.replace('<!--MANIFEST-->', '<link rel="manifest" href="manifest.json">\n<link rel="icon" href="icon.svg">\n<script>window.ENABLE_SW=true</script>')
(src.parent / 'index.html').write_text(s, encoding='utf-8')
print('index.html', len(s), 'octets')
