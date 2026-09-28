import os
from PIL import Image, ImageDraw

def create_icon(size, filepath):
    # Create image with solid gradient background & spark symbol
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Outer circle with indigo/cyan theme
    margin = int(size * 0.05)
    draw.ellipse([margin, margin, size - margin, size - margin], fill=(99, 102, 241, 255))
    
    # Inner accent circle
    inner_margin = int(size * 0.18)
    draw.ellipse([inner_margin, inner_margin, size - inner_margin, size - inner_margin], fill=(6, 182, 212, 255))
    
    # Center star / diamond motif
    cx, cy = size // 2, size // 2
    r = int(size * 0.25)
    draw.polygon([
        (cx, cy - r),
        (cx + int(r * 0.6), cy),
        (cx, cy + r),
        (cx - int(r * 0.6), cy)
    ], fill=(255, 255, 255, 255))

    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    img.save(filepath, "PNG")
    print(f"Generated icon: {filepath} ({size}x{size})")

if __name__ == "__main__":
    out_dir = r"d:\product review 2\extension\icons"
    create_icon(16, os.path.join(out_dir, "icon16.png"))
    create_icon(48, os.path.join(out_dir, "icon48.png"))
    create_icon(128, os.path.join(out_dir, "icon128.png"))
