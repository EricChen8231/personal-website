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
function bg(c){px(c,0,0,W,H,PAPER);c.fillStyle=GRID;for(var x=0;x<W;x+=16)c.fillRect(x,0,1,H);for(var y=0;y<H;y+=16)c.fillRect(0,y,W,1);}
function bar(c,x,y,w,h,f,col){box(c,x,y,w,h,INK,PAPER);px(c,x+3,y+3,Math.max(0,Math.min(1,f))*(w-6),h-6,col);}

export const SIMS = {};
SIMS[7] = (function () {
// 8x8 image -> 2x2 average pool (4 quadrant means) -> 4 -> 6 -> 6 -> 3 softmax
var LX=[62,118,176,232], LN=[4,6,6,3], CLS=['CAT','DOG','BIRD'];
var IMGS={
 CAT:["X......X","XX....XX","XXXXXXXX","X.XXXX.X","XXXXXXXX","XX.XX.XX",".XXXXXX.","..XXXX.."],
 DOG:["..XXXX..",".XXXXXX.","XX.XX.XX","XXXXXXXX","XX.XX.XX","XX.XX.XX","X..XX..X","...XX..."],
 BIRD:["........",".....XX.","....XXXX","XXXXXXX.",".XXXXX..","..XXX...","...X....","........"]};
var IX=6,IY=50,PS=4;
function toGrid(rows){return rows.map(function(r){return r.split('').map(function(ch){return ch==='X'?1:0;});});}
function pool(g){var q=[0,0,0,0];for(var y=0;y<8;y++)for(var x=0;x<8;x++)q[(y<4?0:2)+(x<4?0:1)]+=g[y][x];return q.map(function(v){return v/16;});}
function inVec(g){return pool(g).map(function(v){return (v-0.5)*2;});}
function act(s){return s>0?s:0.1*s;}
function rnd(){return Math.random()*2-1;}
function nodeY(l,i){return 34+(i+0.5)*(124/LN[l]);}
function resetW(S){S.W=[];S.b=[];for(var l=0;l<3;l++){var m=[];for(var i=0;i<LN[l];i++){var r=[];for(var j=0;j<LN[l+1];j++)r.push(rnd()*Math.sqrt(3/LN[l]));m.push(r);}S.W.push(m);S.b.push(LN.slice(l+1,l+2).map(function(n){var z=[];for(var j=0;j<n;j++)z.push(0.05);return z;})[0]);}S.epoch=0;S.hist=[];evalAll(S);fwd(S);}
function fwdVec(S,x){var a=[x.slice()];for(var j=0;j<LN[0];j++)if(S.dead['0:'+j])a[0][j]=0;
 for(var l=0;l<3;l++){var nx=[];for(var j=0;j<LN[l+1];j++){var s=S.b[l][j];for(var i=0;i<LN[l];i++){if(!S.dead[l+':'+i])s+=S.W[l][i][j]*a[l][i];}nx.push(l<2?act(s):s);}if(l<2)for(var j=0;j<nx.length;j++)if(S.dead[(l+1)+':'+j])nx[j]=0;a.push(nx);}
 var o=a[3],m=Math.max.apply(null,o),e=o.map(function(v){return Math.exp(v-m);}),z=e.reduce(function(p,q){return p+q;},0);return {a:a,p:e.map(function(v){return v/z;})};}
function fwd(S){var r=fwdVec(S,inVec(S.img));S.a=r.a;S.p=r.p;}
function evalAll(S){var L=0,ok=0;CLS.forEach(function(n,k){var r=fwdVec(S,inVec(toGrid(IMGS[n])));L-=Math.log(Math.max(1e-4,r.p[k]));if(r.p.indexOf(Math.max.apply(null,r.p))===k)ok++;});S.loss=L/3;S.acc=ok;}
function trainOne(S,x,tg,lr){var r=fwdVec(S,x),a=r.a;var d3=[0,1,2].map(function(k){return (k===tg?1:0)-r.p[k];});
 var d2=[];for(var j=0;j<LN[2];j++){var s=0;for(var k=0;k<3;k++)s+=S.W[2][j][k]*d3[k];d2.push(S.dead['2:'+j]?0:(a[2][j]>0?s:0.1*s));}
 var d1=[];for(var j=0;j<LN[1];j++){var s=0;for(var k=0;k<LN[2];k++)s+=S.W[1][j][k]*d2[k];d1.push(S.dead['1:'+j]?0:(a[1][j]>0?s:0.1*s));}
 for(var i=0;i<LN[2];i++)for(var k=0;k<3;k++)S.W[2][i][k]+=lr*a[2][i]*d3[k];
 for(var i=0;i<LN[1];i++)for(var k=0;k<LN[2];k++)S.W[1][i][k]+=lr*a[1][i]*d2[k];
 for(var i=0;i<LN[0];i++)for(var k=0;k<LN[1];k++)S.W[0][i][k]+=lr*a[0][i]*d1[k];
 for(var k=0;k<3;k++)S.b[2][k]+=lr*d3[k];for(var k=0;k<LN[2];k++)S.b[1][k]+=lr*d2[k];for(var k=0;k<LN[1];k++)S.b[0][k]+=lr*d1[k];}
function initSim(){var S={inp:0,lr:4,dead:{},img:toGrid(IMGS.CAT),hist:[],epoch:0,edited:false};resetW(S);return S;}
function clampW(S){S.W.forEach(function(m){m.forEach(function(r){for(var j=0;j<r.length;j++)r[j]=Math.max(-4,Math.min(4,r[j]));});});}
function step(S,t){if(t%5!==4)return;var lr=S.lr*0.05;
 CLS.forEach(function(n,k){trainOne(S,inVec(toGrid(IMGS[n])),k,lr);});
 if(S.lr>=9){var amp=(S.lr-8)*0.9;for(var l=0;l<3;l++)for(var i=0;i<LN[l];i++)for(var j=0;j<LN[l+1];j++)S.W[l][i][j]+=rnd()*amp*(l===2?1:0.5);}
 clampW(S);evalAll(S);fwd(S);S.epoch++;S.hist.push(S.loss);if(S.hist.length>40)S.hist.shift();}
function draw(c,t,S){bg(c);if(!S.a)fwd(S);var ph=t%20,k=Math.min(3,Math.floor(ph/5)),q=(t>>1)%4,x0=pool(S.img);
 txt(c,'8x8 IMG > POOL > 4 > 6 > 6 > 3',4,4,INK);
 // image + quadrant overlay
 box(c,IX-2,IY-2,8*PS+4,8*PS+4,INK,PAPER);
 for(var y=0;y<8;y++)for(var x=0;x<8;x++)if(S.img[y][x])px(c,IX+x*PS,IY+y*PS,PS,PS,INK);
 px(c,IX+16,IY,1,32,MID);px(c,IX,IY+16,32,1,MID);
 var qx=IX+(q%2)*16,qy=IY+(q>1?16:0);box(c,qx-1,qy-1,18,18,RED);
 txt(c,'INPUT',4,36,MID);txt(c,S.edited?'EDITED':CLS[S.inp],4,88,S.edited?RED:INK);
 for(var i=0;i<4;i++){var cx=IX+(i%2)*16+8,cy=IY+(i>1?16:0)+8;dline(c,cx,cy,LX[0]-7,nodeY(0,i),i===q?RED:L2C,i===q?1:3);}
 txt(c,'Q'+(q+1)+' '+(x0[q]*100|0)+'%',4,102,RED);txt(c,'CLICK',4,128,MID);txt(c,'TO',4,138,MID);txt(c,'DRAW',4,148,MID);
 // edges + pulses
 for(var l=0;l<3;l++)for(var i=0;i<LN[l];i++)for(var j=0;j<LN[l+1];j++){if(S.dead[l+':'+i]||S.dead[(l+1)+':'+j])continue;var w=S.W[l][i][j],ax=LX[l]+7,ay=nodeY(l,i),bx=LX[l+1]-7,by=nodeY(l+1,j);
  if(Math.abs(w)>0.4)dline(c,ax,ay,bx,by,w>0?L1C:PINK,w>0?1:2);
  if(l===k){var s=Math.abs(w*S.a[l][i]);if(s>0.15){var f=(ph%5)/5,z=s>0.8?5:3;px(c,ax+(bx-ax)*f-z/2,ay+(by-ay)*f-z/2,z,z,w>0?INK:RED);}}}
 for(var l=0;l<4;l++){var mx=Math.max.apply(null,S.a[l].map(Math.abs))||1;for(var i=0;i<LN[l];i++){var x=LX[l],y=nodeY(l,i),v=Math.abs(S.a[l][i])/mx,d=S.dead[l+':'+i];box(c,x-7,y-7,14,14,INK,PAPER);
  if(d){line(c,x-4,y-4,x+3,y+3,RED);line(c,x-4,y+3,x+3,y-4,RED);}else if(v>0.66)px(c,x-4,y-4,8,8,l<=k?RED:INK);else if(v>0.2)dither(c,x-4,y-4,8,8,l<=k?RED:INK);}}
 var best=S.p.indexOf(Math.max.apply(null,S.p));
 for(var j=0;j<3;j++){var y=nodeY(3,j);txt(c,CLS[j],246,y-12,j===best?RED:INK);bar(c,246,y-2,70,10,S.p[j],j===best?RED:INK);}
 txt(c,'POOL',50,22,MID);txt(c,'HIDDEN',122,22,MID);txt(c,'SOFTMAX',246,22,MID);
 box(c,52,164,94,32,INK,PAPER);for(var i=0;i<S.hist.length;i++){var h=Math.max(2,Math.min(24,S.hist[i]*12));px(c,56+i*2,192-h,2,h,i===S.hist.length-1?RED:INK);}
 txt(c,'SEES '+CLS[best]+' '+(S.p[best]*100|0)+'%',154,166,RED);txt(c,'EPOCH '+S.epoch+' ACC '+S.acc+'/3',154,177,INK);txt(c,'LOSS '+S.loss.toFixed(3),154,188,S.lr>=9?RED:INK);}
function onCanvas(S,x,y){if(x>=IX&&x<IX+8*PS&&y>=IY&&y<IY+8*PS){var gx=Math.floor((x-IX)/PS),gy=Math.floor((y-IY)/PS);S.img[gy][gx]^=1;S.edited=true;fwd(S);return true;}
 for(var l=0;l<3;l++)for(var i=0;i<LN[l];i++){if(Math.abs(x-LX[l])<=9&&Math.abs(y-nodeY(l,i))<=9){var key=l+':'+i;S.dead[key]=!S.dead[key];fwd(S);evalAll(S);return true;}}return false;}
function extras(S,self){var nd=Object.keys(S.dead).filter(function(k){return S.dead[k];}).length;return {
 classes:CLS.map(function(n,i){return {label:n,pick:function(){S.inp=i;S.img=toGrid(IMGS[n]);S.edited=false;fwd(S);self.bump();},bg:i===S.inp&&!S.edited?'#111111':'#ffffff',fg:i===S.inp&&!S.edited?'#ffffff':'#111111'};}),
 noise:function(){for(var n=0;n<6;n++){var y=Math.random()*8|0,x=Math.random()*8|0;S.img[y][x]^=1;}S.edited=true;fwd(S);self.bump();},
 lr:S.lr,setLr:function(e){S.lr=+e.target.value;self.bump();},lrLabel:(S.lr*0.05).toFixed(2)+(S.lr>=9?' — UNSTABLE':''),
 dropout:function(){S.dead={};for(var l=0;l<3;l++)for(var i=0;i<LN[l];i++)if(Math.random()<0.25)S.dead[l+':'+i]=true;fwd(S);evalAll(S);self.bump();},
 reset:function(){S.dead={};resetW(S);self.bump();},dropped:nd};}

function controls(S,self){var e=extras(S,self);return [[{k:'label',t:'SAMPLE'}].concat(e.classes.map(function(c,i){return {k:'btn',t:c.label,on:c.pick,act:i===S.inp&&!S.edited};})).concat([{k:'btn',t:'+ NOISE',on:e.noise}]),
 [{k:'range',t:'LEARN RATE',min:1,max:10,step:1,v:e.lr,on:e.setLr,out:e.lrLabel},{k:'btn',t:'DROPOUT 25%',on:e.dropout},{k:'btn',t:'RESET',on:e.reset}]];}
var hint='It trains on all three images. Click pixels in the image to draw your own and see what it thinks; click a neuron to knock it out.';
return { initSim: initSim, step: step, draw: draw, onCanvas: onCanvas, controls: controls, hint: hint };
})();
SIMS[6] = (function () {
// Routers are shown to people as R1..R7 (index + 1).
var RT=[[28,40],[106,26],[106,118],[184,72],[262,28],[284,124],[184,160]];
var ED=[[0,1],[0,2],[1,2],[1,3],[2,3],[3,4],[3,5],[4,5],[2,6],[6,5],[1,4]];
function nm(i){return 'R'+(i+1);}
function adj(S){var a=RT.map(function(){return [];});ED.forEach(function(e){if(!S.down[e[0]]&&!S.down[e[1]]){a[e[0]].push(e[1]);a[e[1]].push(e[0]);}});return a;}
function bfs(S,s,d){if(S.down[s]||S.down[d])return null;var a=adj(S),prev={},q=[s],seen={};seen[s]=1;while(q.length){var u=q.shift();if(u===d)break;a[u].forEach(function(v){if(!seen[v]){seen[v]=1;prev[v]=u;q.push(v);}});}if(!seen[d])return null;var p=[d];while(p[0]!==s)p.unshift(prev[p[0]]);return p;}
function initSim(){return {down:{},pk:[],del:0,drop:0,hops:0,fx:[],sel:0,src:0,dst:6,msg:'',msgT:0,bg:true};}
function upList(S){return RT.map(function(r,i){return i;}).filter(function(i){return !S.down[i];});}
function say(S,m){S.msg=m;S.msgT=60;}
function spawn(S){var up=upList(S);if(up.length<2)return;var s=up[Math.random()*up.length|0],d=s;while(d===s)d=up[Math.random()*up.length|0];var p=bfs(S,s,d);if(!p){S.drop++;S.fx.push({x:RT[s][0],y:RT[s][1],t:8});return;}S.pk.push({p:p,f:0,red:Math.random()<.5,re:0,hops:0});}
function send(S){var s=S.src,d=S.dst;S.pk=S.pk.filter(function(k){return !k.mine;});
 if(s===d){say(S,nm(s)+' IS ALREADY THERE');return;}
 var p=bfs(S,s,d);if(!p){S.drop++;S.fx.push({x:RT[s][0],y:RT[s][1],t:8});say(S,nm(s)+'>'+nm(d)+': NO ROUTE · DROPPED');return;}
 S.pk.push({p:p,f:0,mine:true,re:0,hops:0,src:s,dst:d,via:p.map(nm).join('-')});say(S,'SENT '+nm(s)+'>'+nm(d)+' VIA '+p.map(nm).join('-'));}
function step(S,t){if(S.bg&&t%5===0)spawn(S);if(S.msgT>0)S.msgT--;
 S.pk.forEach(function(k){var i=Math.floor(k.f);
  if(S.down[k.p[i]]&&k.f-i<0.01){k.dead=1;S.drop++;S.fx.push({x:RT[k.p[i]][0],y:RT[k.p[i]][1],t:8});if(k.mine)say(S,'DROPPED AT '+nm(k.p[i]));return;}
  var nf=k.f+0.25;if(Math.floor(nf)>i)k.hops++;k.f=nf;i=Math.floor(k.f);
  if(i<k.p.length-1&&S.down[k.p[i+1]]){var dst=k.p[k.p.length-1],np=bfs(S,k.p[i],dst);
   if(np){k.p=np;k.f=0;k.re=6;if(k.mine)say(S,'REROUTED AT '+nm(np[0])+' VIA '+np.map(nm).join('-'));}
   else{k.dead=1;S.drop++;S.fx.push({x:RT[k.p[i]][0],y:RT[k.p[i]][1],t:8});if(k.mine)say(S,'DROPPED AT '+nm(k.p[i])+' · NO ROUTE');}}});
 S.pk=S.pk.filter(function(k){if(k.dead)return false;if(k.f>=k.p.length-1){S.del++;S.hops+=k.p.length-1;if(k.mine)say(S,'DELIVERED '+nm(k.src)+'>'+nm(k.dst)+' IN '+k.hops+' HOPS');return false;}return true;});
 S.fx.forEach(function(f){f.t--;});S.fx=S.fx.filter(function(f){return f.t>0;});}
function draw(c,t,S){bg(c);
 ED.forEach(function(e){var a=RT[e[0]],b=RT[e[1]],dn=S.down[e[0]]||S.down[e[1]];dline(c,a[0],a[1],b[0],b[1],dn?L2C:L1C,dn?3:1);});
 // your packet's remaining route
 S.pk.forEach(function(k){if(!k.mine)return;var i=Math.floor(k.f);for(var j=i;j<k.p.length-1;j++){var a=RT[k.p[j]],b=RT[k.p[j+1]];dline(c,a[0],a[1],b[0],b[1],RED,2);}});
 S.pk.forEach(function(k){var i=Math.min(Math.floor(k.f),k.p.length-2),u=k.f-i,a=RT[k.p[i]],b=RT[k.p[i+1]];var x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u;
  if(k.mine){box(c,x-6,y-6,13,13,RED,INK);txt(c,'YOU',x-12,y-18,RED);}else px(c,x-3,y-3,7,7,k.red?RED:INK);
  if(k.re>0){k.re--;box(c,x-8,y-8,17,17,RED);}});
 RT.forEach(function(r,i){var dn=S.down[i],end=i===S.src||i===S.dst;box(c,r[0]-13,r[1]-10,26,20,i===S.sel||end?RED:INK,PAPER);if(dn){dither(c,r[0]-11,r[1]-8,22,16,MID);txt(c,'X',r[0]-4,r[1]-4,RED);}else txt(c,nm(i),r[0]-7,r[1]-4,end?RED:INK);});
 S.fx.forEach(function(f){if(f.t%2)txt(c,'DROP',f.x-16,f.y-24,RED);});
 if(S.msgT>0||S.pk.some(function(k){return k.mine;})){px(c,0,0,320,12,PAPER);txt(c,S.msg,4,2,RED);}
 var s=S.sel;box(c,212,150,104,46,INK,PAPER);txt(c,nm(s)+' NEXT HOP',216,154,RED);var row=0;
 for(var d=0;d<RT.length&&row<3;d++){if(d===s)continue;if(d===(s+1)%7||d===(s+3)%7||d===(s+5)%7){var p=S.down[s]?null:bfs(S,s,d);txt(c,nm(d)+'>'+(p?nm(p[1]):'--'),216,166+row*10,p?INK:RED);row++;}}
 txt(c,'DELIVERED '+S.del,4,166,INK);txt(c,'DROPPED '+S.drop,4,178,S.drop?RED:INK);txt(c,'AVG HOPS '+(S.del?(S.hops/S.del).toFixed(1):'-'),4,190,INK);}
function onCanvas(S,x,y){for(var i=0;i<RT.length;i++){if(Math.abs(x-RT[i][0])<=14&&Math.abs(y-RT[i][1])<=11){if(S.sel===i)S.down[i]=!S.down[i];S.sel=i;return true;}}return false;}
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
var hint='Pick two routers and send a packet: its route is drawn in red. Take routers down mid-flight to force a reroute.';
return { initSim: initSim, step: step, draw: draw, onCanvas: onCanvas, controls: controls, hint: hint };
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
return { initSim: initSim, step: step, draw: draw, onCanvas: onCanvas, controls: controls, hint: hint };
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
return { initSim: initSim, step: step, draw: draw, onCanvas: onCanvas, controls: controls, hint: hint };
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
return { initSim: initSim, step: step, draw: draw, onCanvas: onCanvas, controls: controls, hint: hint };
})();
SIMS[2] = (function () {
function initSim(){return {n:4,A:6,B:5,cin:0,t0:0,rs:true,view:'race'};}
function step(S,t){if(S.rs){S.t0=t;S.rs=false;}if(t-S.t0>(S.n===8?44:28))S.t0=t;}
function bit(v,i){return (v>>i)&1;}
// ── pixel gate sprites (12x9) ──
var SPR={
 AND:["XXXXXX......","X.....XX....","X.......X...","X........X..","X........X..","X........X..","X.......X...","X.....XX....","XXXXXX......"],
 OR: ["XXXXX.......",".X...XXX....","..X.....X...","..X......X..","..X.......XX","..X......X..","..X.....X...",".X...XXX....","XXXXX......."],
 XOR:["X.XXXXX.....",".X.X...XXX..","..X.X.....X.","..X.X......X","..X.X......X","..X.X......X","..X.X.....X.",".X.X...XXX..","X.XXXXX....."]};
// state: 0 = not yet evaluated, 1 = output 0, 2 = output 1; fresh = evaluated this gate-delay
function gate(c,type,x,y,st,fresh){var s=SPR[type],col=st?INK:L1C;
 for(var r=0;r<9;r++){var row=s[r],xs=[];for(var k=0;k<12;k++)if(row[k]==='X')xs.push(k);
  var f0=type==='XOR'?(xs.length>2?xs[1]:xs[0]):xs[0],f1=xs[xs.length-1];
  if(st===2||fresh){for(var k=f0+1;k<f1;k++)if(row[k]!=='X')px(c,x+k,y+r,1,1,st===2?RED:TINT);}
  xs.forEach(function(k){px(c,x+k,y+r,1,1,col);});}}
function wcol(ready,v){return !ready?L2C:(v?RED:INK);}
function wireH(c,x1,x2,y,col){px(c,Math.min(x1,x2),y,Math.abs(x2-x1)+1,1,col);}
function wireV(c,x,y1,y2,col){px(c,x,Math.min(y1,y2),1,Math.abs(y2-y1)+1,col);}
function header(c,S,d,title,note){txt(c,title,4,4,INK);txt(c,'DELAY '+d,252,4,RED);if(note)txt(c,note,4,186,MID);}

function drawRippleGates(c,t,S){var d=Math.floor((t-S.t0)/2),A=S.A,B=S.B,cr=[S.cin],tc=[0],P=[],G=[],T=[],tT=[];
 for(var i=0;i<4;i++){P[i]=bit(A,i)^bit(B,i);G[i]=bit(A,i)&bit(B,i);T[i]=P[i]&cr[i];tT[i]=Math.max(1,tc[i])+1;cr.push(G[i]|T[i]);tc.push(tT[i]+1);}
 header(c,S,d,'RIPPLE CARRY · GATES',d>=tc[4]?'DONE: '+tc[4]+' GATE DELAYS':'carry walks bit to bit <<');
 for(var i=0;i<4;i++){var x=8+(3-i)*78,tS=Math.max(1,tc[i])+1,a=bit(A,i),b=bit(B,i);
  txt(c,'A'+i+'='+a,x,16,a?RED:INK);txt(c,'B'+i+'='+b,x+40,16,b?RED:INK);
  // input wires
  wireV(c,x+2,25,36,a?RED:INK);wireV(c,x+44,25,36,b?RED:INK);wireH(c,x+2,x+44,30,MID);
  // P, G
  gate(c,'XOR',x+4,34,d>=1?(P[i]?2:1):0,d===1);gate(c,'AND',x+40,34,d>=1?(G[i]?2:1):0,d===1);
  // P -> T and S (rail at x+1)
  var pc=wcol(d>=1,P[i]);wireH(c,x+1,x+16,38,pc);wireV(c,x+1,38,128,pc);wireH(c,x+1,x+5,72,pc);wireH(c,x+1,x+5,126,pc);
  // carry-in rail (x+8) from the carry bus at y=62
  var cc=wcol(d>=tc[i],cr[i]);wireV(c,x+8,62,128,cc);wireH(c,x+8,x+9,74,cc);wireH(c,x+8,x+9,128,cc);
  // T = P·C
  gate(c,'AND',x+4,68,d>=tT[i]?(T[i]?2:1):0,d===tT[i]);
  // G -> OR, T -> OR
  var gcol=wcol(d>=1,G[i]);wireV(c,x+50,43,98,gcol);wireH(c,x+42,x+50,98,gcol);
  var tcol=wcol(d>=tT[i],T[i]);wireH(c,x+16,x+38,72,tcol);wireV(c,x+38,72,102,tcol);wireH(c,x+38,x+42,102,tcol);
  gate(c,'OR',x+40,96,d>=tc[i+1]?(cr[i+1]?2:1):0,d===tc[i+1]);
  // carry out -> up to bus y=62 -> left to next column's rail
  var oc=wcol(d>=tc[i+1],cr[i+1]);wireH(c,x+52,x+56,100,oc);wireV(c,x+56,62,100,oc);
  var nx=i<3?(8+(3-(i+1))*78+8):2;wireH(c,nx,x+56,62,oc);
  // sum
  gate(c,'XOR',x+4,122,d>=tS?((P[i]^cr[i])?2:1):0,d===tS);var sc=wcol(d>=tS,P[i]^cr[i]);wireH(c,x+16,x+22,126,sc);
  txt(c,'S'+i+'='+(d>=tS?(P[i]^cr[i]):'?'),x+24,122,d>=tS?((P[i]^cr[i])?RED:INK):MID);}
 // C0 from the right edge
 var c0=wcol(true,S.cin);wireH(c,8+3*78+8,316,62,c0);txt(c,'CIN',284,52,S.cin?RED:MID);
 txt(c,'COUT',2,52,d>=tc[4]?(cr[4]?RED:INK):MID);
 txt(c,d>=tc[4]?'= '+((A+B+S.cin)&15)+(cr[4]?' +COUT':''):'= ?',4,150,INK);
 txt(c,'XOR',140,150,MID);gate(c,'XOR',166,149,1,false);txt(c,'AND',186,150,MID);gate(c,'AND',212,149,1,false);txt(c,'OR',232,150,MID);gate(c,'OR',252,149,1,false);
 px(c,272,150,8,8,RED);txt(c,'=1',282,150,MID);}

function drawClaGates(c,t,S){var d=Math.floor((t-S.t0)/2),A=S.A,B=S.B,P=[],G=[],C=[S.cin];
 for(var i=0;i<4;i++){P[i]=bit(A,i)^bit(B,i);G[i]=bit(A,i)&bit(B,i);}
 // C_j = G_{j-1} + Σ_k (G_{k-1} or C0) · P_k..P_{j-1}
 var terms=[];for(var j=1;j<=4;j++){var tj=[];for(var k=0;k<j;k++){var v=k===0?S.cin:G[k-1];for(var m=k;m<j;m++)v&=P[m];tj.push(v);}terms.push(tj);var cj=G[j-1];tj.forEach(function(v){cj|=v;});C.push(cj);}
 header(c,S,d,'CARRY LOOKAHEAD · GATES',d<1?'inputs settling':d<2?'t=1: every P and G at once':d<3?'t=2: every AND term at once':d<4?'t=3: every carry at once':'DONE: 4 GATE DELAYS');
 for(var i=0;i<4;i++){var x=8+(3-i)*78,a=bit(A,i),b=bit(B,i);
  txt(c,'A'+i+'='+a,x,16,a?RED:INK);txt(c,'B'+i+'='+b,x+40,16,b?RED:INK);
  gate(c,'XOR',x+4,28,d>=1?(P[i]?2:1):0,d===1);gate(c,'AND',x+40,28,d>=1?(G[i]?2:1):0,d===1);
  // P/G bus drop
  wireH(c,x+4,x+56,42,wcol(d>=1,P[i]|G[i]));}
 // lookahead block: group for C_j under column j-1
 for(var j=1;j<=4;j++){var x=8+(3-(j-1))*78,tj=terms[j-1];
  wireV(c,x+30,42,48,wcol(d>=1,1));
  for(var k=0;k<j;k++)gate(c,'AND',x+4,50+k*12,d>=2?(tj[k]?2:1):0,d===2);
  for(var k=0;k<j;k++)wireH(c,x+16,x+40,54+k*12,wcol(d>=2,tj[k]));
  wireV(c,x+40,54,54+(j-1)*12,wcol(d>=2,tj.indexOf(1)>=0));
  gate(c,'OR',x+42,54+(j-1)*6,d>=3?(C[j]?2:1):0,d===3);
  txt(c,'C'+j,x+56,56+(j-1)*6,d>=3?(C[j]?RED:INK):MID);}
 // sums
 for(var i=0;i<4;i++){var x=8+(3-i)*78,tS=i===0?2:4,s=P[i]^C[i];
  wireH(c,x+4,x+70,112,wcol(d>=(i===0?0:3),C[i]));
  gate(c,'XOR',x+4,118,d>=tS?(s?2:1):0,d===tS);txt(c,'S'+i+'='+(d>=tS?s:'?'),x+20,119,d>=tS?(s?RED:INK):MID);}
 txt(c,'CIN='+S.cin,264,104,S.cin?RED:MID);
 txt(c,d>=4?'= '+((A+B+S.cin)&15)+(C[4]?' +COUT':''):'= ?',4,150,INK);
 txt(c,'RIPPLE: 9 DELAYS',156,150,MID);}

function drawRace(c,t,S){var n=S.n,d=Math.floor((t-S.t0)/2),cw=Math.floor(272/n),X=40;var A=S.A,B=S.B,cr=[S.cin];
 for(var i=0;i<n;i++)cr.push((bit(A,i)&bit(B,i))|((bit(A,i)^bit(B,i))&cr[i]));
 var rDone=2*n,cDone=n===8?6:4,cCar=n===8?5:3;
 txt(c,'RIPPLE',4,4,INK);txt(c,'LOOKAHEAD',4,96,INK);txt(c,'DELAY '+d,236,4,RED);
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
 txt(c,'= '+((A+B+S.cin)&((1<<n)-1))+(cr[n]?' +COUT':''),4,190,INK);}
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
var hint='Gate views light each XOR / AND / OR as its output settles, one gate delay per step; red means 1.';
return { initSim: initSim, step: step, draw: draw, onCanvas: onCanvas, controls: controls, hint: hint };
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
return { initSim: initSim, step: step, draw: draw, onCanvas: onCanvas, controls: controls, hint: hint };
})();