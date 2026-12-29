src=open('ghep34.py').read();exec(src[:src.rindex("\nif __name__=='__main__':")])
A=noi2('umqswx-3f1cd802','o0krhn-fa29a620');A0=noi2('gsw6d3-cb0c5690','u0slhl-3cf9fcb0');B=noi2('144l4u-5f0d1ee2','g3mnvy-e09e02f6')
# mẫu 114: lấy lại đĩa đông trùng nhỏ của ảnh gốc cùng góc máy
m=np.zeros(A.shape[:2],np.float32);cv2.fillPoly(m,[np.array([[288,1158],[300,1143],[350,1143],[386,1160],[391,1180],[388,1206],[366,1236],[300,1236],[284,1208],[284,1180]])],1)
L=A0.astype(np.float32);k=(A[1236:1246,296:384].reshape(-1,3).mean(0)+1)/(A0[1236:1246,296:384].reshape(-1,3).mean(0)+1);A=tron(A,np.clip(L*(.5+.5*k),0,255),m,2)
def dan(o,ds):
    for x,y,d in ds:
        t=logo(o,x,y,d,False,cong=.14,dam=.94);c=t[y-d//2-2:y+d//2+3,x-d//2-2:x+d//2+3].copy();t[y-d//2-2:y+d//2+3,x-d//2-2:x+d//2+3]=cv2.GaussianBlur(c,(0,0),.45);o=t
    return o
A=dan(A,[(387,716,30),(181,854,30),(583,861,32),(116,1019,30)]);B=dan(B,[(391,697,28),(176,790,28),(603,796,30),(124,964,32)])
def hat(o):return np.clip(o+H(rng.normal(0,1,o.shape[:2]).astype(np.float32),.6)[...,None]*3.2,0,255).astype(np.uint8)
def xong(o,v,k=.30):
    hv=cv2.cvtColor(o,cv2.COLOR_BGR2HSV).astype(np.float32);mt=np.clip((hv[...,0]-6)/3,0,1)*np.clip((20-hv[...,0])/2,0,1)*np.clip((hv[...,1]-60)/30,0,1)*np.clip((165-hv[...,1])/15,0,1)*np.clip((hv[...,2]-165)/20,0,1);mt=H(cv2.morphologyEx(mt,cv2.MORPH_OPEN,np.ones((9,9))),2);mt*=np.clip((v+90-np.arange(1376))/200.,0,1)[:,None]*k
    return hat(gian(np.clip(o*(1-mt[...,None])+np.array([182,216,250.])*mt[...,None],0,255).astype(np.uint8),v))
xuat(114,xong(A,560));xuat(115,xong(B,530))
def z(o,x0,y0,x1,y1,f=2.6):return cv2.resize(o[y0:y1,x0:x1],None,fx=f,fy=f,interpolation=cv2.INTER_CUBIC)
cv2.imwrite('/tmp/z1.png',np.vstack([z(A,40,640,700,900),z(A,40,900,700,1250)]));cv2.imwrite('/tmp/z2.png',z(B,40,630,740,1010))
