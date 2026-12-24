import fitz,sys
from PIL import Image
d=fitz.open('../ask-the-harbour.pdf'); out,a,b,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); ps=range(a,min(b,len(d))+1); h=round(w*10/7)
S=Image.new('RGB',(c*(w+6),-(-len(ps)//c)*(h+6)),(110,110,110))
for i,p in enumerate(ps): x=d[p-1].get_pixmap(matrix=fitz.Matrix(w/504,w/504)); S.paste(Image.frombytes('RGB',(x.width,x.height),x.samples),((i%c)*(w+6),(i//c)*(h+6)))
S.save(out,quality=86)
