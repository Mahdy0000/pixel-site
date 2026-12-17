(function(){let e=new URLSearchParams(location.search),t={cam:{yaw:.8763,pitch:.2929,roll:.0211,dist:2.79,fov:36.42,tx:.1408,ty:.1116},sep:{n:.02,s:.022},gap0:0,pinM:.16,bevel:.032,bevelCut:.0245,edge:.0016,thick:.155,clay:[.83,.815,.775],warm:[1,.215,.042],glow:1,floor:[.085,.068,.052],key:[.845,.7,.395],amb:[.425,.378,.292],fill:[0,0,0],exposure:.94,grain:3.4};e.has(`yaw`)&&(t.cam.yaw=+e.get(`yaw`)),e.has(`pitch`)&&(t.cam.pitch=+e.get(`pitch`)),e.has(`dist`)&&(t.cam.dist=+e.get(`dist`)),e.has(`fov`)&&(t.cam.fov=+e.get(`fov`)),e.has(`ty`)&&(t.cam.ty=+e.get(`ty`)),e.has(`bv`)&&(t.bevel=+e.get(`bv`),t.bevelCut=+e.get(`bv`)),e.has(`bvo`)&&(t.bevel=+e.get(`bvo`)),e.has(`sn`)&&(t.sep.n=+e.get(`sn`)),e.has(`ss`)&&(t.sep.s=+e.get(`ss`)),e.has(`pm`)&&(t.pinM=+e.get(`pm`));let n=e.has(`sup`)?+e.get(`sup`):1,r={add:(e,t)=>[e[0]+t[0],e[1]+t[1],e[2]+t[2]],sub:(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],mul:(e,t)=>[e[0]*t,e[1]*t,e[2]*t],dot:(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],cross:(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],norm:e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]},lerp:(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n]};function i(){return new Float32Array(16)}function a(e,t,n,r,i){let a=1/Math.tan(t/2);return e.fill(0),e[0]=a/n,e[5]=a,e[10]=(i+r)/(r-i),e[11]=-1,e[14]=2*i*r/(r-i),e}function o(e,t,n,i){let a=r.norm(r.sub(t,n)),o=r.norm(r.cross(i,a)),s=r.cross(a,o);return e[0]=o[0],e[1]=s[0],e[2]=a[0],e[3]=0,e[4]=o[1],e[5]=s[1],e[6]=a[1],e[7]=0,e[8]=o[2],e[9]=s[2],e[10]=a[2],e[11]=0,e[12]=-r.dot(o,t),e[13]=-r.dot(s,t),e[14]=-r.dot(a,t),e[15]=1,e}function s(e,t,n){for(let r=0;r<4;r++)for(let i=0;i<4;i++)e[r*4+i]=t[i]*n[r*4]+t[4+i]*n[r*4+1]+t[8+i]*n[r*4+2]+t[12+i]*n[r*4+3];return e}function c(e){let t=0;for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length];t+=r[0]*i[1]-i[0]*r[1]}return t*.5}function l(e){return c(e)<0?e.slice().reverse():e}function u(e,t){let n=e.length,r=[],i=[],a=[];for(let t=0;t<n;t++){let r=e[t],o=e[(t+1)%n],s=[o[0]-r[0],o[1]-r[1]],c=Math.hypot(s[0],s[1])||1;s=[s[0]/c,s[1]/c],a.push(s),i.push([-s[1],s[0]])}for(let o=0;o<n;o++){let s=(o-1+n)%n,c=t[s],l=t[o],u=i[s],d=i[o],f=[e[s][0]+u[0]*c,e[s][1]+u[1]*c],p=[e[o][0]+d[0]*l,e[o][1]+d[1]*l],m=a[s],h=a[o],g=m[0]*h[1]-m[1]*h[0];if(Math.abs(g)<1e-6){r.push([p[0],p[1]]);continue}let _=p[0]-f[0],v=p[1]-f[1],y=(_*h[1]-v*h[0])/g,b=f[0]+m[0]*y,x=f[1]+m[1]*y,S=e[o][0],C=e[o][1],w=.42*Math.min(Math.hypot(e[(o+1)%n][0]-S,e[(o+1)%n][1]-C),Math.hypot(S-e[s][0],C-e[s][1]))+.004,T=Math.hypot(b-S,x-C);if(T>w){let e=w/T;r.push([S+(b-S)*e,C+(x-C)*e])}else r.push([b,x])}return r}function d(e,t){return Math.abs((e[t[1]][0]-e[t[0]][0])*(e[t[2]][1]-e[t[0]][1])-(e[t[1]][1]-e[t[0]][1])*(e[t[2]][0]-e[t[0]][0]))/2}function f(e,t){let n=0;for(let r of t)n+=d(e,r);let r=c(e);return r>1e-9?n/r:1}function p(e,t){let n=1,r=u(e,t.map(e=>e*n)),i=h(r);for(let a=0;a<6&&!(f(r,i)>.97);a++)n*=.55,r=u(e,t.map(e=>e*n)),i=h(r);return{ring:r,tris:i,k:n}}function m(e,t,n,r){let i=(e[0]-n[0])*(t[1]-n[1])-(t[0]-n[0])*(e[1]-n[1]),a=(e[0]-r[0])*(n[1]-r[1])-(n[0]-r[0])*(e[1]-r[1]),o=(e[0]-t[0])*(r[1]-t[1])-(r[0]-t[0])*(e[1]-t[1]);return!((i<0||a<0||o<0)&&(i>0||a>0||o>0))}function h(e){let t=e.length;if(t<3)return[];let n=[...Array(t).keys()],r=[],i=0;for(;n.length>3&&i++<4e3;){let t=!1;for(let i=0;i<n.length;i++){let a=n.length,o=n[(i-1+a)%a],s=n[i],c=n[(i+1)%a],l=e[o],u=e[s],d=e[c];if((u[0]-l[0])*(d[1]-l[1])-(u[1]-l[1])*(d[0]-l[0])<=1e-11)continue;let f=!0;for(let t=0;t<a;t++){let r=n[t];if(r!==o&&r!==s&&r!==c&&m(e[r],l,u,d)){f=!1;break}}if(f){r.push([o,s,c]),n.splice(i,1),t=!0;break}}if(!t)break}return n.length===3&&r.push([n[0],n[1],n[2]]),r}function g(e,t){let n=[],r=e.length;for(let i=0;i<r-1;i++){let a=e[Math.max(0,i-1)],o=e[i],s=e[i+1],c=e[Math.min(r-1,i+2)],l=Math.max(2,Math.round(t/(r-1)));for(let e=0;e<l;e++){let t=e/l,r=t*t,i=r*t,u=.5*(2*o[0]+(-a[0]+s[0])*t+(2*a[0]-5*o[0]+4*s[0]-c[0])*r+(-a[0]+3*o[0]-3*s[0]+c[0])*i),d=.5*(2*o[1]+(-a[1]+s[1])*t+(2*a[1]-5*o[1]+4*s[1]-c[1])*r+(-a[1]+3*o[1]-3*s[1]+c[1])*i);n.push([u,d])}}return n.push(e[r-1].slice()),n}let _=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];function v(e,t){let n=_[e],r=_[(e+1)%4];return[n[0]+(r[0]-n[0])*t,n[1]+(r[1]-n[1])*t]}function y(e,t){let n=[],r=(e+1)%4,i=0;for(;i++<5&&(n.push(_[r].slice()),r!==t);)r=(r+1)%4;return n}function b(e,t){let n=e-t;for(;n>Math.PI;)n-=2*Math.PI;for(;n<-Math.PI;)n+=2*Math.PI;return n}function x(e){let t=v(e.from[0],e.from[1]),n=v(e.to[0],e.to[1]),r=g([t].concat(e.ctrl,[n]),110);if(e.knob){let{u:t,r:n,side:i}=e.knob,a=Math.max(2,Math.min(r.length-3,Math.round(t*(r.length-1)))),o=r[a],s=[r[a+1][0]-r[a-1][0],r[a+1][1]-r[a-1][1]],c=Math.hypot(s[0],s[1])||1;s=[s[0]/c,s[1]/c];let l=[-s[1]*i,s[0]*i],u=n*.66,d=[o[0]+l[0]*(n+u*.55),o[1]+l[1]*(n+u*.55)],f=[o[0]-s[0]*u*.5,o[1]-s[1]*u*.5],p=[o[0]+s[0]*u*.5,o[1]+s[1]*u*.5],m=Math.atan2(f[1]-d[1],f[0]-d[0]),h=b(Math.atan2(p[1]-d[1],p[0]-d[0]),m),g=m+h*.5,_=Math.atan2(l[1],l[0]);Math.abs(b(g,_))>Math.PI*.5&&(h=h>0?h-2*Math.PI:h+2*Math.PI);let v=[];for(let e=0;e<=26;e++){let t=m+e/26*h;v.push([d[0]+Math.cos(t)*n,d[1]+Math.sin(t)*n])}r=r.slice(0,a).concat(v).concat(r.slice(a+1))}return r}let S={top:{from:[3,.3],to:[1,.34],ctrl:[[-.3,.16],[-.02,.02],[.24,.2]],knob:{u:.42,r:.132,side:1}},px:{from:[0,.2],to:[2,.44],ctrl:[[-.22,-.14],[-.1,.16],[.2,.3]],knob:{u:.55,r:.132,side:-1}},nx:{from:[2,.34],to:[0,.62],ctrl:[[.1,.22],[-.16,.02],[.06,-.18]],knob:{u:.46,r:.132,side:1}},pz:{from:[0,.36],to:[2,.3],ctrl:[[-.1,-.12],[.18,.06],[-.02,.24]],knob:{u:.52,r:.132,side:-1}},nz:{from:[3,.4],to:[1,.36],ctrl:[[-.12,.2],[.16,.06],[-.06,-.16]],knob:{u:.5,r:.132,side:1}},ny:{from:[0,.24],to:[2,.6],ctrl:[[-.16,-.16],[.12,.04],[-.1,.2]],knob:{u:.5,r:.125,side:-1}}},C=[{key:`top`,n:[0,1,0],u:[1,0,0],v:[0,0,-1]},{key:`ny`,n:[0,-1,0],u:[1,0,0],v:[0,0,1]},{key:`px`,n:[1,0,0],u:[0,0,-1],v:[0,1,0]},{key:`nx`,n:[-1,0,0],u:[0,0,1],v:[0,1,0]},{key:`pz`,n:[0,0,1],u:[1,0,0],v:[0,1,0]},{key:`nz`,n:[0,0,-1],u:[-1,0,0],v:[0,1,0]}],w=`
vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0); }
float hash21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  float a=hash21(i), b=hash21(i+vec2(1.0,0.0)), c=hash21(i+vec2(0.0,1.0)), d=hash21(i+vec2(1.0,1.0));
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
}
`,T=`#version 300 es
precision highp float;
in vec3 vPos; in vec3 vNrm; in vec2 vUV; in float vKind; in float vT; in float vGlow;
flat in float vFaceIdx;
uniform highp sampler2DArray uShadow;
uniform float uShAmt;
uniform vec3 uLight, uCamPos, uClay, uWarm, uKey, uAmb, uFill;
uniform float uGlowAmt;
uniform float uDBG;
out vec4 o;
${w}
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
}`,E=`#version 300 es
precision highp float;
layout(location=0) in vec2 aP;
out vec2 vUV;
void main(){ vUV=aP*0.5+0.5; gl_Position=vec4(aP,0.0,1.0); }`,D=`#version 300 es
precision highp float;
in vec3 vPos;
uniform vec3 uCamPos, uFloor, uWarm;
uniform float uGlowAmt;
out vec4 o;
${w}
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
}`,ee=`#version 300 es
precision highp float;
in vec2 vUV;
uniform sampler2D uScene, uBloom;
uniform vec2 uRes;
uniform float uGrain, uBloomK, uTime, uVig, uExposure;
out vec4 o;
${w}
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
}`,O=document.getElementById(`gl`),k=O.getContext(`webgl2`,{antialias:!1,alpha:!1,powerPreference:`high-performance`,preserveDrawingBuffer:!1});function te(e){document.getElementById(`poster`).style.display=`block`,O.style.display=`none`,window.__scene={ready:!1,fail:e,stats:()=>({tier:-1,draws:0,tris:0})}}if(!k){te(`no webgl2`);return}function A(e,t){let n=k.createShader(e);if(k.shaderSource(n,t),k.compileShader(n),!k.getShaderParameter(n,k.COMPILE_STATUS))throw Error(k.getShaderInfoLog(n)+`
`+t);return n}function j(e,t){let n=k.createProgram();if(k.attachShader(n,A(k.VERTEX_SHADER,e)),k.attachShader(n,A(k.FRAGMENT_SHADER,t)),k.linkProgram(n),!k.getProgramParameter(n,k.LINK_STATUS))throw Error(k.getProgramInfoLog(n));let r={},i=k.getProgramParameter(n,k.ACTIVE_UNIFORMS);for(let e=0;e<i;e++){let t=k.getActiveUniform(n,e);r[t.name.replace(/\[0\]$/,``)]=k.getUniformLocation(n,t.name)}return{p:n,u:r}}let M,N,P,F,I;try{M=j(`#version 300 es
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
}`,T),N=j(`#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
uniform mat4 uVP;
out vec3 vPos;
void main(){ vPos=aPos; gl_Position=uVP*vec4(aPos,1.0); }`,D),P=j(E,`#version 300 es
precision highp float;
in vec2 vUV; uniform sampler2D uTex; uniform float uThresh;
out vec4 o;
void main(){
  vec3 c=texture(uTex,vUV).rgb;
  float warm=c.r-max(c.g,c.b);
  float k=smoothstep(uThresh,uThresh+0.26,warm);
  o=vec4(c*k,1.0);
}`),F=j(E,`#version 300 es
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
}`),I=j(E,ee)}catch(e){te(String(e.message||e));return}let ne=!!(k.getExtension(`EXT_color_buffer_float`)||k.getExtension(`EXT_color_buffer_half_float`));function re(e,t){let n=k.createTexture();k.bindTexture(k.TEXTURE_2D,n),ne?k.texImage2D(k.TEXTURE_2D,0,k.RGBA16F,e,t,0,k.RGBA,k.HALF_FLOAT,null):k.texImage2D(k.TEXTURE_2D,0,k.RGBA8,e,t,0,k.RGBA,k.UNSIGNED_BYTE,null),k.texParameteri(k.TEXTURE_2D,k.TEXTURE_MIN_FILTER,k.LINEAR),k.texParameteri(k.TEXTURE_2D,k.TEXTURE_MAG_FILTER,k.LINEAR),k.texParameteri(k.TEXTURE_2D,k.TEXTURE_WRAP_S,k.CLAMP_TO_EDGE),k.texParameteri(k.TEXTURE_2D,k.TEXTURE_WRAP_T,k.CLAMP_TO_EDGE);let r=k.createFramebuffer();k.bindFramebuffer(k.FRAMEBUFFER,r),k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,n,0);let i=k.createRenderbuffer();return k.bindRenderbuffer(k.RENDERBUFFER,i),k.renderbufferStorage(k.RENDERBUFFER,k.DEPTH_COMPONENT16,e,t),k.framebufferRenderbuffer(k.FRAMEBUFFER,k.DEPTH_ATTACHMENT,k.RENDERBUFFER,i),k.bindFramebuffer(k.FRAMEBUFFER,null),{tex:n,fb:r,w:e,h:t}}function ie(e,t){let n=k.createTexture();k.bindTexture(k.TEXTURE_2D,n),ne?k.texImage2D(k.TEXTURE_2D,0,k.RGBA16F,e,t,0,k.RGBA,k.HALF_FLOAT,null):k.texImage2D(k.TEXTURE_2D,0,k.RGBA8,e,t,0,k.RGBA,k.UNSIGNED_BYTE,null),k.texParameteri(k.TEXTURE_2D,k.TEXTURE_MIN_FILTER,k.LINEAR),k.texParameteri(k.TEXTURE_2D,k.TEXTURE_MAG_FILTER,k.LINEAR),k.texParameteri(k.TEXTURE_2D,k.TEXTURE_WRAP_S,k.CLAMP_TO_EDGE),k.texParameteri(k.TEXTURE_2D,k.TEXTURE_WRAP_T,k.CLAMP_TO_EDGE);let r=k.createFramebuffer();return k.bindFramebuffer(k.FRAMEBUFFER,r),k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,n,0),k.bindFramebuffer(k.FRAMEBUFFER,null),{tex:n,fb:r,w:e,h:t}}let ae=k.createBuffer();k.bindBuffer(k.ARRAY_BUFFER,ae),k.bufferData(k.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),k.STATIC_DRAW);function oe(){k.bindBuffer(k.ARRAY_BUFFER,ae),k.enableVertexAttribArray(0),k.vertexAttribPointer(0,2,k.FLOAT,!1,0,0),k.drawArrays(k.TRIANGLE_STRIP,0,4)}let L=function(){let e=[],n=[],i=.5;t.bevel;let a=t.thick,o=0,s=[],c=[],d=[],f=1-2*t.edge;function m(n,r,a,s,c,l,u){let d=[n.n[0]*(i-a)+n.u[0]*r[0]*f+n.v[0]*r[1]*f,n.n[1]*(i-a)+n.u[1]*r[0]*f+n.v[1]*r[1]*f,n.n[2]*(i-a)+n.u[2]*r[0]*f+n.v[2]*r[1]*f],p=Math.min(.5-Math.abs(r[0]),.5-Math.abs(r[1])),m=Math.max(0,Math.min(1,p/t.pinM));return m=m*m*(3-2*m),e.push(d[0],d[1],d[2],s[0],s[1],s[2],r[0],r[1],c,l,u,o,m),e.length/13-1}function g(t,i){let a=t[0],o=t[1],s=t[2],c=[e[a*13],e[a*13+1],e[a*13+2]],l=[e[o*13],e[o*13+1],e[o*13+2]],u=[e[s*13],e[s*13+1],e[s*13+2]],d=r.cross(r.sub(l,c),r.sub(u,c));r.dot(d,i)<0?n.push(a,s,o):n.push(a,o,s)}function b(e,t,n,r){g([e,t,n],r)}function w(e,t,n,r,i){g([e,t,n],i),g([e,n,r],i)}for(let e of C){let n=x(S[e.key]);d.push(n.map(e=>[e[0],e[1]])),n[0],n[n.length-1],v(S[e.key].from[0],S[e.key].from[1]),v(S[e.key].to[0],S[e.key].to[1]);let i=y(S[e.key].to[0],S[e.key].from[0]),f=y(S[e.key].from[0],S[e.key].to[0]),g=n.concat(i),C=n.slice().reverse().concat(f),T=[{poly:l(g),cutCount:n.length},{poly:l(C),cutCount:n.length}];for(let i of T){let l=i.poly,d=Array(l.length).fill(0);for(let e=0;e<l.length;e++){let t=l[e],n=Math.abs(Math.abs(t[0])-.5)<1e-4||Math.abs(Math.abs(t[1])-.5)<1e-4,r=_.some(e=>Math.abs(e[0]-t[0])<1e-6&&Math.abs(e[1]-t[1])<1e-6);d[e]=+(!r&&!n)}let f=-1;for(let e=0;e<l.length;e++)if(d[e]){f=e;break}if(f>=0)for(let e=0;e<l.length;e++){if(d[e])continue;let t=d[(e-1+l.length)%l.length],n=d[(e+1)%l.length];if((t&&n)===!1&&(t||n)){let t=l[e];_.some(e=>Math.abs(e[0]-t[0])<1e-6&&Math.abs(e[1]-t[1])<1e-6)||(d[e]=1)}}let g=0,v=0;for(let e of l)g+=e[0],v+=e[1];g/=l.length,v/=l.length;let y=0,x=0;for(let e of n)y+=e[0],x+=e[1];y/=n.length,x/=n.length;let S=g-y,C=v-x,T=Math.hypot(S,C)||1;S/=T,C/=T,s.push(e.n),c.push([e.u[0]*S+e.v[0]*C,e.u[1]*S+e.v[1]*C,e.u[2]*S+e.v[2]*C]),l.map((e,n)=>d[n]?t.bevelCut:0);let E=l.map((e,n)=>d[n]&&d[(n+1)%l.length]?t.bevelCut:0),D=p(l,E),ee=D.ring,O=E.map((e,n)=>d[n]?t.edge*.5:e*.5),k=u(l,O),te=u(l,E.map(e=>e*D.k*.6)),A=e.n,j=ee.map((t,n)=>m(e,t,0,A,0,0,d[n]?-1:0));for(let e of D.tris)b(j[e[0]],j[e[1]],j[e[2]],A);for(let t=0;t<l.length;t++){let n=(t+1)%l.length;if(!(d[t]&&d[n]))continue;let i=l[t],o=l[n],s=o[0]-i[0],c=o[1]-i[1],u=Math.hypot(s,c)||1;s/=u,c/=u;let f=[c,-s],p=[e.u[0]*f[0]+e.v[0]*f[1],e.u[1]*f[0]+e.v[1]*f[1],e.u[2]*f[0]+e.v[2]*f[1]],h=r.norm(r.add(A,r.mul(p,1.15))),g=O[t]*D.k,_=O[n]*D.k,v=j[t],y=j[n],b=m(e,k[t],g,h,1,1,1),x=m(e,k[n],_,h,1,1,1);w(v,b,x,y,h);let S=b,C=x,T=m(e,k[t],a,p,2,1,1);w(S,C,m(e,k[n],a,p,2,1,1),T,p)}let M=te.map(t=>m(e,t,a,r.mul(A,-1),3,0,0));for(let e of h(te))b(M[e[0]],M[e[1]],M[e[2]],r.mul(A,-1));o++}}return{verts:new Float32Array(e),tris:new Uint16Array(n),plateNormals:s,plateSides:c,faceCuts:d}}();{let e=Array.from(L.verts),n=Array.from(L.tris),i=.5-t.thick*.85;for(let t of[{n:[0,1,0],u:[1,0,0],v:[0,0,-1]},{n:[0,-1,0],u:[1,0,0],v:[0,0,1]},{n:[1,0,0],u:[0,0,-1],v:[0,1,0]},{n:[-1,0,0],u:[0,0,1],v:[0,1,0]},{n:[0,0,1],u:[1,0,0],v:[0,1,0]},{n:[0,0,-1],u:[-1,0,0],v:[0,1,0]}]){let a=e.length/13;for(let n of[[-1,-1],[1,-1],[1,1],[-1,1]])e.push(t.n[0]*i+t.u[0]*n[0]*i+t.v[0]*n[1]*i,t.n[1]*i+t.u[1]*n[0]*i+t.v[1]*n[1]*i,t.n[2]*i+t.u[2]*n[0]*i+t.v[2]*n[1]*i,t.n[0],t.n[1],t.n[2],n[0],n[1],5,0,0,15,0);r.dot(t.n,t.u)>=0?n.push(a,a+1,a+2,a,a+2,a+3):n.push(a,a+2,a+1,a,a+3,a+2)}L.verts=new Float32Array(e),L.tris=new Uint16Array(n)}let se=k.createBuffer();k.bindBuffer(k.ARRAY_BUFFER,se),k.bufferData(k.ARRAY_BUFFER,L.verts,k.STATIC_DRAW);let ce=k.createBuffer();k.bindBuffer(k.ELEMENT_ARRAY_BUFFER,ce),k.bufferData(k.ELEMENT_ARRAY_BUFFER,L.tris,k.STATIC_DRAW);let le=L.tris.length/3,ue=k.createTexture();k.bindTexture(k.TEXTURE_2D_ARRAY,ue),k.texImage3D(k.TEXTURE_2D_ARRAY,0,k.RGBA8,384,384,6,0,k.RGBA,k.UNSIGNED_BYTE,function(e){let t=new Uint8Array(3538944),n=new Float32Array(884736),i=new Float32Array(884736),a=r.norm([.4,.62,-.22]);function o(e){return Math.max(0,Math.min(15,Math.floor((e+.5)*16)))}for(let t=0;t<6;t++){let s=C[t],c=e[t],l=[r.dot(a,s.u),r.dot(a,s.v)],u=Math.hypot(l[0],l[1]),d=u>1e-5?[-l[0]/u,-l[1]/u]:[0,0],f=Array(256);for(let e=0;e<f.length;e++)f[e]=[];for(let e=0;e+1<c.length;e++){let t=c[e],n=c[e+1],r=o(Math.min(t[0],n[0])),i=o(Math.max(t[0],n[0])),a=o(Math.min(t[1],n[1])),s=o(Math.max(t[1],n[1]));for(let t=a;t<=s;t++)for(let n=r;n<=i;n++)f[t*16+n].push(e)}function p(e,t,n,r){let i=1e9,a=0,o=0,s=!1;for(let l=Math.max(0,r-2);l<=Math.min(15,r+2);l++)for(let r=Math.max(0,n-2);r<=Math.min(15,n+2);r++){let n=f[l*16+r];for(let r=0;r<n.length;r++){let l=n[r],u=c[l],d=c[l+1],f=d[0]-u[0],p=d[1]-u[1],m=f*f+p*p||1e-9,h=((e-u[0])*f+(t-u[1])*p)/m;h=Math.max(0,Math.min(1,h));let g=u[0]+f*h,_=u[1]+p*h,v=e-g,y=t-_,b=v*v+y*y;s=!0,b<i&&(i=b,a=g,o=_)}}return s?[Math.sqrt(i),a,o]:[1e3,e,t]}let m=new Float32Array(4096);for(let e=0;e<64;e++)for(let t=0;t<64;t++){let n=(t+.5)/64-.5,r=(e+.5)/64-.5;m[e*64+t]=p(n,r,o(n),o(r))[0]}for(let e=0;e<384;e++){let r=(e+.5)/384-.5,a=Math.min(63,Math.max(0,Math.floor((r+.5)*64)));for(let s=0;s<384;s++){let c=(s+.5)/384-.5,l=Math.min(63,Math.max(0,Math.floor((c+.5)*64))),u=1e9;for(let e=Math.max(0,a-1);e<=Math.min(63,a+1);e++)for(let t=Math.max(0,l-1);t<=Math.min(63,l+1);t++)u=Math.min(u,m[e*64+t]);let f=(t*384+e)*384+s;if(u-.028125>.09)continue;let[h,g,_]=p(c,r,o(c),o(r)),v=(c-g)*d[0]+(r-_)*d[1];n[f]=Math.min(1,h/.14),i[f]=.5+.5*Math.max(-1,Math.min(1,v/.01))}}}for(let e=0;e<6;e++)for(let r=0;r<384;r++)for(let a=0;a<384;a++){let o=((e*384+r)*384+a)*4,s=(e*384+r)*384+a;n[s]===0?(t[o]=255,t[o+1]=128,t[o+2]=0,t[o+3]=255):(t[o]=Math.round(n[s]*255),t[o+1]=Math.round(i[s]*255),t[o+2]=0,t[o+3]=255)}return t}(L.faceCuts)),k.texParameteri(k.TEXTURE_2D_ARRAY,k.TEXTURE_MIN_FILTER,k.LINEAR),k.texParameteri(k.TEXTURE_2D_ARRAY,k.TEXTURE_MAG_FILTER,k.LINEAR),k.texParameteri(k.TEXTURE_2D_ARRAY,k.TEXTURE_WRAP_S,k.CLAMP_TO_EDGE),k.texParameteri(k.TEXTURE_2D_ARRAY,k.TEXTURE_WRAP_T,k.CLAMP_TO_EDGE),k.bindTexture(k.TEXTURE_2D_ARRAY,null);let de=k.createBuffer(),R=3.2;k.bindBuffer(k.ARRAY_BUFFER,de),k.bufferData(k.ARRAY_BUFFER,new Float32Array([-3.2,-.5,-3.2,R,-.5,-3.2,-3.2,-.5,R,R,-.5,-3.2,R,-.5,R,-3.2,-.5,R]),k.STATIC_DRAW);let z=new Float32Array(48),B=new Float32Array(48);for(let e=0;e<12;e++)z[e*3]=L.plateNormals[e][0],z[e*3+1]=L.plateNormals[e][1],z[e*3+2]=L.plateNormals[e][2],B[e*3]=L.plateSides[e][0],B[e*3+1]=L.plateSides[e][1],B[e*3+2]=L.plateSides[e][2];let V=i(),et=i(),tt=i(),H=[0,0,3],nt=r.norm([.4,.62,-.22]),U=null,W=null,rt=null,G=0,it=0,K=[{name:`low`,dpr:.8,bloom:!1,scale:.5,grain:.7},{name:`mid`,dpr:1,bloom:!0,scale:.25,grain:.85},{name:`high`,dpr:1.5,bloom:!0,scale:.25,grain:1}],q=2,at=e.has(`dbg`)?+e.get(`dbg`):0;function J(){let e=Math.min(window.devicePixelRatio||1,K[q].dpr)*n,t=Math.max(320,Math.round(O.clientWidth*e)),r=Math.max(200,Math.round(O.clientHeight*e));if(t===G&&r===it)return;G=t,it=r,O.width=t,O.height=r,U=re(t,r);let i=Math.max(64,Math.round(t*K[q].scale)),a=Math.max(40,Math.round(r*K[q].scale));W=ie(i,a),rt=ie(i,a)}let ot=0,st=0,Y=0,ct={draws:0,tris:0};function X(){k.bindFramebuffer(k.FRAMEBUFFER,U.fb),k.viewport(0,0,U.w,U.h),k.clearColor(0,0,0,1),k.clearDepth(1),k.enable(k.DEPTH_TEST),k.depthFunc(k.LEQUAL),k.disable(k.CULL_FACE),k.clear(k.COLOR_BUFFER_BIT|k.DEPTH_BUFFER_BIT);let e=0;k.useProgram(N.p),k.uniformMatrix4fv(N.u.uVP,!1,V),k.uniform3fv(N.u.uCamPos,H),k.uniform3fv(N.u.uFloor,t.floor),k.uniform3fv(N.u.uWarm,t.warm),k.uniform1f(N.u.uGlowAmt,Y),at||(k.bindBuffer(k.ARRAY_BUFFER,de),k.enableVertexAttribArray(0),k.vertexAttribPointer(0,3,k.FLOAT,!1,0,0),k.drawArrays(k.TRIANGLES,0,6),e++),k.useProgram(M.p),k.uniformMatrix4fv(M.u.uVP,!1,V),k.uniform3fv(M.u.uOff,z),k.uniform3fv(M.u.uSide,B),k.uniform1f(M.u.uSepN,ot),k.uniform1f(M.u.uSepS,st),k.uniform3fv(M.u.uLight,nt),k.uniform3fv(M.u.uCamPos,H),k.uniform3fv(M.u.uClay,t.clay),k.uniform3fv(M.u.uWarm,t.warm),k.uniform3fv(M.u.uKey,t.key),k.uniform3fv(M.u.uAmb,t.amb),k.uniform3fv(M.u.uFill,t.fill),k.uniform1f(M.u.uGlowAmt,Y),k.uniform1f(M.u.uDBG,at),k.uniform1f(M.u.uShAmt,Math.max(0,Math.min(1,Y))),k.activeTexture(k.TEXTURE2),k.bindTexture(k.TEXTURE_2D_ARRAY,ue),k.uniform1i(M.u.uShadow,2),k.bindBuffer(k.ARRAY_BUFFER,se),k.bindBuffer(k.ELEMENT_ARRAY_BUFFER,ce);let n=[[3,0],[3,12],[2,24],[1,32],[1,36],[1,40],[1,44],[1,48]];for(let e=0;e<8;e++)k.enableVertexAttribArray(e),k.vertexAttribPointer(e,n[e][0],k.FLOAT,!1,52,n[e][1]);k.drawElements(k.TRIANGLES,L.tris.length,k.UNSIGNED_SHORT,0),e++,k.disable(k.DEPTH_TEST);let r=K[q].bloom;if(r){k.bindFramebuffer(k.FRAMEBUFFER,W.fb),k.viewport(0,0,W.w,W.h),k.useProgram(P.p),k.activeTexture(k.TEXTURE0),k.bindTexture(k.TEXTURE_2D,U.tex),k.uniform1i(P.u.uTex,0),k.uniform1f(P.u.uThresh,.16),oe(),e++;let t=[2.6,2.6+3.9*Math.max(0,Math.min(1,Y))];for(let n=0;n<2;n++)k.bindFramebuffer(k.FRAMEBUFFER,rt.fb),k.useProgram(F.p),k.activeTexture(k.TEXTURE0),k.bindTexture(k.TEXTURE_2D,W.tex),k.uniform1i(F.u.uTex,0),k.uniform2f(F.u.uDir,t[n]/W.w,0),oe(),e++,k.bindFramebuffer(k.FRAMEBUFFER,W.fb),k.activeTexture(k.TEXTURE0),k.bindTexture(k.TEXTURE_2D,rt.tex),k.uniform2f(F.u.uDir,0,t[n]/W.h),oe(),e++}k.bindFramebuffer(k.FRAMEBUFFER,null),k.viewport(0,0,O.width,O.height),k.useProgram(I.p),k.activeTexture(k.TEXTURE0),k.bindTexture(k.TEXTURE_2D,U.tex),k.activeTexture(k.TEXTURE1),k.bindTexture(k.TEXTURE_2D,r?W.tex:U.tex),k.uniform1i(I.u.uScene,0),k.uniform1i(I.u.uBloom,1),k.uniform2f(I.u.uRes,O.width,O.height),k.uniform1f(I.u.uGrain,K[q].grain*t.grain),k.uniform1f(I.u.uBloomK,r?.98:0),k.uniform1f(I.u.uTime,lt),k.uniform1f(I.u.uVig,.3),k.uniform1f(I.u.uExposure,t.exposure),oe(),e++,ct.draws=e,ct.tris=le,an||(an=!0,document.documentElement.classList.add(`scene-painted`))}let lt=0,Z=0,Q=0,ut=0,dt=!!(window.matchMedia&&window.matchMedia(`(prefers-reduced-motion: reduce)`).matches),$=e.has(`still`)?Math.max(0,Math.min(1,parseFloat(e.get(`still`)))):dt?.35:null,en=e.has(`sep`)?parseFloat(e.get(`sep`)):1;function tn(e){let n=Math.max(0,Math.min(1,e)),r=n**.92;ot=t.sep.n*en*(r+t.gap0),st=t.sep.s*en*(r+t.gap0),Y=Math.min(1,n*4.2),Y=Y*Y*(3-2*Y)}function nn(){let e=document.getElementById(`hero`);if(!e)return 0;let t=e.offsetHeight-window.innerHeight;if(t<=0)return 0;let n=-e.getBoundingClientRect().top;return Math.max(0,Math.min(1,n/t))}let rn=!0;if(`IntersectionObserver`in window){let e=document.getElementById(`hero`)||document.getElementById(`cube-stage`);e&&new IntersectionObserver(function(e){rn=e[0].isIntersecting},{rootMargin:`120px 0px`}).observe(e)}let an=!1;function on(e){let t=Math.min(.05,(e-ut)/1e3||.016);ut=e,lt+=t,rn?($===null?(Q=nn(),Z+=(Q-Z)*Math.min(1,t*7.5)):(Q=$,Z=$),tn(Z),J(),X(),$===null&&requestAnimationFrame(on)):requestAnimationFrame(on)}(function(){if(e.has(`tier`)){q=Math.max(0,Math.min(2,+e.get(`tier`)));return}let t=k.getExtension(`WEBGL_debug_renderer_info`),n=t?String(k.getParameter(t.UNMASKED_RENDERER_WEBGL)):``;q=/swiftshader|llvmpipe|software|basic render/i.test(n)?0:2})(),function(e,n){let{yaw:r,pitch:i,roll:c,dist:l,fov:u,tx:d,ty:f}=t.cam,p=[d,f,0],m=e/n,h=l*Math.min(2.4,Math.max(1,1.6071428571428572/m)**.62);H=[p[0]+h*Math.sin(r)*Math.cos(i),p[1]+h*Math.sin(i),p[2]+h*Math.cos(r)*Math.cos(i)],o(tt,H,p,[Math.sin(c||0),Math.cos(c||0),0]),a(et,u*Math.PI/180,e/n,.35,60),s(V,et,tt)}(O.clientWidth||900,O.clientHeight||560),function(){J();let e=$===null?nn():$;if(Z=e,Q=e,tn(e),X(),$===null?requestAnimationFrame(on):(X(),X()),$===null){let e=document.getElementById(`hint`);window.addEventListener(`scroll`,()=>{nn()>.02&&e.classList.add(`gone`)},{passive:!0})}else document.getElementById(`hint`).style.display=`none`}();let sn=0,cn=0,ln=0;$===null&&setTimeout(function(){$===null&&requestAnimationFrame(function(e){ln||=e,sn++,cn+=1,e-ln>1200&&sn>0&&sn*1e3/(e-ln)<24&&q>0&&(q--,G=0,J())})},900),window.__scene={ready:!0,setProgress(e){Z=e,Q=e,tn(e),$!==null&&X()},stats(){let e=0;for(let t=0;t<L.verts.length;t++)isFinite(L.verts[t])||e++;let t=e=>{let t=[0,0,0,0];for(let n=0;n<4;n++)t[n]=V[n]*e[0]+V[4+n]*e[1]+V[8+n]*e[2]+V[12+n];return t.map(e=>+e.toFixed(2))};return{tier:q,draws:ct.draws,tris:le,verts:L.verts.length/13,plates:12,nan:e,err:k.getError(),sepN:+ot.toFixed(5),sepS:+st.toFixed(5),camEye:H.map(e=>+e.toFixed(2)),cw:O.clientWidth,ch:O.clientHeight,p0:t([0,0,0]),p1:t([.5,.5,.5]),width:O.width,height:O.height}},setTier(e){q=Math.max(0,Math.min(2,e)),G=0,J()},config:t}})();