"""Rebuild tiny synthetic fixtures with Pillow (test-only, not application dependency)."""
from pathlib import Path
from PIL import Image, TiffImagePlugin
import json, struct, csv, io
root = Path(__file__).parent
image = Image.new('RGB', (300, 200), (35, 90, 160))
exif = Image.Exif()
exif[271] = 'Fixture Camera'
exif[272] = 'Unit Test Model'
exif[274] = 6
exif[315] = 'PRIVATE-ARTIST'
exif[305] = 'Fixture Software'
exif[34665] = {36867: '2024:01:02 03:04:05', 36881: '-05:00', 42033: 'PRIVATE-SERIAL', 42036: 'Fixture Lens'}
r = TiffImagePlugin.IFDRational
exif[34853] = {1: 'N', 2: (r(40), r(30), r(0)), 3: 'W', 4: (r(74), r(0), r(0))}
image.save(root / 'gps-orientation.jpg', exif=exif)
for name in ['clean.png', 'clean.jpg', 'clean.webp', 'clean.tiff']:
    image.save(root / name)
with Image.open(root / 'gps-orientation.jpg') as check:
    tags = check.getexif()
    gps = tags.get_ifd(34853)
    decimal = lambda v: float(v[0]) + float(v[1])/60 + float(v[2])/3600
    oracle = dict(width=check.width, height=check.height, orientation=tags[274], artist=tags[315], capture=tags.get_ifd(34665)[36867], latitude=decimal(gps[2]), longitude=-decimal(gps[4]))
(root / 'metadata-oracle.json').write_text(json.dumps(oracle, indent=2) + '\n')
(root / 'bad-offset.tiff').write_bytes(b'II' + struct.pack('<HI', 42, 0xFFFFFFF0))
(root / 'cycle.tiff').write_bytes(b'II' + struct.pack('<HIHI', 42, 8, 0, 8))
(root / 'valid.srt').write_text('1\n00:00:00,000 --> 00:00:02,000\nHello world!\n\n2\n00:00:02,000 --> 00:00:04,000\nGoodbye\n', encoding='utf-8')
(root / 'invalid.vtt').write_text('WEBVTT\n\n00:02.000 --> 00:01.000\nBackwards\n', encoding='utf-8')
(root / 'invalid-utf8.txt').write_bytes(b'a\r\nb\n\xff\r')
(root / 'malformed.csv').write_text('id,id,\n001,=SUM(A1:A2),9007199254740993\n2,"unterminated', encoding='utf-8')
(root / 'spanish.csv').write_text('nombre;importe\nJos\u00e9;12,50\nAna;8,25\n', encoding='utf-8')
cases=[]
for delimiter in [',',';','\t','|']:
    rows=[['name','note','amount'],['Jos\u00e9','line one\nline two','12.50'],['Ana','"quoted", text','00042']]
    stream=io.StringIO(newline='')
    csv.writer(stream,delimiter=delimiter).writerows(rows)
    text=stream.getvalue()
    cases.append({'delimiter':delimiter,'source':text,'rows':list(csv.reader(io.StringIO(text,newline=''),delimiter=delimiter))})
(root / 'csv-oracle.json').write_text(json.dumps(cases,ensure_ascii=True,indent=2)+'\n')
