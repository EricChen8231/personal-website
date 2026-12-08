/* eslint-disable */
// Interactive layer simulations (Pixel Quest Ink). Generated from the design-canvas prototypes.
// Each sim draws into a 320x200 canvas that CSS scales up with image-rendering: pixelated.
// Colors follow the site theme via setPalette().
var INK='#111111', RED='#d62718', PAPER='#ffffff', GRID='#efefec', MID='#8a8a8a';
var L1C='#bdbdb9', L2C='#d9d9d6', PINK='#e6b8b3', TINT='#fbe3e1', SOFT='#f3f3f0';
var FONT='"Press Start 2P", monospace';
export function setPalette(dark, font) {
  if (dark) { INK='#f2f2f2'; RED='#ff4a3d'; PAPER='#161616'; GRID='#1d1d1d'; MID='#8a8a8a'; L1C='#5a5a5a'; L2C='#333333'; PINK='#7a2a24'; TINT='#3a1614'; SOFT='#222222'; }
  else { INK='#111111'; RED='#d62718'; PAPER='#ffffff'; GRID='#efefec'; MID='#8a8a8a'; L1C='#bdbdb9'; L2C='#d9d9d6'; PINK='#e6b8b3'; TINT='#fbe3e1'; SOFT='#f3f3f0'; }
  if (font) FONT = font;
}

var W=320, H=200;
function px(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function box(c,x,y,w,h,col,fill){if(fill)px(c,x,y,w,h,fill);px(c,x,y,w,2,col);px(c,x,y+h-2,w,2,col);px(c,x,y,2,h,col);px(c,x+w-2,y,2,h,col);}
function hl(c,x1,x2,y,col){px(c,Math.min(x1,x2),y,Math.abs(x2-x1)+2,2,col);}
function vl(c,x,y1,y2,col){px(c,x,Math.min(y1,y2),2,Math.abs(y2-y1)+2,col);}
function dline(c,x0,y0,x1,y1,col,g){var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))/2|0;for(var i=0;i<=n;i+=(g||1)){var f=n?i/n:0;px(c,x0+(x1-x0)*f,y0+(y1-y0)*f,2,2,col);}}
function line(c,x0,y0,x1,y1,col){dline(c,x0,y0,x1,y1,col,1);}
function dither(c,x,y,w,h,col){c.fillStyle=col;for(var j=0;j<h;j+=2)for(var i=((j/2)%2)*2;i<w;i+=4)c.fillRect(Math.round(x+i),Math.round(y+j),2,2);}
function txt(c,s,x,y,col,sz){c.fillStyle=col;c.font=(sz||8)+'px '+FONT;c.textBaseline='top';c.fillText(s,Math.round(x),Math.round(y));}
function bg(c){var h=(c.canvas&&c.canvas.height)||H;px(c,0,0,W,h,PAPER);c.fillStyle=GRID;for(var x=0;x<W;x+=16)c.fillRect(x,0,1,h);for(var y=0;y<h;y+=16)c.fillRect(0,y,W,1);}
function bar(c,x,y,w,h,f,col){box(c,x,y,w,h,INK,PAPER);px(c,x+3,y+3,Math.max(0,Math.min(1,f))*(w-6),h-6,col);}

export const SIMS = {};
SIMS[7] = (function () {
// 16x16 image -> 2x2 average pool to 8x8 (64 inputs) -> 6 -> 6 -> 3 softmax.
// Trains on shifted, mirrored, noisy copies of three samples, plus random scribbles labelled "none of these".
// Label smoothing and weight decay stop it claiming certainty it hasn't earned. It never trains on your drawing.
var G=8,LX=[96,142,190,236], LN=[G*G,6,6,3], CLS=['CAT','DOG','BIRD'];
var IMGS={
 CAT:["................","..X..........X..","..XX........XX..","..XXX......XXX..","..XXXXXXXXXXXX..",".XXXXXXXXXXXXXX.",".XX..XXXXXX..XX.",".XX..XXXXXX..XX.",".XXXXXXXXXXXXXX.",".XXXXXX..XXXXXX.","X.XXXXXXXXXXXX.X",".XXXX.XXXX.XXXX.","X.XXXX....XXXX.X","..XXXXXXXXXXXX..","...XXXXXXXXXX...","....XXXXXXXX...."],
 DOG:["....XXXXXXXX....","..XXXXXXXXXXXX..",".XXXXXXXXXXXXXX.","XXX.XXXXXXXX.XXX","XXX.X..XX..X.XXX","XXX.X..XX..X.XXX","XXX.XXXXXXXX.XXX","XXX.XXXXXXXX.XXX","XXX.XXX..XXX.XXX","XX..XX....XX..XX","XX..XX.XX.XX..XX","X...XXXXXXXX...X",".....XXXXXX.....","......X..X......",".......XX.......","................"],
 BIRD:["................","................","..........XXX...",".........XXXXX..",".........XX.XXXX","........XXXXXXX.","XXX....XXXXXX...",".XXXXXXXXXXXX...","..XXXXXXXXXXX...","...XXXXXXXXXX...","....XXXXXXXX....",".....XXXXXX.....",".......X..X.....",".......X..X.....","......XX.XX.....","................"]};
var N=16,IX=4,IY=44,PS=4,GX=80,GY=60,GC=32/G,SMOOTH=0.15,WD=0.008;
function H_7(c,x1,x2,y,col){px(c,Math.min(x1,x2),y,Math.abs(x2-x1)+1,1,col);}
function toGrid(rows){return rows.map(function(r){return r.split('').map(function(ch){return ch==='X'?1:0;});});}
function blank(){var g=[];for(var y=0;y<N;y++){var r=[];for(var x=0;x<N;x++)r.push(0);g.push(r);}return g;}
var BASE=CLS.map(function(n){return toGrid(IMGS[n]);});
function pool(g){var b=N/G,q=[];for(var i=0;i<G*G;i++)q.push(0);for(var y=0;y<N;y++)for(var x=0;x<N;x++)q[Math.floor(y/b)*G+Math.floor(x/b)]+=g[y][x];return q.map(function(v){return v/(b*b);});}
function inVec(g){return pool(g).map(function(v){return (v-0.5)*2;});}
function act(s){return s>0?s:0.1*s;}
function rnd(){return Math.random()*2-1;}
function seeded(s){return function(){s=(s+0x6D2B79F5)|0;var t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};}
// a training copy: scaled 70-110%, shifted up to 2px, mirrored half the time, 3% of pixels flipped
function aug(g,R){var sc=0.7+R()*0.4,dx=Math.floor(R()*5)-2,dy=Math.floor(R()*5)-2,m=R()<0.5,o=blank();
 for(var y=0;y<N;y++)for(var x=0;x<N;x++){var sx=Math.floor(((m?N-1-x:x)+0.5-8-dx)/sc+8),sy=Math.floor((y+0.5-8-dy)/sc+8),v=(sx>=0&&sx<N&&sy>=0&&sy<N)?g[sy][sx]:0;if(R()<0.03)v^=1;o[y][x]=v;}return o;}
// "none of these": random strokes, a filled box or blob, or sparse static
function junk(R){var o=blank(),k=R();
 if(k<0.35){var w=3+R()*10,h=3+R()*10,cx=w/2+R()*(16-w),cy=h/2+R()*(16-h),el=R()<0.5;
  for(var y=0;y<N;y++)for(var x=0;x<N;x++){var u=(x+0.5-cx)/(w/2),v=(y+0.5-cy)/(h/2);if(el?u*u+v*v<=1:Math.abs(u)<=1&&Math.abs(v)<=1)o[y][x]=1;}return o;}
 if(k<0.75){var n=1+Math.floor(R()*3);for(var s=0;s<n;s++){var x0=R()*14,y0=R()*14,x1=R()*14,y1=R()*14,st=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)));
   for(var i=0;i<=st;i++){var f=st?i/st:0,x=Math.round(x0+(x1-x0)*f),y=Math.round(y0+(y1-y0)*f);o[y][x]=o[y+1][x]=o[y][x+1]=o[y+1][x+1]=1;}}}
 else{var d=0.05+R()*0.3;for(var y=0;y<N;y++)for(var x=0;x<N;x++)o[y][x]=R()<d?1:0;}
 return o;}
// held-out test set: 8 fixed variants per animal the net never trains on
var TEST=(function(){var R=seeded(7),T=[];for(var r=0;r<8;r++)for(var k=0;k<3;k++)T.push({x:inVec(aug(BASE[k],R)),k:k});return T;})();
function target(k){return [0,1,2].map(function(j){return k<0?1/3:(j===k?1-SMOOTH+SMOOTH/3:SMOOTH/3);});}
function nodeY(l,i){return 34+(i+0.5)*(124/LN[l]);}
function resetW(S){S.seen=0;S.queue=[];S.W=[];S.b=[];for(var l=0;l<3;l++){var m=[];for(var i=0;i<LN[l];i++){var r=[];for(var j=0;j<LN[l+1];j++)r.push(rnd()*Math.sqrt(3/LN[l]));m.push(r);}S.W.push(m);var z=[];for(var j=0;j<LN[l+1];j++)z.push(0.05);S.b.push(z);}S.hist=[];evalAll(S);fwd(S);}
function fwdVec(S,x){var a=[x.slice()];for(var j=0;j<LN[0];j++)if(S.dead['0:'+j])a[0][j]=0;
 for(var l=0;l<3;l++){var nx=[];for(var j=0;j<LN[l+1];j++){var s=S.b[l][j];for(var i=0;i<LN[l];i++){if(!S.dead[l+':'+i])s+=S.W[l][i][j]*a[l][i];}nx.push(l<2?act(s):s);}if(l<2)for(var j=0;j<nx.length;j++)if(S.dead[(l+1)+':'+j])nx[j]=0;a.push(nx);}
 var o=a[3],m=Math.max.apply(null,o),e=o.map(function(v){return Math.exp(v-m);}),z=e.reduce(function(p,q){return p+q;},0);return {a:a,p:e.map(function(v){return v/z;})};}
function fwd(S){var r=fwdVec(S,inVec(S.mode==='train'&&S.cur?S.cur.img:S.img));S.a=r.a;S.p=r.p;}
function evalAll(S){var L=0,ok=0;TEST.forEach(function(s){var r=fwdVec(S,s.x);L-=Math.log(Math.max(1e-4,r.p[s.k]));if(r.p.indexOf(Math.max.apply(null,r.p))===s.k)ok++;});S.loss=L/TEST.length;S.acc=ok;}
function trainOne(S,x,tg,lr){var r=fwdVec(S,x),a=r.a;var d3=[0,1,2].map(function(k){return tg[k]-r.p[k];});
 var d2=[];for(var j=0;j<LN[2];j++){var s=0;for(var k=0;k<3;k++)s+=S.W[2][j][k]*d3[k];d2.push(S.dead['2:'+j]?0:(a[2][j]>0?s:0.1*s));}
 var d1=[];for(var j=0;j<LN[1];j++){var s=0;for(var k=0;k<LN[2];k++)s+=S.W[1][j][k]*d2[k];d1.push(S.dead['1:'+j]?0:(a[1][j]>0?s:0.1*s));}
 for(var i=0;i<LN[2];i++)for(var k=0;k<3;k++)S.W[2][i][k]+=lr*a[2][i]*d3[k];
 for(var i=0;i<LN[1];i++)for(var k=0;k<LN[2];k++)S.W[1][i][k]+=lr*a[1][i]*d2[k];
 for(var i=0;i<LN[0];i++)for(var k=0;k<LN[1];k++)S.W[0][i][k]+=lr*a[0][i]*d1[k];
 for(var k=0;k<3;k++)S.b[2][k]+=lr*d3[k];for(var k=0;k<LN[2];k++)S.b[1][k]+=lr*d2[k];for(var k=0;k<LN[1];k++)S.b[0][k]+=lr*d1[k];return [d1,d2,d3];}
function initSim(){var S={inp:0,lr:4,dead:{},img:toGrid(IMGS.CAT),hist:[],edited:false,mode:'train',speed:0,f:0,seen:0,queue:[],cur:null};resetW(S);nextSample(S);return S;}
// training goes one image at a time, in rounds of 8: two fresh copies of each animal + two "none of these" scribbles, shuffled
function nextSample(S){if(!S.queue.length){var B=[0,1,2,-1,0,1,2,-1];for(var i=B.length-1;i>0;i--){var j=Math.random()*(i+1)|0,tmp=B[i];B[i]=B[j];B[j]=tmp;}S.queue=B;}
 var k=S.queue.shift();S.cur={img:k<0?junk(Math.random):aug(BASE[k],Math.random),k:k};S.tg=target(k);S.num=S.seen+1;S.dl=null;fwd(S);}
// one backprop update on the current image; the test set is re-scored after every 8 images
function learn(S){var lr=S.lr*0.02;S.dl=trainOne(S,inVec(S.cur.img),S.tg,lr);
 S.W.forEach(function(m){m.forEach(function(r){for(var j=0;j<r.length;j++)r[j]*=1-lr*WD/8;});});
 if(S.lr>=9){var amp=(S.lr-8)*0.9/Math.sqrt(8);for(var l=0;l<3;l++)for(var i=0;i<LN[l];i++)for(var j=0;j<LN[l+1];j++)S.W[l][i][j]+=rnd()*amp*(l===2?1:0.5);}
 clampW(S);S.seen++;if(S.seen%8===0){evalAll(S);S.hist.push(S.loss);if(S.hist.length>40)S.hist.shift();}}
function toTest(S,img){if(S.mode==='train'){S.mode='test';S.img=img||(S.cur?S.cur.img.map(function(r){return r.slice();}):S.img);}}
function cl(r){for(var j=0;j<r.length;j++)r[j]=r[j]===r[j]?Math.max(-4,Math.min(4,r[j])):0;}
function clampW(S){S.W.forEach(function(m){m.forEach(cl);});S.b.forEach(cl);}
// SLOW: one image every 1.2 s (forward pass ticks 0-5, weight update at 6, error flows back 6-11). FAST: 10/s. TURBO: 100/s
function step(S,t){if(S.mode!=='train')return;
 if(!S.speed){S.f=(S.f+1)%12;if(S.f===0||!S.cur)nextSample(S);if(S.f===6)learn(S);return;}
 for(var i=0;i<S.speed;i++){nextSample(S);learn(S);}}
function draw(c,t,S){bg(c);var tr=S.mode==='train'&&!!S.cur,img=tr?S.cur.img:S.img;if(!S.a)fwd(S);
 var slow=tr&&!S.speed,f=S.f,kf,kb=-1,fr,q=(t>>1)%(G*G),qc=q%G,qr=Math.floor(q/G),bs=N/G*PS,x0=pool(img);
 if(slow){kf=f<6?Math.floor(f/2):3;if(f>=6&&S.dl)kb=2-Math.floor((f-6)/2);fr=((f%2)+0.5)/2;}else{var ph=t%20;kf=Math.min(3,Math.floor(ph/5));fr=(ph%5)/5;}
 txt(c,'16x16 > '+G+'x'+G+' POOL > 6 > 6 > 3',4,4,INK);
 // image, with the block being pooled marked
 box(c,IX-2,IY-2,N*PS+4,N*PS+4,INK,PAPER);
 for(var y=0;y<N;y++)for(var x=0;x<N;x++)if(img[y][x])px(c,IX+x*PS,IY+y*PS,PS,PS,INK);
 var bx=IX+qc*bs,by=IY+qr*bs;box(c,bx-2,by-2,bs+4,bs+4,RED);
 if(tr){txt(c,'TRAIN #'+S.num,4,34,MID);txt(c,S.cur.k<0?'NONE':CLS[S.cur.k],4,114,S.cur.k<0?MID:INK);}
 else{txt(c,'TEST',4,34,RED);txt(c,S.edited?'DRAWING':CLS[S.inp],4,114,S.edited?RED:INK);}
 txt(c,'P'+(q+1)+' '+(x0[q]*100|0)+'%',4,126,RED);txt(c,tr?'DRAW TO':'DRAG TO',4,140,MID);txt(c,tr?'TEST':'DRAW',4,150,MID);
 // pooled grid: what the net actually sees (a dead input shows as a red pair of dots)
 txt(c,'POOL',GX,GY-12,MID);box(c,GX-2,GY-2,G*GC+4,G*GC+4,INK,PAPER);
 for(var i=0;i<G*G;i++){var cx=GX+(i%G)*GC,cy=GY+Math.floor(i/G)*GC,v=x0[i],col=i===q?RED:INK;
  if(S.dead['0:'+i]){px(c,cx,cy,2,2,RED);px(c,cx+GC-2,cy+GC-2,2,2,RED);}
  else if(v>0.6)px(c,cx,cy,GC,GC,col);else if(v>0.3)dither(c,cx,cy,GC,GC,col);else if(v>0.1)px(c,cx+1,cy+1,2,2,MID);}
 var gy=GY+qr*GC+GC/2;H_7(c,bx+bs,IX+N*PS+2,by+bs/2,RED);dline(c,IX+N*PS+2,by+bs/2,GX-4,gy,RED,1);box(c,GX+qc*GC-2,GY+qr*GC-2,GC+4,GC+4,RED);
 // edges; forward pulses (ink/red by sign), then during backprop red error pulses running the other way
 for(var l=0;l<3;l++)for(var i=0;i<LN[l];i++){if(l===0&&i!==q)continue;for(var j=0;j<LN[l+1];j++){if(S.dead[l+':'+i]||S.dead[(l+1)+':'+j])continue;
  var w=S.W[l][i][j],ax=l?LX[l]+7:GX+G*GC+2,ay=l?nodeY(l,i):gy,bx2=LX[l+1]-7,by2=nodeY(l+1,j);
  if(Math.abs(w)>(l?0.4:0.2))dline(c,ax,ay,bx2,by2,w>0?L1C:PINK,w>0?1:2);
  if(l===kf&&kb<0){var s=Math.abs(w*S.a[l][i]);if(s>0.15){var z=s>0.8?5:3;px(c,ax+(bx2-ax)*fr-z/2,ay+(by2-ay)*fr-z/2,z,z,w>0?INK:RED);}}
  if(l===kb){var g=Math.abs(S.dl[l][j]*S.a[l][i]);if(g>0.03){var z=g>0.3?5:3;px(c,bx2+(ax-bx2)*fr-z/2,by2+(ay-by2)*fr-z/2,z,z,RED);}}}}
 for(var l=1;l<4;l++){var mx=Math.max.apply(null,S.a[l].map(Math.abs))||1;for(var i=0;i<LN[l];i++){var x=LX[l],y=nodeY(l,i),v=Math.abs(S.a[l][i])/mx,d=S.dead[l+':'+i],on=l<=kf;box(c,x-7,y-7,14,14,kb>=0&&l===kb+1?RED:INK,PAPER);
  if(d){line(c,x-4,y-4,x+3,y+3,RED);line(c,x-4,y+3,x+3,y-4,RED);}else if(!on&&slow)continue;else if(v>0.66)px(c,x-4,y-4,8,8,on?RED:INK);else if(v>0.2)dither(c,x-4,y-4,8,8,on?RED:INK);}}
 var best=S.p.indexOf(Math.max.apply(null,S.p)),cf=S.p[best],shown=!slow||f>=5;
 for(var j=0;j<3;j++){var y=nodeY(3,j);txt(c,CLS[j],246,y-12,shown&&j===best?RED:INK);bar(c,246,y-2,70,10,shown?S.p[j]:0,j===best?RED:INK);
  if(tr){var tx=249+S.tg[j]*64;px(c,tx-1,y-5,2,16,RED);}}
 txt(c,'HIDDEN',138,22,MID);txt(c,'SOFTMAX',246,22,MID);
 box(c,52,164,94,32,INK,PAPER);for(var i=0;i<S.hist.length;i++){var h=Math.max(2,Math.min(24,S.hist[i]*12));px(c,56+i*2,192-h,2,h,i===S.hist.length-1?RED:INK);}
 if(tr){var k=S.cur.k,ok=k<0?cf<0.5:best===k;txt(c,'TARGET '+(k<0?'NONE':CLS[k])+(shown?(ok?' OK':' MISS'):''),154,166,RED);}
 else txt(c,'SEES '+CLS[best]+(cf<0.55?'?':'')+' '+(cf*100|0)+'%',154,166,RED);
 var sn=S.seen>=10000?(S.seen/1000|0)+'K':S.seen;
 txt(c,'SEEN '+sn+' TEST '+S.acc+'/'+TEST.length,154,177,INK);
 txt(c,'LOSS '+S.loss.toFixed(2)+' '+(tr?(slow?(f<6?'FORWARD':'BACKPROP'):'TRAINING'):'PAUSED'),154,188,S.lr>=9?RED:INK);}
function cell(x,y){if(x>=IX&&x<IX+N*PS&&y>=IY&&y<IY+N*PS)return [Math.floor((x-IX)/PS),Math.floor((y-IY)/PS)];return null;}
// drawing on the image pauses training and tests the net on what you draw (starting from the image on screen)
function onDrag(S,x,y,first){var g=cell(x,y);if(!g)return false;toTest(S);if(first)S.paint=S.img[g[1]][g[0]]?0:1;if(S.img[g[1]][g[0]]===S.paint)return false;S.img[g[1]][g[0]]=S.paint;S.edited=true;fwd(S);return true;}
function onCanvas(S,x,y){var g=cell(x,y);if(g){toTest(S);S.img[g[1]][g[0]]^=1;S.edited=true;fwd(S);return true;}
 if(x>=GX&&x<GX+G*GC&&y>=GY&&y<GY+G*GC){var key='0:'+(((y-GY)/GC|0)*G+((x-GX)/GC|0));S.dead[key]=!S.dead[key];fwd(S);evalAll(S);return true;}
 for(var l=1;l<3;l++)for(var i=0;i<LN[l];i++){if(Math.abs(x-LX[l])<=9&&Math.abs(y-nodeY(l,i))<=9){var key=l+':'+i;S.dead[key]=!S.dead[key];fwd(S);evalAll(S);return true;}}return false;}
function extras(S,self){var nd=Object.keys(S.dead).filter(function(k){return S.dead[k];}).length,te=S.mode==='test';return {
 classes:CLS.map(function(n,i){return {label:n,pick:function(){toTest(S);S.inp=i;S.img=toGrid(IMGS[n]);S.edited=false;fwd(S);self.bump();},bg:te&&i===S.inp&&!S.edited?'#111111':'#ffffff',fg:te&&i===S.inp&&!S.edited?'#ffffff':'#111111'};}),
 clear:function(){toTest(S);S.img=blank();S.edited=true;fwd(S);self.bump();},
 noise:function(){toTest(S);for(var n=0;n<24;n++){var y=Math.random()*N|0,x=Math.random()*N|0;S.img[y][x]^=1;}S.edited=true;fwd(S);self.bump();},
 train:function(){if(S.mode!=='train'){S.mode='train';S.f=11;nextSample(S);}self.bump();},
 speed:S.speed,setSpeed:function(e){S.speed=+e.target.value;if(!S.speed)S.f=11;self.bump();},
 lr:S.lr,setLr:function(e){S.lr=+e.target.value;self.bump();},lrLabel:(S.lr*0.02).toFixed(2)+(S.lr>=9?' — UNSTABLE':''),
 dropout:function(){S.dead={};for(var l=0;l<3;l++)for(var i=0;i<LN[l];i++)if(Math.random()<0.25)S.dead[l+':'+i]=true;fwd(S);evalAll(S);self.bump();},
 reset:function(){S.dead={};resetW(S);if(S.mode==='train'){S.f=11;nextSample(S);}self.bump();},dropped:nd};}

function controls(S,self){var e=extras(S,self);return [[{k:'btn',t:'TRAIN',on:e.train,act:S.mode==='train'},{k:'select',t:'SPEED',v:e.speed,opts:[{v:0,t:'SLOW'},{v:1,t:'FAST'},{v:10,t:'TURBO'}],on:e.setSpeed},{k:'btn',t:'DROPOUT 25%',on:e.dropout},{k:'btn',t:'RESET',on:e.reset}],
 [{k:'label',t:'TEST ON'}].concat(e.classes.map(function(c,i){return {k:'btn',t:c.label,on:c.pick,act:S.mode==='test'&&i===S.inp&&!S.edited};})).concat([{k:'btn',t:'+ NOISE',on:e.noise},{k:'btn',t:'CLEAR',on:e.clear}]),
 [{k:'range',t:'LEARN RATE',min:1,max:10,step:1,v:e.lr,on:e.setLr,out:e.lrLabel}]];}
var hint='It trains one image at a time: a shifted, resized, noisy copy of an animal (or a scribble labelled NONE) goes forward through the net, the red ticks mark the target, and the error flows back to update the weights. SLOW shows every pass; FAST and TURBO learn quicker. Pick an animal, CLEAR or draw on the image to pause training and test it on something it never trains on. Click a neuron or pool cell to knock it out.';
return { initSim: initSim, step: step, draw: draw, onCanvas: onCanvas, onHover: typeof onHover === 'function' ? onHover : null, onDrag: typeof onDrag === 'function' ? onDrag : null, controls: controls, hint: hint, H: typeof CH === 'function' ? CH : function () { return 200; } };
})();
SIMS[6] = (function () {
// Routers are shown to people as R1..R7 (index + 1).
var RT=[[28,40],[106,26],[106,118],[184,72],[262,28],[284,124],[184,160]];
var ED=[[0,1],[0,2],[1,2],[1,3],[2,3],[3,4],[3,5],[4,5],[2,6],[6,5],[1,4]];
function nm(i){return 'R'+(i+1);}
function adj(S){var a=RT.map(function(){return [];});ED.forEach(function(e){if(!S.down[e[0]]&&!S.down[e[1]]){a[e[0]].push(e[1]);a[e[1]].push(e[0]);}});return a;}
function bfs(S,s,d){if(S.down[s]||S.down[d])return null;var a=adj(S),prev={},q=[s],seen={};seen[s]=1;while(q.length){var u=q.shift();if(u===d)break;a[u].forEach(function(v){if(!seen[v]){seen[v]=1;prev[v]=u;q.push(v);}});}if(!seen[d])return null;var p=[d];while(p[0]!==s)p.unshift(prev[p[0]]);return p;}
function initSim(){return {down:{},pk:[],del:0,acked:0,drop:0,hops:0,fx:[],sel:0,src:0,dst:6,msg:'',msgT:0,bg:true,tick:0,seq:0,hov:null,pin:null};}
function upList(S){return RT.map(function(r,i){return i;}).filter(function(i){return !S.down[i];});}
function say(S,m){S.msg=m;S.msgT=60;}
function mk(S,p,kind,mine,extra){var k={id:++S.seq,kind:kind,p:p,f:0,hops:0,re:0,mine:!!mine,src:p[0],dst:p[p.length-1],born:S.tick,red:Math.random()<.5};if(extra)for(var x in extra)k[x]=extra[x];S.pk.push(k);return k;}
function spawn(S){var up=upList(S);if(up.length<2)return;var s=up[Math.random()*up.length|0],d=s;while(d===s)d=up[Math.random()*up.length|0];var p=bfs(S,s,d);if(!p){S.drop++;S.fx.push({x:RT[s][0],y:RT[s][1],t:8});return;}mk(S,p,'DATA',false);}
function send(S){var s=S.src,d=S.dst;S.pk=S.pk.filter(function(k){return !k.mine;});
 if(s===d){say(S,nm(s)+' IS ALREADY THERE');return;}
 var p=bfs(S,s,d);if(!p){S.drop++;S.fx.push({x:RT[s][0],y:RT[s][1],t:8});say(S,nm(s)+'>'+nm(d)+': NO ROUTE · DROPPED');return;}
 var k=mk(S,p,'DATA',true);S.pin=k.id;say(S,'SENT #'+k.id+' '+nm(s)+'>'+nm(d)+' VIA '+p.map(nm).join('-'));}
function lose(S,k,at,why){k.dead=1;S.drop++;S.fx.push({x:RT[at][0],y:RT[at][1],t:8});if(k.mine)say(S,(k.kind==='ACK'?'ACK LOST AT ':'DROPPED AT ')+nm(at)+(why?' · '+why:''));}
function arrive(S,k){S.hops+=k.hops;
 if(k.kind==='DATA'){S.del++;var back=bfs(S,k.dst,k.src);
  if(back){var ak=mk(S,back,'ACK',k.mine,{ackOf:k.id,sent:k.born});if(S.pin===k.id)S.pin=ak.id;if(k.mine)say(S,'DELIVERED #'+k.id+' IN '+k.hops+' HOPS · ACK ON ITS WAY');}
  else{S.drop++;if(k.mine)say(S,'DELIVERED #'+k.id+' · ACK HAS NO ROUTE BACK');}}
 else{S.acked++;if(k.mine)say(S,'ACK FOR #'+k.ackOf+' BACK AT '+nm(k.dst)+' · RTT '+((S.tick-k.sent)/10).toFixed(1)+'S');}}
function step(S,t){S.tick=t;if(S.bg&&t%5===0)spawn(S);if(S.msgT>0)S.msgT--;
 S.pk.forEach(function(k){var i=Math.floor(k.f);
  if(S.down[k.p[i]]&&k.f-i<0.01){lose(S,k,k.p[i]);return;}
  var nf=k.f+0.25;if(Math.floor(nf)>i)k.hops++;k.f=nf;i=Math.floor(k.f);
  if(i<k.p.length-1&&S.down[k.p[i+1]]){var np=bfs(S,k.p[i],k.dst);
   if(np){k.p=np;k.f=0;k.re=6;if(k.mine)say(S,(k.kind==='ACK'?'ACK ':'#'+k.id+' ')+'REROUTED AT '+nm(np[0])+' VIA '+np.map(nm).join('-'));}
   else lose(S,k,k.p[i],'NO ROUTE');}});
 var arrived=[];S.pk=S.pk.filter(function(k){if(k.dead)return false;if(k.f>=k.p.length-1){arrived.push(k);return false;}return true;});arrived.forEach(function(k){arrive(S,k);});
 S.fx.forEach(function(f){f.t--;});S.fx=S.fx.filter(function(f){return f.t>0;});}
function pos(k){var i=Math.min(Math.floor(k.f),k.p.length-2),u=k.f-i,a=RT[k.p[i]],b=RT[k.p[i+1]];return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];}
function near(S,x,y){var best=null,bd=81;S.pk.forEach(function(k){var q=pos(k),d=(q[0]-x)*(q[0]-x)+(q[1]-y)*(q[1]-y);if(d<bd){bd=d;best=k;}});return best;}
function tip(c,S,k){var q=pos(k),lines=['#'+k.id+' '+k.kind+(k.mine?' (YOU)':''),nm(k.src)+'>'+nm(k.dst)+(k.kind==='ACK'?' ACKS #'+k.ackOf:''),'HOP '+Math.min(k.hops,k.p.length-1)+'/'+(k.p.length-1)+'  TTL '+(64-k.hops),'AGE '+((S.tick-k.born)/10).toFixed(1)+'S'],w=128,h=lines.length*10+8;
 var x=q[0]+10,y=q[1]-h-4;if(x+w>318)x=q[0]-w-10;if(y<14)y=q[1]+10;if(y+h>198)y=198-h;
 box(c,x,y,w,h,RED,PAPER);lines.forEach(function(l,i){txt(c,l,x+4,y+4+i*10,i===0?RED:INK);});}
function draw(c,t,S){bg(c);
 ED.forEach(function(e){var a=RT[e[0]],b=RT[e[1]],dn=S.down[e[0]]||S.down[e[1]];dline(c,a[0],a[1],b[0],b[1],dn?L2C:L1C,dn?3:1);});
 S.pk.forEach(function(k){if(!k.mine)return;var i=Math.floor(k.f);for(var j=i;j<k.p.length-1;j++){var a=RT[k.p[j]],b=RT[k.p[j+1]];dline(c,a[0],a[1],b[0],b[1],RED,2);}});
 RT.forEach(function(r,i){var dn=S.down[i],end=i===S.src||i===S.dst;box(c,r[0]-13,r[1]-10,26,20,i===S.sel||end?RED:INK,PAPER);if(dn){dither(c,r[0]-11,r[1]-8,22,16,MID);txt(c,'X',r[0]-4,r[1]-4,RED);}else txt(c,nm(i),r[0]-7,r[1]-4,end?RED:INK);});
 var focus=S.hov!=null?S.hov:S.pin;
 S.pk.forEach(function(k){var q=pos(k),x=q[0],y=q[1],ack=k.kind==='ACK';
  if(k.mine){if(ack){box(c,x-5,y-5,11,11,RED,PAPER);txt(c,'ACK',x-12,y-17,RED);}else{box(c,x-6,y-6,13,13,RED,INK);txt(c,'YOU',x-12,y-18,RED);}}
  else if(ack)box(c,x-3,y-3,7,7,k.red?RED:INK,PAPER);else px(c,x-3,y-3,7,7,k.red?RED:INK);
  if(k.id===focus)box(c,x-9,y-9,19,19,RED);
  if(k.re>0){k.re--;box(c,x-8,y-8,17,17,RED);}});
 S.fx.forEach(function(f){if(f.t%2)txt(c,'DROP',f.x-16,f.y-24,RED);});
 if(S.msgT>0||S.pk.some(function(k){return k.mine;})){px(c,0,0,320,12,PAPER);txt(c,S.msg,4,2,RED);}
 var s=S.sel;box(c,212,150,104,46,INK,PAPER);txt(c,nm(s)+' NEXT HOP',216,154,RED);var row=0;
 for(var d=0;d<RT.length&&row<3;d++){if(d===s)continue;if(d===(s+1)%7||d===(s+3)%7||d===(s+5)%7){var p=S.down[s]?null:bfs(S,s,d);txt(c,nm(d)+'>'+(p?nm(p[1]):'--'),216,166+row*10,p?INK:RED);row++;}}
 txt(c,'DELIVERED '+S.del,4,166,INK);txt(c,'ACKED '+S.acked,4,178,INK);txt(c,'DROPPED '+S.drop,4,190,S.drop?RED:INK);
 var fk=S.pk.filter(function(k){return k.id===focus;})[0];if(fk)tip(c,S,fk);}
function onHover(S,x,y){var k=x==null?null:near(S,x,y),id=k?k.id:null;if(id!==S.hov){S.hov=id;return true;}return false;}
function onCanvas(S,x,y){var k=near(S,x,y);if(k){S.pin=S.pin===k.id?null:k.id;return true;}
 for(var i=0;i<RT.length;i++){if(Math.abs(x-RT[i][0])<=14&&Math.abs(y-RT[i][1])<=11){if(S.sel===i)S.down[i]=!S.down[i];S.sel=i;return true;}}return false;}
function extras(S,self){var opts=RT.map(function(r,i){return {v:i,t:nm(i)};});return {
 routers:RT.map(function(r,i){return {label:nm(i),pick:function(){S.down[i]=!S.down[i];S.sel=i;self.bump();},bg:S.down[i]?'#d62718':'#ffffff',fg:S.down[i]?'#ffffff':'#111111'};}),
 src:S.src,dst:S.dst,opts:opts,setSrc:function(e){S.src=+e.target.value;self.bump();},setDst:function(e){S.dst=+e.target.value;self.bump();},
 send:function(){send(S);self.bump();},
 bgLabel:S.bg?'TRAFFIC: ON':'TRAFFIC: OFF',toggleBg:function(){S.bg=!S.bg;if(!S.bg)S.pk=S.pk.filter(function(k){return k.mine;});self.bump();},
 burst:function(){for(var i=0;i<8;i++)spawn(S);self.bump();},
 heal:function(){S.down={};self.bump();},downCount:Object.keys(S.down).filter(function(k){return S.down[k];}).length};}

function controls(S,self){var e=extras(S,self);return [[{k:'select',t:'FROM',v:e.src,opts:e.opts,on:e.setSrc},{k:'select',t:'TO',v:e.dst,opts:e.opts,on:e.setDst},{k:'btn',t:'SEND PACKET',on:e.send,act:true}],
 [{k:'label',t:'TOGGLE'}].concat(e.routers.map(function(r,i){return {k:'btn',t:r.label,on:r.pick,act:!!S.down[i],danger:true};})),
 [{k:'btn',t:e.bgLabel,on:e.toggleBg,act:S.bg},{k:'btn',t:'SEND BURST',on:e.burst},{k:'btn',t:'RESTORE ALL',on:e.heal}]];}
var hint='Send a packet and watch its ACK come back (hollow squares are ACKs). Hover or tap any packet for its details; take routers down mid-flight to force a reroute.';
return { initSim: initSim, step: step, draw: draw, onCanvas: onCanvas, onHover: typeof onHover === 'function' ? onHover : null, onDrag: typeof onDrag === 'function' ? onDrag : null, controls: controls, hint: hint, H: typeof CH === 'function' ? CH : function () { return 200; } };
})();
SIMS[5] = (function () {
var PR={'+':1,'-':1,'*':2,'/':2},OPN={'+':'add','-':'sub','*':'mul','/':'div'};
function lex(s){var T=[],i=0,m;while(i<s.length){var ch=s[i];if(ch===' '){i++;continue;}
 if(/[a-z_]/i.test(ch)){m=s.slice(i).match(/^[a-z_][a-z0-9_]*/i)[0];T.push({k:'id',v:m,c:i});i+=m.length;}
 else if(/[0-9]/.test(ch)){m=s.slice(i).match(/^[0-9]+/)[0];T.push({k:'num',v:m,c:i});i+=m.length;}
 else if('+-*/()'.indexOf(ch)>=0){T.push({k:'op',v:ch,c:i});i++;}else throw 'BAD CHAR '+ch+' @'+i;}return T;}
function parse(T){var p=0;
 function prim(){var t=T[p];if(!t)throw 'UNEXPECTED END';if(t.v==='('){p++;var e=expr(1);if(!T[p]||T[p].v!==')')throw 'MISSING )';p++;return e;}if(t.k==='op')throw 'UNEXPECTED '+t.v+' @'+t.c;p++;return {v:t.v,k:t.k};}
 function expr(min){var l=prim();while(T[p]&&T[p].k==='op'&&PR[T[p].v]>=min){var op=T[p].v;p++;var r=expr(PR[op]+1);l={v:op,k:'op',l:l,r:r};}return l;}
 if(!T.length)throw 'EMPTY';var e=expr(1);if(p<T.length)throw 'UNEXPECTED '+T[p].v+' @'+T[p].c;return e;}
function fold(n,S){if(n.k!=='op')return n;n.l=fold(n.l,S);n.r=fold(n.r,S);if(n.l.k==='num'&&n.r.k==='num'){var a=+n.l.v,b=+n.r.v;if(n.v==='/'&&b===0)return n;var v=n.v==='+'?a+b:n.v==='-'?a-b:n.v==='*'?a*b:Math.trunc(a/b);S.folded++;return {v:String(v),k:'num',f:1};}return n;}
function post(n,out){if(n.k==='op'){post(n.l,out);post(n.r,out);}out.push(n);return out;}
function layout(n,d,acc){if(n.k==='op')layout(n.l,d+1,acc);n.ix=acc.i++;n.d=d;acc.md=Math.max(acc.md,d);if(n.k==='op')layout(n.r,d+1,acc);}
function gen(n,S){if(n.k!=='op'){var r=S.nr++;S.maxr=Math.max(S.maxr,S.nr);S.asm.push(n.k==='num'?'li  r'+r+','+n.v:'lw  r'+r+','+n.v);return r;}var a=gen(n.l,S),b=gen(n.r,S);S.asm.push(OPN[n.v]+' r'+a+',r'+a+',r'+b);S.nr=a+1;return a;}
function compile(S){S.err=null;S.T=[];S.ast=null;S.asm=[];S.nodes=[];S.folded=0;S.nr=0;S.maxr=0;S.reset=true;
 try{S.T=lex(S.expr);var ast=parse(S.T);if(S.fold)ast=fold(ast,S);S.nodes=post(ast,[]);if(S.nodes.length>15)throw 'TOO BIG (MAX 15 NODES)';var acc={i:0,md:0};layout(ast,0,acc);S.N=acc.i;S.md=acc.md;S.ast=ast;gen(ast,S);}catch(e){S.err=String(e);}}
function initSim(){var S={expr:'(x+2*3)*y-z/4',fold:false,t0:0};compile(S);return S;}
function step(S,t){if(S.reset){S.t0=t;S.reset=false;}if(t-S.t0>S.T.length*2+S.nodes.length*3+S.asm.length*3+30)S.t0=t;}
function draw(c,t,S){bg(c);var k=t-S.t0;var nt=Math.min(S.T.length,Math.floor(k/2)),k2=k-S.T.length*2,nn=Math.max(0,Math.min(S.nodes.length,Math.floor(k2/3)+1)),k3=k2-S.nodes.length*3,na=Math.max(0,Math.min(S.asm.length,Math.floor(k3/3)+1));
 var stage=nt<S.T.length?0:(k2<S.nodes.length*3?1:2);txt(c,'LEX',4,4,stage===0?RED:INK);txt(c,'PARSE',4,44,stage===1?RED:INK);txt(c,'CODEGEN',214,44,stage===2?RED:INK);
 hl(c,0,318,38,L2C);vl(c,208,40,160,L2C);
 var x=36,y=2;for(var i=0;i<nt;i++){var tk=S.T[i],w=tk.v.length*8+6;if(x+w>316){x=36;y+=16;}box(c,x,y,w,14,INK,tk.k==='op'?SOFT:PAPER);if(i===nt-1&&stage===0)box(c,x,y,w,14,RED);txt(c,tk.v,x+3,y+3,tk.k==='num'?RED:INK);x+=w+3;}
 if(S.err){box(c,8,70,300,40,RED,PAPER);txt(c,'SYNTAX ERROR',16,78,RED);txt(c,S.err.slice(0,34),16,94,INK);return;}
 var cols=Math.max(1,S.N),dy=Math.min(22,104/Math.max(1,S.md+1));function P(n){return [8+(n.ix+0.5)*(196/cols),54+n.d*dy];}
 var shown=S.nodes.slice(0,nn);shown.forEach(function(n){if(n.k==='op'){[n.l,n.r].forEach(function(ch){if(shown.indexOf(ch)>=0){var a=P(n),b=P(ch);line(c,a[0],a[1]+6,b[0],b[1]-6,MID);}});}});
 shown.forEach(function(n,i){var p=P(n),w=Math.max(14,n.v.length*8+6),cur=i===nn-1&&stage===1;box(c,p[0]-w/2,p[1]-7,w,14,INK,cur?RED:(n.f?TINT:PAPER));txt(c,n.v,p[0]-w/2+3,p[1]-3,cur?PAPER:(n.k==='num'?RED:INK));});
 for(var i=0;i<na;i++)txt(c,S.asm[i],214,56+i*11,i===na-1?RED:INK);
 txt(c,'TOKENS '+S.T.length+'  NODES '+S.nodes.length+'  INSTRS '+S.asm.length+'  REGS '+S.maxr,4,170,INK);
 txt(c,S.fold?('CONST FOLD ON  ('+S.folded+' FOLDED)'):'CONST FOLD OFF',4,186,S.fold?RED:MID);}
function onCanvas(){return false;}
function extras(S,self){return {expr:S.expr,setExpr:function(e){S.expr=e.target.value;compile(S);self.bump();},
 foldLabel:S.fold?'FOLD: ON':'FOLD: OFF',toggleFold:function(){S.fold=!S.fold;compile(S);self.bump();},
 presets:['a*(b+c)','2*3+4*x','(x+1)*(y-2)/z'].map(function(p){return {label:p,pick:function(){S.expr=p;compile(S);self.bump();}};})};}

function controls(S,self){var e=extras(S,self);return [[{k:'text',t:'EXPR',v:e.expr,on:e.setExpr},{k:'btn',t:e.foldLabel,on:e.toggleFold,act:S.fold}],
 [{k:'label',t:'TRY'}].concat(e.presets.map(function(p){return {k:'btn',t:p.label,on:p.pick};}))];}
var hint='Type any expression with + - * / and parentheses.';
return { initSim: initSim, step: step, draw: draw, onCanvas: onCanvas, onHover: typeof onHover === 'function' ? onHover : null, onDrag: typeof onDrag === 'function' ? onDrag : null, controls: controls, hint: hint, H: typeof CH === 'function' ? CH : function () { return 200; } };
})();
SIMS[4] = (function () {
var LAT={ADD:1,MUL:3,LD:4,BR:1,ST:1},PROG=['LD','ADD','MUL','ADD','ST','BR'];
function initSim(){return {cyc:0,ins:[],pc:0,pred:true,flush:0,lastC:0,stallUntil:0,inject:[],tc:0};}
function fetchOne(S){var c=S.cyc;if(c<S.stallUntil)return;var op=S.inject.length?S.inject.shift():PROG[S.pc++%PROG.length];
 var dep=null;for(var j=S.ins.length-1;j>=0;j--)if(!S.ins[j].sq){dep=S.ins[j];break;}
 var f=c,iss=f+2;if(dep&&Math.random()<0.55)iss=Math.max(iss,dep.end);
 var lat=LAT[op],miss=false;if(op==='LD'&&Math.random()<0.3){lat=10;miss=true;}
 var end=iss+lat,wb=end,com=Math.max(wb+1,S.lastC+1);S.lastC=com;var I={op:op,f:f,iss:iss,end:end,wb:wb,com:com,miss:miss};S.ins.push(I);
 if(op==='BR'){if(Math.random()<(S.pred?0.12:0.5)){I.mp=true;S.flush++;for(var w=1;w<=2;w++)S.ins.push({op:PROG[(S.pc+w-1)%PROG.length],f:f+w,iss:f+w+2,end:f+w+3,wb:f+w+3,com:1e9,sq:end});S.stallUntil=end+1;}else if(!S.pred)S.stallUntil=f+3;}
 if(S.ins.length>40)S.ins.splice(0,S.ins.length-40);}
function step(S,t){if(t%2)return;S.cyc++;fetchOne(S);S.ins.forEach(function(x){if(!x.sq&&x.com===S.cyc)S.tc++;});}
function stageAt(x,cc){if(x.sq&&cc>=x.sq)return cc===x.sq?'X':null;if(cc===x.f)return 'F';if(cc===x.f+1)return 'D';if(cc<x.f)return null;if(cc<x.iss)return 'w';if(cc<x.end)return 'E';if(cc===x.wb)return 'W';if(cc<x.com)return 'r';if(cc===x.com)return 'C';return null;}
function draw(c,t,S){bg(c);var cyc=S.cyc,c0=cyc-17,X0=62,CW=14;
 txt(c,'CYCLE '+cyc,4,4,INK);txt(c,'IPC '+(cyc>0?(S.tc/cyc).toFixed(2):'-'),104,4,INK);txt(c,'FLUSH '+S.flush,180,4,S.flush?RED:INK);
 var inflight=S.ins.filter(function(x){return !x.sq&&x.f<=cyc&&x.com>cyc;}).length;txt(c,'ROB',256,4,INK);for(var i=0;i<8;i++)box(c,282+i*4,4,4,8,INK,i<inflight?(inflight>7?RED:INK):PAPER);
 for(var k=0;k<18;k++){var cc=c0+k;if(cc>=0)txt(c,String(cc%10),X0+k*CW+3,20,cc===cyc?RED:MID);}
 var rows=S.ins.filter(function(x){return x.f<=cyc&&x.f>c0-6;}).slice(-9);
 rows.forEach(function(x,r){var y=32+r*17;txt(c,x.op+(x.miss?'$':'')+(x.mp?'!':''),4,y+4,x.sq?MID:(x.mp?RED:INK));
  for(var k=0;k<18;k++){var cc=c0+k;if(cc>cyc)break;var s=stageAt(x,cc),xx=X0+k*CW;if(!s)continue;
   if(s==='w')dither(c,xx+2,y+2,10,12,MID);else if(s==='r')px(c,xx+5,y+6,4,4,MID);else if(s==='X'){line(c,xx+2,y+2,xx+11,y+13,RED);line(c,xx+2,y+13,xx+11,y+2,RED);}
   else{var red=s==='E';var sq=!!x.sq;box(c,xx,y,13,16,sq?MID:INK,red?(sq?PINK:RED):PAPER);txt(c,s,xx+3,y+4,red?PAPER:(sq?MID:INK));}}});
 px(c,X0+17*CW+6,28,2,156,RED);
 txt(c,'$ CACHE MISS   ! MISPREDICT',4,190,MID);}
function onCanvas(){return false;}
function extras(S,self){return {ops:['ADD','MUL','LD','BR'].map(function(o){return {label:'+'+o,pick:function(){S.inject.push(o);self.bump();}};}),
 predLabel:S.pred?'PREDICTOR: ON':'PREDICTOR: OFF',togglePred:function(){S.pred=!S.pred;self.bump();},predBg:S.pred?'#111111':'#ffffff',predFg:S.pred?'#ffffff':'#111111',
 reset:function(){var n=initSim();for(var k in n)S[k]=n[k];self.bump();}};}

function controls(S,self){var e=extras(S,self);return [[{k:'label',t:'INJECT'}].concat(e.ops.map(function(o){return {k:'btn',t:o.label,on:o.pick};})).concat([{k:'btn',t:e.predLabel,on:e.togglePred,act:S.pred},{k:'btn',t:'RESET',on:e.reset}])];}
var hint='$ = cache miss, ! = mispredicted branch. Turn the predictor off and watch IPC fall.';
return { initSim: initSim, step: step, draw: draw, onCanvas: onCanvas, onHover: typeof onHover === 'function' ? onHover : null, onDrag: typeof onDrag === 'function' ? onDrag : null, controls: controls, hint: hint, H: typeof CH === 'function' ? CH : function () { return 200; } };
})();
SIMS[3] = (function () {
var ST=['IDLE','FETCH','EXEC','WB'];
function initSim(){return {rst:0,valid:1,mhz:100,st:0,q:0,hist:[],viol:0,glitch:0};}
function step(S,t){var clk=t%2,smp={clk:clk,rst:S.rst,valid:S.valid,st:S.st,q:S.q,x:0};
 if(clk===1){var wns=1000/S.mhz-9.58;var bad=S.glitch>0||(wns<0&&Math.random()<Math.min(0.9,-wns/1.5));if(S.glitch>0)S.glitch--;
  if(S.rst){S.st=0;S.q=0;}else if(bad){S.viol++;smp.x=1;S.q=(Math.random()*256)|0;}else{if(S.st===0){if(S.valid)S.st=1;}else if(S.st===1)S.st=2;else if(S.st===2){S.q=(S.q+1)&255;S.st=3;}else S.st=0;}
  smp.st=S.st;smp.q=S.q;}
 S.hist.push(smp);if(S.hist.length>64)S.hist.shift();}
var X0=56,SW=4;
function wave(c,y,lab,key,S){txt(c,lab,4,y+2,INK);var prev=null;S.hist.forEach(function(h,i){var v=h[key],x=X0+i*SW,yy=v?y:y+12;if(prev!==null&&prev!==v)vl(c,x,y,y+12,INK);px(c,x,yy,SW,2,key==='clk'?INK:(v?RED:INK));prev=v;});}
function bus(c,y,lab,fn,S,red,markX){txt(c,lab,4,y+3,INK);var runs=[];S.hist.forEach(function(h,i){var v=fn(h),x=markX&&h.x;var L=runs[runs.length-1];if(L&&L.v===v&&!x&&!L.x)L.n++;else runs.push({v:v,s:i,n:1,x:x});});
 runs.forEach(function(r){var x=X0+r.s*SW,w=r.n*SW;hl(c,x+2,x+w-2,y,INK);hl(c,x+2,x+w-2,y+12,INK);px(c,x,y+4,2,6,INK);if(r.x){dither(c,x+1,y+2,w,10,RED);return;}
  var lbl=w>r.v.length*8+4?r.v:(w>=8?r.v[0]:'');if(lbl)txt(c,lbl,x+(w>=12?3:1),y+3,red&&red(r.v)?RED:INK);});}
function hex(v){return (v<16?'0':'')+v.toString(16).toUpperCase();}
function draw(c,t,S){bg(c);if(!S.hist.length)return;
 wave(c,8,'CLK','clk',S);wave(c,32,'RST','rst',S);wave(c,56,'VALID','valid',S);
 bus(c,82,'STATE',function(h){return ST[h.st];},S,function(v){return v==='EXEC';});bus(c,106,'Q',function(h){return hex(h.q);},S,null,true);
 var lx=X0+(S.hist.length-1)*SW;px(c,lx,4,2,124,RED);
 ST.forEach(function(s,i){var x=4+i*80;box(c,x,140,64,20,INK,i===S.st?INK:PAPER);txt(c,s,x+6,146,i===S.st?PAPER:INK);hl(c,x+64,x+78,149,INK);px(c,x+74,146,4,8,INK);});
 txt(c,S.valid?'':'WAIT',88,130,RED);
 var T=1000/S.mhz,wns=T-9.58;txt(c,S.mhz+'MHZ  T='+T.toFixed(2)+'NS',4,170,INK);txt(c,'WNS '+(wns>=0?'+':'')+wns.toFixed(2)+'NS',4,184,wns<0?RED:INK);txt(c,'VIOLATIONS '+S.viol,170,184,S.viol?RED:INK);}
function onCanvas(){return false;}
function extras(S,self){return {rstLabel:'RST '+(S.rst?'1':'0'),toggleRst:function(){S.rst=S.rst?0:1;self.bump();},rstBg:S.rst?'#d62718':'#ffffff',rstFg:S.rst?'#ffffff':'#111111',
 validLabel:'VALID '+(S.valid?'1':'0'),toggleValid:function(){S.valid=S.valid?0:1;self.bump();},validBg:S.valid?'#111111':'#ffffff',validFg:S.valid?'#ffffff':'#111111',
 mhz:S.mhz,setMhz:function(e){S.mhz=+e.target.value;self.bump();},glitch:function(){S.glitch=1;self.bump();}};}

function controls(S,self){var e=extras(S,self);return [[{k:'btn',t:e.rstLabel,on:e.toggleRst,act:!!S.rst,danger:true},{k:'btn',t:e.validLabel,on:e.toggleValid,act:!!S.valid},{k:'btn',t:'INJECT GLITCH',on:e.glitch}],
 [{k:'range',t:'CLOCK',min:50,max:200,step:5,v:e.mhz,on:e.setMhz,out:e.mhz+' MHz'}]];}
var hint='Overclock past ~104 MHz and negative slack corrupts Q.';
return { initSim: initSim, step: step, draw: draw, onCanvas: onCanvas, onHover: typeof onHover === 'function' ? onHover : null, onDrag: typeof onDrag === 'function' ? onDrag : null, controls: controls, hint: hint, H: typeof CH === 'function' ? CH : function () { return 200; } };
})();
SIMS[2] = (function () {
// Canvas height depends on the view: the lookahead array needs more room to draw every wire.
function CH(S){return S&&S.view==='cla'?290:200;}
function initSim(){return {n:4,A:6,B:5,cin:0,t0:0,rs:true,view:'race'};}
function step(S,t){if(S.rs){S.t0=t;S.rs=false;}if(t-S.t0>(S.n===8?44:28))S.t0=t;}
function bit(v,i){return (v>>i)&1;}

// ── pixel gate sprites (12x9). Input pins sit on sprite rows 2 and 6, the output on row 4. ──
var SPR={
 AND:["XXXXXX......","X.....XX....","X.......X...","X........X..","X........X..","X........X..","X.......X...","X.....XX....","XXXXXX......"],
 OR: ["XXXXX.......",".X...XXX....","..X.....X...","..X......X..","..X.......XX","..X......X..","..X.....X...",".X...XXX....","XXXXX......."],
 XOR:["X.XXXXX.....",".X.X...XXX..","..X.X.....X.","..X.X......X","..X.X......X","..X.X......X","..X.X.....X.",".X.X...XXX..","X.XXXXX....."]};
// Where wires must end/start so they touch the sprite outline exactly.
function pinIn(type,gx,gy,k){return [type==='AND'?gx-1:gx+1, gy+(k===0?2:k===1?6:4)];}
function pinOut(type,gx,gy){return [type==='AND'?gx+10:gx+12, gy+4];}
// st: 0 = not evaluated yet, 1 = output 0, 2 = output 1
function gate(c,type,x,y,st,fresh){var s=SPR[type],col=st?INK:L1C;
 for(var r=0;r<9;r++){var row=s[r],xs=[];for(var k=0;k<12;k++)if(row[k]==='X')xs.push(k);
  var f0=type==='XOR'?(xs.length>2?xs[1]:xs[0]):xs[0],f1=xs[xs.length-1];
  if(st===2||fresh){for(var k=f0+1;k<f1;k++)if(row[k]!=='X')px(c,x+k,y+r,1,1,st===2?RED:TINT);}
  xs.forEach(function(k){px(c,x+k,y+r,1,1,col);});}}
function wcol(ready,v){return !ready?L2C:(v?RED:INK);}
function H_(c,x1,x2,y,col){px(c,Math.min(x1,x2),y,Math.abs(x2-x1)+1,1,col);}
function V_(c,x,y1,y2,col){px(c,x,Math.min(y1,y2),1,Math.abs(y2-y1)+1,col);}
function dot(c,x,y,col){px(c,x-1,y-1,3,3,col);}
function header(c,d,title){txt(c,title,4,4,INK);txt(c,'DELAY '+Math.min(d,99),252,4,RED);}

// ════ RIPPLE-CARRY ADDER, GATE LEVEL ════
// Per bit: P = A^B, G = A&B, T = P&Cin, Cout = G|T, S = P^Cin.
function rippleTiming(A,B,cin){var cr=[cin],tc=[0],P=[],G=[],T=[],tT=[],tS=[];
 for(var i=0;i<4;i++){P[i]=bit(A,i)^bit(B,i);G[i]=bit(A,i)&bit(B,i);T[i]=P[i]&cr[i];tT[i]=Math.max(1,tc[i])+1;tS[i]=Math.max(1,tc[i])+1;cr.push(G[i]|T[i]);tc.push(tT[i]+1);}
 return {cr:cr,tc:tc,P:P,G:G,T:T,tT:tT,tS:tS};}
function drawRippleGates(c,t,S){var d=Math.floor((t-S.t0)/2),A=S.A,B=S.B,R=rippleTiming(A,B,S.cin);
 header(c,d,'RIPPLE CARRY · GATES');
 for(var i=0;i<4;i++){var x=8+(3-i)*78,a=bit(A,i),b=bit(B,i),P=R.P[i],G=R.G[i],T=R.T[i],ci=R.cr[i],co=R.cr[i+1],s=P^ci;
  var gX1=[x+14,32],gA1=[x+14,44],gA2=[x+40,56],gX2=[x+40,74],gO1=[x+56,56];
  txt(c,'A'+i+'='+a,x,20,a?RED:INK);txt(c,'B'+i+'='+b,x+36,20,b?RED:INK);
  // A fans out to X1.in1 and A1.in1
  var ca=a?RED:INK,cb=b?RED:INK,p,q;
  V_(c,x+3,29,46,ca);p=pinIn('XOR',gX1[0],gX1[1],0);H_(c,x+3,p[0],p[1],ca);dot(c,x+3,p[1],ca);p=pinIn('AND',gA1[0],gA1[1],0);H_(c,x+3,p[0],p[1],ca);
  // B jogs left under its label, then fans out to X1.in2 and A1.in2
  V_(c,x+39,29,31,cb);H_(c,x+7,x+39,31,cb);V_(c,x+7,31,50,cb);p=pinIn('XOR',gX1[0],gX1[1],1);H_(c,x+7,p[0],p[1],cb);dot(c,x+7,p[1],cb);p=pinIn('AND',gA1[0],gA1[1],1);H_(c,x+7,p[0],p[1],cb);
  gate(c,'XOR',gX1[0],gX1[1],d>=1?(P?2:1):0,d===1);gate(c,'AND',gA1[0],gA1[1],d>=1?(G?2:1):0,d===1);
  // P rail (x+34) feeds A2.in1 and X2.in1
  var cp=wcol(d>=1,P);p=pinOut('XOR',gX1[0],gX1[1]);H_(c,p[0],x+34,p[1],cp);V_(c,x+34,p[1],76,cp);
  p=pinIn('AND',gA2[0],gA2[1],0);H_(c,x+34,p[0],p[1],cp);dot(c,x+34,p[1],cp);p=pinIn('XOR',gX2[0],gX2[1],0);H_(c,x+34,p[0],p[1],cp);
  // Cin rail (x+37) comes up from the carry bus at y=100, feeds A2.in2 and X2.in2
  var cc=wcol(d>=R.tc[i],ci);V_(c,x+37,62,100,cc);p=pinIn('AND',gA2[0],gA2[1],1);H_(c,x+37,p[0],p[1],cc);p=pinIn('XOR',gX2[0],gX2[1],1);H_(c,x+37,p[0],p[1],cc);dot(c,x+37,p[1],cc);
  // G -> O1.in1 (around the right of A2)
  var cg=wcol(d>=1,G);p=pinOut('AND',gA1[0],gA1[1]);q=pinIn('OR',gO1[0],gO1[1],0);H_(c,p[0],x+54,p[1],cg);V_(c,x+54,p[1],q[1],cg);H_(c,x+54,q[0],q[1],cg);
  // T -> O1.in2
  var ct=wcol(d>=R.tT[i],T);p=pinOut('AND',gA2[0],gA2[1]);q=pinIn('OR',gO1[0],gO1[1],1);H_(c,p[0],x+52,p[1],ct);V_(c,x+52,p[1],q[1],ct);H_(c,x+52,q[0],q[1],ct);
  gate(c,'AND',gA2[0],gA2[1],d>=R.tT[i]?(T?2:1):0,d===R.tT[i]);
  gate(c,'XOR',gX2[0],gX2[1],d>=R.tS[i]?(s?2:1):0,d===R.tS[i]);
  gate(c,'OR',gO1[0],gO1[1],d>=R.tc[i+1]?(co?2:1):0,d===R.tc[i+1]);
  // Cout: up (x+71) -> top bus y=16 -> left gap (x-2) -> down to y=100 -> into next column's Cin rail
  var co_=wcol(d>=R.tc[i+1],co);p=pinOut('OR',gO1[0],gO1[1]);H_(c,p[0],x+71,p[1],co_);V_(c,x+71,16,p[1],co_);
  if(i<3){H_(c,x-2,x+71,16,co_);V_(c,x-2,16,100,co_);H_(c,x-41,x-2,100,co_);}
  else{H_(c,4,x+71,16,co_);V_(c,4,16,104,co_);txt(c,'COUT',2,106,d>=R.tc[4]?(co?RED:INK):MID);}
  // S output
  var cs=wcol(d>=R.tS[i],s);p=pinOut('XOR',gX2[0],gX2[1]);H_(c,p[0],p[0]+4,p[1],cs);
  txt(c,'S'+i+'='+(d>=R.tS[i]?s:'?'),x+40,90,d>=R.tS[i]?(s?RED:INK):MID);}
 // Cin enters bit 0 from the right edge
 var c0=wcol(true,S.cin);V_(c,318,16,100,c0);H_(c,242+37,318,100,c0);txt(c,'CIN',290,106,S.cin?RED:MID);
 var done=d>=R.tc[4];txt(c,done?'= '+((A+B+S.cin)&15)+(R.cr[4]?' +COUT':''):'= ?',4,130,INK);
 txt(c,done?'DONE: '+R.tc[4]+' GATE DELAYS':'CARRY RIPPLES RIGHT TO LEFT',4,146,done?INK:MID);
 legend(c,4,170);}

// ════ CARRY-LOOKAHEAD, GATE LEVEL (sum-of-products array) ════
// C_j = G_{j-1} + sum over k of (G_{k-1} or C0) * P_k ... P_{j-1};  S_i = P_i ^ C_i
var SIG=['P3','G3','P2','G2','P1','G1','P0','G0','C0'];
function sigX(n){return 14+18*SIG.indexOf(n);}
function claModel(A,B,cin){var P=[],G=[];for(var i=0;i<4;i++){P[i]=bit(A,i)^bit(B,i);G[i]=bit(A,i)&bit(B,i);}
 var val={C0:cin};for(var i=0;i<4;i++){val['P'+i]=P[i];val['G'+i]=G[i];}
 var groups=[],y=38,C=[cin];
 for(var j=1;j<=4;j++){var rows=[{kind:'G',sigs:['G'+(j-1)],y:y}];y+=10;
  for(var k=j-1;k>=0;k--){var sg=[];for(var m=j-1;m>=k;m--)sg.push('P'+m);sg.push(k===0?'C0':'G'+(k-1));rows.push({kind:'T',sigs:sg,y:y});y+=10;}
  rows.forEach(function(r){r.v=r.sigs.reduce(function(a,n){return a&val[n];},1);});
  var cj=rows.reduce(function(a,r){return a|r.v;},0);C.push(cj);groups.push({j:j,rows:rows,top:rows[0].y-3,bot:rows[rows.length-1].y+3,v:cj});y+=12;}
 return {P:P,G:G,C:C,val:val,groups:groups};}
function tallOR(c,gx,top,bot,st,fresh){var mid=Math.round((top+bot)/2),col=st?INK:L1C,w=14;
 for(var y=top;y<=bot;y++){var u=Math.abs(y-mid)/Math.max(1,(bot-top)/2),xr=gx+Math.round(w-(w-5)*u*u);
  if(st===2||fresh)px(c,gx+3,y,Math.max(0,xr-gx-3),1,st===2?RED:TINT);px(c,gx+2,y,1,1,col);px(c,xr,y,1,1,col);}
 H_(c,gx,gx+5,top,col);H_(c,gx,gx+5,bot,col);return [gx+w+1,mid];}
function drawClaGates(c,t,S){var d=Math.floor((t-S.t0)/2),M=claModel(S.A,S.B,S.cin),val=M.val;
 header(c,d,'CARRY LOOKAHEAD · GATES');
 var ready=function(n){return n==='C0'?true:d>=1;};
 // each signal line runs down only as far as its last connection
 var last={};M.groups.forEach(function(g){g.rows.forEach(function(r){r.sigs.forEach(function(n){last[n]=Math.max(last[n]||0,r.y);});});});
 var SY=[228,240,252,264];for(var i=0;i<4;i++){last['P'+i]=Math.max(last['P'+i]||0,SY[i]-2);}last.C0=Math.max(last.C0,SY[0]+2);
 SIG.forEach(function(n){var x=sigX(n),v=val[n],col=wcol(ready(n),v);txt(c,n,x-7,18,ready(n)&&v?RED:(ready(n)?INK:MID));V_(c,x,28,last[n],col);});
 var lanes={1:224,2:220,3:216,4:212};
 M.groups.forEach(function(g){
  g.rows.forEach(function(r){var left=Math.min.apply(null,r.sigs.map(sigX));
   if(r.kind==='T'){var cl=wcol(d>=2,r.v);H_(c,left,175,r.y,cl);gate(c,'AND',176,r.y-4,d>=2?(r.v?2:1):0,d===2);H_(c,186,193,r.y,cl);}
   else{H_(c,left,193,r.y,wcol(d>=1,r.v));}
   r.sigs.forEach(function(n){dot(c,sigX(n),r.y,wcol(ready(n),val[n]));});});
  var o=tallOR(c,191,g.top,g.bot,d>=3?(g.v?2:1):0,d===3),cc=wcol(d>=3,g.v),lx=lanes[g.j];
  H_(c,o[0],lx,o[1],cc);txt(c,'C'+g.j,194,g.bot+2,d>=3?(g.v?RED:INK):MID);
  if(g.j<4){var sy=SY[g.j]+2;V_(c,lx,o[1],sy,cc);H_(c,lx,251,sy,cc);}
  else{V_(c,lx,o[1],274,cc);H_(c,lx,lx+3,274,cc);txt(c,'COUT',lx+5,270,d>=3?(g.v?RED:INK):MID);}});
 // sums: S_i = P_i ^ C_i
 for(var i=0;i<4;i++){var y=SY[i],s=M.P[i]^M.C[i],tS=i===0?2:4,pX=sigX('P'+i),cp=wcol(d>=1,M.P[i]);
  H_(c,pX,251,y-2,cp);dot(c,pX,y-2,cp);
  if(i===0){var c0=wcol(true,S.cin);H_(c,sigX('C0'),251,y+2,c0);dot(c,sigX('C0'),y+2,c0);}
  gate(c,'XOR',250,y-4,d>=tS?(s?2:1):0,d===tS);H_(c,262,265,y,wcol(d>=tS,s));
  txt(c,'S'+i+'='+(d>=tS?s:'?'),268,y-3,d>=tS?(s?RED:INK):MID);}
 var done=d>=4;txt(c,done?'= '+((S.A+S.B+S.cin)&15)+(M.C[4]?' +COUT':''):'= ?',4,281,INK);
 txt(c,d<1?'INPUTS SETTLING':d<2?'1: P AND G':d<3?'2: ALL AND TERMS':d<4?'3: ALL CARRIES':'DONE: 4 GATE DELAYS',112,281,done?INK:RED);}

function legend(c,x,y){txt(c,'XOR',x,y,MID);gate(c,'XOR',x+26,y-1,1,false);txt(c,'AND',x+46,y,MID);gate(c,'AND',x+72,y-1,1,false);txt(c,'OR',x+90,y,MID);gate(c,'OR',x+108,y-1,1,false);
 px(c,x+128,y,8,8,RED);txt(c,'= 1',x+138,y,MID);dot(c,x+174,y+4,INK);txt(c,'JOINED',x+180,y,MID);
 txt(c,'CROSSING WITHOUT A DOT = NOT JOINED',x,y+16,MID);}

// ════ RACE (block level) ════
function drawRace(c,t,S){var n=S.n,d=Math.floor((t-S.t0)/2),cw=Math.floor(272/n),X=40;var A=S.A,B=S.B,cr=[S.cin];
 for(var i=0;i<n;i++)cr.push((bit(A,i)&bit(B,i))|((bit(A,i)^bit(B,i))&cr[i]));
 var rDone=2*n,cDone=n===8?6:4,cCar=n===8?5:3;
 txt(c,'RIPPLE',4,4,INK);txt(c,'LOOKAHEAD',4,96,INK);txt(c,'DELAY '+Math.min(d,99),236,4,RED);
 for(var i=0;i<n;i++){var x=X+(n-1-i)*cw,a=bit(A,i),b=bit(B,i);
  var cRdy=d>=2*i,sRdy=d>=2*i+2;box(c,x,18,cw-4,34,INK,PAPER);txt(c,''+a+b,x+3,22,INK);txt(c,sRdy?String((a^b)^cr[i]):'?',x+3,36,sRdy?RED:MID);
  var carryRdy=d>=2*(i+1);if(i<n-1)hl(c,x-4,x+1,32,carryRdy&&cr[i+1]?RED:(carryRdy?INK:L2C));
  if(!cRdy)dither(c,x+cw-12,22,6,26,L2C);
  var pg=d>=1;box(c,x,110,(cw-4)/2|0,16,INK,pg&&(a^b)?RED:PAPER);box(c,x+((cw-4)/2|0),110,(cw-4)/2|0,16,INK,pg&&(a&b)?INK:PAPER);
  if(cw>=30){txt(c,'P',x+4,114,pg&&(a^b)?PAPER:INK);txt(c,'G',x+((cw-4)/2|0)+4,114,pg&&(a&b)?PAPER:INK);}
  var ccR=d>=cCar;vl(c,x+cw/2-2,126,140,ccR?(cr[i]?RED:INK):L2C);
  var sR=d>=cDone;box(c,x,154,cw-4,18,INK,sR?INK:PAPER);txt(c,sR?String((a^b)^cr[i]):'?',x+4,159,sR?PAPER:MID);}
 box(c,X,138,n*cw-4,14,INK,d>=2&&d<cCar?TINT:PAPER);if(n*cw>200)txt(c,'C = G + P*C  (ALL AT ONCE)',X+6,141,d>=cCar?RED:INK);
 var mx=2*n;txt(c,'RIPPLE',4,178,INK);bar(c,58,176,100,12,Math.min(d,rDone)/mx,d>=rDone?INK:MID);txt(c,String(rDone),162,178,INK);
 txt(c,'CLA',196,178,INK);bar(c,224,176,64,12,Math.min(d,cDone)/mx,RED);txt(c,String(cDone),292,178,RED);
 txt(c,'= '+((A+B+S.cin)&((1<<n)-1))+(cr[n]?' +COUT':''),4,190,INK);txt(c,'1 STEP = 1 GATE DELAY',148,190,MID);}
function draw(c,t,S){bg(c);if(S.view==='ripple')drawRippleGates(c,t,S);else if(S.view==='cla')drawClaGates(c,t,S);else drawRace(c,t,S);}
function onCanvas(){return false;}
function extras(S,self){var mk=function(key){var out=[];for(var i=S.n-1;i>=0;i--)(function(i){var v=bit(S[key],i);out.push({label:key+i+'='+v,pick:function(){S[key]^=(1<<i);S.rs=true;self.bump();},bg:v?'#111111':'#ffffff',fg:v?'#ffffff':'#111111'});})(i);return out;};
 var setView=function(v){return function(){S.view=v;if(v!=='race'&&S.n===8){S.n=4;S.A&=15;S.B&=15;}S.rs=true;self.bump();};};
 return {abits:mk('A'),bbits:mk('B'),cinLabel:'CIN '+S.cin,toggleCin:function(){S.cin^=1;S.rs=true;self.bump();},
  widthLabel:S.n+'-BIT',toggleWidth:function(){S.n=S.n===4?8:4;if(S.n===8)S.view='race';S.A&=(1<<S.n)-1;S.B&=(1<<S.n)-1;S.rs=true;self.bump();},
  views:[['race','RACE'],['ripple','RIPPLE GATES'],['cla','CLA GATES']].map(function(v){return {label:v[1],pick:setView(v[0]),act:S.view===v[0]};}),
  sumLabel:'A='+S.A+'  B='+S.B+'  CIN='+S.cin};}

function controls(S,self){var e=extras(S,self);return [[{k:'label',t:'VIEW'}].concat(e.views.map(function(v){return {k:'btn',t:v.label,on:v.pick,act:v.act};})),
 [{k:'label',t:'A'}].concat(e.abits.map(function(b){return {k:'btn',t:b.label,on:b.pick,act:b.bg==='#111111'};})),
 [{k:'label',t:'B'}].concat(e.bbits.map(function(b){return {k:'btn',t:b.label,on:b.pick,act:b.bg==='#111111'};})),
 [{k:'btn',t:e.cinLabel,on:e.toggleCin,act:!!S.cin},{k:'btn',t:e.widthLabel,on:e.toggleWidth},{k:'label',t:e.sumLabel}]];}
var hint='Gate views light each XOR / AND / OR as its output settles, one gate delay per step. Red = 1; a dot joins wires, a plain crossing does not. In the lookahead view each row ANDs the signals it has dots on.';
return { initSim: initSim, step: step, draw: draw, onCanvas: onCanvas, onHover: typeof onHover === 'function' ? onHover : null, onDrag: typeof onDrag === 'function' ? onDrag : null, controls: controls, hint: hint, H: typeof CH === 'function' ? CH : function () { return 200; } };
})();
SIMS[1] = (function () {
var VTH=0.45,K=2.0,LAM=0.1;
function idOf(vgs,vds){var ov=vgs-VTH;if(ov<=0)return 0;if(vds<ov)return K*(ov*vds-vds*vds/2);return K/2*ov*ov*(1+LAM*(vds-ov));}
function initSim(){return {vgs:0.9,vds:0.6,sweep:false,el:[]};}
function step(S,t){if(S.sweep)S.vgs=Math.round((0.2+((t%60)/60)*1.0)*100)/100;var id=idOf(S.vgs,S.vds);if(Math.random()<Math.min(0.95,id*1.2)&&S.el.length<36)S.el.push({x:0,y:Math.random()});S.el.forEach(function(e){e.x+=0.015+S.vds*0.05;});S.el=S.el.filter(function(e){return e.x<1;});}
function draw(c,t,S){bg(c);var ov=S.vgs-VTH,on=ov>0,sat=on&&S.vds>=ov,L0=58,L1=144,Lc=L1-L0;
 dither(c,4,96,194,72,L1C);txt(c,'P-SUB',80,156,INK);
 var dep=6+S.vds*12;dither(c,L1-dep,84,dep+52,14+S.vds*8,L2C);
 box(c,4,80,L0-4,28,INK,INK);txt(c,'N+',20,90,PAPER);box(c,L1,80,54,28,INK,INK);txt(c,'N+',162,90,PAPER);
 px(c,L0,76,Lc,4,INK);box(c,L0+4,48,Lc-8,28,INK,on?RED:PAPER);txt(c,'GATE',L0+28,58,on?PAPER:INK);
 txt(c,'S',26,62,INK);txt(c,'D',168,62,INK);vl(c,30,72,80,INK);vl(c,172,72,80,INK);vl(c,L0+Lc/2,36,48,INK);txt(c,'G',L0+Lc/2-3,26,INK);
 var pinch=sat?L0+Lc*Math.max(0.55,1-(S.vds-ov)*0.6):L1;
 if(on){for(var x=L0;x<pinch;x+=2){var f=(x-L0)/Lc,h=Math.max(2,Math.round((8*(1-f*Math.min(1,S.vds/Math.max(ov,0.01))*0.8))/2)*2);dither(c,x,80,2,h,RED);}
  S.el.forEach(function(e,i){var x=L0+e.x*Lc,y=82+(e.y*4|0)*1;px(c,x,y,3,3,INK);});if(sat)txt(c,'PINCH',pinch-4,112,RED);}
 // Id-Vds graph
 var gx=208,gy=18,gw=106,gh=128,imax=idOf(1.2,1.2)*1.05;box(c,gx,gy,gw,gh,INK,PAPER);txt(c,'ID',gx+4,gy+4,MID);txt(c,'VDS',gx+gw-26,gy+gh+4,MID);
 [0.6,0.8,1.0,1.2].forEach(function(vg){var py=null;for(var k=0;k<=gw-8;k+=2){var vd=k/(gw-8)*1.2,y=gy+gh-4-idOf(vg,vd)/imax*(gh-8);px(c,gx+4+k,y,2,2,L1C);}});
 for(var k=0;k<=gw-8;k+=2){var vd=k/(gw-8)*1.2,y=gy+gh-4-idOf(S.vgs,vd)/imax*(gh-8);px(c,gx+4+k,y,2,2,RED);}
 for(var k=0;k<=gw-8;k+=6){var vd=k/(gw-8)*1.2,vg=vd+VTH;if(vg<=1.25){var y=gy+gh-4-idOf(vg,vd)/imax*(gh-8);px(c,gx+4+k,y,2,2,INK);}}
 var ox=gx+4+S.vds/1.2*(gw-8),oy=gy+gh-4-idOf(S.vgs,S.vds)/imax*(gh-8);if(t%4<3)box(c,ox-4,oy-4,9,9,INK,RED);
 var id=idOf(S.vgs,S.vds),reg=!on?'CUTOFF':(sat?'SATURATION':'LINEAR');
 txt(c,'VGS '+S.vgs.toFixed(2)+'V  VDS '+S.vds.toFixed(2)+'V',4,172,INK);txt(c,reg,4,186,on?RED:INK);txt(c,'ID '+(id*100).toFixed(0)+'UA',120,186,INK);txt(c,'VTH 0.45V',236,172,MID);}
function onCanvas(){return false;}
function extras(S,self){return {vgs:S.vgs,vds:S.vds,setVgs:function(e){S.vgs=+e.target.value;S.sweep=false;self.bump();},setVds:function(e){S.vds=+e.target.value;self.bump();},
 vgsLabel:S.vgs.toFixed(2)+' V',vdsLabel:S.vds.toFixed(2)+' V',sweepLabel:S.sweep?'SWEEP: ON':'SWEEP: OFF',toggleSweep:function(){S.sweep=!S.sweep;self.bump();},
 sweepBg:S.sweep?'#111111':'#ffffff',sweepFg:S.sweep?'#ffffff':'#111111'};}

function controls(S,self){var e=extras(S,self);return [[{k:'range',t:'VGS',min:0,max:1.2,step:0.01,v:e.vgs,on:e.setVgs,out:e.vgsLabel},{k:'range',t:'VDS',min:0,max:1.2,step:0.01,v:e.vds,on:e.setVds,out:e.vdsLabel}],
 [{k:'btn',t:e.sweepLabel,on:e.toggleSweep,act:S.sweep}]];}
var hint='Raise Vgs past 0.45 V to form the channel; raise Vds past Vgs−Vth to pinch it off.';
return { initSim: initSim, step: step, draw: draw, onCanvas: onCanvas, onHover: typeof onHover === 'function' ? onHover : null, onDrag: typeof onDrag === 'function' ? onDrag : null, controls: controls, hint: hint, H: typeof CH === 'function' ? CH : function () { return 200; } };
})();
SIMS[0] = (function () {
// Quest map: jobs and school, from USC to Intel full-time. Each stop is cleared, in progress or upcoming by today's date,
// and the hero stands where today falls on the road. Click a stop to read it; PREV / NEXT walk the road.
function CH(){return 258;}
function ym(y,m){return y*12+m-1;}
var STOPS=[
 {n:'USC VITERBI',sign:'USC',ic:'uni',x:40,y:46,s:ym(2022,8),e:ym(2027,6),when:'LOS ANGELES',role:'B.S. CECS, M.S. ECE (PDP)',d:'Computer engineering at USC, plus an M.S. in ECE through the Progressive Degree Program. The road starts here.',loot:'C++, VERILOG, VLSI'},
 {n:'MUJI USA',sign:'MUJI',ic:'shop',x:160,y:46,s:ym(2025,6),e:ym(2025,8),when:'2025',role:'TECHNOLOGY INTERN, NYC',d:'REST APIs syncing online orders with the warehouse system. Cut p95 order-sync latency by 42%.',loot:'PYTHON, POSTGRESQL, APIS'},
 {n:'CONTRACT WORK',sign:'CONTRACT',ic:'rack',x:280,y:46,s:ym(2025,12),e:ym(2026,6),when:'DEC 2025 - JUN 2026',role:'AI ENGINEER FELLOW',d:'Handshake AI and Mercor: fine-tuned LLMs for code generation and evaluated LLM-written CUDA kernels.',loot:'PYTORCH, CUDA, LLM EVALS'},
 {n:'INTEL DEV TOOLS',sign:'INTEL',ic:'wafer',x:280,y:104,s:ym(2026,6),e:ym(2026,8),when:'JUN - AUG 2026',role:'SWE INTERN, SANTA CLARA',d:'Interconnect Modeling team (PEX, EMIR): turned netlists into graph features for ML models.',loot:'EDA, QUANTUS, STARRC'},
 {n:'INTEL CPU PD',sign:'CPU PD',ic:'cpu',x:160,y:104,s:ym(2027,1),e:ym(2027,5),when:'JAN - MAY 2027',role:'PHYSICAL DESIGN INTERN',d:'Next stop on the stack: taking a CPU from netlist to layout, next to the design-automation team.',loot:'???'},
 {n:'GRADUATION',sign:'GRAD',ic:'cap',x:40,y:104,s:ym(2027,6),e:ym(2027,6),when:'2027',role:'USC VITERBI',d:'B.S. in CECS and M.S. in ECE, finished together through the Progressive Degree Program.',loot:'TWO DEGREES'},
 {n:'INTEL FULL-TIME',sign:'INTEL FT',ic:'castle',x:260,y:152,s:ym(2027,7),e:0,when:'2027',role:'DESIGN AUTOMATION+DEVOPS',d:'Building design-automation and DevOps tooling for silicon teams. New Game+ unlocked.',loot:'???'}];
var MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
// the road: every stop in order, plus the corner where it turns down to the last row
var ROAD=(function(){var p=[];STOPS.forEach(function(s,i){p.push([s.x,s.y]);if(i===5)p.push([40,152]);});return p;})();
var CUM=(function(){var d=[0];for(var i=1;i<ROAD.length;i++)d.push(d[i-1]+Math.abs(ROAD[i][0]-ROAD[i-1][0])+Math.abs(ROAD[i][1]-ROAD[i-1][1]));return d;})();
var SD=STOPS.map(function(s){for(var i=0;i<ROAD.length;i++)if(ROAD[i][0]===s.x&&ROAD[i][1]===s.y)return CUM[i];return 0;});
function at(d){d=Math.max(0,Math.min(CUM[CUM.length-1],d));for(var i=1;i<ROAD.length;i++)if(d<=CUM[i]){var f=(d-CUM[i-1])/((CUM[i]-CUM[i-1])||1);return [ROAD[i-1][0]+(ROAD[i][0]-ROAD[i-1][0])*f,ROAD[i-1][1]+(ROAD[i][1]-ROAD[i-1][1])*f];}return ROAD[ROAD.length-1];}
function nowM(){var d=new Date();return d.getFullYear()*12+d.getMonth()+(d.getDate()-1)/31;}
function status(s,m){return m<s.s?2:(s.e&&m>s.e+1)?0:1;} // 0 cleared, 1 in progress, 2 upcoming
// where today sits on the road: between the last stop started and the next, by date
function homeD(m){var i=0;while(i+1<STOPS.length&&STOPS[i+1].s<=m)i++;if(i+1>=STOPS.length)return SD[i];var f=Math.max(0,Math.min(1,(m-STOPS[i].s)/(STOPS[i+1].s-STOPS[i].s)));return SD[i]+14+f*(SD[i+1]-SD[i]-28);}
function curStop(m){var i=0;while(i+1<STOPS.length&&STOPS[i+1].s<=m)i++;return i;}
function initSim(){var m=nowM(),h=homeD(m);return {m:m,home:h,pos:h,goal:h,sel:curStop(m),hov:-1,walk:0};}
function step(S,t){S.m=nowM();S.home=homeD(S.m);var d=S.goal-S.pos;if(Math.abs(d)>0.5){S.pos+=Math.sign(d)*Math.min(Math.abs(d),8);S.walk++;}else{S.pos=S.goal;S.walk=0;}}
function wrap(s,n){var w=s.split(' '),L=[],l='';w.forEach(function(x){if((l+' '+x).trim().length>n){L.push(l);l=x;}else l=(l+' '+x).trim();});if(l)L.push(l);return L;}
function tree(c,x,y){px(c,x-1,y-6,2,2,MID);px(c,x-3,y-4,6,2,MID);px(c,x-4,y-2,8,2,MID);px(c,x-1,y,2,3,INK);}
function icon(c,k,x,y,col,acc,t){
 if(k==='uni'){px(c,x-2,y-12,5,8,col);px(c,x-1,y-14,3,2,col);px(c,x,y-16,1,2,col);px(c,x-1,y-10,1,2,PAPER);px(c,x+1,y-10,1,2,PAPER);
  px(c,x-9,y-4,19,10,col);for(var i=0;i<4;i++){var wx=i<2?x-7+i*4:x+2+(i-2)*4;px(c,wx,y-2,2,3,PAPER);px(c,wx,y-3,2,1,col);}px(c,x-1,y+1,3,5,PAPER);px(c,x-10,y+6,21,2,col);}
 else if(k==='shop'){px(c,x-9,y-9,19,2,col);for(var i=0;i<5;i++)px(c,x-8+i*4,y-7,3,4,i===2?acc:col);box(c,x-8,y-3,17,10,col,PAPER);dither(c,x-6,y-1,6,4,col);px(c,x+2,y-1,4,8,col);px(c,x+4,y+2,1,1,PAPER);}
 else if(k==='rack'){box(c,x-6,y-10,12,19,col,PAPER);for(var i=0;i<4;i++){px(c,x-4,y-7+i*4,5,2,col);px(c,x+2,y-7+i*4,2,2,(((t>>1)+i*3)%4)?col:acc);}px(c,x-6,y+9,2,2,col);px(c,x+4,y+9,2,2,col);}
 else if(k==='gpu'){px(c,x-10,y-5,20,10,col);for(var f=0;f<2;f++){var fx=x-7+f*9;px(c,fx,y-3,6,6,PAPER);var r=(t>>1)%2;px(c,fx+1+r*2,y-2,2,4,col);px(c,fx+1,y-1+r,4,2,col);}for(var i=0;i<6;i++)px(c,x-7+i*2,y+5,1,3,col);px(c,x+10,y-5,2,4,acc);}
 else if(k==='router'){box(c,x-9,y-2,18,9,col,PAPER);for(var i=0;i<4;i++)px(c,x-6+i*3,y+1,2,2,(((t>>1)+i)%3)?col:acc);px(c,x+5,y+1,2,2,col);px(c,x-6,y-10,1,8,col);px(c,x+5,y-10,1,8,col);px(c,x-8,y-12,2,1,acc);px(c,x-5,y-12,2,1,acc);px(c,x+3,y-12,2,1,acc);px(c,x+6,y-12,2,1,acc);}
 else if(k==='wafer'){for(var dy=-8;dy<=8;dy++){var w=Math.floor(Math.sqrt(72-dy*dy));if(dy===8)continue;px(c,x-w,y+dy,w*2,1,col);}for(var g=-6;g<=6;g+=4){px(c,x+g,y-7,1,14,PAPER);px(c,x-7,y+g,14,1,PAPER);}px(c,x-2,y+7,4,1,PAPER);px(c,x-1,y-1,2,2,acc);}
 else if(k==='layout'){box(c,x-9,y-9,18,18,col,PAPER);px(c,x-6,y-6,12,3,col);px(c,x-6,y+3,12,3,col);px(c,x-4,y-8,2,16,acc);px(c,x+2,y-8,2,16,acc);px(c,x-1,y-2,2,4,col);}
 else if(k==='cpu'){for(var i=0;i<4;i++){px(c,x-5+i*3,y-10,1,3,col);px(c,x-5+i*3,y+7,1,3,col);px(c,x-10,y-5+i*3,3,1,col);px(c,x+7,y-5+i*3,3,1,col);}box(c,x-7,y-7,14,14,col,PAPER);px(c,x-4,y-4,3,3,col);px(c,x+1,y-4,3,3,col);px(c,x-4,y+1,3,3,col);px(c,x+1,y+1,3,3,acc);}
 else if(k==='cap'){px(c,x-9,y-7,18,2,col);px(c,x-6,y-9,12,2,col);px(c,x-4,y-5,8,4,col);px(c,x+7,y-6,1,6,acc);px(c,x+6,y,3,2,acc);px(c,x-8,y+3,13,4,col);px(c,x-8,y+3,2,4,PAPER);px(c,x-7,y+4,1,2,col);px(c,x-2,y+3,2,4,acc);}
 else if(k==='castle'){px(c,x-11,y-5,22,12,col);for(var i=0;i<4;i++)px(c,x-11+i*6,y-8,4,3,col);px(c,x-11,y-12,6,7,col);px(c,x+5,y-12,6,7,col);px(c,x-2,y+1,4,6,PAPER);px(c,x-1,y-19,1,14,col);px(c,x,y-19,6,4,acc);}}
// a signpost with the stop's name
function sign(c,s,x,y,col){var w=s.length*8+6,lx=Math.max(1,Math.min(319-w,x-w/2));px(c,lx,y,w,11,PAPER);px(c,lx,y,w,1,col);px(c,lx,y+10,w,1,col);px(c,lx,y,1,11,col);px(c,lx+w-1,y,1,11,col);txt(c,s,lx+3,y+2,col);}
function hero(c,x,y,f){px(c,x-2,y-14,4,4,INK);px(c,x-3,y-10,6,5,RED);px(c,x-3,y-5,2,f?3:4,INK);px(c,x+1,y-5,2,f?4:3,INK);}
function draw(c,t,S){bg(c);var m=S.m,cs=curStop(m),hp=at(S.home);
 txt(c,'WORLD MAP',4,4,INK);var mm=Math.floor(m);txt(c,MON[mm%12]+' '+Math.floor(mm/12),100,4,RED);
 var done=STOPS.filter(function(s){return s.s<=m;}).length;txt(c,'QUEST '+done+'/'+STOPS.length,236,4,INK);
 // scenery
 [[12,84],[20,80],[100,82],[108,78],[218,82],[226,78],[304,84],[312,80],[304,134],[312,130],[212,136],[220,132],[296,172],[20,174],[100,174]].forEach(function(p){tree(c,p[0],p[1]);});
 // a pond with moving ripples
 px(c,92,128,44,12,SOFT);px(c,90,130,48,8,SOFT);for(var j=0;j<2;j++){var o=((t>>2)+j*3)%8;for(var x=94+o;x<132;x+=10)px(c,x,131+j*4,4,1,L1C);}
 // the road: walked part solid, the rest dashed
 var walked=S.home;for(var i=1;i<ROAD.length;i++){var a=ROAD[i-1],b=ROAD[i];
  for(var d=CUM[i-1];d<CUM[i];d+=2){var p=at(d),on=d<=walked;if(on||Math.floor(d/2)%3!==2)px(c,p[0]-2,p[1]-2,4,4,on?INK:L1C);}}
 // stops
 STOPS.forEach(function(s,i){var st=status(s,m),col=st===2?MID:INK;if(st===1&&i===cs)col=RED;
  px(c,s.x-12,s.y-12,24,24,PAPER);icon(c,s.ic,s.x,s.y,col,st===2?MID:RED,t);
  if(i===S.sel&&(t>>2)%2===0)box(c,s.x-14,s.y-14,28,28,RED);
  sign(c,s.sign,s.x,s.y+13,i===S.sel||i===S.hov?RED:st===2?MID:INK);});
 // today: a red flag where the date falls; the hero walks the road
 px(c,hp[0]+6,hp[1]-16,1,14,INK);px(c,hp[0]+7,hp[1]-16,5,3,RED);
 var hpos=at(S.pos),moving=S.walk>0;hero(c,hpos[0],hpos[1]+1-(moving?0:((t>>3)%2)),moving&&(t>>1)%2);
 if(!moving&&Math.abs(S.pos-S.home)<1){var tx=Math.max(2,Math.min(216,hpos[0]-51));box(c,tx,hpos[1]-31,102,14,INK,PAPER);txt(c,'YOU ARE HERE',tx+3,hpos[1]-28,RED);}
 // dialog box
 var it=STOPS[S.sel],st=status(it,m);
 box(c,4,180,312,74,INK,PAPER);px(c,7,183,306,1,INK);px(c,7,250,306,1,INK);
 txt(c,it.n,12,188,RED);txt(c,it.when,308-it.when.length*8,188,MID);
 var stt=['CLEARED','ACTIVE','UPCOMING'][st];txt(c,it.role,12,200,INK);txt(c,stt,308-stt.length*8,200,st===1?RED:MID);
 wrap(it.d,37).slice(0,3).forEach(function(l,j){txt(c,l,12,212+j*10,MID);});
 txt(c,'LOOT',12,242,RED);txt(c,it.loot,52,242,INK);
 if((t>>3)%2===0){px(c,302,242,6,2,RED);px(c,304,244,2,2,RED);}}
function hit(x,y){for(var i=0;i<STOPS.length;i++)if(Math.abs(x-STOPS[i].x)<=12&&Math.abs(y-STOPS[i].y)<=12)return i;return -1;}
function go(S,i){S.sel=Math.max(0,Math.min(STOPS.length-1,i));S.goal=SD[S.sel];}
function onCanvas(S,x,y){var h=hit(x,y);if(h<0)return false;go(S,h);return true;}
function onHover(S,x,y){var h=x===null?-1:hit(x,y);if(h===S.hov)return false;S.hov=h;return true;}
function extras(S,self){return {
 prev:function(){go(S,S.sel-1);self.bump();},
 next:function(){go(S,S.sel+1);self.bump();},
 here:function(){S.sel=curStop(S.m);S.goal=S.home;self.bump();},
 opts:STOPS.map(function(s,i){return {v:i,t:s.n};}),
 jump:function(e){go(S,+e.target.value);self.bump();},
 sel:S.sel};}

function controls(S,self){var e=extras(S,self);return [[{k:'btn',t:'< PREV',on:e.prev},{k:'btn',t:'NEXT >',on:e.next},{k:'btn',t:'YOU ARE HERE',on:e.here,act:Math.abs(S.goal-S.home)<1},{k:'select',t:'GO TO',v:e.sel,opts:e.opts,on:e.jump}]];}
var hint='Click a stop to read it, or walk the road with PREV and NEXT. The red flag tracks the current date, so the hero moves along on its own as the months go by.';
return { initSim: initSim, step: step, draw: draw, onCanvas: onCanvas, onHover: typeof onHover === 'function' ? onHover : null, onDrag: typeof onDrag === 'function' ? onDrag : null, controls: controls, hint: hint, H: typeof CH === 'function' ? CH : function () { return 200; } };
})();