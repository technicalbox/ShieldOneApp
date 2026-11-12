import{n as e,s as t,t as n}from"./jsx-runtime-B5yqYJvp.js";import{n as r,t as i}from"./react-three-fiber.esm-B2cfmwky.js";import{t as a}from"./use-reduced-motion-MPwWrYRH.js";import{t as o}from"./platform-0mk3bYyd.js";var s=t(e(),1),c=n();function l({count:e=1200,reduced:t=!1}){let n=(0,s.useRef)(null),i=(0,s.useRef)(null),{positions:a,seeds:o}=(0,s.useMemo)(()=>{let t=new Float32Array(e*3),n=new Float32Array(e),r=Math.PI*(3-Math.sqrt(5));for(let i=0;i<e;i++){let a=1-i/(e-1)*2,o=Math.sqrt(Math.max(0,1-a*a)),s=r*i,c=1.2+(Math.sin(i*12.9898)*.5+.5)*.2;t[i*3]=Math.cos(s)*o*c,t[i*3+1]=a*c,t[i*3+2]=Math.sin(s)*o*c,n[i]=(Math.sin(i*43758.5453)*.5+.5)%1}return{positions:t,seeds:n}},[e]),l=(0,s.useMemo)(()=>({uTime:{value:0},uPixelRatio:{value:1}}),[]);return r((e,n)=>{if(l.uTime.value+=t?0:n,l.uPixelRatio.value=Math.min(e.gl.getPixelRatio(),2),i.current){let n=e.clock.elapsedTime;i.current.rotation.y=t?.3:n*.04,i.current.rotation.x=Math.sin(n*.08)*.05}}),(0,c.jsx)(`group`,{ref:i,children:(0,c.jsxs)(`points`,{ref:n,frustumCulled:!0,children:[(0,c.jsxs)(`bufferGeometry`,{children:[(0,c.jsx)(`bufferAttribute`,{attach:`attributes-position`,args:[a,3]}),(0,c.jsx)(`bufferAttribute`,{attach:`attributes-aSeed`,args:[o,1]})]}),(0,c.jsx)(`shaderMaterial`,{uniforms:l,vertexShader:`
    uniform float uTime;
    uniform float uPixelRatio;
    attribute float aSeed;
    varying float vGlow;

    void main() {
      float breathe = 1.0 + sin(uTime * 0.6 + aSeed * 6.283) * 0.03;
      vec3 pos = position * breathe;

      vec4 mv = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mv;

      float pulse = 0.55 + 0.45 * sin(uTime * 1.2 + aSeed * 14.0);
      vGlow = pulse;

      gl_PointSize = 7.0 * uPixelRatio * (2.4 / -mv.z);
    }
  `,fragmentShader:`
    varying float vGlow;
    void main() {
      vec2 uv = gl_PointCoord - 0.5;
      float d = length(uv);
      if (d > 0.5) discard;

      float falloff = smoothstep(0.5, 0.0, d);
      vec3 dim = vec3(0.039, 0.098, 0.192);
      vec3 steel = vec3(0.290, 0.498, 0.655);
      vec3 ice = vec3(0.702, 0.811, 0.898);

      vec3 color = mix(dim, steel, smoothstep(0.0, 0.6, vGlow));
      color = mix(color, ice, smoothstep(0.55, 1.0, vGlow));

      float alpha = falloff * (0.15 + vGlow * 0.5);
      gl_FragColor = vec4(color, alpha);
    }
  `,transparent:!0,depthWrite:!1,blending:2})]})})}function u({count:e=1200,className:t}){let n=a(),r=o(),[u,d]=(0,s.useState)(typeof document<`u`?!document.hidden:!0);(0,s.useEffect)(()=>{if(typeof document>`u`)return;let e=()=>d(!document.hidden);return document.addEventListener(`visibilitychange`,e),()=>document.removeEventListener(`visibilitychange`,e)},[]);let f=r?Math.min(e,480):e,p=u?n?`demand`:`always`:`never`;return(0,c.jsxs)(`div`,{"aria-hidden":!0,className:`pointer-events-none absolute inset-0 overflow-hidden ${t??``}`,children:[(0,c.jsx)(`div`,{className:`absolute inset-0 bg-[radial-gradient(100%_70%_at_50%_30%,color-mix(in_oklab,var(--signal)_12%,transparent),transparent_60%)]`}),(0,c.jsx)(i,{dpr:r?1:[1,1.5],gl:{antialias:!1,alpha:!0,powerPreference:r?`default`:`high-performance`},camera:{position:[0,0,4.2],fov:42},frameloop:p,style:{width:`100%`,height:`100%`},children:(0,c.jsx)(l,{count:f,reduced:n})}),(0,c.jsx)(`div`,{className:`absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_50%,transparent_40%,var(--deep)_90%)]`})]})}export{u as t};