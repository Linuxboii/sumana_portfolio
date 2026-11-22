"""Removes third-party logos from the Car Concept glTF sample model (CC BY 4.0).

The model's licence excludes the Khronos and 3D Commerce logos, so this script:
  * replaces the logo texture (used on the plate and badges) with an original "SK-21" plate,
  * paints the two logos off the tyre sidewall colour and normal maps,
and repacks the GLB.  Usage:  python scripts/delogo_model.py <in.glb> <out.glb>
Needs Pillow + numpy (Anaconda ships both).
"""
import io
import json
import struct
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

LOGO_TEX, SIDE_COLOR, SIDE_NORMAL = 3, 10, 11


def load(path):
    b = open(path, "rb").read()
    jlen = struct.unpack("<I", b[12:16])[0]
    j = json.loads(b[20:20 + jlen])
    bin_start = 20 + jlen + 8
    views = [b[bin_start + v.get("byteOffset", 0): bin_start + v.get("byteOffset", 0) + v["byteLength"]] for v in j["bufferViews"]]
    return j, views


def save(path, j, views):
    blob = bytearray()
    for v, data in zip(j["bufferViews"], views):
        while len(blob) % 4:
            blob.append(0)
        v["byteOffset"] = len(blob)
        v["byteLength"] = len(data)
        blob.extend(data)
    while len(blob) % 4:
        blob.append(0)
    j["buffers"][0]["byteLength"] = len(blob)
    js = json.dumps(j, separators=(",", ":")).encode()
    js += b" " * ((4 - len(js) % 4) % 4)
    total = 12 + 8 + len(js) + 8 + len(blob)
    with open(path, "wb") as f:
        f.write(struct.pack("<III", 0x46546C67, 2, total))
        f.write(struct.pack("<II", len(js), 0x4E4F534A)); f.write(js)
        f.write(struct.pack("<II", len(blob), 0x004E4942)); f.write(blob)


def png(img):
    out = io.BytesIO(); img.save(out, "PNG", optimize=True); return out.getvalue()


def font(size):
    for name in ("seguibl.ttf", "segoeuib.ttf", "arialbd.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default()


def plate():
    im = Image.new("RGB", (512, 128), (6, 6, 10))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((6, 6, 505, 121), radius=14, outline=(235, 235, 240), width=4)
    d.text((256, 56), "SK·21", font=font(72), fill=(245, 245, 250), anchor="mm")
    d.text((256, 104), "SUMANA  KASTURI", font=font(18), fill=(255, 46, 136), anchor="mm")
    return im


def erase(img, fill):
    """Flatten the two sidewall logo zones (annulus sectors) to a plain fill."""
    a = np.array(img.convert("RGB")).astype(np.uint8)
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    cx, cy = w / 2, h / 2
    r = np.hypot(xx - cx, yy - cy) * 1024 / w
    ang = np.degrees(np.arctan2(yy - cy, xx - cx))
    left = (r > 425) & (r < 500) & (np.abs(np.abs(ang) - 180) < 24)
    right = (r > 438) & (r < 501) & (np.abs(ang) < 16)
    a[left | right] = fill
    return Image.fromarray(a)


def main(src, dst):
    j, views = load(src)
    view_of = lambda i: j["images"][i]["bufferView"]
    views[view_of(LOGO_TEX)] = png(plate())
    col = Image.open(io.BytesIO(views[view_of(SIDE_COLOR)]))
    base = tuple(int(c) for c in np.array(col.convert("RGB"))[100, 512])
    views[view_of(SIDE_COLOR)] = png(erase(col, base))
    nrm = Image.open(io.BytesIO(views[view_of(SIDE_NORMAL)]))
    views[view_of(SIDE_NORMAL)] = png(erase(nrm, (128, 128, 255)))
    j.setdefault("asset", {})["copyright"] = ("Car Concept by Eric Chadwick, (c) 2024 Darmstadt Graphics Group GmbH, CC BY 4.0; "
                                             "based on a CC0 model by Unity Fan. Logos removed and plate replaced for sumanakasturi.com.")
    save(dst, j, views)
    print("wrote", dst)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
