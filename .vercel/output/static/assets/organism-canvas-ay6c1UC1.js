import{n as e,s as t,t as n}from"./jsx-runtime-B5yqYJvp.js";import{c as r,h as i,n as a,o,r as s,s as c,t as l}from"./react-three-fiber.esm-B2cfmwky.js";import{t as u}from"./experience-store-CIIG3Ddk.js";import{t as d}from"./use-reduced-motion-MPwWrYRH.js";import{t as f}from"./platform-0mk3bYyd.js";var p=t(e());function m({pixelated:e}){let t=s(e=>e.gl),n=s(e=>e.internal.active),r=s(e=>e.performance.current),i=s(e=>e.viewport.initialDpr),a=s(e=>e.setDpr);return p.useEffect(()=>{let r=t.domElement;return()=>{n&&a(i),e&&r&&(r.style.imageRendering=`auto`)}},[]),p.useEffect(()=>{a(r*i),e&&t.domElement&&(t.domElement.style.imageRendering=r===1?`auto`:`pixelated`)},[r]),null}function h(){let e=s(e=>e.get),t=s(e=>e.setEvents),n=s(e=>e.performance.current);return p.useEffect(()=>{let n=e().events.enabled;return()=>t({enabled:n})},[]),p.useEffect(()=>t({enabled:n===1}),[n]),null}var g=(0,p.createContext)(null);function _({iterations:e=10,ms:t=250,threshold:n=.75,step:r=.1,factor:i=.5,flipflops:o=1/0,bounds:s=e=>e>100?[60,100]:[40,60],onIncline:c,onDecline:l,onChange:u,onFallback:d,children:f}){let[m,h]=(0,p.useState)(()=>({fps:0,index:0,factor:i,flipped:0,refreshrate:0,fallback:!1,frames:[],averages:[],subscriptions:new Map,subscribe:e=>{let t=Symbol();return m.subscriptions.set(t,e.current),()=>void m.subscriptions.delete(t)}})),_=0;return a(()=>{let{frames:i,averages:a}=m;if(!m.fallback&&a.length<e){i.push(performance.now());let f=i[i.length-1]-i[0];if(f>=t){if(m.fps=Math.round(i.length/f*1e3*1)/1,m.refreshrate=Math.max(m.refreshrate,m.fps),a[m.index++%e]=m.fps,a.length===e){let[t,i]=s(m.refreshrate),f=a.filter(e=>e>=i),p=a.filter(e=>e<t);f.length>e*n&&(m.factor=Math.min(1,m.factor+r),m.flipped++,c&&c(m),m.subscriptions.forEach(e=>e.onIncline&&e.onIncline(m))),p.length>e*n&&(m.factor=Math.max(0,m.factor-r),m.flipped++,l&&l(m),m.subscriptions.forEach(e=>e.onDecline&&e.onDecline(m))),_!==m.factor&&(_=m.factor,u&&u(m),m.subscriptions.forEach(e=>e.onChange&&e.onChange(m))),m.flipped>o&&!m.fallback&&(m.fallback=!0,d&&d(m),m.subscriptions.forEach(e=>e.onFallback&&e.onFallback(m))),m.averages=[]}m.frames=[]}}}),p.createElement(g.Provider,{value:m},f)}var v=`
uniform float uTime;
uniform float uPhase;      // 0 = core, 1 = swarm, 2 = resolve
uniform float uPixelRatio;
uniform float uSize;

attribute vec3 aTarget;
attribute float aSeed;

varying float vGlow;
varying float vDepth;

// Cheap deterministic drift — no texture fetch, no noise library.
vec3 drift(vec3 p, float seed, float t) {
  float a = sin(t * 0.6 + seed * 6.283) * 0.5;
  float b = cos(t * 0.45 + seed * 12.9) * 0.5;
  float c = sin(t * 0.33 + seed * 3.7) * 0.5;
  return vec3(a, b, c);
}

void main() {
  float swarm = clamp(uPhase, 0.0, 1.0);
  float resolve = clamp(uPhase - 1.0, 0.0, 1.0);

  // Breathing core: never static, even at rest.
  float breathe = 1.0 + sin(uTime * 0.7 + aSeed * 6.283) * 0.035;
  vec3 core = position * breathe;

  // Fragmenting threat swarm.
  vec3 scattered = aTarget + drift(aTarget, aSeed, uTime) * 0.9;

  // Resolved lattice: pulled back, tighter, ordered.
  vec3 lattice = normalize(position) * (1.55 + sin(aSeed * 30.0) * 0.05);

  vec3 pos = mix(core, scattered, smoothstep(0.0, 1.0, swarm));
  pos = mix(pos, lattice, smoothstep(0.0, 1.0, resolve));

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float pulse = 0.6 + 0.4 * sin(uTime * 1.6 + aSeed * 18.0);
  vGlow = mix(pulse, 1.0, resolve * 0.6);
  vDepth = clamp(-mv.z / 8.0, 0.0, 1.0);

  gl_PointSize = uSize * uPixelRatio * (1.0 + swarm * 0.35) * (2.6 / -mv.z);
}
`,y=`
uniform vec3 uSignal;
uniform vec3 uDim;
uniform float uPhase;

varying float vGlow;
varying float vDepth;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  if (d > 0.5) discard;

  float falloff = smoothstep(0.5, 0.0, d);
  float danger = clamp(uPhase, 0.0, 1.0) * (1.0 - clamp(uPhase - 1.0, 0.0, 1.0));
  // Deep navy -> steel blue -> ice blue, with a near-white nucleus at peak glow.
  vec3 color = mix(uDim, vec3(0.290, 0.498, 0.655), smoothstep(0.0, 0.65, vGlow));
  color = mix(color, uSignal, smoothstep(0.55, 1.0, vGlow));
  color = mix(color, vec3(0.965, 0.980, 0.992), smoothstep(0.88, 1.0, vGlow) * falloff);
  color = mix(color, vec3(0.78, 0.22, 0.20), danger * 0.35);

  float alpha = falloff * (0.20 + vGlow * 0.62) * (1.0 - vDepth * 0.6);
  gl_FragColor = vec4(color, alpha);

}
`;function b(e){let t=new Float32Array(e*3),n=new Float32Array(e*3),r=new Float32Array(e),i=Math.PI*(3-Math.sqrt(5));for(let a=0;a<e;a++){let o=1-a/(e-1)*2,s=Math.sqrt(Math.max(0,1-o*o)),c=i*a,l=1.5+(Math.sin(a*12.9898)*.5+.5)*.35;t[a*3]=Math.cos(c)*s*l,t[a*3+1]=o*l,t[a*3+2]=Math.sin(c)*s*l;let u=2.6+(Math.sin(a*78.233)*.5+.5)*2.4;n[a*3]=Math.cos(c*1.7)*s*u,n[a*3+1]=o*u*.8+Math.sin(a*.37)*.6,n[a*3+2]=Math.sin(c*1.7)*s*u,r[a]=(Math.sin(a*43758.5453)*.5+.5)%1}return{positions:t,targets:n,seeds:r}}function x(e,t){let n=e.length/3,r=[],i=(t,n)=>{let r=e[t*3]-e[n*3],i=e[t*3+1]-e[n*3+1],a=e[t*3+2]-e[n*3+2];return Math.sqrt(r*r+i*i+a*a)};for(let a=0;a<t*3&&r.length<t*6;a++){let t=Math.floor((Math.sin(a*12.9898)*.5+.5)*(n-1)),o=-1,s=.34;for(let e of[1,2,3,5,8,13,21,34,55,89])for(let r of[t+e,t-e]){if(r<0||r>=n)continue;let e=i(t,r);e<s&&(s=e,o=r)}o<0||r.push(e[t*3],e[t*3+1],e[t*3+2],e[o*3],e[o*3+1],e[o*3+2])}let a=new c;return a.setAttribute(`position`,new o(new Float32Array(r),3)),a}var S=n();function C({count:e,reduced:t}){let n=(0,p.useRef)(null),o=(0,p.useRef)(null),c=(0,p.useRef)(null),{viewport:l}=s(),{positions:d,targets:f,seeds:m}=(0,p.useMemo)(()=>b(e),[e]),h=(0,p.useMemo)(()=>x(d,t?120:420),[d,t]),g=(0,p.useMemo)(()=>({uTime:{value:0},uPhase:{value:0},uPixelRatio:{value:1},uSize:{value:9},uSignal:{value:new r(`#B3CFE5`)},uDim:{value:new r(`#0A1931`)}}),[]);return a((e,n)=>{let r=u.getState().progress,a=r*2;if(g.uPhase.value=i.damp(g.uPhase.value,a,3,n),g.uTime.value+=t?0:n,g.uPixelRatio.value=Math.min(e.gl.getPixelRatio(),2),o.current){let n=e.clock.elapsedTime;o.current.rotation.y=t?.4:n*.06+r*1.2,o.current.rotation.x=Math.sin(n*.12)*.08-r*.15;let i=l.width<6?.72:1;o.current.scale.setScalar(i)}if(c.current){let e=c.current.material;e.opacity=.16*(1-Math.min(g.uPhase.value,1))+.22*Math.max(0,g.uPhase.value-1)}}),(0,S.jsxs)(`group`,{ref:o,children:[(0,S.jsxs)(`points`,{ref:n,frustumCulled:!0,children:[(0,S.jsxs)(`bufferGeometry`,{children:[(0,S.jsx)(`bufferAttribute`,{attach:`attributes-position`,args:[d,3]}),(0,S.jsx)(`bufferAttribute`,{attach:`attributes-aTarget`,args:[f,3]}),(0,S.jsx)(`bufferAttribute`,{attach:`attributes-aSeed`,args:[m,1]})]}),(0,S.jsx)(`shaderMaterial`,{uniforms:g,vertexShader:v,fragmentShader:y,transparent:!0,depthWrite:!1,blending:2})]}),(0,S.jsx)(`lineSegments`,{ref:c,geometry:h,children:(0,S.jsx)(`lineBasicMaterial`,{color:`#B3CFE5`,transparent:!0,opacity:.12,depthWrite:!1})})]})}function w(){let e=d(),t=f(),[n,r]=(0,p.useState)(typeof document<`u`?!document.hidden:!0),[i,a]=(0,p.useState)(t?1:1.35),[o,s]=(0,p.useState)(t?2400:9e3);return(0,p.useEffect)(()=>{if(typeof document>`u`)return;let e=()=>{r(!document.hidden)};return document.addEventListener(`visibilitychange`,e),()=>document.removeEventListener(`visibilitychange`,e)},[]),(0,S.jsxs)(l,{dpr:i,gl:{antialias:!1,powerPreference:t?`default`:`high-performance`,alpha:!0},camera:{position:[0,0,5.4],fov:42},frameloop:n?e?`demand`:`always`:`never`,style:{pointerEvents:`none`},children:[(0,S.jsx)(_,{onDecline:()=>{a(1),s(t?1200:4500)}}),(0,S.jsx)(m,{pixelated:!1}),(0,S.jsx)(h,{}),(0,S.jsx)(C,{count:o,reduced:e})]})}export{w as default};