# photos simulées : carte de travers sur un fond quelconque, reflets, flou, bruit, doigt
import cv2,numpy as np,json,sys,os
T,O,N=sys.argv[1],sys.argv[2],int(sys.argv[3]);os.makedirs(O,exist_ok=True);r=np.random.default_rng(77);J=json.load(open(T+'/list.json'));out=[];W,H=720,1280
def bg():
    k=r.integers(4)
    if k==0: b=np.full((H,W,3),r.integers(20,235,3),np.float32)
    elif k==1: b=cv2.resize(r.integers(0,255,(r.integers(4,60),r.integers(4,40),3)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
    elif k==2:
        x=np.linspace(0,r.uniform(20,120),H)[:,None]+np.linspace(0,6,W)[None];b=(np.sin(x+3*np.sin(x*.13))*25+120)[...,None]*np.array([.55,.8,1.1],np.float32)
    else:
        L=J['fr'];b=cv2.resize(cv2.imread(T+'/'+L[r.integers(len(L))][2]),(W,H)).astype(np.float32)*.7
    return np.clip(b,0,255).astype(np.float32)
for n in range(N):
    L='ja' if n%4==3 else 'fr';l=J[L];c=l[r.integers(len(l))];im=cv2.imread(T+'/'+c[2]).astype(np.float32);h,w=im.shape[:2];lv=n%3 # 0 facile 1 moyen 2 dur
    s=W*.76*r.uniform([.92,.82,.72][lv],[1.05,1.1,1.14][lv]);hh=s*88/63;t=r.uniform(-1,1)*[.03,.07,.12][lv];cx=W/2+r.uniform(-1,1)*s*[.03,.07,.1][lv];cy=H*.44+r.uniform(-1,1)*s*[.03,.08,.12][lv];pj=[.01,.03,.05][lv]*s
    q=np.array([[-s/2,-hh/2],[s/2,-hh/2],[s/2,hh/2],[-s/2,hh/2]]);R=np.array([[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]]);q=q@R.T+[cx,cy]+r.uniform(-pj,pj,(4,2))
    M=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),np.float32(q));mk=cv2.warpPerspective(np.ones((h,w),np.float32),M,(W,H))[...,None];sc=cv2.warpPerspective(im,M,(W,H),flags=cv2.INTER_LINEAR)*mk+bg()*(1-mk)
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32);lum=r.uniform([.7,.5,.35][lv],1.15)*(1+r.uniform(-.4,.4)*(xx/W-.5)+r.uniform(-.4,.4)*(yy/H-.5));sc=sc*lum[...,None]*r.uniform([.92,.85,.75][lv],1.1,3)
    for _ in range(r.integers(0,[1,3,4][lv]+1) if lv else 0):
        a=r.uniform(0,3.14);u=xx-r.uniform(cx-s/2,cx+s/2);v=yy-r.uniform(cy-hh/2,cy+hh/2);A=u*np.cos(a)+v*np.sin(a);B=v*np.cos(a)-u*np.sin(a);sc+=(r.uniform(60,230)*np.exp(-(A/(s*r.uniform(.05,.35)))**2-(B/(s*r.uniform(.03,.14)))**2))[...,None]
    if r.random()<[0,.3,.5][lv]: cv2.ellipse(sc,(int(cx+r.choice([-1,1])*s*.5),int(cy+hh*r.uniform(.2,.5))),(int(s*.13),int(s*.2)),float(r.uniform(-50,50)),0,360,(120.,150.,205.),-1)
    b=r.uniform(0,[2,5,9][lv]);sc=cv2.GaussianBlur(sc,(0,0),b+.01);sc=np.clip(sc+r.normal(0,r.uniform(1,9),sc.shape),0,255).astype(np.uint8);f=f'{n:04d}.jpg';cv2.imwrite(O+'/'+f,sc,[1,82]);out.append([f,L,c[0],c[1],lv])
for n in range(120): f=f'fond{n}.jpg';cv2.imwrite(O+'/'+f,cv2.GaussianBlur(np.clip(bg()*r.uniform(.4,1.1)+r.normal(0,4,(H,W,3)),0,255).astype(np.uint8),(0,0),1.5));out.append([f,'fr','','',9])
json.dump(out,open(O+'/s.json','w'))
