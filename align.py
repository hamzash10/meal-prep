"""align.py in.apk classes.dex out.apk: the parts of an app as Android wants them: resources.arsc and pictures stored on four-byte borders, the rest packed"""
import sys,zipfile,zlib,struct
src,dex,out=sys.argv[1:4]
z=zipfile.ZipFile(src); items=[(i.filename,z.read(i)) for i in z.infolist()]+[('classes.dex',open(dex,'rb').read())]
f=open(out,'wb'); cen=[]
for n,d in sorted(items,key=lambda x:(x[0]!='AndroidManifest.xml',x[0])):
    keep=n=='resources.arsc' or n.endswith(('.ogg','.png','.webp')); b=n.encode(); c=zlib.compressobj(9,zlib.DEFLATED,-15); body=d if keep else c.compress(d)+c.flush(); m=0 if keep else 8; crc=zlib.crc32(d); off=f.tell(); pad=0
    if keep: pad=(-(off+30+len(b)))%4
    f.write(struct.pack('<IHHHHHIIIHH',0x04034b50,20,0x800,m,0,0x21,crc,len(body),len(d),len(b),pad)+b+b'\0'*pad+body); cen.append((b,m,crc,len(body),len(d),off))
s=f.tell()
for b,m,crc,a,u,off in cen: f.write(struct.pack('<IHHHHHHIIIHHHHHII',0x02014b50,20,20,0x800,m,0,0x21,crc,a,u,len(b),0,0,0,0,0,off)+b)
e=f.tell(); f.write(struct.pack('<IHHHHIIH',0x06054b50,0,0,len(cen),len(cen),e-s,s,0)); f.close()
r=zipfile.ZipFile(out); assert r.testzip() is None; print(out.split('/')[-1],len(r.namelist()),'parts')
