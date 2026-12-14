"""Refresh the optional thumbnail cache with ImageMagick after portrait changes."""
from base64 import b64encode
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import subprocess
from urllib.parse import urlsplit, unquote

root = Path(__file__).resolve().parents[1]
portraits = json.loads((root / "data/portraits.json").read_text(encoding="utf8"))

def thumbnail(url):
    path = root / "data/images/characters" / Path(unquote(urlsplit(url).path)).name
    if path.is_file():
        image = subprocess.check_output(["convert", str(path), "-auto-orient",
            "-thumbnail", "144x144^", "-gravity", "center", "-extent", "144x144",
            "-quality", "82", "webp:-"])
        return url, "data:image/webp;base64," + b64encode(image).decode()

with ThreadPoolExecutor(max_workers=4) as pool:
    urls = sorted(url for key, url in portraits.items() if not key.startswith("_"))
    cache = dict(filter(None, pool.map(thumbnail, urls)))
(root / "characters/matrix-thumbs.json").write_text(json.dumps(cache, indent=1)+"\n", encoding="utf8")
print(len(cache), "portraits")
