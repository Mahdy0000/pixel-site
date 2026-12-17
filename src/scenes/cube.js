/* Pixel hero cube - the scene from cube-1a5690af.html, unchanged except for the
   marked [astrowrap] patches: hero-scoped scroll progress, a render pause while the
   hero is off screen, a painted-frame signal for the poster handover, and a
   prefers-reduced-motion still frame. Fetched only when the hero mounts and the
   device has not asked for reduced motion. */

"use strict";
(function(){
// ============================================================ config
const Q = new URLSearchParams(location.search);
const CFG = {
  cam: { yaw: 0.8763, pitch: 0.2929, roll: 0.0211, dist: 2.79, fov: 36.42, tx: 0.1408, ty: 0.1116 },
  sep: { n: 0.0200, s: 0.0220 },          // plate offset: along normal / in-plane
  gap0: 0.0,
  pinM: 0.16,
  bevel: 0.032, bevelCut: 0.0245, edge: 0.0016, thick: 0.155,
  clay:  [0.83, 0.815, 0.775],
  warm:  [1.00, 0.215, 0.042],
  glow:  1.0,
  floor: [0.085, 0.068, 0.052],
  key:   [0.845, 0.700, 0.395],
  amb:   [0.425, 0.378, 0.292],
  fill:  [0.0, 0.0, 0.0],
  exposure: 0.94,
  grain: 3.4,
};
if(Q.has('yaw')) CFG.cam.yaw = +Q.get('yaw');
if(Q.has('pitch')) CFG.cam.pitch = +Q.get('pitch');
if(Q.has('dist')) CFG.cam.dist = +Q.get('dist');
if(Q.has('fov')) CFG.cam.fov = +Q.get('fov');
if(Q.has('ty')) CFG.cam.ty = +Q.get('ty');
if(Q.has('bv')) { CFG.bevel = +Q.get('bv'); CFG.bevelCut = +Q.get('bv'); }
if(Q.has('bvo')) CFG.bevel = +Q.get('bvo');
if(Q.has('sn')) CFG.sep.n = +Q.get('sn');
if(Q.has('ss')) CFG.sep.s = +Q.get('ss');
if(Q.has('pm')) CFG.pinM = +Q.get('pm');
const SS=Q.has('sup')?+Q.get('sup'):1;

// ============================================================ small math
const v3 = {
  add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],
  sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
  dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  norm:(a)=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},
  lerp:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],
};
function mat4(){ return new Float32Array(16); }
function perspective(out,fovy,aspect,near,far){
  const f=1/Math.tan(fovy/2);
  out.fill(0);
  out[0]=f/aspect; out[5]=f; out[10]=(far+near)/(near-far); out[11]=-1; out[14]=2*far*near/(near-far);
  return out;
}
function lookAt(out,eye,center,up){
  let z=v3.norm(v3.sub(eye,center));
  let x=v3.norm(v3.cross(up,z));
  let y=v3.cross(z,x);
  out[0]=x[0]; out[1]=y[0]; out[2]=z[0]; out[3]=0;
  out[4]=x[1]; out[5]=y[1]; out[6]=z[1]; out[7]=0;
  out[8]=x[2]; out[9]=y[2]; out[10]=z[2]; out[11]=0;
  out[12]=-v3.dot(x,eye); out[13]=-v3.dot(y,eye); out[14]=-v3.dot(z,eye); out[15]=1;
  return out;
}
function mul4(out,a,b){
  for(let c=0;c<4;c++)for(let r=0;r<4;r++){
    out[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];
  }
  return out;
}

// ============================================================ 2d polygon helpers
function polyArea(p){let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1];}return s*0.5;}
function ensureCCW(p){ return polyArea(p)<0 ? p.slice().reverse() : p; }
function insetRing(poly,d){
  const n=poly.length,out=[],L=[];
  for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n];L.push(Math.hypot(b[0]-a[0],b[1]-a[1]));}
  for(let i=0;i<n;i++){
    const p0=poly[(i-1+n)%n],p1=poly[i],p2=poly[(i+1)%n];
    let e1=[p1[0]-p0[0],p1[1]-p0[1]]; const l1=Math.hypot(e1[0],e1[1])||1; e1=[e1[0]/l1,e1[1]/l1];
    let e2=[p2[0]-p1[0],p2[1]-p1[1]]; const l2=Math.hypot(e2[0],e2[1])||1; e2=[e2[0]/l2,e2[1]/l2];
    const n1=[-e1[1],e1[0]], n2=[-e2[1],e2[0]];
    let m=[n1[0]+n2[0],n1[1]+n2[1]]; const lm=Math.hypot(m[0],m[1]);
    if(lm<1e-7){ out.push([p1[0]+n1[0]*d,p1[1]+n1[1]*d]); continue; }
    m=[m[0]/lm,m[1]/lm];
    const c=Math.max(0.34,m[0]*n1[0]+m[1]*n1[1]);
    const local=Math.min(d,0.34*Math.min(L[(i-1+n)%n],L[i]));
    out.push([p1[0]+m[0]*local/c,p1[1]+m[1]*local/c]);
  }
  return out;
}
function insetRingVar(poly,dArr){
  const n=poly.length,out=[];
  const nrm=[],dir=[];
  for(let i=0;i<n;i++){
    const a=poly[i],b=poly[(i+1)%n];
    let e=[b[0]-a[0],b[1]-a[1]]; const l=Math.hypot(e[0],e[1])||1; e=[e[0]/l,e[1]/l];
    dir.push(e); nrm.push([-e[1],e[0]]);
  }
  for(let i=0;i<n;i++){
    const ip=(i-1+n)%n;
    const d1=dArr[ip], d2=dArr[i];
    const n1=nrm[ip], n2=nrm[i];
    const p1=[poly[ip][0]+n1[0]*d1, poly[ip][1]+n1[1]*d1];
    const p2=[poly[i][0]+n2[0]*d2, poly[i][1]+n2[1]*d2];
    const t1=dir[ip], t2=dir[i];
    const den=t1[0]*t2[1]-t1[1]*t2[0];
    if(Math.abs(den)<1e-6){ out.push([p2[0],p2[1]]); continue; }
    const dx=p2[0]-p1[0], dy=p2[1]-p1[1];
    const tt=(dx*t2[1]-dy*t2[0])/den;
    const x=p1[0]+t1[0]*tt, y=p1[1]+t1[1]*tt;
    const px=poly[i][0], py=poly[i][1];
    const lim=0.42*Math.min(Math.hypot(poly[(i+1)%n][0]-px,poly[(i+1)%n][1]-py),
                            Math.hypot(px-poly[ip][0],py-poly[ip][1]))+0.004;
    const dl=Math.hypot(x-px,y-py);
    if(dl>lim){ const k=lim/dl; out.push([px+(x-px)*k,py+(y-py)*k]); }
    else out.push([x,y]);
  }
  return out;
}
function triArea2(p,t){ return Math.abs((p[t[1]][0]-p[t[0]][0])*(p[t[2]][1]-p[t[0]][1])-(p[t[1]][1]-p[t[0]][1])*(p[t[2]][0]-p[t[0]][0]))/2; }
function coverRatio(poly,tris){ let ar=0; for(const t of tris) ar+=triArea2(poly,t); const a=polyArea(poly); return a>1e-9?ar/a:1; }
function safeInset(poly,dArr){
  let k0=1, ring=insetRingVar(poly,dArr.map(d=>d*k0)), tris=earClip(ring);
  for(let k=0;k<6;k++){
    if(coverRatio(ring,tris)>0.97) break;
    k0*=0.55; ring=insetRingVar(poly,dArr.map(d=>d*k0)); tris=earClip(ring);
  }
  return {ring,tris,k:k0};
}
function pointInTri(p,a,b,c){
  const d1=(p[0]-b[0])*(a[1]-b[1])-(a[0]-b[0])*(p[1]-b[1]);
  const d2=(p[0]-c[0])*(b[1]-c[1])-(b[0]-c[0])*(p[1]-c[1]);
  const d3=(p[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(p[1]-a[1]);
  const neg=(d1<0)||(d2<0)||(d3<0), pos=(d1>0)||(d2>0)||(d3>0);
  return !(neg&&pos);
}
function earClip(poly){
  const n=poly.length; if(n<3) return [];
  const idx=[...Array(n).keys()], tris=[]; let guard=0;
  while(idx.length>3 && guard++<4000){
    let clipped=false;
    for(let i=0;i<idx.length;i++){
      const m=idx.length;
      const i0=idx[(i-1+m)%m], i1=idx[i], i2=idx[(i+1)%m];
      const a=poly[i0],b=poly[i1],c=poly[i2];
      const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
      if(cross<=1e-11) continue;
      let ok=true;
      for(let k=0;k<m;k++){ const j=idx[k]; if(j===i0||j===i1||j===i2) continue;
        if(pointInTri(poly[j],a,b,c)){ ok=false; break; } }
      if(!ok) continue;
      tris.push([i0,i1,i2]); idx.splice(i,1); clipped=true; break;
    }
    if(!clipped) break;
  }
  if(idx.length===3) tris.push([idx[0],idx[1],idx[2]]);
  return tris;
}
function catmull(pts,samples){
  const out=[]; const n=pts.length;
  for(let i=0;i<n-1;i++){
    const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(n-1,i+2)];
    const seg=Math.max(2,Math.round(samples/(n-1)));
    for(let j=0;j<seg;j++){
      const t=j/seg,t2=t*t,t3=t2*t;
      const x=0.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3);
      const y=0.5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3);
      out.push([x,y]);
    }
  }
  out.push(pts[n-1].slice());
  return out;
}

// ============================================================ jigsaw cuts
const SQ=[[-0.5,-0.5],[0.5,-0.5],[0.5,0.5],[-0.5,0.5]];
function edgePoint(e,a){
  const p0=SQ[e],p1=SQ[(e+1)%4];
  return [p0[0]+(p1[0]-p0[0])*a, p0[1]+(p1[1]-p0[1])*a];
}
function walk(eFrom,eTo){
  const out=[]; let e=(eFrom+1)%4, guard=0;
  while(guard++<5){ out.push(SQ[e].slice()); if(e===eTo) break; e=(e+1)%4; }
  return out;
}
function angDiff(a,b){ let d=a-b; while(d>Math.PI)d-=2*Math.PI; while(d<-Math.PI)d+=2*Math.PI; return d; }
function buildCut(spec){
  const A=edgePoint(spec.from[0],spec.from[1]);
  const B=edgePoint(spec.to[0],spec.to[1]);
  const ctrl=[A].concat(spec.ctrl).concat([B]);
  let path=catmull(ctrl,110);
  if(spec.knob){
    const {u,r,side}=spec.knob;
    const k=Math.max(2,Math.min(path.length-3,Math.round(u*(path.length-1))));
    const P=path[k];
    let tg=[path[k+1][0]-path[k-1][0],path[k+1][1]-path[k-1][1]];
    const tl=Math.hypot(tg[0],tg[1])||1; tg=[tg[0]/tl,tg[1]/tl];
    const nrm=[-tg[1]*side,tg[0]*side];
    const w=r*0.66;
    const C=[P[0]+nrm[0]*(r+w*0.55),P[1]+nrm[1]*(r+w*0.55)];
    const e1=[P[0]-tg[0]*w*0.5,P[1]-tg[1]*w*0.5];
    const e2=[P[0]+tg[0]*w*0.5,P[1]+tg[1]*w*0.5];
    let a0=Math.atan2(e1[1]-C[1],e1[0]-C[0]);
    let a1=Math.atan2(e2[1]-C[1],e2[0]-C[0]);
    let d=angDiff(a1,a0);
    const mid=a0+d*0.5, nAng=Math.atan2(nrm[1],nrm[0]);
    if(Math.abs(angDiff(mid,nAng))>Math.PI*0.5) d = d>0 ? d-2*Math.PI : d+2*Math.PI;
    const arc=[];
    const N=26;
    for(let i=0;i<=N;i++){
      const a=a0+d*(i/N);
      arc.push([C[0]+Math.cos(a)*r, C[1]+Math.sin(a)*r]);
    }
    path=path.slice(0,k).concat(arc).concat(path.slice(k+1));
  }
  return path;
}
const CUTS={
  // +Y top
  top:{from:[3,0.30],to:[1,0.34],ctrl:[[-0.30,0.16],[-0.02,0.02],[0.24,0.20]],knob:{u:0.42,r:0.132,side:1}},
  // +X right
  px:{from:[0,0.20],to:[2,0.44],ctrl:[[-0.22,-0.14],[-0.10,0.16],[0.20,0.30]],knob:{u:0.55,r:0.132,side:-1}},
  // -X left
  nx:{from:[2,0.34],to:[0,0.62],ctrl:[[0.10,0.22],[-0.16,0.02],[0.06,-0.18]],knob:{u:0.46,r:0.132,side:1}},
  // +Z front
  pz:{from:[0,0.36],to:[2,0.30],ctrl:[[-0.10,-0.12],[0.18,0.06],[-0.02,0.24]],knob:{u:0.52,r:0.132,side:-1}},
  // -Z back
  nz:{from:[3,0.40],to:[1,0.36],ctrl:[[-0.12,0.20],[0.16,0.06],[-0.06,-0.16]],knob:{u:0.5,r:0.132,side:1}},
  // -Y bottom
  ny:{from:[0,0.24],to:[2,0.60],ctrl:[[-0.16,-0.16],[0.12,0.04],[-0.10,0.20]],knob:{u:0.5,r:0.125,side:-1}},
};

const FACES=[
  {key:'top', n:[0,1,0],  u:[1,0,0],  v:[0,0,-1]},
  {key:'ny',  n:[0,-1,0], u:[1,0,0],  v:[0,0,1]},
  {key:'px',  n:[1,0,0],  u:[0,0,-1], v:[0,1,0]},
  {key:'nx',  n:[-1,0,0], u:[0,0,1],  v:[0,1,0]},
  {key:'pz',  n:[0,0,1],  u:[1,0,0],  v:[0,1,0]},
  {key:'nz',  n:[0,0,-1], u:[-1,0,0], v:[0,1,0]},
];

// ============================================================ mesh build
const VSTRIDE=13;
function buildCube(){
  const verts=[], tris=[];
  const H=0.5, bv=CFG.bevel, T=CFG.thick;
  let plateIdx=0;
  const plateNormals=[], plateSides=[], faceCuts=[];

  const SH=1-2*CFG.edge;
  function addV(face,st,depth,nrm,kind,wallT,glow){
    const w=[
      face.n[0]*(H-depth)+face.u[0]*st[0]*SH+face.v[0]*st[1]*SH,
      face.n[1]*(H-depth)+face.u[1]*st[0]*SH+face.v[1]*st[1]*SH,
      face.n[2]*(H-depth)+face.u[2]*st[0]*SH+face.v[2]*st[1]*SH,
    ];
    const pd=Math.min(0.5-Math.abs(st[0]),0.5-Math.abs(st[1]));
    let pn=Math.max(0,Math.min(1,pd/CFG.pinM)); pn=pn*pn*(3-2*pn);
    verts.push(w[0],w[1],w[2], nrm[0],nrm[1],nrm[2], st[0],st[1], kind, wallT, glow, plateIdx, pn);
    return verts.length/VSTRIDE-1;
  }
  function emit(ids,outward){
    const a=ids[0],b=ids[1],c=ids[2];
    const A=[verts[a*VSTRIDE],verts[a*VSTRIDE+1],verts[a*VSTRIDE+2]];
    const B=[verts[b*VSTRIDE],verts[b*VSTRIDE+1],verts[b*VSTRIDE+2]];
    const C=[verts[c*VSTRIDE],verts[c*VSTRIDE+1],verts[c*VSTRIDE+2]];
    const g=v3.cross(v3.sub(B,A),v3.sub(C,A));
    if(v3.dot(g,outward)<0) tris.push(a,c,b); else tris.push(a,b,c);
  }
  function tri(a,b,c,outward){ emit([a,b,c],outward); }
  function quad(a,b,c,d,outward){ emit([a,b,c],outward); emit([a,c,d],outward); }

  for(const face of FACES){
    const cut=buildCut(CUTS[face.key]);
    faceCuts.push(cut.map(p=>[p[0],p[1]]));
    const A=cut[0], B=cut[cut.length-1];
    const eA=edgePoint(CUTS[face.key].from[0],CUTS[face.key].from[1]);
    const eB=edgePoint(CUTS[face.key].to[0],CUTS[face.key].to[1]);
    const wB=walk(CUTS[face.key].to[0],CUTS[face.key].from[0]);
    const wA=walk(CUTS[face.key].from[0],CUTS[face.key].to[0]);
    // piece 1: cut A->B then boundary B->A ; piece 2: cut B->A then boundary A->B
    const poly1=cut.concat(wB);
    const poly2=cut.slice().reverse().concat(wA);
    const pieces=[
      {poly:ensureCCW(poly1), cutCount:cut.length},
      {poly:ensureCCW(poly2), cutCount:cut.length},
    ];
    for(const pc of pieces){
      const poly=pc.poly;
      const isCut=new Array(poly.length).fill(0);
      // mark cut vertices: those lying on the cut polyline (non-square boundary)
      for(let i=0;i<poly.length;i++){
        const p=poly[i];
        const onSquare=(Math.abs(Math.abs(p[0])-0.5)<1e-4)||(Math.abs(Math.abs(p[1])-0.5)<1e-4);
        const isCorner=SQ.some(c=>Math.abs(c[0]-p[0])<1e-6&&Math.abs(c[1]-p[1])<1e-6);
        isCut[i]=(!isCorner && !onSquare)?1:0;
      }
      // cut path vertices are contiguous; also endpoints sit on the square but belong to the cut
      let firstCut=-1;
      for(let i=0;i<poly.length;i++){ if(isCut[i]){ firstCut=i; break; } }
      if(firstCut>=0){
        // expand: neighbours adjacent to a cut vertex that sit on the boundary are still cut endpoints
        for(let k=0;k<poly.length;k++){
          if(isCut[k]) continue;
          const prev=isCut[(k-1+poly.length)%poly.length], next=isCut[(k+1)%poly.length];
          if((prev&&next)===false && (prev||next)){
            const p=poly[k];
            const isCorner=SQ.some(c=>Math.abs(c[0]-p[0])<1e-6&&Math.abs(c[1]-p[1])<1e-6);
            if(!isCorner) isCut[k]=1;
          }
        }
      }
      // plate frame: side dir = centroid offset from face center
      let cx=0,cy=0; for(const p of poly){cx+=p[0];cy+=p[1];} cx/=poly.length; cy/=poly.length;
      let kx=0,ky=0; for(const p of cut){kx+=p[0];ky+=p[1];} kx/=cut.length; ky/=cut.length;
      let sx=cx-kx, sy=cy-ky; const sl=Math.hypot(sx,sy)||1; sx/=sl; sy/=sl;
      plateNormals.push(face.n);
      plateSides.push([
        face.u[0]*sx+face.v[0]*sy,
        face.u[1]*sx+face.v[1]*sy,
        face.u[2]*sx+face.v[2]*sy,
      ]);
      const dArr=poly.map((p,i)=>isCut[i]?CFG.bevelCut:0);
      const dEdge=poly.map((p,i)=>((isCut[i]&&isCut[(i+1)%poly.length])?CFG.bevelCut:0));
      const si=safeInset(poly,dEdge);
      const inner=si.ring;
      const dHalf=dEdge.map((d,i)=>isCut[i]?CFG.edge*0.5:d*0.5);
      const outer=insetRingVar(poly,dHalf);
      const innerBack=insetRingVar(poly,dEdge.map(d=>d*si.k*0.6));
      const nf=face.n;
      // ---- front cap
      const innerIds=inner.map((p,i)=>addV(face,p,0,nf,0,0,isCut[i]?-1:0));
      for(const t of si.tris) tri(innerIds[t[0]],innerIds[t[1]],innerIds[t[2]],nf);
      // ---- bevel band + walls
      for(let i=0;i<poly.length;i++){
        const j=(i+1)%poly.length;
        const isCutE=(isCut[i]&&isCut[j]);
        if(!isCutE) continue;
        const pa=poly[i], pb=poly[j];
        let ex=pb[0]-pa[0], ey=pb[1]-pa[1]; const el=Math.hypot(ex,ey)||1; ex/=el; ey/=el;
        const out2=[ey,-ex]; // outward in-plane normal for CCW polygon
        const outW=[
          face.u[0]*out2[0]+face.v[0]*out2[1],
          face.u[1]*out2[0]+face.v[1]*out2[1],
          face.u[2]*out2[0]+face.v[2]*out2[1],
        ];
        const bevN=v3.norm(v3.add(nf,v3.mul(outW,1.15)));
        const gl=1.0;
        const dA=dHalf[i]*si.k, dB=dHalf[j]*si.k;
        const iA=innerIds[i], iB=innerIds[j];
        const oA=addV(face,outer[i],dA,bevN,1,1,gl), oB=addV(face,outer[j],dB,bevN,1,1,gl);
        quad(iA,oA,oB,iB,bevN);
        const wA2=oA, wB2=oB;
        const wA3=addV(face,outer[i],T,outW,2,1,gl), wB3=addV(face,outer[j],T,outW,2,1,gl);
        quad(wA2,wB2,wB3,wA3,outW);
      }
      // ---- back cap
      const backIds=innerBack.map(p=>addV(face,p,T,v3.mul(nf,-1),3,0,0));
      for(const t of earClip(innerBack)) tri(backIds[t[0]],backIds[t[1]],backIds[t[2]],v3.mul(nf,-1));
      plateIdx++;
    }
  }
  return {verts:new Float32Array(verts), tris:new Uint16Array(tris), plateNormals, plateSides, faceCuts};
}

// ============================================================ glsl
const GLSL_COMMON=`
vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0); }
float hash21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  float a=hash21(i), b=hash21(i+vec2(1.0,0.0)), c=hash21(i+vec2(0.0,1.0)), d=hash21(i+vec2(1.0,1.0));
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
}
`;

const VS_OBJ=`#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNrm;
layout(location=2) in vec2 aUV;
layout(location=3) in float aKind;
layout(location=4) in float aWallT;
layout(location=5) in float aGlow;
layout(location=6) in float aPlate;
layout(location=7) in float aPin;
uniform mat4 uVP;
uniform vec3 uOff[16];
uniform vec3 uSide[16];
uniform float uSepN;
uniform float uSepS;
out vec3 vPos; out vec3 vNrm; out vec2 vUV; out float vKind; out float vT; out float vGlow;
flat out float vFaceIdx;
void main(){
  int i=int(aPlate+0.5);
  vec3 p=aPos+(uOff[i]*uSepN+uSide[i]*uSepS)*aPin;
  vPos=p; vNrm=aNrm; vUV=aUV; vKind=aKind; vT=aWallT; vGlow=aGlow;
  vFaceIdx=floor(aPlate*0.5+0.001);
  gl_Position=uVP*vec4(p,1.0);
}`;

const FS_OBJ=`#version 300 es
precision highp float;
in vec3 vPos; in vec3 vNrm; in vec2 vUV; in float vKind; in float vT; in float vGlow;
flat in float vFaceIdx;
uniform highp sampler2DArray uShadow;
uniform float uShAmt;
uniform vec3 uLight, uCamPos, uClay, uWarm, uKey, uAmb, uFill;
uniform float uGlowAmt;
uniform float uDBG;
out vec4 o;
${GLSL_COMMON}
void main(){
  vec3 N=normalize(vNrm);
  if(any(isnan(N))||any(isinf(N))||dot(N,N)<0.25) N=normalize(vec3(0.0,1.0,0.0)+vec3(0.001));
  vec3 V=normalize(uCamPos-vPos);
  vec3 col;
  if(vKind>4.5){
    col=(uDBG>2.5)?vec3(1.0,0.0,1.0):vec3(0.002,0.0015,0.0012);
  } else if(vKind>2.5&&vKind<3.5){
    col=(uDBG>2.5)?vec3(0.0,0.0,1.0):vec3(0.012,0.008,0.005);
  } else if(vKind>1.5){
    float t=clamp(vT,0.0,1.0);
    float deep=smoothstep(0.0,0.80,t);
    vec3 hot=uWarm*1.12;
    vec3 cream=vec3(1.035,0.985,0.915);
    vec3 c=mix(cream,hot,smoothstep(0.66,1.0,t));
    float br=mix(0.58,1.00,deep);
    float graze=1.0-abs(dot(N,V));
    c*=0.82+0.34*graze;
    float ndl2=max(dot(N,uLight),0.0);
    vec3 lit=uClay*(uAmb+uKey*ndl2);
    float wl=0.20+1.25*ndl2;
    col=lit*0.62+c*br*uGlowAmt*vGlow*wl;
  } else if(uDBG>2.5) {
    col = vKind>1.5 ? vec3(0.0,0.0,1.0) : (vKind>0.5 ? vec3(0.0,1.0,0.0) : vec3(1.0,0.0,0.0));
  } else {
    float ndl=max(dot(N,uLight),0.0);
    vec3 amb=uAmb;
    vec3 FD=normalize(vec3(-0.55,-0.26,0.79));
    amb+=uFill*max(dot(N,FD),0.0);
    vec3 base=uClay;
    col=base*(amb+uKey*ndl);
    col*=0.88+0.25*vnoise(vUV*2.1+vec2(11.0,5.0));
    col*=0.945+0.115*(0.5-vUV.y);
    col=max(col,uClay*uAmb*0.92);
    vec4 shs=texture(uShadow, vec3(clamp(vUV+0.5,vec2(0.0015),vec2(0.9985)), vFaceIdx));
    float dcut=shs.r*0.14;
    float side=clamp(shs.g*2.0-1.0,0.0,1.0);
    float wBand=0.016+0.012*uShAmt;
    float prof=1.0-smoothstep(0.0,wBand,dcut);
    float shCast=prof*prof*side;
    float contact=1.0-smoothstep(0.0,0.0055,dcut);
    float nkey=0.42+0.58*max(dot(N,uLight),0.0);
    col*=1.0-clamp((0.84*shCast*nkey+0.72*contact),0.0,0.94)*uShAmt;
    col+=uKey*0.14*pow(1.0-max(dot(N,V),0.0),2.2);
    if(vKind>0.5){
      if(vGlow>0.9){
        float tt=smoothstep(0.10,0.95,clamp(vT,0.0,1.0));
        float gl=clamp(uGlowAmt*1.1,0.0,1.0);
        col*=1.0-(0.26+0.58*smoothstep(0.52,1.0,tt))*(1.0-gl);
        col*=1.0-0.16*tt*gl;
        vec3 cream=vec3(1.05,0.995,0.925);
        vec3 hot=uWarm*1.30;
        col*=1.0-0.20*smoothstep(0.30,0.0,clamp(vT,0.0,1.0))*gl;
        vec3 cw=mix(cream,hot,smoothstep(0.78,1.0,clamp(vT,0.0,1.0)));
        float varr=0.62+0.38*vnoise(vUV*6.5+vec2(4.0,9.0));
        float ef=smoothstep(0.50,0.30,max(abs(vUV.x),abs(vUV.y)));
        float m=clamp(uGlowAmt*pow(clamp(vGlow,0.0,1.0),0.50)*varr*(0.40+0.60*ef),0.0,1.0);
        col=mix(col,cw,m);
      }
      else col=mix(col*1.06,uWarm*0.75,clamp(0.18*uGlowAmt,0.0,1.0));
    }
    vec3 H=normalize(uLight+V);
    col+=uKey*pow(max(dot(N,H),0.0),26.0)*0.05;
    col*=0.965+0.06*vnoise(vUV*21.0+vec2(3.0,7.0));
  }
  o=vec4(col,1.0);
}`;

const VS_QUAD=`#version 300 es
precision highp float;
layout(location=0) in vec2 aP;
out vec2 vUV;
void main(){ vUV=aP*0.5+0.5; gl_Position=vec4(aP,0.0,1.0); }`;

const VS_FLOOR=`#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
uniform mat4 uVP;
out vec3 vPos;
void main(){ vPos=aPos; gl_Position=uVP*vec4(aPos,1.0); }`;

const FS_FLOOR=`#version 300 es
precision highp float;
in vec3 vPos;
uniform vec3 uCamPos, uFloor, uWarm;
uniform float uGlowAmt;
out vec4 o;
${GLSL_COMMON}
void main(){
  vec2 q=vPos.xz;
  vec3 L=vec3(0.0,0.30,0.0);
  float d=length(vPos-L);
  float pool=1.0/(1.0+d*d*3.90);
  float sd=max(abs(q.x),abs(q.y))-0.5;
  float sh=smoothstep(-0.02,0.30,sd);
  float lit=pool*(0.09+0.91*sh);
  vec3 col=uFloor*lit*2.15;
  col+=vec3(1.0,0.42,0.16)*uGlowAmt*0.075*exp(-max(sd,0.0)*4.0)*(0.4+0.6*sh);
  float r=length(q);
  col*=exp(-r*r*0.105);
  col*=0.90+0.20*vnoise(q*3.2);
  o=vec4(col,1.0);
}`;

const FS_BRIGHT=`#version 300 es
precision highp float;
in vec2 vUV; uniform sampler2D uTex; uniform float uThresh;
out vec4 o;
void main(){
  vec3 c=texture(uTex,vUV).rgb;
  float warm=c.r-max(c.g,c.b);
  float k=smoothstep(uThresh,uThresh+0.26,warm);
  o=vec4(c*k,1.0);
}`;

const FS_BLUR=`#version 300 es
precision highp float;
in vec2 vUV; uniform sampler2D uTex; uniform vec2 uDir;
out vec4 o;
void main(){
  vec3 s=texture(uTex,vUV).rgb*0.2270270270;
  s+=texture(uTex,vUV+uDir*1.3846153846).rgb*0.3162162162;
  s+=texture(uTex,vUV-uDir*1.3846153846).rgb*0.3162162162;
  s+=texture(uTex,vUV+uDir*3.2307692308).rgb*0.0702702703;
  s+=texture(uTex,vUV-uDir*3.2307692308).rgb*0.0702702703;
  o=vec4(s,1.0);
}`;

const FS_COMP=`#version 300 es
precision highp float;
in vec2 vUV;
uniform sampler2D uScene, uBloom;
uniform vec2 uRes;
uniform float uGrain, uBloomK, uTime, uVig, uExposure;
out vec4 o;
${GLSL_COMMON}
vec3 toSRGB(vec3 c){ return mix(c*12.92, 1.055*pow(max(c,vec3(1e-5)),vec3(1.0/2.4))-0.055, step(0.0031308,c)); }
void main(){
  vec3 c=texture(uScene,vUV).rgb;
  c+=texture(uBloom,vUV).rgb*uBloomK;
  c=aces(c*uExposure);
  vec2 d=vUV-0.5;
  c*=mix(1.0,1.0-smoothstep(0.25,0.78,length(d))*uVig,1.0);
  c=toSRGB(clamp(c,0.0,1.0));
  float g=hash21(vUV*uRes+uTime*vec2(37.0,17.0))-0.5;
  c+=g*(uGrain/255.0)*(1.0-0.55*max(c.r,max(c.g,c.b)));
  vec2 dc=floor(vUV*uRes/26.0);
  float h=hash21(dc);
  if(h>0.985){
    vec2 off=vec2(hash21(dc+7.3),hash21(dc+13.7))-0.5;
    vec2 pc=(dc+0.5+off*0.7)*26.0/uRes;
    float r=length((vUV-pc)*uRes);
    c+=vec3(0.028,0.024,0.019)*exp(-r*r/7.0)*step(0.5,fract(h*137.0));
  }
  o=vec4(c,1.0);
}`;

// ============================================================ webgl setup
const canvas=document.getElementById('gl');
const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
function fail(msg){
  document.getElementById('poster').style.display='block';
  canvas.style.display='none';
  window.__scene={ready:false,fail:msg,stats:()=>({tier:-1,draws:0,tris:0})};
}
if(!gl){ fail('no webgl2'); return; }
function compile(type,src){
  const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)+"\n"+src);
  return s;
}
function program(vs,fs){
  const p=gl.createProgram();
  gl.attachShader(p,compile(gl.VERTEX_SHADER,vs));
  gl.attachShader(p,compile(gl.FRAGMENT_SHADER,fs));
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u={}, n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
  for(let i=0;i<n;i++){ const info=gl.getActiveUniform(p,i); u[info.name.replace(/\[0\]$/,'')]=gl.getUniformLocation(p,info.name); }
  return {p,u};
}
let progObj,progFloor,progBright,progBlur,progComp;
try{
  progObj=program(VS_OBJ,FS_OBJ);
  progFloor=program(VS_FLOOR,FS_FLOOR);
  progBright=program(VS_QUAD,FS_BRIGHT);
  progBlur=program(VS_QUAD,FS_BLUR);
  progComp=program(VS_QUAD,FS_COMP);
}catch(e){ fail(String(e.message||e)); return; }

const HDR = !!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
function makeTarget(w,h){
  const tex=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,tex);
  if(HDR) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);
  else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const fb=gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
  const depth=gl.createRenderbuffer();
  gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  return {tex,fb,w,h};
}
function makePlainTarget(w,h){
  const tex=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,tex);
  if(HDR) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);
  else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const fb=gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  return {tex,fb,w,h};
}
const quadBuf=gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER,quadBuf);
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
function drawQuad(){ gl.bindBuffer(gl.ARRAY_BUFFER,quadBuf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0); gl.drawArrays(gl.TRIANGLE_STRIP,0,4); }

// ============================================================ scene data
const cube=buildCube();
// ---- cast-shadow field: per face, 2D field of shadow cast by the cut + contact darkening at the cut mouth
const SHADOW_N = 384, SHADOW_MAXD = 0.14;
function smoothstepf(a,b,x){ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); }
function buildShadowField(cuts){
  const N=SHADOW_N, data=new Uint8Array(N*N*4*6);
  const castBuf=new Float32Array(N*N*6), contactBuf=new Float32Array(N*N*6);
  const L=v3.norm([0.40,0.62,-0.22]);
  const CN=64;
  function segDist(px,py,cut){
    let best=1e9,bx=0,by=0;
    for(let k=0;k+1<cut.length;k++){
      const a=cut[k], b=cut[k+1];
      const ex=b[0]-a[0], ey=b[1]-a[1];
      const el2=ex*ex+ey*ey||1e-9;
      let t=((px-a[0])*ex+(py-a[1])*ey)/el2;
      t=Math.max(0,Math.min(1,t));
      const qx=a[0]+ex*t, qy=a[1]+ey*t;
      const dx=px-qx, dy=py-qy, d2=dx*dx+dy*dy;
      if(d2<best){ best=d2; bx=qx; by=qy; }
    }
    return [Math.sqrt(best),bx,by];
  }
  const B=16, bcell=1/B;
  function cellOf(v){ return Math.max(0,Math.min(B-1,Math.floor((v+0.5)*B))); }
  for(let f=0;f<6;f++){
    const face=FACES[f], cut=cuts[f];
    const l2=[v3.dot(L,face.u), v3.dot(L,face.v)];
    const ll=Math.hypot(l2[0],l2[1]);
    const dd = ll>1e-5 ? [-l2[0]/ll, -l2[1]/ll] : [0,0];
    // bucket the cut's segments by grid cell so each texel tests only nearby ones
    const buckets=new Array(B*B); for(let i=0;i<buckets.length;i++) buckets[i]=[];
    for(let k=0;k+1<cut.length;k++){
      const a=cut[k], b=cut[k+1];
      const i0=cellOf(Math.min(a[0],b[0])), i1=cellOf(Math.max(a[0],b[0]));
      const j0=cellOf(Math.min(a[1],b[1])), j1=cellOf(Math.max(a[1],b[1]));
      for(let jj=j0;jj<=j1;jj++) for(let ii=i0;ii<=i1;ii++) buckets[jj*B+ii].push(k);
    }
    function nearDist(px,py,ci,cj){
      let best=1e9,bx=0,by=0,found=false;
      for(let bj=Math.max(0,cj-2);bj<=Math.min(B-1,cj+2);bj++)
        for(let bi=Math.max(0,ci-2);bi<=Math.min(B-1,ci+2);bi++){
          const list=buckets[bj*B+bi];
          for(let n=0;n<list.length;n++){
            const k=list[n], a=cut[k], b=cut[k+1];
            const ex=b[0]-a[0], ey=b[1]-a[1];
            const el2=ex*ex+ey*ey||1e-9;
            let t=((px-a[0])*ex+(py-a[1])*ey)/el2;
            t=Math.max(0,Math.min(1,t));
            const qx=a[0]+ex*t, qy=a[1]+ey*t;
            const dx=px-qx, dy=py-qy, d2=dx*dx+dy*dy;
            found=true;
            if(d2<best){ best=d2; bx=qx; by=qy; }
          }
        }
      return found ? [Math.sqrt(best),bx,by] : [1e3,px,py];
    }
    const coarse=new Float32Array(CN*CN);
    for(let j=0;j<CN;j++) for(let i=0;i<CN;i++){
      const px=(i+0.5)/CN-0.5, py=(j+0.5)/CN-0.5;
      coarse[j*CN+i]=nearDist(px,py,cellOf(px),cellOf(py))[0];
    }
    const cell=1/CN, lim=0.090;
    for(let j=0;j<N;j++){
      const py=(j+0.5)/N-0.5;
      const cj=Math.min(CN-1,Math.max(0,Math.floor((py+0.5)*CN)));
      for(let i=0;i<N;i++){
        const px=(i+0.5)/N-0.5;
        const ci=Math.min(CN-1,Math.max(0,Math.floor((px+0.5)*CN)));
        let cmin=1e9;
        for(let bj=Math.max(0,cj-1);bj<=Math.min(CN-1,cj+1);bj++)
          for(let bi=Math.max(0,ci-1);bi<=Math.min(CN-1,ci+1);bi++)
            cmin=Math.min(cmin,coarse[bj*CN+bi]);
        const q=(f*N+j)*N+i;
        if(cmin-cell*1.8>lim){ continue; }
        const [dist,bx,by]=nearDist(px,py,cellOf(px),cellOf(py));
        const sdist=(px-bx)*dd[0]+(py-by)*dd[1];
        castBuf[q]=Math.min(1,dist/SHADOW_MAXD);                       // distance
        contactBuf[q]=0.5+0.5*Math.max(-1,Math.min(1,sdist/0.010));    // which side, smoothly
      }
    }
  }
  for(let f=0;f<6;f++) for(let j=0;j<N;j++) for(let i=0;i<N;i++){
    const o=((f*N+j)*N+i)*4, q=(f*N+j)*N+i;
    if(castBuf[q]===0){ data[o]=255; data[o+1]=128; data[o+2]=0; data[o+3]=255; continue; }
    data[o]=Math.round(castBuf[q]*255);
    data[o+1]=Math.round(contactBuf[q]*255);
    data[o+2]=0; data[o+3]=255;
  }
  return data;
}
// append dark interior core so gaps never show through to the background
(function(){
  const verts=Array.from(cube.verts), tris=Array.from(cube.tris);
  const h=0.5-CFG.thick*0.85;
  const faces=[
    {n:[0,1,0],u:[1,0,0],v:[0,0,-1]},{n:[0,-1,0],u:[1,0,0],v:[0,0,1]},
    {n:[1,0,0],u:[0,0,-1],v:[0,1,0]},{n:[-1,0,0],u:[0,0,1],v:[0,1,0]},
    {n:[0,0,1],u:[1,0,0],v:[0,1,0]},{n:[0,0,-1],u:[-1,0,0],v:[0,1,0]},
  ];
  for(const f of faces){
    const base=verts.length/VSTRIDE;
    const cs=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(const c of cs){
      verts.push(
        f.n[0]*h+f.u[0]*c[0]*h+f.v[0]*c[1]*h,
        f.n[1]*h+f.u[1]*c[0]*h+f.v[1]*c[1]*h,
        f.n[2]*h+f.u[2]*c[0]*h+f.v[2]*c[1]*h,
        f.n[0],f.n[1],f.n[2], c[0],c[1], 5,0,0,15,0);
    }
    const dot=v3.dot(f.n,f.u);
    if(dot>=0){ tris.push(base,base+1,base+2, base,base+2,base+3); }
    else { tris.push(base,base+2,base+1, base,base+3,base+2); }
  }
  cube.verts=new Float32Array(verts); cube.tris=new Uint16Array(tris);
})();
const vbo=gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
gl.bufferData(gl.ARRAY_BUFFER,cube.verts,gl.STATIC_DRAW);
const ibo=gl.createBuffer();
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,cube.tris,gl.STATIC_DRAW);
const triCount=cube.tris.length/3;

const shadowTex=gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D_ARRAY,shadowTex);
gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,SHADOW_N,SHADOW_N,6,0,gl.RGBA,gl.UNSIGNED_BYTE,buildShadowField(cube.faceCuts));
gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
gl.bindTexture(gl.TEXTURE_2D_ARRAY,null);

const floorBuf=gl.createBuffer();
const FS_EXT=3.2;
gl.bindBuffer(gl.ARRAY_BUFFER,floorBuf);
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([
  -FS_EXT,-0.5,-FS_EXT, FS_EXT,-0.5,-FS_EXT, -FS_EXT,-0.5,FS_EXT,
  FS_EXT,-0.5,-FS_EXT, FS_EXT,-0.5,FS_EXT, -FS_EXT,-0.5,FS_EXT
]),gl.STATIC_DRAW);

const offArr=new Float32Array(48), sideArr=new Float32Array(48);
for(let i=0;i<12;i++){
  offArr[i*3]=cube.plateNormals[i][0]; offArr[i*3+1]=cube.plateNormals[i][1]; offArr[i*3+2]=cube.plateNormals[i][2];
  sideArr[i*3]=cube.plateSides[i][0]; sideArr[i*3+1]=cube.plateSides[i][1]; sideArr[i*3+2]=cube.plateSides[i][2];
}

// ============================================================ camera
const VP=mat4(), P4=mat4(), V4=mat4();
let camEye=[0,0,3];
function updateCamera(w,h){
  const {yaw,pitch,roll,dist,fov,tx,ty}=CFG.cam;
  const tgt=[tx,ty,0];
  // the reference frame is 900x560; narrower frames pull the camera back so the cube still fits across
  const A0=900/560, aspect=w/h;
  const distEff=dist*Math.min(2.4,Math.pow(Math.max(1,A0/aspect),0.62));
  camEye=[tgt[0]+distEff*Math.sin(yaw)*Math.cos(pitch), tgt[1]+distEff*Math.sin(pitch), tgt[2]+distEff*Math.cos(yaw)*Math.cos(pitch)];
  const upv=[Math.sin(roll||0),Math.cos(roll||0),0];
  lookAt(V4,camEye,tgt,upv);
  perspective(P4,fov*Math.PI/180,w/h,0.35,60);
  mul4(VP,P4,V4);
}
const LIGHT=v3.norm([0.40,0.62,-0.22]);
function lightDir(){ return LIGHT; }

// ============================================================ targets / sizing
let sceneT=null,bloomA=null,bloomB=null,curW=0,curH=0;
const TIERS=[
  {name:'low',  dpr:0.8, bloom:false, scale:0.5, grain:0.7},
  {name:'mid',  dpr:1.0, bloom:true,  scale:0.25,grain:0.85},
  {name:'high', dpr:1.5, bloom:true,  scale:0.25,grain:1.0},
];
let tier=2;
const DBG=Q.has('dbg')?+Q.get('dbg'):0;
function resize(){
  const dpr=Math.min(window.devicePixelRatio||1, TIERS[tier].dpr)*SS;
  const w=Math.max(320,Math.round(canvas.clientWidth*dpr));
  const h=Math.max(200,Math.round(canvas.clientHeight*dpr));
  if(w===curW&&h===curH) return;
  curW=w; curH=h;
  canvas.width=w; canvas.height=h;
  sceneT=makeTarget(w,h);
  const bw=Math.max(64,Math.round(w*TIERS[tier].scale)), bh=Math.max(40,Math.round(h*TIERS[tier].scale));
  bloomA=makePlainTarget(bw,bh); bloomB=makePlainTarget(bw,bh);
}

// ============================================================ render
let sepN=0, sepS=0, glowAmt=0;
const STATS={draws:0,tris:0};
function draw(){
  gl.bindFramebuffer(gl.FRAMEBUFFER,sceneT.fb);
  gl.viewport(0,0,sceneT.w,sceneT.h);
  gl.clearColor(0,0,0,1);
  gl.clearDepth(1);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.disable(gl.CULL_FACE);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  let draws=0;

  // floor
  gl.useProgram(progFloor.p);
  gl.uniformMatrix4fv(progFloor.u.uVP,false,VP);
  gl.uniform3fv(progFloor.u.uCamPos,camEye);
  gl.uniform3fv(progFloor.u.uFloor,CFG.floor);
  gl.uniform3fv(progFloor.u.uWarm,CFG.warm);
  gl.uniform1f(progFloor.u.uGlowAmt,glowAmt);
  if(!DBG){ gl.bindBuffer(gl.ARRAY_BUFFER,floorBuf);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
  gl.drawArrays(gl.TRIANGLES,0,6); draws++; }

  // cube
  gl.useProgram(progObj.p);
  gl.uniformMatrix4fv(progObj.u.uVP,false,VP);
  gl.uniform3fv(progObj.u.uOff,offArr);
  gl.uniform3fv(progObj.u.uSide,sideArr);
  gl.uniform1f(progObj.u.uSepN,sepN);
  gl.uniform1f(progObj.u.uSepS,sepS);
  gl.uniform3fv(progObj.u.uLight,lightDir());
  gl.uniform3fv(progObj.u.uCamPos,camEye);
  gl.uniform3fv(progObj.u.uClay,CFG.clay);
  gl.uniform3fv(progObj.u.uWarm,CFG.warm);
  gl.uniform3fv(progObj.u.uKey,CFG.key);
  gl.uniform3fv(progObj.u.uAmb,CFG.amb);
  gl.uniform3fv(progObj.u.uFill,CFG.fill);
  gl.uniform1f(progObj.u.uGlowAmt,glowAmt);
  gl.uniform1f(progObj.u.uDBG,DBG);
  gl.uniform1f(progObj.u.uShAmt,Math.max(0,Math.min(1,glowAmt)));
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY,shadowTex);
  gl.uniform1i(progObj.u.uShadow,2);
  gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);
  const S=13*4, ATTR=[[3,0],[3,12],[2,24],[1,32],[1,36],[1,40],[1,44],[1,48]];
  for(let i=0;i<8;i++){
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,ATTR[i][0],gl.FLOAT,false,S,ATTR[i][1]);
  }
  gl.drawElements(gl.TRIANGLES,cube.tris.length,gl.UNSIGNED_SHORT,0); draws++;

  gl.disable(gl.DEPTH_TEST);
  // bloom
  let bloomOn=TIERS[tier].bloom;
  if(bloomOn){
    gl.bindFramebuffer(gl.FRAMEBUFFER,bloomA.fb);
    gl.viewport(0,0,bloomA.w,bloomA.h);
    gl.useProgram(progBright.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D,sceneT.tex);
    gl.uniform1i(progBright.u.uTex,0);
    gl.uniform1f(progBright.u.uThresh,0.16);
    drawQuad(); draws++;
    const glowR=Math.max(0,Math.min(1,glowAmt));
    const blurR=[2.6,2.6+3.9*glowR];
    for(let k=0;k<2;k++){
      gl.bindFramebuffer(gl.FRAMEBUFFER,bloomB.fb);
      gl.useProgram(progBlur.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D,bloomA.tex);
      gl.uniform1i(progBlur.u.uTex,0);
      gl.uniform2f(progBlur.u.uDir,blurR[k]/bloomA.w,0);
      drawQuad(); draws++;
      gl.bindFramebuffer(gl.FRAMEBUFFER,bloomA.fb);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D,bloomB.tex);
      gl.uniform2f(progBlur.u.uDir,0,blurR[k]/bloomA.h);
      drawQuad(); draws++;
    }
  }
  // composite
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.viewport(0,0,canvas.width,canvas.height);
  gl.useProgram(progComp.p);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,sceneT.tex);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,bloomOn?bloomA.tex:sceneT.tex);
  gl.uniform1i(progComp.u.uScene,0);
  gl.uniform1i(progComp.u.uBloom,1);
  gl.uniform2f(progComp.u.uRes,canvas.width,canvas.height);
  gl.uniform1f(progComp.u.uGrain,TIERS[tier].grain*CFG.grain);
  gl.uniform1f(progComp.u.uBloomK,bloomOn?0.98:0.0);
  gl.uniform1f(progComp.u.uTime,animTime);
  gl.uniform1f(progComp.u.uVig,0.30);
  gl.uniform1f(progComp.u.uExposure,CFG.exposure);
  drawQuad(); draws++;
  STATS.draws=draws; STATS.tris=triCount;
  // [astrowrap] a real frame has been submitted to the GL context: hand the stage
  // over from the poster to the canvas.
  markPainted();
}

// ============================================================ progress + loop
let animTime=0, progress=0, targetProgress=0, lastT=0, frames=0, acc=0;
const reduceMotion=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const stillParam=Q.has('still')?Math.max(0,Math.min(1,parseFloat(Q.get('still')))):(reduceMotion?0.35:null);
const sepScale=Q.has('sep')?parseFloat(Q.get('sep')):1;

function applyProgress(p){
  const e=Math.max(0,Math.min(1,p));
  const k=Math.pow(e,0.92);
  sepN=CFG.sep.n*sepScale*(k+CFG.gap0);
  sepS=CFG.sep.s*sepScale*(k+CFG.gap0);
  glowAmt=Math.min(1,e*4.2);
  glowAmt=glowAmt*glowAmt*(3-2*glowAmt);
}
// [astrowrap] progress is scoped to the hero section, not the whole document
function scrollProgress(){
  const hero=document.getElementById('hero');
  if(!hero) return 0;
  const total=hero.offsetHeight-window.innerHeight;
  if(total<=0) return 0;
  const scrolled=-hero.getBoundingClientRect().top;
  return Math.max(0,Math.min(1,scrolled/total));
}
// [astrowrap] stop the render loop while the hero is off screen
let sceneVisible=true;
if('IntersectionObserver' in window){
  const watchEl=document.getElementById('hero')||document.getElementById('cube-stage');
  if(watchEl){ new IntersectionObserver(function(es){ sceneVisible=es[0].isIntersecting; },{rootMargin:'120px 0px'}).observe(watchEl); }
}
// [astrowrap] tell the page when a frame has actually been drawn, so the poster can
// hand over to the canvas without a flash of empty black.
let painted=false;
function markPainted(){
  if(painted) return; painted=true;
  document.documentElement.classList.add('scene-painted');
}
function frame(t){
  const dt=Math.min(0.05,(t-lastT)/1000||0.016); lastT=t;
  animTime+=dt;
  if(!sceneVisible){ requestAnimationFrame(frame); return; }
  if(stillParam!==null){ targetProgress=stillParam; progress=stillParam; }
  else {
    targetProgress=scrollProgress();
    progress+=(targetProgress-progress)*Math.min(1,dt*7.5);
  }
  applyProgress(progress);
  resize();
  draw();
  if(stillParam===null) requestAnimationFrame(frame);
}
function start(){
  resize();
  const p=stillParam!==null?stillParam:scrollProgress();
  progress=p; targetProgress=p; applyProgress(p);
  draw();
  if(stillParam===null) requestAnimationFrame(frame);
  else { draw(); draw(); }
  if(stillParam===null){
    const hint=document.getElementById('hint');
    const onScroll=()=>{ if(scrollProgress()>0.02) hint.classList.add('gone'); };
    window.addEventListener('scroll',onScroll,{passive:true});
  } else {
    document.getElementById('hint').style.display='none';
  }
}

// quality ladder: measure a few frames, step down if slow
(function autoTier(){
  if(Q.has('tier')){ tier=Math.max(0,Math.min(2,+Q.get('tier'))); return; }
  const dbg=gl.getExtension('WEBGL_debug_renderer_info');
  const rn=dbg?String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)):'';
  if(/swiftshader|llvmpipe|software|basic render/i.test(rn)){ tier=0; return; }
  tier=2;
})();

updateCamera(canvas.clientWidth||900, canvas.clientHeight||560);
start();

// adaptive step-down during the first seconds
let probeFrames=0, probeAcc=0, probeStart=0;
function probe(){
  if(stillParam!==null) return;
  requestAnimationFrame(function(t){
    if(!probeStart) probeStart=t;
    probeFrames++; probeAcc+=1;
    if(t-probeStart>1200 && probeFrames>0){
      const fps=probeFrames*1000/(t-probeStart);
      if(fps<24 && tier>0){ tier--; curW=0; resize(); }
    }
  });
}
if(stillParam===null) setTimeout(probe,900);

window.__scene={
  ready:true,
  setProgress(p){ progress=p; targetProgress=p; applyProgress(p); if(stillParam!==null) draw(); },
  stats(){ let nan=0; for(let i=0;i<cube.verts.length;i++) if(!isFinite(cube.verts[i])) nan++;
           const pr=(p)=>{const o=[0,0,0,0];for(let r=0;r<4;r++){o[r]=VP[r]*p[0]+VP[4+r]*p[1]+VP[8+r]*p[2]+VP[12+r];}return o.map(v=>+v.toFixed(2));};
           return {tier,draws:STATS.draws,tris:triCount,verts:cube.verts.length/13,plates:12,nan,err:gl.getError(),sepN:+sepN.toFixed(5),sepS:+sepS.toFixed(5),
             camEye:camEye.map(v=>+v.toFixed(2)), cw:canvas.clientWidth, ch:canvas.clientHeight,
             p0:pr([0,0,0]), p1:pr([0.5,0.5,0.5]),
                   width:canvas.width,height:canvas.height}; },
  setTier(t){ tier=Math.max(0,Math.min(2,t)); curW=0; resize(); },
  config:CFG
};
})();
