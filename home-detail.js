/* Bostadslabbet v0.18 — original procedural furniture and home accessories.
   Coordinates are metres, local +z is the front. Geometry, not photo billboards.
   Shapes are lofted, swept or draped; low-cost collision bounds are separate. */
function homeDetailSupported(f){
 return (f.type==='sink'&&f.finish==='bodal-kitchen'&&f.w>=1&&f.d>=.45&&f.h>=.60)||(f.type==='shower'&&f.finish==='bodal-bath')||(f.type==='wardrobe'&&f.finish==='bodal-wardrobe')||['wc','basin','table','bed','sofa','rug','curtain','pendant','plant','vase','outlet','washer','dishwasher','keyboard','mouse','coat-rack','ceiling-light','book-stack'].includes(f.type)||
 (f.type==='chair'&&!/kontor|skrivbord/i.test(f.name)&&!(f.w>=.54&&f.d>=.54&&f.h>=.95));
}
function homeDetail(f,emit,bound=null){
 const {w,d,h}=f,c=f.color,pi=Math.PI,wood='#b59067',darkWood='#8c6b4c',white='#f6f3eb',steel='#a5afae',dark='#303638';
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
 const sq=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e),mix=(a,b,t)=>a+(b-a)*t;
 function shapeBound(points){if(!bound||!points.length)return;const lo=[0,1,2].map(i=>Math.min(...points.map(p=>p[i]))),hi=[0,1,2].map(i=>Math.max(...points.map(p=>p[i])));if(hi.every((v,i)=>v-lo[i]>1e-5))bound(lo,hi);}
 function face(p,col,mat='plain',normals=null){if(bound)return;const n=unit(cross(sub(p[1],p[0]),sub(p[2],p[0])));if(Math.hypot(...n)>.1)emit(p,col,n,mat,normals);}
 // Closed ellipses and superellipses with separately rounded shoulder rings.
 function ring(x,y,z,rx,rz,n=28,e=1,ripple=0){return Array.from({length:n},(_,i)=>{const a=i*2*pi/n,k=1+ripple*Math.sin(a*5+.6);return [x+rx*sq(Math.cos(a),e)*k,y,z+rz*sq(Math.sin(a),e)*k]});}
 function loft(rings,col,mat='plain',caps=true,smooth=true,collide=true){
  if(bound){if(collide)shapeBound(rings.flat());return;}
  const N=rings[0].length,K=rings.length,normal=(k,i)=>{const r=rings[k],j=(i+1)%N,l=(i+N-1)%N;return unit(cross(sub(rings[Math.min(K-1,k+1)][i],rings[Math.max(0,k-1)][i]),sub(r[j],r[l])));};
  for(let k=0;k<K-1;k++)for(let i=0;i<N;i++){const j=(i+1)%N;face([rings[k][i],rings[k+1][i],rings[k+1][j],rings[k][j]],col,mat,smooth?[normal(k,i),normal(k+1,i),normal(k+1,j),normal(k,j)]:null);}
  if(caps)for(const k of [0,K-1]){const r=rings[k],p=[0,1,2].map(j=>r.reduce((s,v)=>s+v[j],0)/N);for(let i=0;i<N;i++){const j=(i+1)%N;face(k===0?[p,r[i],r[j]]:[p,r[j],r[i]],col,mat);}}
 }
 function profile(x,z,W,D,levels,col,mat='plain',n=28,e=.50,collide=true){loft(levels.map(([y,sx,sz,dx=0,dz=0,ripple=0])=>ring(x+dx,y,z+dz,W*sx/2,D*sz/2,n,e,ripple)),col,mat,true,true,collide);}
 function block(x,y,z,W,H,D,col,mat='plain',e=.30){if(W<=0||H<=0||D<=0)return;const b=Math.min(.012,H*.18,W*.09,D*.09);profile(x+W/2,z+D/2,W,D,[[y,.97,.97],[y+b,1,1],[y+H-b,1,1],[y+H,.97,.97]],col,mat,20,e);}
 // A single counter surface with shared edges and fitted bowl cut-outs.
 function counter(W,D,Y,t,holes,col,mat){
  const quad=(x0,z0,x1,z1)=>{if(x1-x0<=1e-6||z1-z0<=1e-6)return;const p=[[x0,Y,z0],[x0,Y,z1],[x1,Y,z1],[x1,Y,z0]];face(p,col,mat);if(bound)bound([x0,Y-t,z0],[x1,Y,z1]);};
  const ordered=[...holes].sort((a,b)=>a[0]-b[0]);let last=0;
  for(const [x0,z0,x1,z1] of ordered){quad(last,0,x0,D);quad(x0,0,x1,z0);quad(x0,z1,x1,D);last=x1;
   // Wood/porcelain bridges the tiny corner gaps beneath the metal/ceramic rim.
   const cx=(x0+x1)/2,cz=(z0+z1)/2,rx=(x1-x0)/2,rz=(z1-z0)/2,N=36,inner=ring(cx,Y,cz,rx*.94,rz*.94,N,.40);
   const outer=Array.from({length:N},(_,i)=>{const a=i*2*pi/N,u=Math.cos(a),v=Math.sin(a),s=Math.max(Math.abs(u),Math.abs(v));return [cx+rx*u/s,Y,cz+rz*v/s]});
   for(let i=0;i<N;i++){const j=(i+1)%N;face([outer[i],inner[i],inner[j],outer[j]],col,mat);}
  }quad(last,0,W,D);
  const a=[[0,Y,0],[W,Y,0],[W,Y,D],[0,Y,D]],b=a.map(p=>[p[0],Y-t,p[2]]);
  for(let i=0;i<4;i++){const j=(i+1)%4;face([b[i],a[i],a[j],b[j]],col,mat);}
  // Bottom strips outside holes are not visible through the fitted bowls.
  if(!bound){const underside=[[0,Y-t,0],[W,Y-t,0],[W,Y-t,D],[0,Y-t,D]];if(!holes.length)face(underside,col,mat);}
 }
 function tube(path,radii,col,mat='plain',n=12,collide=true){
  const rings=path.map((p,i)=>{const dir=unit(sub(path[Math.min(path.length-1,i+1)],path[Math.max(0,i-1)])),ref=Math.abs(dir[1])>.9?[1,0,0]:[0,1,0],u=unit(cross(ref,dir)),v=unit(cross(dir,u)),r=radii[i];return Array.from({length:n},(_,j)=>{const a=2*pi*j/n;return p.map((x,k)=>{const v0=x+r*(u[k]*Math.cos(a)-v[k]*Math.sin(a));return k===1&&p[1]===0?0:v0;});});});
  if(bound){if(collide)for(let i=0;i<rings.length-1;i++)shapeBound(rings[i].concat(rings[i+1]));return;}loft(rings,col,mat,true,true);
 }
 function lathe(x,z,rows,col,mat='plain',n=32,caps=true){loft(rows.map(([y,r])=>ring(x,y,z,Math.max(r,.0005),Math.max(r,.0005),n)),col,mat,caps);}
 function cushion(x,z,W,D,y,H,col,e=.55){profile(x,z,W,D,[[y,.83,.80],[y+H*.11,.96,.96],[y+H*.42,1,1,0,0,.012],[y+H*.74,.97,.96,0,0,.01],[y+H*.92,.80,.79],[y+H,.32,.34]],col,'fabric',32,e);}
 // A closed cloth shell: smoothly shaded crown, thick fabric edge and underside.
 function cloth(x0,z0,W,D,yAt,col,thick){
  const nx=24,nz=20,grid=[];for(let j=0;j<=nz;j++){let v=j/nz;const row=[];for(let i=0;i<=nx;i++){const u=i/nx;row.push([x0+u*W,yAt(u,v),z0+v*D]);}grid.push(row);}
  const down=p=>[p[0],Math.max(0,p[1]-thick),p[2]];
  if(bound){shapeBound(grid.flat().flatMap(p=>[p,down(p)]));return;}
  const n=(j,i)=>unit(cross(sub(grid[Math.min(nz,j+1)][i],grid[Math.max(0,j-1)][i]),sub(grid[j][Math.min(nx,i+1)],grid[j][Math.max(0,i-1)])));
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=grid[j][i],b=grid[j+1][i],c=grid[j+1][i+1],d=grid[j][i+1];face([a,b,c,d],col,'fabric',[n(j,i),n(j+1,i),n(j+1,i+1),n(j,i+1)]);face([down(d),down(c),down(b),down(a)],col,'fabric');}
  const edge=[...grid[0],...grid.slice(1).map(r=>r[nx]),...grid[nz].slice(0,nx).reverse(),...grid.slice(1,nz).reverse().map(r=>r[0])];for(let i=0;i<edge.length;i++){const a=edge[i],b=edge[(i+1)%edge.length];face([a,down(a),down(b),b],col,'fabric');}
 }

 if(f.type==='sink'){
  // Cut-out counter and two hollow stainless bowls (not black/grey discs on a solid top).
  const ct=Math.min(.036,h*.05),rimY=h+.003,depth=Math.min(.17,h*.21),center=w*.45,span=Math.min(.78,w*.59),left=center-span/2,right=center+span/2,z0=d*.15,z1=d*.82,split=left+span*.43,bar=.035,basinZ=(z0+z1)/2;
  block(0,0,0,w,h*.085,d*.87,'#d4d0c8');block(.003,h*.085,.003,w-.006,h*.64,d*.88,c);
  block(0,h*.725,0,w,h*.22,d*.11,c);block(0,h*.725,d*.85,w,h*.22,d*.07,c);block(0,h*.085,0,.018,h-ct-h*.085,d*.924,c,'plain',.24);block(w-.018,h*.085,0,.018,h-ct-h*.085,d*.924,c,'plain',.24);
  // Four solid counter pieces leave an actual central opening; center web bridges bowls.
  const bays=[[left,split-bar/2],[split+bar/2,right]];counter(w,d,h,ct,bays.map(([a,b])=>[a,z0,b,z1]),'#a16d43','wood');
  for(const [a,b] of bays){const X=(a+b)/2,W=b-a,D=z1-z0,make=(y,s)=>ring(X,y,basinZ,W*s/2,D*s/2,36,.40);
   loft([make(h+.001,1.05),make(rimY,1.02),make(rimY,.92),make(h-.016,.90),make(h-depth+.025,.76),make(h-depth,.69)],steel,'metal',false);
   const p=make(h-depth,.69);for(let i=0;i<p.length;i++)face([[X,h-depth,basinZ],p[(i+1)%p.length],p[i]],'#a4adae','metal');
   lathe(X,basinZ,[[h-depth+.002,.029],[h-depth+.006,.031],[h-depth+.007,.023]],'#7f8a8a','metal',24);lathe(X,basinZ,[[h-depth+.009,.012],[h-depth+.011,.012]],'#394444','darkglass',16);
  }
  const n=Math.max(2,Math.round(w/.60));
  for(let i=0;i<n;i++){const X=i*w/n+.004,W=w/n-.008;if(i===n-1){for(let j=0;j<3;j++)block(X,h*(.10+j*.277),d*.927,W,h*.268,d*.070,c);}else block(X,h*.105,d*.927,W,h*.817,d*.070,c);}
  const fx=split-.02,fz=d*.07;
  lathe(fx,fz,[[h,.025],[h+.008,.026],[h+.020,.019]],steel,'metal',28);
  tube([[fx,h+.016,fz],[fx,h+.16,fz],[fx,h+.207,fz+.012],[fx,h+.231,fz+.047],[fx,h+.233,fz+.106],[fx,h+.220,fz+.143],[fx,h+.178,fz+.155]],[.013,.013,.013,.012,.012,.012,.011],steel,'metal',24);
  tube([[fx+.012,h+.04,fz],[fx+.045,h+.055,fz],[fx+.065,h+.055,fz+.018]],[.008,.007,.006],steel,'metal',14);
 }else if(f.type==='wardrobe'){
  const skin=Math.min(.026,d*.07,w*.025),n=Math.max(2,Math.round(w/.85));
  block(0,0,0,w,h,d*.90,c,'plain',.22);
  for(let i=0;i<n;i++){const W=w/n-.005,X=i*w/n+.0025,Z=d*.905+(i%2)*skin*.50;
   block(X,h*.017,Z,W,h*.970,skin,c,'plain',.20);
   const cx=X+W*(i%2?.13:.87),y=h*.49; tube([[cx,y-.085,Z+skin-.002],[cx,y-.085,Z+skin+.016],[cx,y+.085,Z+skin+.016],[cx,y+.085,Z+skin-.002]],[.006,.006,.006,.006],steel,'metal',16);
  }
  block(.002,.003,d*.91,w-.004,h*.012,.025,'#bfc1ba','metal',.20);
 }else if(f.type==='wc'){
  const bowlY=h*.50,closed=f.finish==='bodal-bath',cx=w/2,cz=d*.61;
  // Glazed porcelain pedestal tapers out into an oval bowl.
  profile(cx,cz,w*.91,d*.72,[[0,.54,.50,0,-d*.03],[h*.045,.63,.54,0,-d*.03],[h*.14,.55,.52],[h*.28,.69,.66],[h*.40,.94,.94],[bowlY,1,1]],white,'ceramic',40,.88);
  profile(cx,d*.15,w*.91,d*.29,[[h*.29,.83,.88],[h*.38,1,1],[h*.78,1,1],[h*.94,.91,.94],[h*.985,.76,.80],[h,.61,.68]],white,'ceramic',36,.51);
  profile(cx,cz,w*.94,d*.71,[[bowlY+.002,.96,.96],[bowlY+.009,1,1],[bowlY+.026,.98,.98],[bowlY+.033,.91,.92]],'#f3f1e9','ceramic',40,.88);
  // Photo reference has the lid closed; other models get the same closed, clean design.
  profile(cx,cz,w*.92,d*.69,[[bowlY+.035,.95,.94],[bowlY+.046,1,1],[bowlY+.060,.96,.96],[bowlY+.068,.83,.85]],'#faf8f2','ceramic',40,.88);
  lathe(cx,d*.15,[[h+.001,.021],[h+.004,.024],[h+.008,.022]],steel,'metal',28);
 }else if(f.type==='basin'){
  const depth=Math.min(.115,h*.15),rim=h,cutW=w*.79,cutD=d*.70,x0=(w-cutW)/2,z0=d*.18,z1=z0+cutD,X=w/2,Z=(z0+z1)/2;
  block(.009,h*.09,.009,w-.018,h-depth-h*.09-.012,d*.90,c,'wood',.25);
  block(.009,h-depth,.008,w-.018,depth*.72,d*.13,c,'wood',.25);
  for(let i=0;i<2;i++){const y=h*(.12+i*.345);block(.012,y,d*.923,w-.024,h*.335,d*.074,c,'wood',.25);
   tube([[w*.21,y+h*.26,d*.994],[w*.21,y+h*.26,d+.020],[w*.79,y+h*.26,d+.020],[w*.79,y+h*.26,d*.994]],[.007,.007,.007,.007],steel,'metal',14);}
  counter(w,d,h,.065,[[x0,z0,w-x0,z1]],white,'ceramic');
  const make=(y,t)=>ring(X,y,Z,cutW*t/2,cutD*t/2,36,.40);
  loft([make(rim+.001,1.035),make(rim+.003,1),make(rim-.008,.91),make(rim-depth+.035,.72),make(rim-depth,.53)],white,'ceramic',false);
  const rr=make(rim-depth,.53);for(let i=0;i<rr.length;i++)face([[X,rim-depth,Z],rr[(i+1)%rr.length],rr[i]],white,'ceramic');
  lathe(X,Z,[[rim-depth+.001,.017],[rim-depth+.004,.019],[rim-depth+.007,.012]],steel,'metal',24);lathe(X,Z,[[rim-depth+.008,.008],[rim-depth+.010,.008]],dark,'darkglass',16);
  lathe(X,d*.073,[[h,.025],[h+.007,.025],[h+.024,.017]],steel,'metal',24);
  tube([[X,h+.019,d*.073],[X,h+.115,d*.073],[X,h+.14,d*.115],[X,h+.137,d*.235],[X,h+.115,d*.27]],[.016,.016,.014,.013,.012],steel,'metal',20);
  tube([[X+.009,h+.085,d*.074],[X+.05,h+.085,d*.105]],[.007,.007],steel,'metal',12);
 }else if(f.type==='shower'){
  // Arc matches the separately rendered transparent panel. No raised tray.
  const path=Array.from({length:25},(_,i)=>{const a=i*pi/48;return [w*Math.cos(a),.011,d*(1-Math.sin(a))];});
  tube(path,path.map(()=>.009),steel,'metal',10);
  for(const a of [0,pi/4,pi/2]){const x=w*Math.cos(a),z=d*(1-Math.sin(a));tube([[x,.015,z],[x,h-.008,z]],[.010,.010],steel,'metal',14);}
  const x=w*.035,z=d*.43; tube([[x,h*.36,z],[x,h*.91,z]],[.010,.010],steel,'metal',16);
  for(const y of [h*.38,h*.88])tube([[.001,y,z],[x,y,z]],[.014,.014],steel,'metal',16);
  tube([[x,h*.455,z-d*.085],[x+.032,h*.455,z-d*.085],[x+.032,h*.455,z+d*.085]],[.022,.021,.021],steel,'metal',16);
  // The hand shower's hose hangs with a gravity-like arc, not a rigid straight bar.
  const hose=[[x+.029,h*.44,z+.060],[x+.055,h*.27,z+.070],[x+.074,h*.17,z+.097],[x+.08,h*.15,z+.155],[x+.073,h*.19,z+.195],[x+.05,h*.48,z+.145],[x+.035,h*.75,z+.07],[x+.025,h*.83,z+.025]];
  tube(hose,hose.map(()=>.0055),'#a6adac','metal',12);
  tube([[x+.025,h*.81,z+.025],[x+.047,h*.89,z],[x+.082,h*.925,z-.018]],[.011,.012,.022],steel,'metal',24);
  const a=pi*.27,xx=w*Math.cos(a),zz=d*(1-Math.sin(a));tube([[xx,h*.43,zz],[xx+.012,h*.43,zz+.012],[xx+.012,h*.51,zz+.012],[xx,h*.51,zz]],[.008,.008,.008,.008],steel,'metal',12);
  lathe(w*.35,d*.35,[[.001,.039],[.004,.041],[.006,.038]],'#8e9896','metal',32);for(let i=0;i<6;i++)tube([[w*.35-.025,.006,d*.35-.02+i*.008],[w*.35+.025,.006,d*.35-.02+i*.008]],[.0014,.0014],dark,'plain',8);
 }else if(f.type==='table'){
  const t=Math.min(.034,h*.08),legR=Math.min(.032,w*.055,d*.07);
  profile(w/2,d/2,w,d,[[h-t,.96,.94],[h-t*.72,1,1],[h-t*.20,1,1],[h,.987,.98]],c,'wood',40,.32);
  // Recessed aprons and genuinely tapered, outward-splayed turned legs.
  const y=h-t-.09;
  for(const z of [d*.135,d*.865])block(w*.13,y,z-.015,w*.74,.085,.03,wood,'wood');
  for(const x of [w*.135,w*.865])block(x-.015,y,d*.135,.03,.085,d*.73,wood,'wood');
  for(const ix of [-1,1])for(const iz of [-1,1]){const x=w/2+ix*w*.36,z=d/2+iz*d*.34; tube([[x+ix*w*.045,0,z+iz*d*.045],[x+ix*w*.034,h*.18,z+iz*d*.034],[x,h-t-.045,z],[x,h-t,z]],[legR*.55,legR*.64,legR,legR],wood,'wood',16);}
 }else if(f.type==='chair'){
  const sh=h*.53,seatH=Math.min(.075,h*.09),r=Math.min(.022,w*.054,d*.055);
  // Steam-bent rear uprights and front legs: a real continuous path.
  for(const i of [-1,1]){const x=w/2+i*w*.33;
   tube([[w/2+i*w*.39,0,d*.84],[x,sh*.42,d*.79],[x,sh-seatH*.58,d*.75]],[r*.67,r*.82,r],wood,'wood',14);
   tube([[w/2+i*w*.41,0,d*.08],[x,sh*.52,d*.19],[x,sh,d*.23],[w/2+i*w*.33,h*.75,d*.16],[w/2+i*w*.33,h*.865,d*.135]],[r*.66,r*.87,r,r*.87,r*.70],wood,'wood',16);
   tube([[x,sh*.72,d*.24],[x,sh*.72,d*.76]],[r*.60,r*.60],darkWood,'wood',10);
  }
  profile(w/2,d*.53,w*.89,d*.78,[[sh-seatH*.82,.93,.91],[sh-seatH*.55,1,1],[sh-seatH*.24,1,1]],wood,'wood',32,.45);
  cushion(w/2,d*.54,w*.89,d*.77,sh-seatH*.31,seatH*.65,c,.48);
  // Sculpted curved back with a thicker centre and softened edges.
  const levels=[[h*.70,.60,.63,d*.025],[h*.735,.88,.92,d*.018],[h*.80,1,1,0],[h*.89,.995,1,-d*.020],[h*.955,.91,.94,-d*.032],[h*.989,.67,.67,-d*.034],[h,.27,.32,-d*.034]];
  loft(levels.map(([Y,S,T,Z])=>ring(w/2,Y,d*.12+Z,w*.455*S,d*.102*T,40,.64).map(p=>[p[0],p[1],p[2]+d*.105*Math.pow((p[0]-w/2)/(w*.5),2)])),c,'fabric',true,true);
 }else if(f.type==='bed'){
  const frame=h*.31,foot=Math.min(.13,h*.23),matY=frame+.035,matt=h-matY,headH=h+Math.min(.43,h*.77);
  for(const x of [w*.10,w*.90])for(const z of [d*.075,d*.925])tube([[x,0,z],[x,foot+.02,z]],[Math.min(.022,w*.05,d*.04),Math.min(.028,w*.065,d*.05)],darkWood,'wood',14);
  block(0,foot,0,w,frame-foot,d,wood,'wood',.36);block(w*.025,frame,d*.025,w*.95,.04,d*.95,'#d7c6ae','fabric');
  profile(w/2,d/2,w*.94,d*.94,[[matY,.95,.95],[matY+matt*.13,1,1],[h-.025,1,1],[h,.92,.94]],'#f7f3e9','fabric',36,.34);
  profile(w/2,d*.037,w*.98,d*.074,[[foot,.90,.93],[foot+.035,1,1],[headH-.025,1,1],[headH,.93,.91]],wood,'wood',32,.25);
  // Pillows vary slightly, with a second layer and a softly crowned duvet.
  const count=w>=1.15?2:1,pw=w*.83/count;
  for(let i=0;i<count;i++){const x=w*.5+(i-(count-1)/2)*pw; cushion(x,d*.145,pw*.96,d*.225,h-.007,.125,white,.49);cushion(x,d*.235,pw*.80,d*.15,h+.039,.095,i%2?'#b8b2a1':'#d2c8b7',.60);}
  const width=w*.998,length=d*.69,clothStart=d*.30,clothX=(w-width)/2;
  const quiltY=(u,v)=>{const side=Math.pow(Math.abs(2*u-1),12),end=Math.pow(v,16);return h+.045+.010*Math.sin(u*7*pi+v*2)+.005*Math.sin(u*14*pi-v*5)-Math.min(.18,h*.27)*Math.max(side,end);};
  cloth(clothX,clothStart,width,length,quiltY,c,Math.min(.044,h*.09));
  // Throw follows the duvet surface exactly; small additional fabric folds only.
  const a=.62,b=.91;cloth(clothX+.006,clothStart+length*a,width-.012,length*(b-a),(u,v)=>quiltY((.006+u*(width-.012))/width,a+(b-a)*v)+.010+.0025*Math.sin(u*18*pi+v*1.3),'#a39d92',.008);
 }else if(f.type==='sofa'){
  const foot=h*.10,base=h*.32,seat=h*.18,arm=w*.095,back=d*.25,n=w>2.05?3:2,cw=(w-2*arm)/n;
  for(const x of [w*.08,w*.92])for(const z of [d*.10,d*.90])tube([[x,0,z],[x,foot+.025,z]],[.018,.027],darkWood,'wood',12);
  profile(w/2,d/2,w,d,[[foot,.94,.94],[foot+.04,1,1],[base-.02,1,1],[base,.94,.95]],c,'fabric',32,.38);
  profile(w/2,back*.48,w,d*.24,[[base,.95,.92],[h*.65,1,1],[h*.91,1,.95],[h,.91,.80]],c,'fabric',32,.40);
  for(const x of [arm/2,w-arm/2])profile(x,d*.57,arm,d*.84,[[base-.03,.91,.92],[base+.035,1,1],[h*.59,1,1],[h*.68,.98,.98],[h*.73,.82,.91],[h*.76,.49,.65]],c,'fabric',32,.56);
  for(let i=0;i<n;i++){const x=arm+(i+.5)*cw;cushion(x,d*.61,cw*.974,d*.71,base-.009,seat,c,.37);profile(x,d*.22,cw*.97,d*.30,[[base+seat*.60,.66,.69,0,d*.058],[base+seat,.94,.94,0,d*.044],[h*.72,1,1,0,d*.012],[h*.88,.97,.99,0,-d*.010],[h*.95,.80,.83,0,-d*.023],[h*.975,.42,.49,0,-d*.025]],i%2?c:'#c9c4b8','fabric',36,.60);}
  profile(arm+cw*.27,d*.39,cw*.47,d*.25,[[base+seat-.012,.61,.52],[base+seat+h*.035,.91,.91],[base+seat+h*.17,1,1,0,-d*.03],[base+seat+h*.28,.83,.82,0,-d*.064],[base+seat+h*.31,.40,.45,0,-d*.073]],'#a4aa91','fabric',28,.64);
 }else if(f.type==='rug'){
  profile(w/2,d/2,w,d,[[0,.99,.99],[h*.4,1,1],[h,1,1]],c,'fabric',40,.32,false);
  profile(w/2,d/2,w*.95,d*.94,[[h+.0004,.98,.98],[h+.001,1,1]],'#e3daca','fabric',40,.32,false);
 }else if(f.type==='curtain'){
  const n=48,k=15,amp=d*.36;const grid=[];
  for(let j=0;j<=k;j++){const v=j/k,row=[];for(let i=0;i<=n;i++){const u=i/n,fold=Math.cos(u*pi*14+.3),x=w*(.045+.91*u)+Math.sin(v*pi)*Math.sin(u*2*pi)*w*.028,z=d*.52+amp*fold*(.70+.30*v)+d*.05*Math.sin(v*pi*2+u*6);row.push([x,h*(.04+.91*v)+Math.sin(u*7*pi)*.006,z]);}grid.push(row);}
  if(bound){shapeBound(grid.flat());return;}for(let j=0;j<k;j++)for(let i=0;i<n;i++){const a=grid[j][i],b=grid[j][i+1],c=grid[j+1][i+1],d=grid[j+1][i];face([a,b,c,d],f.color,'fabric-sheet');}
  tube([[.015,h-.012,d*.4],[w-.015,h-.012,d*.4]],[.008,.008],steel,'metal');
 }else if(f.type==='pendant'){
  const R=Math.min(w,d)*.49,b=h*.045,t=h*.62;
  // Open shade with return lip and ivory interior. No opaque bottom cylinder.
  const rings=[[b,R],[b+.012,R],[t,R*.62],[t+.014,R*.61],[t+.014,R*.58],[t,R*.58],[b+.015,R*.965],[b,R*.965]].map(([y,r])=>ring(w/2,y,d/2,r,r,40));
  loft(rings.concat([rings[0]]),c,'fabric',false);lathe(w/2,d/2,[[b+.07,R*.24],[b+.10,R*.28],[b+.125,R*.21]],'#fff8da','ceramic',24);
  tube([[w/2,t,d/2],[w/2,h-.02,d/2]],[.005,.004],'#d2d0c6','plain',8);
  lathe(w/2,d/2,[[h-.025,.045],[h-.009,.048],[h,.043]],white,'plain',24);
 }else if(f.type==='plant'){
  const R=Math.min(w,d)*.33,pot=h*.27;lathe(w/2,d/2,[[0,R*.73],[pot*.05,R*.78],[pot*.91,R],[pot,R],[pot,R*.9],[pot*.90,R*.9]],c,'ceramic',32,false);
  lathe(w/2,d/2,[[pot*.92,R*.88],[pot*.94,R*.88]],'#5c4938','plain',24);
  const x=w/2,z=d/2; tube([[x,pot*.94,z],[x-.025,h*.52,z+.014],[x+.015,h*.92,z]],[.014,.011,.006],'#735b40','wood',12);
  for(let j=0;j<18;j++){const a=j*2.399963,cy=h*(.34+.56*j/18),R0=Math.min(w,d),reach=R0*(.14+.055*Math.sin(j*1.7)),L=R0*(.28+.055*Math.cos(j)),cx=x+Math.cos(a)*reach,cz=z+Math.sin(a)*reach;
   const start=[cx,cy+L*.22,cz];tube([[x,cy,z],start],[.0035,.0026],'#61783e','leaf',8);
   const p=[],N=16,K=8,clip=(v,k)=>Math.max(.001,Math.min(k-.001,v));
   for(let i=0;i<=N;i++){const u=i/N,t=Math.pow(Math.sin(pi*u),.72)*(1-.17*u),wid=R0*.18*t,row=[];
    const X=cx+Math.cos(a)*L*u,Z=cz+Math.sin(a)*L*u,Y=Math.min(h-.003,cy+L*(.22+.66*u-.48*u*u));
    for(let k=0;k<=K;k++){const v=2*k/K-1,off=wid*v;row.push([clip(X-Math.sin(a)*off,w),Y+.013*t*(1-v*v)-.028*t*v*v+.006*t*v*Math.sin(j),clip(Z+Math.cos(a)*off,d)]);}p.push(row);}
   if(bound){shapeBound(p.flat());continue;}
   const col=['#466e3a','#527c3e','#355b34','#719050'][j%4];
   const norm=(i,k)=>unit(cross(sub(p[Math.min(N,i+1)][k],p[Math.max(0,i-1)][k]),sub(p[i][Math.min(K,k+1)],p[i][Math.max(0,k-1)])));
   for(let i=0;i<N;i++)for(let k=0;k<K;k++){const a=p[i][k],b=p[i+1][k],c=p[i+1][k+1],d=p[i][k+1];face([a,b,c,d],col,'leaf',[norm(i,k),norm(i+1,k),norm(i+1,k+1),norm(i,k+1)]);}
  }

 }else if(f.type==='vase'){
  const filled=f.finish==='vase-branches',H=filled?h*.51:h,R=Math.min(w,d)*(filled?.269:.48);
  lathe(w/2,d/2,[[0,R*.69],[H*.055,R*.81],[H*.18,R*.98],[H*.42,R],[H*.68,R*.75],[H*.82,R*.39],[H*.96,R*.33],[H,R*.39],[H,R*.29],[H*.91,R*.27],[H*.78,R*.28],[H*.10,R*.62]],c,'ceramic',40,false);
  // Airy eucalyptus-style sprigs; vase body retains its original 14 x 22 cm proportions.
  if(filled){const X=w/2,Z=d/2,S=Math.min(w,d);
   for(let j=0;j<5;j++){const a=j*2*pi/5+.28,reach=S*(.17+.035*(j%3)),top=h*(.85+.025*j),root=[X+Math.cos(a)*R*.09,H*.61,Z+Math.sin(a)*R*.09];
    const neck=[X+Math.cos(a)*R*.13,H*.99,Z+Math.sin(a)*R*.13],mid=[X+Math.cos(a)*reach*.46,H+(top-H)*.53,Z+Math.sin(a)*reach*.46],tip=[X+Math.cos(a)*reach,top,Z+Math.sin(a)*reach];
    tube([root,neck,mid,tip],[.0018,.0016,.0012,.00065],'#677c4d','leaf',7,false);
    for(let k=0;k<4;k++){const t=.17+k*.22,p=mid.map((v,i)=>t<=.53?mix(neck[i],v,t/.53):mix(v,tip[i],(t-.53)/.47)),angle=a+(k%2?1:-1)*(1.02+.18*j),L=S*(.145-.014*k),W=L*.37;
     const e=[Math.cos(angle),0,Math.sin(angle)],v=[-e[2],0,e[0]],base=[p[0],p[1],p[2]],end=[p[0]+e[0]*L,p[1]+L*.30,p[2]+e[2]*L],rows=[];
     for(let q=0;q<=8;q++){const u=q/8,bend=Math.sin(pi*u),row=[];for(let n=-1;n<=1;n++){const off=n*W*Math.pow(bend,.75);row.push([mix(base[0],end[0],u)+v[0]*off,mix(base[1],end[1],u)+L*.13*bend*(1-n*n),mix(base[2],end[2],u)+v[2]*off]);}rows.push(row);}
     if(bound){shapeBound(rows.flat());continue;}
     const col=['#7b9673','#91a889','#668568','#a4b29a'][(j+k)%4];for(let q=0;q<8;q++)for(let n=0;n<2;n++){const A=rows[q][n],B=rows[q+1][n],C=rows[q+1][n+1],D=rows[q][n+1];if(q===0)face([A,B,C],col,'leaf');else if(q===7)face([A,B,D],col,'leaf');else face([A,B,C,D],col,'leaf');}
    }
   }
  }
 }else if(f.type==='outlet'){
  block(0,0,.002,w,h,d*.70,white,'plain',.28);
  for(const y of [h*.27,h*.73]){const R=Math.min(w*.35,h*.18);tube([[w/2,y,d*.69],[w/2,y,d*.94]],[R,R], '#d4d1c7','plain',24);for(const x of [w*.38,w*.62])tube([[x,y,d*.94],[x,y,d*.98]],[.0035,.0035],'#514f49','plain',10);}
 }else if(f.type==='washer'||f.type==='dishwasher'){
  const machine=f.type==='washer';block(.005,0,.004,w-.01,h-.005,d*.91,c,'plain',.20);
  if(machine){block(w*.035,h*.81,d*.916,w*.93,h*.16,d*.078,'#ecece8');block(w*.055,h*.85,d*.995,w*.27,h*.075,.005,'#d1d1cb');block(w*.69,h*.855,d*.995,w*.24,h*.065,.006,'#283538','metal');tube([[w*.50,h*.89,d*.996],[w*.50,h*.89,d+.011]],[h*.041,h*.041],steel,'metal',28);
   const R=Math.min(w*.375,h*.29),cy=h*.46;const circ=(z,r)=>Array.from({length:48},(_,i)=>[w/2+Math.cos(i*2*pi/48)*r,cy-Math.sin(i*2*pi/48)*r,z]);
   loft([circ(d*.916,R),circ(d*.978,R),circ(d*.995,R*.91),circ(d*.995,R*.77),circ(d*.958,R*.72)],'#919d9f','metal',false);loft([circ(d*.959,R*.72),circ(d*.979,R*.70)],'#36484d','darkglass',true);
  }else{block(w*.025,h*.10,d*.916,w*.95,h*.74,d*.078,c);block(w*.025,h*.85,d*.916,w*.95,h*.13,d*.078,'#b3b8b6','metal');block(w*.19,h*.893,d*.996,w*.62,h*.032,.017,'#343c3d');}
 }else if(f.type==='keyboard'){
  block(0,0,0,w,h*.48,d,dark,'plain',.23);
  // A low-cost chamfered keycap: 12 triangles, not 160.
  function key(x,z,W,D){const y=h*.49,Y=h*.89,b=.0008;
   if(bound)return;
   const a=[[x,y,z],[x+W,y,z],[x+W,y,z+D],[x,y,z+D]],t=[[x+b,Y,z+b],[x+W-b,Y,z+b],[x+W-b,Y,z+D-b],[x+b,Y,z+D-b]];
   for(let i=0;i<4;i++){const j=(i+1)%4;face([a[i],t[i],t[j],a[j]],'#c5c7c2');}face([t[0],t[3],t[2],t[1]],'#e0e0d9');}
  for(let j=0;j<5;j++)for(let i=0;i<14;i++){if(j===4&&i>=4&&i<10)continue;const W=w/15,D=d/5.8;key(w*.034+i*W,d*.055+j*D,W*.83,D*.77);}
  key(w*.30,d*.055+4*d/5.8,w*.385,d/5.8*.77);
  if(bound)bound([0,h*.48,0],[w,h*.89,d]);
 }else if(f.type==='mouse'){
  profile(w/2,d/2,w,d,[[0,.77,.84],[h*.12,.97,.98],[h*.40,1,1],[h*.73,.89,.92,0,d*.06],[h,.39,.45,0,d*.12]],c,'plain',36,.65);tube([[w/2,h*.75,d*.18],[w/2,h*.82,d*.37]],[w*.055,w*.055],'#666c68','plain',10);
 }else if(f.type==='coat-rack'){
  block(0,h*.22,0,w,h*.78,d*.22,wood,'wood');block(0,h*.91,0,w,h*.085,d,wood,'wood');for(let i=0;i<4;i++){const x=w*(.14+i*.24);tube([[x,h*.70,d*.20],[x,h*.72,d*.64],[x,h*.80,d*.64]],[.009,.009,.009],steel,'metal',10);}
 }else if(f.type==='ceiling-light'){
  lathe(w/2,d/2,[[0,Math.min(w,d)*.37],[h*.20,Math.min(w,d)*.48],[h*.75,Math.min(w,d)*.49],[h,Math.min(w,d)*.43]],c,'ceramic',40);
 }else if(f.type==='book-stack'){
  for(let i=0;i<3;i++){const W=w*(1-i*.11),D=d*(1-i*.10),Y=h/3,X=(w-W)/2,Z=(d-D)/2,col=['#a5a998','#d4c2aa','#788b90'][i],t=Math.min(.003,Y*.12);
   block(X,i*Y,Z,W,t,D,col);block(X,i*Y+Y*.94-t,Z,W,t,D,col);block(X+.002,i*Y+t,Z+.004,W-.006,Y*.94-2*t,D-.009,'#e6e1d6');block(X,i*Y+t,Z,.007,Y*.94-2*t,D,col);
   if(!bound)for(let j=1;j<5;j++)face([[X+.009,i*Y+t+j*(Y*.94-2*t)/5,Z+D-.0048],[X+W-.007,i*Y+t+j*(Y*.94-2*t)/5,Z+D-.0048],[X+W-.007,i*Y+t+j*(Y*.94-2*t)/5+.0004,Z+D-.0048],[X+.009,i*Y+t+j*(Y*.94-2*t)/5+.0004,Z+D-.0048]],'#c4c0b5');
  }
 }
 return true;
}
