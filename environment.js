// Bostadslabbet v0.19. Original illustrative neighbourhoods in metres.
// Deterministic layout independent of renderer. No location or map data.
const PI=Math.PI, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const hash=n=>{n=Math.imul(n^n>>>16,0x45d9f3b);n=Math.imul(n^n>>>16,0x45d9f3b);return ((n^n>>>16)>>>0)/4294967296;};
const lerp=(a,b,t)=>a+(b-a)*t;
const PALETTE={grass:'#9fae80',meadow:'#92a47a',gravel:'#d1c5aa',paving:'#c5c2b7',asphalt:'#777e7e',soil:'#8d7b62',curb:'#bcb9ad'};
const FACADES=['#d7c6af','#c3c6b6','#c8ae99','#c8b7a3','#b7bcb8','#dacdbb'];
const ROOFS=['#786b60','#665f5a','#926f60','#697471'];
const LEAVES=['#668052','#759357','#557748','#849b66','#69895b','#5b7955'];
const WINDOWS=['#81999d','#9db2b6','#657d83','#b2c2bf','#7a8f92','#a9a69a'];
export function environmentLayout(width,depth,settings){
 const preset=settings.preset,ground=-clamp(Number.isFinite(settings.height)?settings.height:3,0,30)-.12;
 const sides=[{x:width/2,z:0,nx:0,nz:-1,span:width},{x:width,z:depth/2,nx:1,nz:0,span:depth},{x:width/2,z:depth,nx:0,nz:1,span:width},{x:0,z:depth/2,nx:-1,nz:0,span:depth}];
 const groups=sides.map((s,side)=>{
  const items=[],horizontal=s.nz!==0,yaw=Math.atan2(s.nx,s.nz);
  const rand=n=>hash(n+side*1009+({green:123,courtyard:587,urban:983}[preset]||0));
  const choose=(arr,n)=>arr[Math.floor(rand(n)*arr.length)];
  const range=b=>Math.max(.25,s.span/2+b-1.6);
  function add(shape,a,b,y,w,h,d,color,opts={}){
   if(!(w>0&&h>0&&d>0))return;
   const x=s.x+s.nz*a+s.nx*b,z=s.z-s.nx*a+s.nz*b;
   items.push({shape,x,y:ground+y,z,w,h,d,color,yaw:yaw+(opts.yaw||0),rx:opts.rx||0,rz:opts.rz||0,finish:opts.finish||'solid',surface:!!opts.surface,role:opts.role||'',a,b});
  }
  const box=(a,b,y,w,h,d,color,opts)=>add('box',a,b,y,w,h,d,color,opts);
  // North/south own ring corners, east/west fill the remaining strips.
  function band(inner,outer,y,finish){const w=s.span+2*(horizontal?outer:inner),d=outer-inner,b=(inner+outer)/2;box(0,b,y-.008,w,.016,d,PALETTE[finish],{surface:true,finish,role:'ground'});if(finish==='curb')box(0,b,y/2-.001,w,y-.002,d,PALETTE.curb,{role:'curb-body'});}
  function patch(a,b,y,w,d,finish,disc=false){add(disc?'disc':'box',a,b,y-.008,w,.016,d,PALETTE[finish],{surface:true,finish,role:'patch'});}
  function shadow(a,b,y,w,d){add('shadow',a,b,y+.006,w,.001,d,'#615f50',{finish:'shadow',role:'contact-shadow'});}
  function branch(a,b,y,A,B,Y,r,color){const dx=A-a,dz=B-b,dy=Y-y,L=Math.hypot(dx,dy,dz);if(L<.01)return;
   add('trunk',(a+A)/2,(b+B)/2,(y+Y)/2,r*2,L,r*2,color,{yaw:Math.atan2(dx,dz),rx:Math.atan2(Math.hypot(dx,dz),dy),role:'branch'});
  }
  function tree(a,b,h,seed,grade=0,style='broad'){
   const conifer=style==='conifer',birch=style==='birch',trunk=birch?'#c2bca8':'#85715a',r=clamp(h*.022,.075,.22);
   shadow(a+.3,b+.25,grade,h*.62,h*.48);
   add('trunk',a,b,grade+h*.30,r*2,h*.60,r*2,trunk,{role:'tree-trunk'});
   if(birch)for(let k=1;k<=3;k++)add('trunk',a,b,grade+h*(.12+k*.075),r*2.02,.045,r*2.02,'#77746b');
   if(conifer){for(let k=0;k<4;k++){const ww=h*(.51-.082*k);add('cone',a+.035*Math.sin(k*2+seed),b+.028*Math.cos(k*3+seed),grade+h*(.43+.135*k),ww,h*(.52-.055*k),ww,choose(['#526c50','#5b7655','#6a805a'],seed+k),{yaw:rand(seed+k)*PI,role:'conifer'});}return;}
   const crownW=h*(birch?.43:.60);
   for(let j=0;j<3;j++){const ang=seed*.4+j*2.094,A=a+Math.cos(ang)*crownW*.24,B=b+Math.sin(ang)*crownW*.24;branch(a,b,grade+h*.30,A,B,grade+h*.62,r*.48,trunk);}
   add('canopy',a,b,grade+h*.77,crownW*.76,h*.46,crownW*.76,choose(LEAVES,seed),{yaw:rand(seed)*PI,role:'tree-crown'});
   for(let j=0;j<5;j++){const ang=j*PI*2/5+rand(seed+1)*.7,R=crownW*(.22+.04*rand(seed+j+2)),ww=crownW*(.50+.10*rand(seed+j+20));add(j===1||j===3?'canopy':'crown',a+Math.cos(ang)*R,b+Math.sin(ang)*R,grade+h*(.64+.07*rand(seed+j+6)),ww,h*(.36+.07*rand(seed+j+18)),ww*.92,choose(LEAVES,seed+j+31),{yaw:rand(seed+j+50)*PI,role:'tree-crown'});}
  }
  function shrubs(a,b,w,seed,grade=0,flowers=false){
   shadow(a,b,grade,w,Math.min(w,.9));
   const n=Math.max(2,Math.min(6,Math.ceil(w/.6)));for(let i=0;i<n;i++){const x=a-w/2+w*(i+.5)/n,H=.35+.26*rand(seed+i);add('crown',x,b+(rand(seed+i+13)-.5)*.24,grade+H*.47,w/n*1.25,H,.65,choose(LEAVES,seed+i+19),{role:'shrub'});
    if(flowers)for(let j=0;j<2;j++)add('crown',x+(j-.5)*.16,b-.15,grade+H*.78,.10,.08,.10,choose(['#dbc8c4','#e8d9b2','#b9a2c2'],seed+i+j+77),{role:'flower'});
   }
  }
  function bench(a,b,grade=0){
   shadow(a,b,grade,1.9,.85);
   for(const x of [a-.64,a+.64]){box(x,b,grade+.22,.10,.44,.49,'#777e78');box(x,b+.24,grade+.66,.065,.51,.065,'#777e78');}
   for(let j=0;j<4;j++)box(a,b-.20+j*.115,grade+.46,1.65,.055,.10,'#a78d6a');
   for(let j=0;j<2;j++)box(a,b+.245,grade+.68+j*.14,1.65,.115,.045,'#a78d6a');
  }
  function lamp(a,b,grade=0,H=4){
   shadow(a,b,grade,.6,.6);add('trunk',a,b,grade+H/2,.095,H,.095,'#777e79',{role:'lamp'});add('trunk',a,b,grade+.21,.19,.42,.19,'#777e79');
   box(a,b-.26,grade+H-.08,.075,.085,.52,'#777e79');box(a,b-.51,grade+H-.115,.25,.13,.43,'#5b6362');box(a,b-.52,grade+H-.19,.20,.035,.32,'#eee8d5');
  }
  function building(a,b,w,h,d,seed,{grade=0,pitched=false,far=false,balconies=false}={}){
   const body=choose(FACADES,seed),trim=choose(['#dfd9cb','#e3dfd3','#bbb9af'],seed+2),roof=choose(ROOFS,seed+3),center=b+d/2;
   shadow(a+.55,center+.65,grade,w+2.2,d+2.1);
   box(a,center,grade+h/2,w,h,d,body,{finish:'facade',role:'building'});box(a,center,grade+.22,w+.06,.44,d+.06,'#9b9d92',{role:'foundation'});
   if(!far){const baseH=preset==='urban'?Math.min(2.45,h*.17):.48;
    box(a,b-.019,grade+baseH/2,w,.99*baseH,.040,choose(['#b3b0a1','#b9b5a8','#aeb1a6'],seed+15),{finish:'facade',role:'facade-base'});
    box(a,b-.045,grade+h-.13,w+.06,.14,.12,trim,{role:'cornice'});
    for(const sign of [-1,1]){box(a+sign*(w/2-.10),b-.036,grade+(h+.46)/2,.15,h-.46,.08,trim,{role:'corner-trim'});box(a+sign*(w/2+.028),center,grade+h-.13,.12,.14,d,trim,{role:'cornice'});}
   }
   if(pitched){const rise=clamp(d*.27,1.2,2.4),half=d/2+.20,angle=Math.atan2(rise,half),slant=Math.hypot(half,rise);
    add('gable',a,center,grade+h+rise/2,w,rise,d,body,{role:'gable'});
    for(const dir of [-1,1])box(a,center+dir*half/2,grade+h+rise/2+.035,w+.44,.15,slant+.06,roof,{rx:dir*angle,role:'roof'});
    box(a,center,grade+h+rise+.09,w+.45,.15,.13,roof,{role:'ridge'});if(!far)box(a+w*.22,center+.55,grade+h+rise*.78,.54,1.0,.62,'#9e8d7b',{role:'chimney'});
   }else{box(a,center,grade+h+.10,w+.24,.20,d+.24,roof,{role:'roof'});if(!far){for(const sign of [-1,1]){box(a,center+sign*(d/2-.08),grade+h+.30,w+.12,.40,.16,trim);box(a+sign*(w/2-.08),center,grade+h+.30,.16,.40,d-.16,trim);}box(a-w*.19,center+.4,grade+h+.63,1.3,1.05,1.6,'#a4a39a',{role:'roof-vent'});}}
   const cols=clamp(Math.round(w/2.5),2,7),floors=clamp(Math.round(h/2.85),2,8),storey=h/floors,step=w/cols;
   function windowAt(A,B,Y,W,H,orientation,id){
    const dx=Math.sin(orientation),dz=Math.cos(orientation);
    box(A,B,Y,W+.13,H+.13,.09,trim,{yaw:orientation,role:'window-frame'});
    box(A-dx*.057,B-dz*.057,Y,W,H,.035,choose(WINDOWS,id),{yaw:orientation,finish:'glass',role:'window'});
    if(!far){box(A-dx*.08,B-dz*.08,Y,.048,H,.035,trim,{yaw:orientation,role:'mullion'});box(A-dx*.09,B-dz*.09,Y-H/2-.075,W+.22,.085,.22,trim,{yaw:orientation,role:'sill'});}
   }
   for(let j=0;j<floors;j++)for(let i=0;i<cols;i++){
    const A=a-w/2+step*(i+.5),Y=grade+storey*(j+.53),W=Math.min(1.38,step*.56),H=Math.min(1.38,storey*.54),id=seed+17*i+53*j;
    if(j===0&&i===Math.floor(cols/2)&&!far){box(A,b-.055,grade+1.18,1.15,2.23,.12,trim,{role:'entry-frame'});box(A,b-.135,grade+1.13,.91,2.08,.055,'#798582',{role:'entry'});box(A,b-.75,grade+2.36,1.75,.12,1.45,roof,{role:'entry-canopy'});box(A,b-1.45,grade+.07,1.65,.14,.6,trim,{role:'entry-step'});}
    else windowAt(A,b-.045,Y,W,H,0,id);
    if(balconies&&j>0&&!far&&i%3===1&&j%3!==0){const bw=Math.min(2.2,step*.88),by=grade+storey*j+.10;
     box(A,b-.71,by,bw,.15,1.42,trim,{role:'balcony'});box(A,b-1.35,by+.51,bw-.10,.76,.055,'#8e9993',{role:'balcony-panel'});box(A,b-1.39,by+.98,bw,.065,.10,'#626e69');
     for(const sign of [-1,1]){box(A+sign*(bw/2-.055),b-.70,by+.55,.055,.90,1.37,'#a3aba2');box(A+sign*(bw/2-.055),b-.70,by+1.0,.07,.07,1.37,'#626e69');}
    }
   }
   if(!far){const n=Math.min(3,Math.max(1,Math.floor(d/2.6)));for(const sign of [-1,1])for(let j=0;j<floors;j++)for(let i=0;i<n;i++)windowAt(a+sign*(w/2+.045),b+d*(i+.5)/n,grade+storey*(j+.53),Math.min(1.18,d/n*.57),Math.min(1.25,storey*.49),-sign*PI/2,seed+200+i*13+j*31+sign*7);}
  }
  function row(b,n,seed,{grade=0,far=false,pitched=false,balconies=false}={}){
   const span=Math.min(range(b)*2-4,Math.max(24,s.span+(far?24:13))),step=span/n;
   for(let i=0;i<n;i++){const w=step*(.80+.05*rand(seed+i)),a=(i-(n-1)/2)*step+(rand(seed+i+40)-.5)*.65,h=far?10+rand(seed+i+3)*11:preset==='urban'?14+rand(seed+i+4)*7:9+rand(seed+i+4)*5.5,d=far?8+rand(seed+i+30)*3:7+rand(seed+i+30)*2.5;building(a,b+(i%2)*1.3,w,h,d,seed+i*89,{grade,far,pitched:pitched&&i%3!==2,balconies:balconies&&i%2===0});}
  }
  function car(a,b,seed,grade=0){
   const c=choose(['#82929a','#a49a87','#a0aaa6','#687e81','#b7b5aa','#9d7469'],seed);
   shadow(a,b,grade,4.7,2.1);box(a,b,grade+.56,4.13,.55,1.75,c,{role:'car-body'});box(a,b,grade+.78,3.98,.16,1.68,c);
   add('cabin',a-.20,b,grade+1.045,2.15,.59,1.61,'#647b80',{finish:'glass',role:'car-cabin'});box(a-.20,b,grade+1.355,1.38,.075,1.20,c);
   for(const X of [-1.32,1.32])for(const Z of [-.84,.84]){add('wheel',a+X,b+Z,grade+.30,.60,.22,.60,'#4e5452',{rx:PI/2,role:'wheel'});add('wheel',a+X,b+Z+Math.sign(Z)*.12,grade+.30,.30,.028,.30,'#a2a4a0',{rx:PI/2});}
   for(const sign of [-1,1]){box(a+2.07,b+sign*.57,grade+.63,.055,.14,.32,'#e6e2d4');box(a-2.07,b+sign*.57,grade+.62,.055,.13,.27,'#a85e56');}
  }
  function treeRow(b,n,h,seed,grade=0){
   const R=Math.min(range(b)-1.4,Math.max(8,s.span/2+5+b*.18));
   for(let i=0;i<n;i++){const a=(i-(n-1)/2)*2*R/Math.max(1,n)+(rand(seed+i)-.5)*.7,bb=b+(rand(seed+i+9)-.5)*1.6,H=h*(.80+.29*rand(seed+i+17));tree(a,bb,H,seed+i*43,grade,i%5===3?'conifer':i%4===1?'birch':'broad');}
  }
  if(preset==='green'){
   band(0,5.7,0,'grass');band(5.7,7.8,.025,'gravel');band(7.8,29,0,'meadow');band(29,70,0,'grass');
   const A=Math.min(range(4),Math.max(1.7,s.span*.34));shrubs(-A,3.6,Math.min(2.2,A),100,0,true);shrubs(A,3.8,Math.min(1.9,A),110);
   bench(0,8.35);lamp(-Math.min(range(8),5.2),8.35,0,3.2);treeRow(13,5,6.6,400);treeRow(25,4,8.5,600);row(35,2,810,{pitched:true});row(54,2,910,{far:true,pitched:true});
  }else if(preset==='courtyard'){
   band(0,2.0,.015,'paving');band(2,5.1,0,'grass');band(5.1,7.0,.025,'gravel');band(7,19,0,'grass');band(19,22,.04,'paving');band(22,70,0,'grass');
   const A=Math.min(range(3.6),Math.max(1.4,s.span*.32));patch(0,3.55,.018,Math.min(1.5,s.span*.55),3.1,'paving');
   if(A>1.0){shrubs(-A,3.4,Math.min(1.9,A),123,0,true);shrubs(A,3.6,Math.min(1.8,A),133,0,true);}
   bench(-Math.min(range(8),3.4),7.65);shrubs(Math.min(range(8),3.4),7.75,1.35,3210,0,true);lamp(-1.35,7.55,0,3.1);
   // Continuous pedestrian route between lawn panels and the opposite entrances.
   patch(0,13,.018,1.55,12,'gravel');
   treeRow(12,4,5.9,321);
   for(const sign of [-1,1]){const a=sign*Math.min(range(16),4.8);patch(a,16,.012,3.3,1.8,'soil',true);shrubs(a,16,2.6,sign<0?455:477,.012,true);shrubs(a,16.55,1.9,sign<0?465:487,.012);}
   // A small paved sitting area and low planted edge add human scale.
   const plaza=Math.min(range(9.4),Math.max(3.0,s.span*.50));patch(plaza,9.5,.018,2.9,2.3,'paving',true);bench(plaza,9.9,.018);shrubs(plaza+1.15,10.05,1.1,511,0,true);
   row(22.8,3,1110,{grade:0,pitched:true,balconies:true});row(48,2,1230,{far:true,pitched:true});
  }else if(preset==='urban'){
   band(0,4.7,.12,'paving');band(4.7,4.9,.10,'curb');band(4.9,11.9,0,'asphalt');band(11.9,12.1,.10,'curb');band(12.1,15.2,.12,'paving');band(15.2,27,.12,'paving');band(27,35,0,'grass');band(35,37,.025,'gravel');band(37,52,.12,'paving');band(52,70,0,'grass');
   const crossing=-Math.min(range(8.4)-1.2,Math.max(2.0,s.span*.34+1.5)),extent=s.span/2+6.6;
   for(let i=-Math.floor(extent/3);i<=Math.floor(extent/3);i++){const a=i*3;if(Math.abs(a-crossing)>2.0)box(a,8.4,.011,1.30,.009,.085,'#dedbd0',{role:'road-marking'});}
   for(let i=0;i<8;i++)box(crossing,5.35+i*.83,.012,2.25,.010,.37,'#e3dfd3',{role:'crosswalk'});
   const parkRange=Math.min(range(6),Math.max(2.7,s.span/2+1.1));if(Math.abs(parkRange-crossing)>3.3)car(parkRange,5.94,931,0);
   const other=Math.min(range(11),Math.max(3.2,s.span/2+2));if(Math.abs(other-crossing)>3.3)car(other,10.82,977,0);
   const R=Math.min(range(3.3),Math.max(2.4,s.span/2+.75));for(const sign of [-1,1]){const a=sign*R;if(R>1.2){patch(a,3.35,.124,1.12,1.12,'soil');tree(a,3.35,sign<0?3.9:4.7,620+sign,.12,'birch');}}
   lamp(0,13.2,.12,4.6);if(range(3.5)>4.4)lamp(-range(3.5)+.6,3.9,.12,4.6);
   row(15.5,3,2010,{grade:.12,pitched:false,balconies:true});row(39,3,2210,{grade:.12,far:true,pitched:true});treeRow(32,3,6,2600,0);
  }
  return {...s,items};
 });
 return {ground,groups};
}
// Local, repeatable texture pixels; no network or asset-license dependency.
function noise(x,y,period){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),q=(a,b)=>hash(((a%period+period)%period)*73856093^((b%period+period)%period)*19349663);return lerp(lerp(q(ix,iy),q(ix+1,iy),u),lerp(q(ix,iy+1),q(ix+1,iy+1),u),v);}
export function environmentTexture(kind,N=128){
 const bytes=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N,n=noise(u*8,v*8,8),f=hash(x+y*N+417),grain=(f-.5)*14;let tone=245;
  if(kind==='grass'||kind==='meadow')tone=232+(n-.5)*24+grain+5*Math.sin(u*PI*2*16)*Math.sin(v*PI*2*13);
  else if(kind==='gravel'||kind==='soil')tone=232+(n-.5)*12+grain*1.6;
  else if(kind==='asphalt')tone=241+(n-.5)*8+grain*1.3;
  else if(kind==='paving'){const xx=(u*2+Math.floor(v*4)%2*.5)%1,yy=(v*4)%1;const grout=xx<.018||xx>.982||yy<.025||yy>.975;tone=(grout?207:245)+(n-.5)*8+grain*.42;}
  else if(kind==='curb')tone=244+(n-.5)*7+grain*.3;
  else if(kind==='facade')tone=244+(n-.5)*9+grain*.38;
  const i=(y*N+x)*4;bytes[i]=bytes[i+1]=bytes[i+2]=clamp(Math.round(tone),0,255);bytes[i+3]=255;
 }return bytes;
}
export function skyPixels(W=512,H=256){
 const data=new Uint8Array(W*H*4);for(let y=0;y<H;y++){const v=y/(H-1),e=(v-.5)*2,t=Math.pow(clamp(e,0,1),.7),base=[lerp(203,112,t),lerp(221,168,t),lerp(229,203,t)];
  for(let x=0;x<W;x++){const u=x/W,cloud=noise(u*8,v*6,8)*.57+noise(u*16,v*12,16)*.29+noise(u*32,v*24,32)*.14;const belt=clamp((e-.025)/.17,0,1)*clamp((.88-e)/.27,0,1),a=clamp((cloud-.47)*3.9,0,.78)*belt;const i=(y*W+x)*4;for(let k=0;k<3;k++)data[i+k]=Math.round(lerp(base[k],k===2?249:245,a));data[i+3]=255;}
 }return data;
}
function solidGeometry(T,bottom,top){
 const p=[],all=[...bottom,...top],center=[0,1,2].map(k=>all.reduce((a,v)=>a+v[k],0)/all.length);
 function tri(a,b,c){const u=b.map((v,k)=>v-a[k]),v=c.map((v,k)=>v-a[k]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(Math.hypot(...n)<1e-8)return;if(n.reduce((a,v,k)=>a+v*(b[k]-center[k]),0)<0)p.push(...a,...c,...b);else p.push(...a,...b,...c);}
 for(let i=1;i<bottom.length-1;i++){tri(bottom[0],bottom[i],bottom[i+1]);tri(top[0],top[i],top[i+1]);}
 for(let i=0;i<bottom.length;i++){const j=(i+1)%bottom.length;tri(bottom[i],bottom[j],top[j]);tri(bottom[i],top[j],top[i]);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g;
}
export function createEnvironment(T){
 const root=new T.Group(),surfaces=new T.Group(),groups=[],dummy=new T.Object3D(),colorCache=new Map();
 const rect=(y,w,d)=>[[-w/2,y,-d/2],[w/2,y,-d/2],[w/2,y,d/2],[-w/2,y,d/2]];
 function organicCrown(detail){const g=new T.IcosahedronGeometry(.5,detail),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.09*Math.sin(x*13+y*9)*Math.cos(z*11-y*8)+.055*Math.sin(x*19-z*15+y*6);p.setXYZ(i,x*k,y*k,z*k);}return g;}
 function organicFir(){const g=new T.ConeGeometry(.5,1,13,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z);if(r<1e-6)continue;const a=Math.atan2(z,x),k=1+.10*Math.sin(5*a)+.06*Math.cos(3*a+.6);p.setXYZ(i,x*k,y+(y<-.49?.035*Math.cos(5*a):0),z*k);}g.computeVertexNormals();return g;}
 const geometries={box:new T.BoxGeometry(1,1,1),trunk:new T.CylinderGeometry(.33,.5,1,7),crown:organicCrown(1),canopy:organicCrown(2),cone:organicFir(),wheel:new T.CylinderGeometry(.5,.5,1,12),shadow:new T.PlaneGeometry(1,1),gable:solidGeometry(T,[[-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,0]],[[.5,-.5,-.5],[.5,-.5,.5],[.5,.5,0]]),cabin:solidGeometry(T,rect(-.5,1,1),rect(.5,.61,.73))};
 geometries.shadow.rotateX(-PI/2);
 const solid=new T.MeshStandardMaterial({roughness:.92,metalness:0}),glass=new T.MeshStandardMaterial({roughness:.53,metalness:.05}),materials=new Map(),textures=new Map();
 function tex(kind){if(textures.has(kind))return textures.get(kind);const N=128,t=new T.DataTexture(environmentTexture(kind,N),N,N,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;textures.set(kind,t);return t;}
 function surfaceMaterial(kind){if(!materials.has(kind))materials.set(kind,new T.MeshStandardMaterial({color:PALETTE[kind],map:tex(kind),roughness:1,metalness:0}));return materials.get(kind);}
 const facadeTex=tex('facade');facadeTex.repeat.set(3,3);const facadeMaterial=new T.MeshStandardMaterial({map:facadeTex,roughness:.96,metalness:0});
 const S=32,alpha=new Uint8Array(S*S*4);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const r=Math.hypot((x+.5-S/2)/(S/2),(y+.5-S/2)/(S/2)),i=(y*S+x)*4;alpha[i]=alpha[i+1]=alpha[i+2]=255;alpha[i+3]=Math.round(255*Math.pow(clamp(1-r,0,1),.72));}
 const shadowTex=new T.DataTexture(alpha,S,S,T.RGBAFormat);shadowTex.magFilter=T.LinearFilter;shadowTex.minFilter=T.LinearFilter;shadowTex.needsUpdate=true;
 const shade=new T.MeshBasicMaterial({map:shadowTex,transparent:true,opacity:.26,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const groundGeo=new T.PlaneGeometry(200,200);groundGeo.rotateX(-PI/2);const guv=groundGeo.attributes.uv;for(let i=0;i<guv.count;i++)guv.setXY(i,guv.getX(i)*100,guv.getY(i)*100);
 const ground=new T.Mesh(groundGeo,surfaceMaterial('grass'));root.add(ground,surfaces);
 // Defer sky pixels until the first enabled exterior, not ordinary 3D app startup.
 const sky=new T.Mesh(new T.SphereGeometry(160,32,18),new T.MeshBasicMaterial({color:'#cbdde5',side:T.BackSide,depthWrite:false,fog:false,toneMapped:false}));sky.frustumCulled=false;sky.renderOrder=-1000;root.add(sky);
 function prepareSky(){if(sky.material.map)return;const t=new T.DataTexture(skyPixels(),512,256,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.needsUpdate=true;sky.material.color.set('#ffffff');sky.material.map=t;sky.material.needsUpdate=true;}
 let last='',builds=0,instances=0;
 function surfaceMeshes(items){
  const batches=new Map();for(const o of items){let p=batches.get(o.finish);if(!p)batches.set(o.finish,p=[]);const c=Math.cos(o.yaw),s=Math.sin(o.yaw),y=o.y+o.h/2;const world=([x,z])=>[o.x+c*x+s*z,y,o.z-s*x+c*z];
   if(o.shape==='disc'){const N=32,center=world([0,0]);for(let i=0;i<N;i++){const a=i*PI*2/N,b=(i+1)*PI*2/N;p.push(...center,...world([Math.cos(b)*o.w/2,Math.sin(b)*o.d/2]),...world([Math.cos(a)*o.w/2,Math.sin(a)*o.d/2]));}}
   else{const points=[[-o.w/2,-o.d/2],[-o.w/2,o.d/2],[o.w/2,o.d/2],[o.w/2,-o.d/2]].map(world);for(const i of [0,1,2,0,2,3])p.push(...points[i]);}}
  for(const [finish,p] of batches){const g=new T.BufferGeometry(),uv=[],n=[];for(let i=0;i<p.length;i+=3){uv.push(p[i]/(finish==='paving'?1.2:2),p[i+2]/(finish==='paving'?1.2:2));n.push(0,1,0);}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.computeBoundingSphere();surfaces.add(new T.Mesh(g,surfaceMaterial(finish)));}
 }
 function update(model,settings,mode,cam,az){const enabled=settings.preset!=='off'&&(mode==='walk'||settings.orbit);root.visible=enabled;if(!enabled)return false;
  prepareSky();const signature=JSON.stringify([model.width,model.depth,settings.preset,settings.height]);
  if(signature!==last){for(const group of groups){for(const mesh of group.children)mesh.dispose();root.remove(group);}groups.length=0;for(const mesh of [...surfaces.children]){mesh.geometry.dispose();surfaces.remove(mesh);}const layout=environmentLayout(model.width,model.depth,settings);builds++;instances=0;ground.position.set(model.width/2,layout.ground-.035,model.depth/2);ground.material=surfaceMaterial(settings.preset==='urban'?'paving':'grass');surfaceMeshes(layout.groups.flatMap(s=>s.items.filter(o=>o.surface)));
   for(const side of layout.groups){const group=new T.Group();group.userData={nx:side.nx,nz:side.nz};const batches=new Map();for(const o of side.items){if(o.surface)continue;const key=o.shape+'|'+o.finish;let items=batches.get(key);if(!items)batches.set(key,items=[]);items.push(o);}
    for(const items of batches.values()){const {shape,finish}=items[0],mesh=new T.InstancedMesh(geometries[shape],finish==='shadow'?shade:finish==='glass'?glass:finish==='facade'?facadeMaterial:solid,items.length);instances+=items.length;
     for(let i=0;i<items.length;i++){const o=items[i];dummy.position.set(o.x,o.y,o.z);dummy.rotation.set(o.rx,o.yaw,o.rz,'YXZ');dummy.scale.set(o.w,shape==='shadow'?1:o.h,o.d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);let c=colorCache.get(o.color);if(!c)colorCache.set(o.color,c=new T.Color(o.color));mesh.setColorAt(i,c);}mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();if(finish==='shadow')mesh.renderOrder=1;group.add(mesh);
    }root.add(group);groups.push(group);
   }last=signature;
  }
  sky.position.set(...cam);for(const group of groups){const {nx,nz}=group.userData;group.visible=mode==='walk'||nx*Math.sin(az)+nz*Math.cos(az)<-.12;}
  return true;
 }
 return {root,update,stats:()=>({builds,instances})};
}
