src=open('ghep34.py').read();exec(src[:src.rindex("\nif __name__=='__main__':")])
def noi3(a,b,off): # ảnh Nano Banana 3: 756 × 1344
    o=np.zeros((1344,756,3),np.uint8);o[:off]=r2(a)[:off,:756];h=min(730,1344-off);o[off:off+h]=r2(b)[:h,:756];return cv2.resize(o,(768,1365),interpolation=cv2.INTER_LANCZOS4)
A3={116:('fujslu-0c01d9ae','2z7221-3bcd91ef',614),117:('5s805r-3db00310','lnyq9p-c981aaa2',614),118:('8s6oc0-92bd7dd5','u36bbd-ccd7396c',614),119:('v6041v-b87e8924','v6k0f8-a59e27f9',646),120:('vcfa1d-11bc0930','ty7qoe-7e51908b',614),121:('138hzt-bad4635c','amh1bq-979aeee6',614)}
def z(o,x0,y0,x1,y1,f=3):
    c=cv2.resize(o[y0:y1,x0:x1],None,fx=f,fy=f,interpolation=cv2.INTER_CUBIC)
    for x in range((x0//10+1)*10,x1,10):
        cv2.line(c,((x-x0)*f,0),((x-x0)*f,5),(0,0,0),1)
        if x%20==0:cv2.putText(c,str(x),((x-x0)*f-10,16),0,.38,(0,0,0),1)
    for y in range((y0//10+1)*10,y1,10):
        cv2.line(c,(0,(y-y0)*f),(5,(y-y0)*f),(0,0,0),1)
        if y%20==0:cv2.putText(c,str(y),(8,(y-y0)*f+4),0,.38,(0,0,0),1)
    return c
def bien(o,y0,y1,ten,ng=11.5,mo=15): # tách biển khỏi nền trắng
    p=o[y0:y1];lab=cv2.cvtColor(p.astype(np.float32)/255,cv2.COLOR_BGR2LAB);c=H(np.hypot(lab[...,1],lab[...,2]).astype(np.float32),.7);n=((c>ng)|(lab[...,0]<42)).astype(np.uint8);n=cv2.morphologyEx(n,cv2.MORPH_CLOSE,np.ones((5,5)))
    m,l,t,_=cv2.connectedComponentsWithStats(n);n=(l==1+t[1:,4].argmax()).astype(np.uint8);ff=np.pad(n,1);cv2.floodFill(ff,None,(0,0),2);a=(ff[1:-1,1:-1]!=2).astype(np.uint8);a=cv2.morphologyEx(a,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(mo,mo)));al=H(cv2.erode(a,np.ones((3,3))).astype(np.float32),.8)
    f=p.astype(np.float32);sa=(f.max(-1)-f.min(-1))/(f.max(-1)+1);w=(np.clip((.16-sa)/.06,0,1)*np.clip((f.mean(-1)-150)/40,0,1))[...,None];p=np.clip(f*(1-w)+f*np.array([.93,.985,1.03])*w,0,255).astype(np.uint8)
    ys,xs=np.where(al>.05);q=np.dstack([p,(al*255).astype(np.uint8)])[ys.min():ys.max()+1,xs.min():xs.max()+1];cv2.imwrite(f'{R}{ten}.webp',q,[cv2.IMWRITE_WEBP_QUALITY,92]);return q
if __name__=='__main__':
    for n,yy in {116:(640,800),117:(560,760),118:(650,770),119:(600,770),120:(690,860),121:(560,790)}.items():
        o=noi3(*A3[n]);cv2.imwrite(f'/tmp/s{n}.png',z(o,60,yy[0],700,yy[1],3))
    def goc(a,b):
        o=np.zeros((1344,756,3),np.uint8);o[:614]=r2(a)[:614,:756];o[614:]=r2(b)[:,:756];return o
    S1=goc('z2u1tu-5e68c3df','ezmh4r-dd1c54ac');S0=goc('54comp-e8f413a2','d5204e-340fc306')
    qs=[bien(S1,60,375,'bk_su'),bien(S1,380,680,'bk_kinh'),bien(S1,685,985,'bk_men'),bien(S0,965,1290,'bk_hoa',9.,2)]
    W=max(q.shape[1] for q in qs);out=[]
    for q in qs:
        c=np.full((q.shape[0]+20,W,3),(150,190,225),np.uint8);a=q[...,3:]/255.;c[10:10+q.shape[0],:q.shape[1]]=q[...,:3]*a+c[10:10+q.shape[0],:q.shape[1]]*(1-a);out.append(c);print(q.shape)
    cv2.imwrite('/tmp/bien.png',np.vstack(out))
    LG={116:[(392,711,26),(276,793,28),(493,791,30),(182,741,24)],117:[(384,612,28),(222,681,30),(540,676,34),(152,814,28)],118:[(382,728,24),(285,741,28),(493,729,32),(178,732,24)],119:[(384,689,28),(213,701,30),(556,702,32),(290,808,26)],120:[(383,779,26),(233,836,28),(515,830,30),(117,783,26)],121:[(294,652,28),(450,647,32),(246,763,24),(382,766,26)]}
    DUNG={116:632,117:520,118:638,119:578,120:528,121:548}
    def mau(o,v): # nâng sáng về tông đào nắng sớm đã duyệt, không đụng cấu trúc ảnh
        f=o.astype(np.float32)/255;f=f**.90;L=f.mean(-1,keepdims=True);f=np.clip(L+(f-L)*1.10,0,1)*np.array([.985,1.0,1.03]);f=np.clip(f,0,1)*255
        Y=np.arange(o.shape[0]);w=np.clip((v+40-Y)/160.,0,1)[:,None,None];l=f.mean(-1,keepdims=True);nen=np.array([190,220,250.]);k=np.clip((225-l)/70,0,1)*w*.5;return np.clip(f*(1-k)+nen*k,0,255).astype(np.uint8)
    ra=[]
    for n in LG:
        o=noi3(*A3[n])
        for x,y,d in LG[n]:
            t=logo(o,x,y,d,False,cong=.14,dam=.92);s_=(slice(y-d//2-2,y+d//2+3),slice(x-d//2-2,x+d//2+3));t[s_]=cv2.GaussianBlur(t[s_].copy(),(0,0),.4);o=t
        o=mau(o,DUNG[n]);g=gian(o,DUNG[n],297);xuat(n,g);ra.append(z(o,60,LG[n][0][1]-70,700,LG[n][0][1]+130,2))
    cv2.imwrite('/tmp/lg.png',np.vstack(ra))
