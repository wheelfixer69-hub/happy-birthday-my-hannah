from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

out_dir = Path(__file__).resolve().parent.parent / 'public' / 'accents' / 'photobooth'
out_dir.mkdir(parents=True, exist_ok=True)

w, h = 1080, 1920
# background
bg = Image.new('RGBA', (w, h), (255, 245, 247, 255))
draw = ImageDraw.Draw(bg)
for y in range(h):
    t = y / (h - 1)
    r = int(255 - 8 * t)
    g = int(237 - 6 * t)
    b = int(245 - 10 * t)
    draw.line([(0, y), (w, y)], fill=(r, g, b, 255))
for cx, cy, rad, col in [(180, 300, 420, (255, 210, 220)), (900, 420, 480, (255, 230, 234)), (540, 1500, 800, (249, 220, 226)), (280, 1600, 300, (255, 235, 240))]:
    layer = Image.new('RGBA', (w, h), (0,0,0,0))
    ld = ImageDraw.Draw(layer)
    ld.ellipse((cx-rad, cy-rad, cx+rad, cy+rad), fill=col+(180,))
    layer = layer.filter(ImageFilter.GaussianBlur(radius=60))
    bg = Image.alpha_composite(bg, layer)

bg.convert('RGB').save(out_dir / 'tulip-background.png')

# front overlay
front = Image.new('RGBA', (w, h), (0,0,0,0))
d = ImageDraw.Draw(front)

def draw_polaroid(cx, cy, box_w, box_h, angle_deg, frame_color=(255,255,255,255), stroke=(230,200,210,255)):
    layer = Image.new('RGBA', (w, h), (0,0,0,0))
    ld = ImageDraw.Draw(layer)
    x0 = cx - box_w//2
    y0 = cy - box_h//2
    x1 = cx + box_w//2
    y1 = cy + box_h//2
    radius = int(min(box_w, box_h) * 0.06)
    ld.rounded_rectangle((x0, y0, x1, y1), radius=radius, fill=frame_color, outline=stroke, width=6)
    inner_h = int(box_h * 0.7)
    inner_w = int(box_w * 0.82)
    ix0 = cx - inner_w//2
    iy0 = cy - inner_h//2 - int(box_h*0.06)
    ix1 = cx + inner_w//2
    iy1 = cy + inner_h//2 - int(box_h*0.06)
    ld.rounded_rectangle((ix0, iy0, ix1, iy1), radius=max(8, radius-6), fill=(0,0,0,0), outline=None)
    rot = layer.rotate(angle_deg, center=(cx,cy), resample=Image.BICUBIC)
    return rot

p1 = draw_polaroid(740, 260, 540, 560, -12)
p2 = draw_polaroid(250, 760, 480, 520, -6)
p3 = draw_polaroid(650, 1300, 520, 560, 4)
front = Image.alpha_composite(front, p1)
front = Image.alpha_composite(front, p2)
front = Image.alpha_composite(front, p3)

st = Image.new('RGBA', (w, h), (0,0,0,0))
std = ImageDraw.Draw(st)
std.ellipse((870, 40, 990, 160), fill=(142, 62, 172, 255))
std.ellipse((140, 1260, 260, 1380), fill=(226, 189, 156, 255))
std.ellipse((620, 1600, 760, 1740), fill=(255, 230, 235, 255))
front = Image.alpha_composite(front, st)
front.save(out_dir / 'tulip-front.png')

print('wrote', out_dir / 'tulip-background.png')
print('wrote', out_dir / 'tulip-front.png')
