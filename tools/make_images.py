from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os,glob
C='/home/claude/dtsite/covers/'; O='/home/claude/dtsite/site/img/'; H='/home/claude/'
COV={'moto-blaze-3d':H+'cover12/landscape.jpg','hoppy-market':H+'market/up_land.jpg','who-did-it':H+'covers/who_1920x1080.jpg','night-watch':H+'covers/night_1920x1080.jpg','petal-chain':H+'covers/petalA_1920x1080.jpg','prism-blocks':H+'covers/prism_1920x1080.jpg','cozy-knit-shop':C+'knit_cover.png',**{k:C+k+'.png' for k in('chess-3d','tower-stack-3d','mahjong','solitaire','sudoku','word-search','daily-case')}}
for k,f in COV.items():
    im=Image.open(f).convert('RGB').resize((1920,1080),Image.LANCZOS); im.resize((1280,720),Image.LANCZOS).save(O+k+'.webp',quality=80,method=6); im.resize((640,360),Image.LANCZOS).save(O+k+'-s.webp',quality=78,method=6)
    o=im.resize((1200,675),Image.LANCZOS).crop((0,22,1200,652)); o.save(O+k+'-og.jpg',quality=82,optimize=True)
for f in glob.glob(C+'s_*.png'):
    n=os.path.basename(f)[2:-4]; im=Image.open(f).convert('RGB'); w,h=im.size
    if w/h>16/9+.01: d=(w-h*16/9)/2; im=im.crop((d,0,w-d,h))
    im.resize((1120,630),Image.LANCZOS).save(O+n+'.webp',quality=78,method=6)
s=sum(os.path.getsize(f) for f in glob.glob(O+'*'))/1e6; print(len(glob.glob(O+'*')),'files',round(s,1),'MB')
