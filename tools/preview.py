"""Bundle the local Doruk FM site as one offline HTML file. No dependencies."""

import base64
import re
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "docs"


def read(name):
    return (SOURCE / name).read_text(encoding="utf-8")


def inline(name, mime):
    data = base64.b64encode((SOURCE / name).read_bytes()).decode("ascii")
    return f"data:{mime};base64,{data}"


class Check(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in ("href", "src") and tag != "a" and not value.startswith("data:"):
                raise ValueError(f"Unbundled {tag} asset: {value}")


def bundle():
    doc = read("index.html")
    style = read("main.css")
    for name in ("mono.woff", "sans.woff", "grotesk.woff"):
        style = style.replace(f"url({name})", "url(" + inline(name, "font/woff") + ")")
    for name, mime in (("ankara.webp", "image/webp"), ("ankara-day.webp", "image/webp"),
                       *((f"{v}-{t}.webp", "image/webp") for v in ("window", "road", "roof", "campus", "castle", "taxi", "hatch", "dolmus", "sedan", "bus", "front-taxi", "front-sedan", "front-dolmus", "cat", "cat-cross") for t in ("night", "day")),
                       ("doruk.jpeg", "image/jpeg"),
                       ("mark.svg", "image/svg+xml")):
        doc = doc.replace(f'"{name}"', '"' + inline(name, mime) + '"')
    doc = doc.replace('<link rel="stylesheet" href="main.css">', f"<style>\n{style}\n</style>")
    doc = re.sub(r'  <link rel="preload".*?>\n', '', doc)
    scripts = re.findall(r'<script src="([^"]+)" defer></script>', doc)
    js = "\n".join(read(filename) for filename in scripts)
    for name in ("about", "engineering", "research", "after-hours"):
        js = js.replace(f'"music-{name}.m4a"', '"' + inline(f"music-{name}.m4a", "audio/mp4") + '"')
    if not js or "</script>" in js.lower():
        raise ValueError("Check the script tags before exporting.")
    doc = re.sub(r'  <script src="[^"]+" defer></script>\n', '', doc)
    doc = doc.replace("</body>", f"<script>\n{js}\n</script>\n</body>")
    licenses = read("font-licenses.txt").replace("-->", "- ->")
    doc = doc.replace("</head>", f"<!--\n{licenses}\n-->\n</head>")
    Check().feed(doc)
    return doc


if __name__ == "__main__":
    output = ROOT / "Doruk-FM.html"
    output.write_bytes(bundle().encode("utf-8"))
    print(f"{output.name} ({output.stat().st_size:,} bytes)")
