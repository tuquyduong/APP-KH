src=open('ghep33.py').read();exec(src[:src.rindex("\nif __name__=='__main__':")])
P={'V':('nw39mj-df9f05aa','en7qj2-6bb63ec8'),'E':('2orca5-5c584d9d','i3z0qb-478eb953'),'C':('gw70hc-ba172e9a','abmwf4-123ed689'),'S':('5ty9f6-1f774e54','2dqmyv-29c80d42'),'B':('qql522-d448bf74','u2pb2q-d2b5031f')}
# logo thật: bản màu và bản nhũ vàng (bốn mảnh vàng, hoạ tiết khoét lộ men)
LG=cv2.imread('logo_goc.png',-1).astype(np.float32);LA=LG[...,3]/255;LM=LG[...,:3]
hs=cv2.cvtColor(LM.astype(np.uint8),cv2.COLOR_BGR2HSV);h_=hs[...,0];s_=hs[...,1];co=LA>.5
lop=np.zeros(h_.shape,np.uint8);lop[co&(h_>95)&(h_<135)]=1;lop[co&(h_>40)&(h_<=95)]=2;lop[co&((h_<8)|(h_>165))&(s_>120)]=3;lop[co&(lop==0)]=4
nen_=np.zeros(h_.shape,np.uint8)
for i in(1,2,3,4):
    n,l,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx((lop==i).astype(np.uint8),cv2.MORPH_OPEN,np.ones((7,7))));nen_|=cv2.morphologyEx((l==1+st[1:,4].argmax()).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9)))
VA_=np.minimum(LA,H(nen_.astype(np.float32),1));gy=np.linspace(0,1,1024)[:,None];gx=np.linspace(0,1,1024)[None]
t_=(gx*.35+gy*.65);cot=np.array([[0,96,176,226],[.28,150,218,248],[.5,58,138,200],[.72,120,196,238],[1,40,104,168]],np.float32);VM=np.dstack([np.interp(t_,cot[:,0],cot[:,c+1]) for c in range(3)]).astype(np.float32)
def logo(o,cx,cy,d,vang,cong=.16,dia=False,dam=1.): # đặt logo lên thân bát, cong theo thân, ăn theo sáng tối của men
    f=o.astype(np.float32);S=4;n=d*S;m,a=(VM,VA_) if vang else (LM,LA)
    k=cv2.GaussianBlur(np.dstack([m*a[...,None],a]),(0,0),1024/n*.35);e=1.12;u=np.linspace(-e,e,n);X,Y=np.meshgrid(u,u);xx=X*(1+.05*X*X);yy=Y-cong*(np.sqrt(np.clip(1-(X*.8)**2,0,1))-.8)
    p=cv2.remap(k,((xx+1)*511.5).astype(np.float32),((yy+1)*511.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT);p=cv2.resize(p,(d,d),interpolation=cv2.INTER_AREA)
    y0,x0=cy-d//2,cx-d//2;v=f[y0:y0+d,x0:x0+d]
    if dia: # nền men trơn dưới logo khi thân bát có hoạ tiết vàng
        Yd,Xd=np.mgrid[0:d+6,0:d+6];r=np.hypot(Xd-(d+5)/2,Yd-(d+5)/2);w=f[y0-3:y0+d+3,x0-3:x0+d+3];mk=np.clip(d/2+1.5-r,0,1)[...,None];vm=np.clip(1-np.abs(r-(d/2+1))/1.1,0,1)[...,None]
        men=np.median(w.reshape(-1,3)[(w[...,1]<70).ravel()],0);w[:]=w*(1-mk)+(men*(1.12-.25*(Yd/(d+5)))[...,None])*mk;w[:]=w*(1-vm)+np.array([110,190,235.])*vm;v=f[y0:y0+d,x0:x0+d]
    L=cv2.GaussianBlur(v,(0,0),d*.09).mean(-1);sh=np.clip(L/np.median(L),.5,1.9)[...,None]**(.22 if vang else .8);A=p[...,3:]*dam;C=p[...,:3]/np.maximum(p[...,3:],1e-3)
    f[y0:y0+d,x0:x0+d]=v*(1-A)+np.clip(C*sh,0,255)*A;return np.clip(f,0,255).astype(np.uint8)
def dong(o,cx,cy,rx,ry,f,V): # vun đông trùng nhỏ thành gò trong đĩa nhìn ngang
    hs=cv2.cvtColor(o,cv2.COLOR_BGR2HSV);Y,X=np.mgrid[0:o.shape[0],0:768];d=((X-cx)/rx)**2+((Y-cy)/ry)**2
    m=(((hs[...,2]<150)|((hs[...,1]>135)&(hs[...,2]<V)&(np.abs(X-cx)<rx)))&(Y<cy+2)&(Y>cy-ry*2.6)&(np.abs(X-cx)<rx*1.28)&(d>1)).astype(np.uint8)*255;m=cv2.dilate(m,np.ones((3,3)));m[d<=.9]=0;o=o.copy();mb=cv2.dilate(m,np.ones((3,9)));mb[d<=1.12]=0;o2=o.astype(np.float32)
    for x in range(int(cx-rx*1.35),int(cx+rx*1.35)):
        ys=np.where((mb[:,x]>0))[0]
        if len(ys):t0=ys.min();o2[t0:int(cy),x]=np.where((mb[t0:int(cy),x]>0)[:,None],o[max(0,t0-7):t0-2,x].mean(0)+rng.normal(0,1.2,(int(cy)-t0,1)),o2[t0:int(cy),x])
    if cx==337:
        for y in range(1150,int(cy)):
            l_=o[y,286:291].mean(0);r_=o[y,384:389].mean(0);u_=np.linspace(0,1,95)[:,None];z_=l_*(1-u_)+r_*u_+rng.normal(0,1.2,(95,1));mw=mb[y,290:385]>0;o2[y,290:385][mw]=z_[mw]
    k2=H((mb>0).astype(np.float32),1)[...,None];o2=o2*k2+o*(1-k2);o=np.clip(o2,0,255).astype(np.uint8)
    nen=np.zeros(o.shape,np.float32)+np.array([222,232,242.]);r=o.astype(np.float32);k=H((d<1).astype(np.float32),1.2)[...,None];r=r*(1-k)+nen*k
    R2=np.random.default_rng(4);goc_=r.copy();bk=.40*VT[0][0].shape[0]*f;ox=max(4,rx*.93-bk);oy=max(2,ry*.9-bk*.66)
    ds=[(ox*np.cos(t),oy*np.sin(t)) for t in np.arange(-3.1,3.1,.7)]+[(ox*.6*np.cos(t),oy*.5*np.sin(t)-ry*.28) for t in np.arange(-3.1,3.1,1.05)]+[(ox*.25*np.cos(t),-ry*.55) for t in(0.3,2.6)]
    for n,(dx,dy) in enumerate(ds):
        p,a=VT[n%len(VT)];det=.66;g=R2.uniform(0,360);pw=p.shape[0];M=cv2.getRotationMatrix2D((pw/2,pw/2),g,1);pr=cv2.warpAffine(p*a[...,None],M,(pw,pw));ar=cv2.warpAffine(a,M,(pw,pw));w_,h2=max(4,round(pw*f)),max(4,round(pw*f*det));pr=cv2.resize(pr,(w_,h2),interpolation=cv2.INTER_AREA);ar=cv2.resize(ar,(w_,h2),interpolation=cv2.INTER_AREA)
        Q=np.zeros_like(r);A=np.zeros(r.shape[:2],np.float32);xa,ya=int(cx+dx-w_/2),int(cy+dy-h2/2);Q[ya:ya+h2,xa:xa+w_]=np.clip(pr*1.12,0,255);A[ya:ya+h2,xa:xa+w_]=ar;S=H(np.roll(A,(2,2),(0,1)),1.8)[...,None]*.45;r=r*(1-S);r=r*(1-A[...,None])+Q
    be=(np.abs(X-cx)<rx)&(Y<cy+ry*np.sqrt(np.clip(1-((X-cx)/rx)**2,0,1)));be=H(be.astype(np.float32),.8)[...,None];r=goc_*(1-be)+r*be
    return np.clip(r,0,255).astype(np.uint8)
def sang(o,k=.42): # nâng mảng tường khuất nắng cho tươi, vẫn giữ mép bóng gắt
    hs=cv2.cvtColor(o,cv2.COLOR_BGR2HSV).astype(np.float32);m=np.clip((hs[...,0]-7)/3,0,1)*np.clip((21-hs[...,0])/2,0,1)*np.clip((hs[...,1]-70)/25,0,1)*np.clip((158-hs[...,1])/22,0,1)*np.clip((hs[...,2]-165)/20,0,1)
    m=H(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5))),1.5)[...,None]*k;return np.clip(o*(1-m)+np.array([178,214,250.])*m,0,255).astype(np.uint8)
luoi0=noi2('y8evb9-071840e7','36o48g-54d03be7');ring0=noi2('zyw49j-18412463','e3t554-21ccde73');VT=[cat(luoi0,149,350+646,76),cat(ring0,144,201+646,74)]
LOGO={'V':[(206,836,34),(146,1007,34),(384,993,38),(614,1016,36)]+[(x,1231,13) for x in(53,148,242,338,433,528,621,716)],
'S':[(200,632,36),(388,635,38),(213,815,36),(545,823,42)]+[(x,1171,20) for x in(69,160,250,341,430,520,609,699)],
'B':[(117,823,32),(248,884,36),(532,886,36),(173,1121,15),(306,1141,15),(445,1144,15),(576,1124,15),(243,1206,15),(384,1213,15),(526,1201,15),(654,1179,15)],
'C':[(385,718,50),(177,848,42),(597,867,42),(127,1025,36),(79,1159,15),(152,1187,15),(238,1209,15),(335,1223,15),(441,1223,15),(537,1208,15),(618,1187,15),(692,1161,15)],
'E':[(395,832,42),(388,1004,36),(385,1203,34),(86,823,15),(202,824,15),(90,968,15),(206,968,15),(576,824,15),(689,827,15),(572,962,15),(684,970,15)]}
DT={'V':(337,1208,37,15,.32,200),'S':(341,1141,37,19,.33,200),'B':(577,1096,46,21,.38,185),'C':(335,1192,42,20,.35,200),'E':(206,938,42,20,.35,190)}
DO={'V':640,'S':432,'B':352,'C':600,'E':482};SO={'V':109,'S':110,'B':111,'C':112,'E':113}
if __name__=='__main__':
    DO['V']=445;ra=[]
    for k in 'VSBCE':
        o=noi2(*P[k])
        if k=='B': # bỏ đĩa thừa ở hàng dưới, còn tám đĩa so le 4 và 4
            Y,X=np.mgrid[0:1376,0:768];m=(((X-120)/82)**2+((Y-1160)/58)**2<1);m&=~(((X-172)/55)**2+((Y-1088)/29)**2<1);m&=~(((X-176)/27)**2+((Y-1126)/22)**2<1);m&=~(((X-48)/53)**2+((Y-1082)/49)**2<1);m&=~((X>186)&(Y>1130));hs=cv2.cvtColor(o,cv2.COLOR_BGR2HSV);w=((~m)&(hs[...,2]>236)&(hs[...,1]>38)&(hs[...,1]<100)&(Y>1040)&(Y<1210)).astype(np.float32)
            nen=np.dstack([H(o[...,c]*w,26)/(H(w,26)+1e-4) for c in range(3)])+rng.normal(0,1.5,(1376,768,1));o=tron(o,np.clip(nen,0,255),m.astype(np.float32),2.2);f_=o[1108:1152,176:206][:,::-1].copy();mm=np.zeros(o.shape[:2],np.float32);cv2.ellipse(mm,(176,1128),(27,20),0,0,360,1,-1);mm[:,176:]=0;L_=o.copy();L_[1108:1152,146:176]=f_;o=tron(o,L_,mm,1)
        cx,cy,rx,ry,f,V=DT[k];o=dong(o,cx,cy,rx,ry,f,V);do=k in 'VSB'
        for x,y,d in LOGO[k]:o=logo(o,x,y,d,do,cong=.16 if d>16 else .05)
        if k=='B':o=logo(o,387,632,32,True,dia=True)
        o=sang(o);hv=cv2.cvtColor(o,cv2.COLOR_BGR2HSV).astype(np.float32);mt=np.clip((hv[...,0]-7)/3,0,1)*np.clip((20-hv[...,0])/2,0,1)*np.clip((hv[...,1]-60)/30,0,1)*np.clip((172-hv[...,1])/15,0,1)*np.clip((hv[...,2]-175)/20,0,1);mt=H(cv2.morphologyEx(mt,cv2.MORPH_OPEN,np.ones((9,9))),2);mt*=np.clip((DO[k]+110-np.arange(1376))/160.,0,1)[:,None]*.38;o=np.clip(o*(1-mt[...,None])+np.array([180,216,251.])*mt[...,None],0,255).astype(np.uint8);ra.append(o);xuat(SO[k],gian(o,DO[k]))
    def z(o,x0,y0,x1,y1,f=2.4):return cv2.resize(o[y0:y1,x0:x1],None,fx=f,fy=f,interpolation=cv2.INTER_CUBIC)
    w=[z(ra[0],60,780,760,1060),z(ra[0],0,1170,700,1260),z(ra[1],60,540,760,870),z(ra[1],0,1090,700,1215),z(ra[2],30,560,730,940),z(ra[2],30,1040,730,1240)];cv2.imwrite('/tmp/za.png',np.vstack(w))
    w=[z(ra[3],50,630,750,900),z(ra[3],10,980,710,1250),z(ra[4],10,740,710,1240)];cv2.imwrite('/tmp/zb.png',np.vstack(w))
