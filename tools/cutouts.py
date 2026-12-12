# ===================== Maison Meka — product cut-outs ===================== #
# The laptop product page shows each piece on its own, with no background.
# This lifts a piece out of one of its photographs, saves it in
# assets/cutouts/<photo name>.webp and lists it in cutouts.js. A piece with no
# cut-out still works: the page shows its framed photograph instead.
#
#   python tools/cutouts.py product-id            (its first photo)
#   python tools/cutouts.py product-id:2          (its second photo)
#   python tools/cutouts.py --missing             (every piece that has none)
#   python tools/cutouts.py --remove product-id   (back to the photograph)
#
# Always look at the result before publishing. Needs: pip install rembg opencv-python

import io, json, os, re, sys, urllib.request
import numpy as np, cv2
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'cutouts')
LIST = os.path.join(ROOT, 'cutouts.js')
SITE = os.environ.get('SITE_URL', 'https://maisonmeka.com')
MAX_SIDE = 1100

key = lambda u: re.sub(r'\.\w+$', '', u.split('/')[-1])


def read_list():
    if not os.path.exists(LIST):
        return {}
    return json.loads(re.search(r'\{.*\}', open(LIST, encoding='utf8').read(), re.S).group(0))


def write_list(cuts):
    rows = ',\n'.join(f'  {json.dumps(k)}:{json.dumps(v, separators=(",", ":"))}' for k, v in sorted(cuts.items()))
    with open(LIST, 'w', encoding='utf8', newline='\n') as f:
        f.write('/* pieces cut out of their photographs: photo name → width, height, main colour.\n'
                '   Written by tools/cutouts.py; do not edit by hand. */\n'
                'window.MM_CUTS = {\n' + rows + '\n};\n')


def finish(photo, mask):
    """photo + raw mask → clean transparent piece, trimmed to its edges, and its main colour"""
    rgb = np.array(photo.convert('RGB'))
    a = np.array(mask.convert('L').resize(photo.size)).astype(np.float32) / 255
    a = np.clip((a - .4) / .5, 0, 1)
    a = a * a * (3 - 2 * a)                      # drops the faint haze, keeps a soft edge
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > .5).astype(np.uint8), connectivity=8)
    if n < 2:
        return None
    area = st[:, cv2.CC_STAT_AREA].copy(); area[0] = 0
    kept = np.isin(lab, np.where(area >= area.max() * .05)[0]).astype(np.uint8)
    a = a * cv2.dilate(kept, np.ones((5, 5), np.uint8))          # stray specks go
    # the rim still carries the old background: give it the colour just inside
    solid = (a > .97).astype(np.uint8)
    _, near = cv2.distanceTransformWithLabels(1 - solid, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    pal = np.zeros((near.max() + 1, 3), np.uint8); pal[near[solid == 1]] = rgb[solid == 1]
    rim = (a > 0) & (solid == 0)
    rgb[rim] = pal[near[rim]]
    c = rgb[a > .9].mean(axis=0).astype(int)
    im = Image.fromarray(np.dstack([rgb, (a * 255).astype(np.uint8)]), 'RGBA')
    im = im.crop(Image.fromarray((a > .1).astype(np.uint8) * 255).getbbox())
    im.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
    return im, '#%02x%02x%02x' % tuple(c)


def save(cuts, url, im, colour):
    os.makedirs(OUT, exist_ok=True)
    im.save(os.path.join(OUT, key(url) + '.webp'), quality=84, method=6)
    cuts[key(url)] = [im.width, im.height, colour]


def drop(cuts, product):
    for u in product['imgs']:
        if cuts.pop(key(u), None):
            os.remove(os.path.join(OUT, key(u) + '.webp'))


def main(args):
    products = {p['id']: p for p in json.load(urllib.request.urlopen(SITE + '/api/catalog'))['products']}
    cuts = read_list()
    if args[:1] == ['--remove']:
        for i in args[1:]:
            drop(cuts, products[i])
        return write_list(cuts)
    if args == ['--missing']:
        args = [i for i, p in products.items() if p['imgs'] and not any(key(u) in cuts for u in p['imgs'])]
    from rembg import remove, new_session
    session = new_session('isnet-general-use')
    for arg in args:
        i, _, n = arg.partition(':')
        url = products[i]['imgs'][int(n or 1) - 1]
        raw = urllib.request.urlopen(url.replace('/f_auto,q_auto/', '/f_jpg,q_90,c_limit,w_1400/')).read()
        photo = Image.open(io.BytesIO(raw)).convert('RGB')
        done = finish(photo, remove(photo, session=session, only_mask=True))
        if done:
            save(cuts, url, *done)
        print(i, 'ok' if done else 'nothing found')
    write_list(cuts)


if __name__ == '__main__':
    main(sys.argv[1:]) if len(sys.argv) > 1 else print('usage: python tools/cutouts.py product-id[:photo] | --missing | --remove product-id')
