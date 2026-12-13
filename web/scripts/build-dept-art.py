"""
Department card art: design-src/category_photos/*.jpg -> public/dept-art/*.webp

    web/.venv-cutout/bin/python scripts/build-dept-art.py \
        ../design-src/category_photos public/dept-art /tmp/sheet.jpg

The sources are 2000x2000 studio shots (Gokhan, 2026-12-12) with the category
name set in the bottom ~250px. The page already prints the name under every
card, so that band is cut off. What is left is too tall for the cards' 3:2 box
at full width (the hookah alone runs y 190-1650), so instead of cropping into
a product each shot is widened to 3:2 by stretching its own left and right
edges outward and blurring them. The card's feathered mask
(DepartmentArt.module.css) hides the join. Cigars is framed by a white
border and has wall to spare, so it is cropped to 3:2 inside the border.

The third argument is a contact sheet of all eight, for checking the crops.
kratom.jpg is in the source folder but has no department: kratom is not sold
on the site.
"""
import sys
from PIL import Image, ImageStat
src, out, sheet = sys.argv[1], sys.argv[2], sys.argv[3]
names=['vape','glass','pouch','cigars','cigarillos','accessories','cigarettes','hookah']
crops={'cigars':(110,540,1825,1683)}  # already 3:2, inside the white border
sh=Image.new('RGB',(4*480,2*320))
fills=[]
for k,n in enumerate(names):
    im=Image.open(f'{src}/{n}.jpg').convert('RGB').crop(crops.get(n,(0,120,2000,1700)))
    w,h=im.size
    # Fill from the photo's own side edges so the pad matches its ground.
    edge=im.crop((0,0,20,h)); edge2=im.crop((w-20,0,w,h))
    c=tuple(int((a+b)/2) for a,b in zip(ImageStat.Stat(edge).median, ImageStat.Stat(edge2).median))
    fills.append(c)
    W=round(h*1.5); pad=(W-w)//2
    if pad<=1:
        can=im.resize((W,h))
    else:
      if True:
        # Each side is its own edge stretched outward row by row, then blurred,
        # so the wall-to-slate gradient carries on instead of a flat band.
        from PIL import ImageFilter
        L=im.crop((0,0,8,h)).resize((1,h)).resize((pad,h))
        R=im.crop((w-8,0,w,h)).resize((1,h)).resize((W-w-pad,h))
        can=Image.new('RGB',(W,h)); can.paste(L,(0,0)); can.paste(R,(pad+w,0)); can.paste(im,(pad,0))
        can=can.filter(ImageFilter.GaussianBlur(24)); can.paste(im,(pad,0))
    for tw in (320,640,960):
        can.resize((tw,round(tw/1.5)),Image.LANCZOS).save(f'{out}/{n}-{tw}.webp','WEBP',quality=80,method=6)
    sh.paste(can.resize((480,320),Image.LANCZOS),((k%4)*480,(k//4)*320))
sh.save(sheet,quality=80)
print(fills)
