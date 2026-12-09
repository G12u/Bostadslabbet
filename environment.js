// Illustrative exterior scenes, measured in metres; never actual address data.
export function environmentLayout(width,depth,settings){
 const preset=settings.preset,ground=-settings.height-.12;
 const sides=[{x:width/2,z:0,nx:0,nz:-1,span:width},{x:width,z:depth/2,nx:1,nz:0,span:depth},{x:width/2,z:depth,nx:0,nz:1,span:width},{x:0,z:depth/2,nx:-1,nz:0,span:depth}];
 const groups=sides.map((s,side)=>{
  const items=[],horizontal=s.nz!==0;
  function add(shape,a,b,y,w,h,d,color,surface=false){const x=s.x+(horizontal?a:s.nx*b),z=s.z+(horizontal?s.nz*b:a);items.push({shape,x,y:ground+y+(shape==='box'&&Math.abs(y)<.1?side*.0006:0),z,w:horizontal?w:d,h,d:horizontal?d:w,color,surface});}
  const tree=(a,b,h)=>{add('trunk',a,b,h*.26,.27,h*.52,.27,'#88765c');add('crown',a,b,h*.69,h*.57,h*.67,h*.57,['#68885c','#78965e','#547a59'][(Math.round(a+100)+side)%3]);add('crown',a+h*.12,b-.3,h*.75,h*.37,h*.43,h*.37,'#86a36b');};
  function building(a,b,w,h,d,color){add('box',a,b+d/2,h/2,w,h,d,color);add('box',a,b+d/2,h+.13,w+.28,.26,d+.28,'#6e7775');
   const cols=Math.max(1,Math.floor(w/2.5)),floors=Math.min(12,Math.floor(h/2.8));
   for(let i=0;i<cols;i++)for(let j=0;j<floors;j++){const x=a-w/2+w*(i+.5)/cols,y=1.5+j*2.8;add('box',x,b-.035,y,Math.min(1.35,w/cols*.62),1.25,.07,'#b3c9cc');add('box',x,b-.085,y-.69,Math.min(1.55,w/cols*.72),.10,.15,'#e1dfd5');}
  }
  // Divide each rectangular ground ring into four non-overlapping strips.
  // North/south own the corners; east/west fill the remaining sides.
  function band(inner,outer,y,h,color){add('box',0,(inner+outer)/2,y,s.span+2*(horizontal?outer:inner),h,outer-inner,color,true);}
  const span=Math.max(24,s.span+12);
  if(preset==='green'){
   band(0,6.1,-.04,.07,'#a8b48c');band(6.1,7.9,.01,.04,'#d4c9b2');band(7.9,26,-.04,.07,'#a8b48c');
   for(let i=0;i<5;i++){const a=(i-2)*span/5;tree(a+((side+i)%2)*.7,10+(i%2)*2,4.8+(i%3)*1.3);}
   for(let i=0;i<4;i++)tree((i-1.5)*span/4,20+(i%2)*3,7+(i%3));
   building(-span*.31,33,12,10+side,7,'#c7c7b9');building(span*.34,36,13,13,8,'#d0bcab');
  }else if(preset==='courtyard'){
   band(0,3.2,-.04,.07,'#b5bd94');band(3.2,4.8,.015,.05,'#cec6b6');band(4.8,18,-.04,.07,'#b5bd94');
   for(let i=0;i<4;i++)tree((i-1.5)*span/4,8+(i%2)*2,4.6+(i%3)*.8);
   building(-span*.27,15,span*.48,11.8,8,'#d6c6b5');building(span*.27,15,span*.48,14.6,8,'#c7c7bc');
  }else if(preset==='urban'){
   band(0,5,-.03,.08,'#c8c4ba');band(5,11,-.04,.07,'#848b89');band(11,13.2,-.03,.08,'#c8c4ba');
   const roadSpan=s.span+16,marks=Math.max(1,Math.floor(roadSpan/3));for(let i=0;i<marks;i++)add('box',(i-(marks-1)/2)*3,8,.014,1.25,.025,.085,'#ddd9cf',true);
   for(let i=0;i<3;i++){building((i-1)*span/3,14,span/3-.5,15+(i+side)%3*3,9,['#d2c2ad','#c5c6bf','#bb9f8f'][i]);}
   const treeOffset=Math.max(.35,s.span/2-.65);tree(-treeOffset,3.8,4.1);if(treeOffset>1)tree(treeOffset,3.8,4.5);
  }
  return {...s,items};
 });
 return {ground,groups};
}
export function createEnvironment(T){
 const root=new T.Group(),sides=[],surfaces=new T.Group(),geometries={box:new T.BoxGeometry(1,1,1),trunk:new T.CylinderGeometry(.5,.5,1,7),crown:new T.IcosahedronGeometry(.5,2)},material=new T.MeshStandardMaterial({roughness:1,metalness:0}),dummy=new T.Object3D();
 const ground=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:'#b2bd9a',roughness:1}));ground.rotation.x=-Math.PI/2;root.add(ground,surfaces);
 let last='';
 function update(model,settings,mode,cam,az){const enabled=settings.preset!=='off'&&(mode==='walk'||settings.orbit);root.visible=enabled;if(!enabled)return false;
  const signature=JSON.stringify([model.width,model.depth,settings.preset,settings.height]);
  if(signature!==last){for(const side of sides){for(const mesh of side.children)mesh.dispose();root.remove(side);}sides.length=0;for(const mesh of [...surfaces.children]){mesh.dispose();surfaces.remove(mesh);}const layout=environmentLayout(model.width,model.depth,settings);ground.position.set(model.width/2,layout.ground-.09,model.depth/2);ground.material.color.set(settings.preset==='urban'?'#babdb7':'#b2bd9a');
   for(const s of layout.groups){const group=new T.Group();group.userData={nx:s.nx,nz:s.nz};for(const surface of [true,false])for(const [shape,geometry] of Object.entries(geometries)){const items=s.items.filter(i=>i.shape===shape&&i.surface===surface);if(!items.length)continue;const mesh=new T.InstancedMesh(geometry,material,items.length);for(let i=0;i<items.length;i++){const o=items[i];dummy.position.set(o.x,o.y,o.z);dummy.scale.set(o.w,o.h,o.d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new T.Color(o.color));}mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();(surface?surfaces:group).add(mesh);}root.add(group);sides.push(group);}last=signature;
  }
  ground.visible=true;for(const side of sides){const {nx,nz}=side.userData;side.visible=mode==='walk'||nx*Math.sin(az)+nz*Math.cos(az)<-.12;}
  return true;
 }
 return {root,update};
}
