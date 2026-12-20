"""Referência local Skia sem mapa, arte de token ou interpolação do Owlbear."""
import sys, json, skia, math, hashlib
from pathlib import Path
out=Path(sys.argv[1]); dados=json.load(open(sys.argv[2])); shaders={}
def tinta(hex,op=1,w=0):
 return skia.Paint(Color=round(255*op)*2**24+int(hex[1:],16),AntiAlias=True,Style=skia.Paint.kStroke_Style if w else skia.Paint.kFill_Style,StrokeWidth=w)
def coords(i):
 x,y=i['position'].values()
 if 'commands' in i:
  return [(x+a[1],y+a[2]) for a in i['commands'] if len(a)>1]
 return [(x,y),(x+i['width'],y+i['height'])]
def item(c,i):
 c.save();c.translate(*i['position'].values())
 if i['type']=='EFFECT':
  s=i['sksl']
  if s not in shaders:shaders[s]=skia.RuntimeEffect.MakeForShader(s)
  b=skia.RuntimeShaderBuilder(shaders[s])
  for u in i['uniforms']:
   v=u['value']
   if type(v)==dict:v=list(v.values())
   b.setUniform(u['name'],tuple(map(float,v)) if type(v)==list else float(v))
  paint=skia.Paint(Shader=b.makeShader())
  if i['blendMode']=='PLUS':paint.setBlendMode(skia.BlendMode.kPlus)
  c.drawRect(skia.Rect.MakeWH(i['width'],i['height']),paint)
 else:
  p=skia.Path()
  for a in i['commands']:
   if a[0]==5:p.close()
   else:(p.moveTo if a[0]==0 else p.lineTo)(*a[1:])
  s=i['style']
  for k in ['fill','stroke']:
   w=s.get('strokeWidth',0) if k=='stroke' else 0
   if s.get(k+'Opacity',0) and (k=='fill' or w):c.drawPath(p,tinta(s[k+'Color'],s[k+'Opacity'],w))
 c.restore()
font=skia.Font(skia.Typeface.MakeFromFile('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'),18)
W=158;H=W+36
for idx,o in enumerate(dados):
 if idx%7==0:
  surf=skia.Surface(7*W,min(7,len(dados)-idx)*H)
  c=surf.getCanvas();c.clear(0xff161524)
 base=(idx%7)*H
 c.drawString(f"{idx+1:02d}   {o['nome']}",12,base+24,font,tinta('#ffe2ac'))
 xy=[pt for l in o['seq'] for i in l for pt in coords(i)]
 x,y=zip(*xy);w=max(max(x)-min(x),max(y)-min(y),1)
 for j,l in enumerate(o['seq']):
  c.save();c.translate(j*W,base+36)
  c.clipRect(skia.Rect.MakeWH(W-2,W-2));c.drawPaint(tinta('#2b2a3a'))
  c.translate(W/2,W/2);c.scale((W-4)/w,(W-4)/w);c.translate(-(max(x)+min(x))/2,-(max(y)+min(y))/2)
  for i in sorted(l,key=lambda x:x['zIndex']):item(c,i)
  c.restore()
 if idx%7==6 or idx==len(dados)-1:
  surf.makeImageSnapshot().save(str(out/'quadros'/f'grupo-{1+idx//7:02d}.png'),skia.kPNG)
print(len(dados),'magias ·',len(shaders),'programas SkSL ·',len(dados)*7,'amostras')
