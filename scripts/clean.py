#!/usr/bin/env python3
"""Quarto post-render step: remove the empty title-block header Quarto adds inside <main>."""
import pathlib, re
p = pathlib.Path("_site/index.html")
s = p.read_text(encoding="utf-8")
s = re.sub(r'<header id="title-block-header" class="quarto-title-block"></header>', "", s)
p.write_text(s, encoding="utf-8")
