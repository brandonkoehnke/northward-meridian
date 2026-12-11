"""Test-only reproducibility and independent read-back of an invented EXIF JPEG.
No personal photo, runtime Python dependency, or external resource. Run from repo root.
Pillow versions can produce different JPEG bytes; review oracle and embed changes together.
"""
from pathlib import Path
from PIL import Image, ImageDraw, TiffImagePlugin
from io import BytesIO
import base64, hashlib, json

root = Path(__file__).resolve().parents[3]
image = Image.new('RGB', (300, 200), (227, 234, 231))
draw = ImageDraw.Draw(image)
draw.rectangle((30, 30, 144, 170), fill=(37, 89, 105))
draw.ellipse((158, 46, 272, 160), fill=(188, 143, 70))
exif = Image.Exif()
exif[271] = 'Example Camera'
exif[272] = 'Example Model'
exif[315] = 'Example Artist'
exif[34665] = {36867: '2024:01:02 03:04:05', 42033: 'DEMO-SERIAL'}
r = TiffImagePlugin.IFDRational
exif[34853] = {1: 'N', 2: (r(12), r(30), r(0)), 3: 'W', 4: (r(34), r(30), r(0))}
stream = BytesIO()
image.save(stream, format='JPEG', quality=82, exif=exif)
data = stream.getvalue()
assert len(data) <= 8192
with Image.open(BytesIO(data)) as check:
    check.load()
    tags = check.getexif()
    gps = tags.get_ifd(34853)
    decimal = lambda v: float(v[0]) + float(v[1]) / 60 + float(v[2]) / 3600
    oracle = {'sha256': hashlib.sha256(data).hexdigest(), 'bytes': len(data), 'width': check.width, 'height': check.height,
              'make': tags[271], 'artist': tags[315], 'serial': tags.get_ifd(34665)[42033], 'capture': tags.get_ifd(34665)[36867],
              'latitude': decimal(gps[2]), 'longitude': -decimal(gps[4])}
    assert oracle['latitude'] == 12.5 and oracle['longitude'] == -34.5
    assert oracle['width'] == 300 and oracle['height'] == 200
    assert oracle['artist'] == 'Example Artist' and oracle['serial'] == 'DEMO-SERIAL'
(root / 'tests/fixtures/growth2/demo-oracle.json').write_text(json.dumps(oracle, indent=2) + '\n', encoding='utf-8')
(root / 'lib/utilities/exif-demo.ts').write_text('''// Synthetic geometric JPEG. See tests/fixtures/growth2/generate-demo.py and independent Pillow oracle.
// All EXIF identifiers, time and coordinates are illustrative. No real photograph or network request.
export const EXIF_DEMO_BASE64 = "''' + base64.b64encode(data).decode('ascii') + '''";
export function exifDemoFile(): File {
  const bytes = Uint8Array.from(atob(EXIF_DEMO_BASE64), c => c.charCodeAt(0));
  return new File([bytes], "synthetic-exif-example.jpg", { type: "image/jpeg", lastModified: Date.UTC(2024, 0, 2) });
}
''', encoding='utf-8')
print(oracle)
