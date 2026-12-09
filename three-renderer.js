import * as T from './vendor/three-r170.min.js';
import {createEnvironment} from './environment.js';
// Existing apartment geometry is rebuilt only when the model or cutaway changes.
export function meshBuffers(asset,f){
 const p=asset.pts,r=(f.r||0)*Math.PI/180,cs=Math.cos(r),sn=Math.sin(r),pos=new Float32Array(p.length),norm=new Float32Array(p.length),col=new Float32Array(p.length),groups=new Map(),faces=[],cache=new Map();
 for(let i=0;i<p.length;i+=3){const x=p[i]*f.w,z=p[i+2]*f.d;pos[i]=f.x+x*cs-z*sn;pos[i+1]=p[i+1]*f.h+(f.lift||0);pos[i+2]=f.z+x*sn+z*cs;}
 const key=(i,c)=>c+':'+Math.round(pos[i]*100000)+','+Math.round(pos[i+1]*100000)+','+Math.round(pos[i+2]*100000);
 for(let i=0,j=0;i<pos.length;i+=9,j++){const ux=pos[i+3]-pos[i],uy=pos[i+4]-pos[i+1],uz=pos[i+5]-pos[i+2],vx=pos[i+6]-pos[i],vy=pos[i+7]-pos[i+1],vz=pos[i+8]-pos[i+2];const n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx],l=Math.hypot(...n)||1,u=n.map(x=>x/l);faces.push(u);const c=asset.colors[j];let rgb=cache.get(c);if(!rgb){const q=new T.Color(c);rgb=[q.r,q.g,q.b];cache.set(c,rgb);}for(let k=i;k<i+9;k+=3){col.set(rgb,k);const id=key(k,c);let list=groups.get(id);if(!list)groups.set(id,list=[]);if(list.length<128)list.push(u);}}
 for(let i=0,j=0;i<pos.length;i+=9,j++){const n=faces[j],c=asset.colors[j];for(let k=i;k<i+9;k+=3){let x=0,y=0,z=0;for(const v of groups.get(key(k,c))||[n])if(n[0]*v[0]+n[1]*v[1]+n[2]*v[2]>=.72){x+=v[0];y+=v[1];z+=v[2];}const l=Math.hypot(x,y,z);norm.set(l?[x/l,y/l,z/l]:n,k);}}
 return {pos,norm,col};
}
export function createThreeRenderer(canvas,onLost=()=>{}){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});renderer.domElement.className='three-layer';renderer.domElement.hidden=true;renderer.domElement.setAttribute('aria-hidden','true');canvas.parentNode.insertBefore(renderer.domElement,canvas);
 renderer.setClearColor(0xe8eeea,1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.07,250),world=new T.Group();scene.add(world);const exterior=createEnvironment(T);scene.add(exterior.root);const sky=new T.Color('#c5dce9'),haze=new T.Fog('#c5dce9',32,115);scene.add(new T.HemisphereLight(0xfffaf0,0xa7b0a7,1.35));
 const sun=new T.DirectionalLight(0xfff9ef,1.7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00015;sun.shadow.normalBias=.018;sun.shadow.radius=2;scene.add(sun,sun.target);
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:0,side:T.DoubleSide,fog:false});
 const glassMaterial=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.14,roughness:.18,metalness:0,depthWrite:false,side:T.DoubleSide,fog:false});
 // Small deterministic in-memory textures. No remote image dependency.
 const mats=new Map(),textures=new Map();
 function makeTexture(type){
  if(textures.has(type))return textures.get(type);
  const N=128,bytes=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N,noise=((Math.imul(x+17,374761393)^Math.imul(y+11,668265263))>>>0)%997/997;
   let tone;if(type==='wood'){const a=2*Math.PI;const warp=.26*Math.sin(a*u)+.12*Math.sin(a*(3*u+v));const g=.5+.5*Math.sin(a*(v*17+warp)),fine=.5+.5*Math.sin(a*(v*49+warp*2.7));tone=244-15*g-7*fine-4*noise;}else{const weave=(x%4===0||y%4===0)?-8:0;tone=245+weave-8*noise+3*Math.sin(u*2*Math.PI*4)*Math.sin(v*2*Math.PI*4);}
   const i=(y*N+x)*4;bytes[i]=Math.round(tone);bytes[i+1]=Math.round(tone);bytes[i+2]=Math.round(tone);bytes[i+3]=255;
  }
  const tex=new T.DataTexture(bytes,N,N,T.RGBAFormat);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(type==='wood'?1.3:5,type==='wood'?2.8:5);tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());tex.needsUpdate=true;textures.set(type,tex);return tex;
 }
 function materialFor(finish,kind){if(kind==='glass')return glassMaterial;if(!finish||finish==='plain')return material;if(mats.has(finish))return mats.get(finish);const settings={wood:{roughness:.72,map:makeTexture('wood')},fabric:{roughness:1,map:makeTexture('fabric')},'fabric-sheet':{roughness:1,map:makeTexture('fabric')},metal:{roughness:.33,metalness:.25},ceramic:{roughness:.26,metalness:.02},leaf:{roughness:.59},darkglass:{roughness:.19,metalness:.08}}[finish]||{};
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:0,side:T.DoubleSide,fog:false,...settings});mats.set(finish,m);return m;}
 let last='',lost=false,oldW=0,oldH=0,oldRatio=0;
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;renderer.domElement.hidden=true;onLost();});
 function addMesh(p,n,c,kind,uv=null,finish=null){if(!p.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p instanceof Float32Array?p:new Float32Array(p),3));g.setAttribute('normal',new T.BufferAttribute(n instanceof Float32Array?n:new Float32Array(n),3));g.setAttribute('color',new T.BufferAttribute(c instanceof Float32Array?c:new Float32Array(c),3));if(uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));g.computeBoundingSphere();const m=new T.Mesh(g,materialFor(finish,kind));m.castShadow=kind==='object'&&finish!=='fabric-sheet';m.receiveShadow=kind!=='glass';if(kind==='glass')m.renderOrder=10;world.add(m);}
 function rebuild(args){for(const m of [...world.children]){world.remove(m);m.geometry.dispose();}const batches=new Map(),colors=new Map();let used=0;
 const sink={face(points,color,kind,normal,finish=null,normals=null,uv=null){const key=kind+'|'+(finish||'plain');let b=batches.get(key);if(!b)batches.set(key,b={p:[],n:[],c:[],uv:[],kind,finish});let rgb=colors.get(color);if(!rgb){const q=new T.Color(color);rgb=[q.r,q.g,q.b];colors.set(color,rgb);}for(let i=1;i<points.length-1;i++){const A=points[0],B=points[i],C=points[i+1],u=B.map((v,k)=>v-A[k]),v=C.map((v,k)=>v-A[k]),cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],raw=normal||cross,l=Math.hypot(...raw);if(l<1e-12||Math.hypot(...cross)<1e-12)continue;const n=raw.map(x=>x/l),order=n.reduce((a,x,j)=>a+x*cross[j],0)<0?[0,i+1,i]:[0,i,i+1];for(const j of order){const p=points[j],nn=normals?.[j],ll=nn?Math.hypot(...nn):0;b.p.push(...p);b.n.push(...(ll>1e-8?nn.map(v=>v/ll):n));b.c.push(...rgb);b.uv.push(...(uv?.[j]||[p[0],p[2]]));}}},
 asset(f,a){if(!a||used+a.triangles>120000)return false;used+=a.triangles;const {pos,norm,col}=meshBuffers(a,f);addMesh(pos,norm,col,'object');return true;}};
 args.build(sink);for(const b of batches.values())addMesh(b.p,b.n,b.c,b.kind,b.uv,b.finish);
 const {model,light}=args,span=Math.max(model.width,model.depth,model.height,2),cx=model.width/2,cz=model.depth/2;sun.target.position.set(cx,0,cz);sun.position.set(cx+light[0]*span*2,light[1]*span*2,cz+light[2]*span*2);const sc=sun.shadow.camera;sc.left=-span;sc.right=span;sc.top=span;sc.bottom=-span;sc.near=.1;sc.far=span*5;sc.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;last=args.signature;
 }
 return {hide(){renderer.domElement.hidden=true;},stats(){return renderer.info.render.triangles.toLocaleString('sv-SE')+' trianglar · '+renderer.info.render.calls+' draw calls';},render(args){if(lost||renderer.getContext().isContextLost())throw Error('WebGL 2 context lost');const {W,H,focal,cam,target}=args;if(args.signature!==last)rebuild(args);const showExterior=exterior.update(args.model,args.environment||{preset:'off',height:0,orbit:false},args.mode,cam,args.az||0);scene.background=showExterior?sky:null;scene.fog=showExterior?haze:null;const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(2200000/(W*H)));if(W!==oldW||H!==oldH||ratio!==oldRatio){renderer.setPixelRatio(ratio);renderer.setSize(W,H,false);oldW=W;oldH=H;oldRatio=ratio;}camera.aspect=W/H;camera.fov=2*Math.atan(H/(2*focal))*180/Math.PI;camera.position.set(...cam);camera.lookAt(...target);camera.updateProjectionMatrix();renderer.domElement.hidden=false;renderer.render(scene,camera);}};
}
