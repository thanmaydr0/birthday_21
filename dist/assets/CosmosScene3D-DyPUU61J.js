const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./BloomEffect-CahEhf1I.js","./rolldown-runtime-BLXQ4ufn.js","./three-vendor-CknG4PEC.js","./react-vendor-CL5rMTMQ.js"])))=>i.map(i=>d[i]);
import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{E as t,R as n,c as r,d as i,f as a,k as o,o as s,p as c,y as l}from"./three-vendor-CknG4PEC.js";import{c as u,f as d}from"./react-vendor-CL5rMTMQ.js";import{C as f,F as p,T as m}from"./index-BvCfgONc.js";import{r as h,t as g}from"./useQuality-tJwPjDgP.js";var _=e(d(),1),v=u(),y=(0,_.lazy)(()=>h(()=>import(`./BloomEffect-CahEhf1I.js`),__vite__mapDeps([0,1,2,3]),import.meta.url)),b=[new c(`#F6E3C5`),new c(`#F2C879`),new c(`#F7CFD3`),new c(`#B9A6FF`),new c(`#FFFFFF`)];function x(e){let t=Math.sin(e*12.9898+78.233)*43758.5453;return t-Math.floor(t)}var S=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,C=`
  uniform float uTime;
  uniform vec2 uParallax;
  uniform vec3 uColorStart;
  uniform vec3 uColorMid;
  uniform vec3 uColorEnd;
  uniform vec3 uAccent;
  uniform vec3 uSecondary;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv + uParallax * 0.03;
    float t = uTime * 0.045;
    float n1 = fbm(uv * 2.4 + vec2(t, -t * 0.7));
    float n2 = fbm(uv * 3.1 - vec2(t * 0.6, t) + n1 * 0.8);

    vec3 base = mix(uColorStart, uColorMid, smoothstep(0.1, 0.9, uv.y * 0.75 + n1 * 0.35));
    base = mix(base, uColorEnd, smoothstep(0.25, 0.95, n2 * 0.9));
    base += uSecondary * smoothstep(0.45, 0.95, n1) * 0.24;
    base += uAccent * smoothstep(0.58, 0.98, n2) * 0.16;

    float dist = distance(vUv, vec2(0.5));
    base *= 1.0 - smoothstep(0.45, 0.95, dist) * 0.38;

    gl_FragColor = vec4(base, 1.0);
  }
`,w=`
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aDepth;
  attribute vec3 aStarColor;

  uniform float uTime;
  uniform vec2 uParallax;

  varying vec2 vUv;
  varying float vTwinkle;
  varying vec3 vColor;

  void main() {
    vUv = uv;
    vColor = aStarColor;
    vTwinkle = 0.42 + 0.58 * (0.5 + 0.5 * sin(uTime * aSpeed + aPhase));

    vec4 worldPos = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    worldPos.x += uParallax.x * aDepth * 1.15;
    worldPos.y += uParallax.y * aDepth * 0.85;

    float scaleBoost = 0.75 + 0.35 * vTwinkle;
    vec4 mvCenter = viewMatrix * worldPos;
    mvCenter.xy += position.xy * scaleBoost * (0.4 + aDepth * 0.6);

    gl_Position = projectionMatrix * mvCenter;
  }
`,T=`
  varying vec2 vUv;
  varying float vTwinkle;
  varying vec3 vColor;

  void main() {
    vec2 centered = vUv - 0.5;
    float d = length(centered) * 2.0;
    if (d > 1.0) discard;

    float core = exp(-d * d * 7.5);
    float halo = pow(max(0.0, 1.0 - d), 2.4) * 0.55;
    float flare = (exp(-abs(centered.x) * 24.0) * exp(-abs(centered.y) * 5.0) +
                   exp(-abs(centered.y) * 24.0) * exp(-abs(centered.x) * 5.0)) * 0.38;
    float alpha = (core + halo + flare) * vTwinkle;
    gl_FragColor = vec4(vColor * (1.0 + core * 0.45), alpha);
  }
`,E=`
  attribute float aPhase;
  uniform float uTime;
  uniform vec2 uParallax;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += mod(uTime * 0.08 + aPhase * 2.0, 16.0) - 8.0;
    pos.x += sin(uTime * 0.18 + aPhase) * 0.45 + uParallax.x * 0.4;
    pos.y += uParallax.y * 0.35;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = 18.0 / max(1.0, -mvPos.z);
    vAlpha = 0.14 + 0.1 * sin(uTime * 0.6 + aPhase);
    gl_Position = projectionMatrix * mvPos;
  }
`,D=`
  uniform vec3 uTint;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float soft = pow(1.0 - d, 2.2);
    gl_FragColor = vec4(uTint, soft * vAlpha);
  }
`;function O({reducedMotion:e}){let t=(0,_.useRef)(null),i=(0,_.useRef)(new n(0,0)),a=(0,_.useMemo)(()=>({start:new c,mid:new c,end:new c,accent:new c,secondary:new c}),[]),o=(0,_.useMemo)(()=>({uTime:{value:0},uParallax:{value:new n(0,0)},uColorStart:{value:new c(`#0A0614`)},uColorMid:{value:new c(`#1B1030`)},uColorEnd:{value:new c(`#2A1B5C`)},uAccent:{value:new c(`#F2C879`)},uSecondary:{value:new c(`#E8A0A8`)}}),[]);return r((n,r)=>{let o=t.current;if(!o)return;let s=Math.min(.05,r),c=o.uniforms.uTime,l=o.uniforms.uParallax,u=o.uniforms.uColorStart,d=o.uniforms.uColorMid,m=o.uniforms.uColorEnd,h=o.uniforms.uAccent,g=o.uniforms.uSecondary;!e&&c&&(c.value+=s);let _=f();i.current.x+=(_.x-i.current.x)*.05,i.current.y+=(_.y-i.current.y)*.05,l?.value.copy(i.current);let v=p.getState().mood;a.start.set(v.bgStart),a.mid.set(v.bgMid),a.end.set(v.bgEnd),a.accent.set(v.accent),a.secondary.set(v.secondary);let y=Math.min(1,s*2.2);u?.value.lerp(a.start,y),d?.value.lerp(a.mid,y),m?.value.lerp(a.end,y),h?.value.lerp(a.accent,y),g?.value.lerp(a.secondary,y)}),(0,v.jsxs)(`mesh`,{position:[0,0,-22],scale:[56,36,1],children:[(0,v.jsx)(`planeGeometry`,{args:[1,1]}),(0,v.jsx)(`shaderMaterial`,{ref:t,vertexShader:S,fragmentShader:C,uniforms:o,depthWrite:!1})]})}function k({count:e,reducedMotion:i}){let a=(0,_.useRef)(null),s=(0,_.useRef)(null),c=(0,_.useRef)(new n(0,0)),{geometry:u,initialUniforms:d}=(0,_.useMemo)(()=>{let t=new o(.18,.18),r=new Float32Array(e),i=new Float32Array(e),a=new Float32Array(e),s=new Float32Array(e*3);for(let t=0;t<e;t++){r[t]=x(t*3+1)*Math.PI*2,i[t]=.9+x(t*3+2)*2;let e=t%3;a[t]=e===0?.35:e===1?.7:1.15;let n=b[t%b.length]??b[0];n&&(s[t*3]=n.r,s[t*3+1]=n.g,s[t*3+2]=n.b)}return t.setAttribute(`aPhase`,new l(r,1)),t.setAttribute(`aSpeed`,new l(i,1)),t.setAttribute(`aDepth`,new l(a,1)),t.setAttribute(`aStarColor`,new l(s,3)),{geometry:t,initialUniforms:{uTime:{value:0},uParallax:{value:new n(0,0)}}}},[e]);return(0,_.useEffect)(()=>{let n=a.current;if(!n)return;let r=new t;for(let t=0;t<e;t++){let e=t%3,i=e===0?-15:e===1?-10:-5,a=e===0?28:e===1?22:16,o=e===0?18:e===1?14:11;r.position.set((x(t*5+11)-.5)*a,(x(t*5+17)-.5)*o,i),r.updateMatrix(),n.setMatrixAt(t,r.matrix)}return n.instanceMatrix.needsUpdate=!0,()=>{u.dispose()}},[e,u]),r((e,t)=>{let n=s.current;if(!n)return;let r=Math.min(.05,t),a=n.uniforms.uTime,o=n.uniforms.uParallax;!i&&a&&(a.value+=r);let l=f();c.current.x+=(l.x-c.current.x)*.06,c.current.y+=(l.y-c.current.y)*.06,o?.value.copy(c.current)}),(0,v.jsx)(`instancedMesh`,{ref:a,args:[u,void 0,e],frustumCulled:!1,children:(0,v.jsx)(`shaderMaterial`,{ref:s,vertexShader:w,fragmentShader:T,uniforms:d,transparent:!0,depthWrite:!1,blending:2})})}function A({count:e,reducedMotion:t}){let o=(0,_.useRef)(null),s=(0,_.useRef)(new n(0,0)),l=(0,_.useMemo)(()=>new c,[]),{geometry:u,initialUniforms:d}=(0,_.useMemo)(()=>{let t=new a,r=new Float32Array(e*3),o=new Float32Array(e);for(let t=0;t<e;t++)r[t*3]=(x(t*7+3)-.5)*18,r[t*3+1]=(x(t*7+5)-.5)*14,r[t*3+2]=-4-x(t*7+9)*8,o[t]=x(t*7+13)*Math.PI*2;return t.setAttribute(`position`,new i(r,3)),t.setAttribute(`aPhase`,new i(o,1)),{geometry:t,initialUniforms:{uTime:{value:0},uParallax:{value:new n(0,0)},uTint:{value:new c(`#E8A0A8`)}}}},[e]);return(0,_.useEffect)(()=>()=>{u.dispose()},[u]),r((e,n)=>{let r=o.current;if(!r)return;let i=Math.min(.05,n),a=r.uniforms.uTime,c=r.uniforms.uParallax,u=r.uniforms.uTint;!t&&a&&(a.value+=i);let d=f();s.current.x+=(d.x-s.current.x)*.04,s.current.y+=(d.y-s.current.y)*.04,c?.value.copy(s.current),l.set(p.getState().mood.secondary),u?.value.lerp(l,Math.min(1,i*2))}),(0,v.jsx)(`points`,{geometry:u,frustumCulled:!1,children:(0,v.jsx)(`shaderMaterial`,{ref:o,vertexShader:E,fragmentShader:D,uniforms:d,transparent:!0,depthWrite:!1,blending:2})})}function j({enabled:e}){let t=(0,_.useRef)(null),n=(0,_.useRef)(null),i=(0,_.useRef)({active:!1,x:0,y:0,vx:0,vy:0,age:0,duration:1,nextAt:2.5,elapsed:0});return r((r,a)=>{if(!e||!t.current||!n.current)return;let o=Math.min(.05,a),s=i.current;if(s.elapsed+=o,!s.active&&s.elapsed>=s.nextAt&&(s.active=!0,s.age=0,s.duration=.85+Math.random()*.35,s.x=-5+Math.random()*8,s.y=2.5+Math.random()*3.5,s.vx=9+Math.random()*4,s.vy=-(4+Math.random()*2.5),s.nextAt=s.elapsed+5+Math.random()*7,t.current.rotation.z=Math.atan2(s.vy,s.vx)),s.active){s.age+=o;let e=s.age/s.duration;e>=1?(s.active=!1,n.current.opacity=0):(t.current.position.set(s.x+s.vx*s.age,s.y+s.vy*s.age,-7),n.current.opacity=Math.sin(e*Math.PI)*.88)}}),(0,v.jsxs)(`mesh`,{ref:t,position:[0,0,-7],children:[(0,v.jsx)(`planeGeometry`,{args:[1.6,.032]}),(0,v.jsx)(`meshBasicMaterial`,{ref:n,color:`#F6E3C5`,transparent:!0,opacity:0,depthWrite:!1,blending:2})]})}function M({onContextLost:e}){let t=m(),{dprCap:n,starCount:r,dustCount:i,enableBloom:a,enableShootingStars:o,tier:c}=g();return(0,v.jsxs)(s,{dpr:[1,n],camera:{position:[0,0,5],fov:55,near:.1,far:60},gl:{antialias:!1,alpha:!1,powerPreference:`high-performance`},onCreated:({gl:t})=>{t.domElement.addEventListener(`webglcontextlost`,t=>{t.preventDefault(),e()})},className:`pointer-events-none fixed inset-0 h-full w-full`,children:[(0,v.jsx)(O,{reducedMotion:t}),(0,v.jsx)(k,{count:r,reducedMotion:t}),(0,v.jsx)(A,{count:i,reducedMotion:t}),(0,v.jsx)(j,{enabled:o&&!t}),a&&c===`high`&&!t?(0,v.jsx)(_.Suspense,{fallback:null,children:(0,v.jsx)(y,{})}):null]})}export{M as default};