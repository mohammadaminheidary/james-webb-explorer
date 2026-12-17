"""Convert source pictures to web-sized WebP. Requires Pillow."""
from pathlib import Path
from PIL import Image, ImageOps

directory = Path(__file__).resolve().parents[1] / "assets/images/picture"
for source in sorted(directory.iterdir()):
    if source.suffix.lower() not in {".jpg", ".jpeg", ".png"}:
        continue
    target = source.with_suffix(".webp")
    with Image.open(source) as original:
        image = ImageOps.exif_transpose(original)
        image.thumbnail((1920, 1920), Image.Resampling.LANCZOS)
        image.save(target, "WEBP", quality=84, method=6)
    print(f"{source.name}: {source.stat().st_size:,} -> {target.stat().st_size:,} bytes")
