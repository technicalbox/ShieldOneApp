import{n as e,s as t,t as n}from"./jsx-runtime-B5yqYJvp.js";import{at as r}from"./index-DkAhDIf8.js";import{A as i,C as a,D as o,E as s,O as c,S as l,T as u,_ as d,a as f,b as p,c as m,d as h,f as g,g as _,h as v,i as y,j as b,k as x,l as S,m as C,n as w,p as T,r as E,t as ee,u as D,v as O,w as k,x as te,y as ne}from"./react-three-fiber.esm-B2cfmwky.js";import{t as A}from"./utils-B6KiDbIe.js";function j(){return j=Object.assign?Object.assign.bind():function(e){for(var t=1;t<arguments.length;t++){var n=arguments[t];for(var r in n)({}).hasOwnProperty.call(n,r)&&(e[r]=n[r])}return e},j.apply(null,arguments)}var M=t(e()),N=t(r()),P=new x,F=new x,I=new x,re=new c;function L(e,t,n){let r=P.setFromMatrixPosition(e.matrixWorld);r.project(t);let i=n.width/2,a=n.height/2;return[r.x*i+i,-(r.y*a)+a]}function ie(e,t){let n=P.setFromMatrixPosition(e.matrixWorld),r=F.setFromMatrixPosition(t.matrixWorld),i=n.sub(r),a=t.getWorldDirection(I);return i.angleTo(a)>Math.PI/2}function ae(e,t,n,r){let i=P.setFromMatrixPosition(e.matrixWorld),a=i.clone();a.project(t),re.set(a.x,a.y),n.setFromCamera(re,t);let o=n.intersectObjects(r,!0);if(o.length){let e=o[0].distance;return i.distanceTo(n.ray.origin)<e}return!0}function oe(e,t){if(t instanceof O)return t.zoom;if(t instanceof ne){let n=P.setFromMatrixPosition(e.matrixWorld),r=F.setFromMatrixPosition(t.matrixWorld),i=t.fov*Math.PI/180,a=n.distanceTo(r);return 1/(2*Math.tan(i/2)*a)}return 1}function se(e,t,n){if(t instanceof ne||t instanceof O){let r=P.setFromMatrixPosition(e.matrixWorld),i=F.setFromMatrixPosition(t.matrixWorld),a=r.distanceTo(i),o=(n[1]-n[0])/(t.far-t.near),s=n[1]-o*t.far;return Math.round(o*a+s)}}var ce=e=>Math.abs(e)<1e-10?0:e;function R(e,t,n=``){let r=`matrix3d(`;for(let n=0;n!==16;n++)r+=ce(t[n]*e.elements[n])+(n===15?`)`:`,`);return n+r}var le=(e=>t=>R(t,e))([1,-1,1,1,1,-1,1,1,1,-1,1,1,1,-1,1,1]),ue=(e=>(t,n)=>R(t,e(n),`translate(-50%,-50%)`))(e=>[1/e,1/e,1/e,1,-1/e,-1/e,-1/e,-1,1/e,1/e,1/e,1,1,1,1,1]);function de(e){return e&&typeof e==`object`&&`current`in e}var z=M.forwardRef(({children:e,eps:t=.001,style:n,className:r,prepend:i,center:a,fullscreen:o,portal:s,distanceFactor:c,sprite:l=!1,transform:u=!1,occlude:d,onOcclude:f,castShadow:p,receiveShadow:m,material:h,geometry:g,zIndexRange:_=[16777271,0],calculatePosition:v=L,as:y=`div`,wrapperClass:b,pointerEvents:S=`auto`,...C},T)=>{let{gl:ee,camera:D,scene:O,size:k,raycaster:te,events:ne,viewport:A}=E(),[P]=M.useState(()=>document.createElement(y)),F=M.useRef(null),I=M.useRef(null),re=M.useRef(0),R=M.useRef([0,0]),z=M.useRef(null),fe=M.useRef(null),B=s?.current||ne.connected||ee.domElement.parentNode,V=M.useRef(null),H=M.useRef(!1),U=M.useMemo(()=>d&&d!==`blending`||Array.isArray(d)&&d.length&&de(d[0]),[d]);M.useLayoutEffect(()=>{let e=ee.domElement;d&&d===`blending`?(e.style.zIndex=`${Math.floor(_[0]/2)}`,e.style.position=`absolute`,e.style.pointerEvents=`none`):(e.style.zIndex=null,e.style.position=null,e.style.pointerEvents=null)},[d]),M.useLayoutEffect(()=>{if(I.current){let e=F.current=N.createRoot(P);if(O.updateMatrixWorld(),u)P.style.cssText=`position:absolute;top:0;left:0;pointer-events:none;overflow:hidden;`;else{let e=v(I.current,D,k);P.style.cssText=`position:absolute;top:0;left:0;transform:translate3d(${e[0]}px,${e[1]}px,0);transform-origin:0 0;`}return B&&(i?B.prepend(P):B.appendChild(P)),()=>{B&&B.removeChild(P),e.unmount()}}},[B,u]),M.useLayoutEffect(()=>{b&&(P.className=b)},[b]);let pe=M.useMemo(()=>u?{position:`absolute`,top:0,left:0,width:k.width,height:k.height,transformStyle:`preserve-3d`,pointerEvents:`none`}:{position:`absolute`,transform:a?`translate3d(-50%,-50%,0)`:`none`,...o&&{top:-k.height/2,left:-k.width/2,width:k.width,height:k.height},...n},[n,a,o,k,u]),me=M.useMemo(()=>({position:`absolute`,pointerEvents:S}),[S]);M.useLayoutEffect(()=>{if(H.current=!1,u){var t;(t=F.current)==null||t.render(M.createElement(`div`,{ref:z,style:pe},M.createElement(`div`,{ref:fe,style:me},M.createElement(`div`,{ref:T,className:r,style:n,children:e}))))}else{var i;(i=F.current)==null||i.render(M.createElement(`div`,{ref:T,style:pe,className:r,children:e}))}});let W=M.useRef(!0);w(e=>{if(I.current){D.updateMatrixWorld(),I.current.updateWorldMatrix(!0,!1);let e=u?R.current:v(I.current,D,k);if(u||Math.abs(re.current-D.zoom)>t||Math.abs(R.current[0]-e[0])>t||Math.abs(R.current[1]-e[1])>t){let t=ie(I.current,D),n=!1;U&&(Array.isArray(d)?n=d.map(e=>e.current):d!==`blending`&&(n=[O]));let r=W.current;if(n){let e=ae(I.current,D,te,n);W.current=e&&!t}else W.current=!t;r!==W.current&&(f?f(!W.current):P.style.display=W.current?`block`:`none`);let i=Math.floor(_[0]/2),a=d?U?[_[0],i]:[i-1,0]:_;if(P.style.zIndex=`${se(I.current,D,a)}`,u){let[e,t]=[k.width/2,k.height/2],n=D.projectionMatrix.elements[5]*t,{isOrthographicCamera:r,top:i,left:a,bottom:o,right:s}=D,u=le(D.matrixWorldInverse),d=r?`scale(${n})translate(${ce(-(s+a)/2)}px,${ce((i+o)/2)}px)`:`translateZ(${n}px)`,f=I.current.matrixWorld;l&&(f=D.matrixWorldInverse.clone().transpose().copyPosition(f).scale(I.current.scale),f.elements[3]=f.elements[7]=f.elements[11]=0,f.elements[15]=1),P.style.width=k.width+`px`,P.style.height=k.height+`px`,P.style.perspective=r?``:`${n}px`,z.current&&fe.current&&(z.current.style.transform=`${d}${u}translate(${e}px,${t}px)`,fe.current.style.transform=ue(f,1/((c||10)/400)))}else{let t=c===void 0?1:oe(I.current,D)*c;P.style.transform=`translate3d(${e[0]}px,${e[1]}px,0) scale(${t})`}R.current=e,re.current=D.zoom}}if(!U&&V.current&&!H.current)if(u){if(z.current){let e=z.current.children[0];if(e!=null&&e.clientWidth&&e!=null&&e.clientHeight){let{isOrthographicCamera:t}=D;if(t||g)C.scale&&(Array.isArray(C.scale)?C.scale instanceof x?V.current.scale.copy(C.scale.clone().divideScalar(1)):V.current.scale.set(1/C.scale[0],1/C.scale[1],1/C.scale[2]):V.current.scale.setScalar(1/C.scale));else{let t=(c||10)/400,n=e.clientWidth*t,r=e.clientHeight*t;V.current.scale.set(n,r,1)}H.current=!0}}}else{let t=P.children[0];if(t!=null&&t.clientWidth&&t!=null&&t.clientHeight){let e=1/A.factor,n=t.clientWidth*e,r=t.clientHeight*e;V.current.scale.set(n,r,1),H.current=!0}V.current.lookAt(e.camera.position)}});let G=M.useMemo(()=>({vertexShader:u?void 0:`
          /*
            This shader is from the THREE's SpriteMaterial.
            We need to turn the backing plane into a Sprite
            (make it always face the camera) if "transfrom"
            is false.
          */
          #include <common>

          void main() {
            vec2 center = vec2(0., 1.);
            float rotation = 0.0;

            // This is somewhat arbitrary, but it seems to work well
            // Need to figure out how to derive this dynamically if it even matters
            float size = 0.03;

            vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
            vec2 scale;
            scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
            scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );

            bool isPerspective = isPerspectiveMatrix( projectionMatrix );
            if ( isPerspective ) scale *= - mvPosition.z;

            vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale * size;
            vec2 rotatedPosition;
            rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
            rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
            mvPosition.xy += rotatedPosition;

            gl_Position = projectionMatrix * mvPosition;
          }
      `,fragmentShader:`
        void main() {
          gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
        }
      `}),[u]);return M.createElement(`group`,j({},C,{ref:I}),d&&!U&&M.createElement(`mesh`,{castShadow:p,receiveShadow:m,ref:V},g||M.createElement(`planeGeometry`,null),h||M.createElement(`shaderMaterial`,{side:2,vertexShader:G.vertexShader,fragmentShader:G.fragmentShader})))}),fe=parseInt(`185`.replace(/\D+/g,``)),B=fe>=125?`uv1`:`uv2`,V=Object.defineProperty,H=(e,t,n)=>t in e?V(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,U=(e,t,n)=>(H(e,typeof t==`symbol`?t:t+``,n),n),pe=class{constructor(){U(this,`_listeners`)}addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let n=this._listeners[e];if(n!==void 0){let e=n.indexOf(t);e!==-1&&n.splice(e,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let t=this._listeners[e.type];if(t!==void 0){e.target=this;let n=t.slice(0);for(let t=0,r=n.length;t<r;t++)n[t].call(this,e);e.target=null}}},me=Object.defineProperty,W=(e,t,n)=>t in e?me(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,G=(e,t,n)=>(W(e,typeof t==`symbol`?t:t+``,n),n),he=new l,ge=new p,_e=Math.cos(Math.PI/180*70),ve=(e,t)=>(e%t+t)%t,ye=class extends pe{constructor(e,t){super(),G(this,`object`),G(this,`domElement`),G(this,`enabled`,!0),G(this,`target`,new x),G(this,`minDistance`,0),G(this,`maxDistance`,1/0),G(this,`minZoom`,0),G(this,`maxZoom`,1/0),G(this,`minPolarAngle`,0),G(this,`maxPolarAngle`,Math.PI),G(this,`minAzimuthAngle`,-1/0),G(this,`maxAzimuthAngle`,1/0),G(this,`enableDamping`,!1),G(this,`dampingFactor`,.05),G(this,`enableZoom`,!0),G(this,`zoomSpeed`,1),G(this,`enableRotate`,!0),G(this,`rotateSpeed`,1),G(this,`enablePan`,!0),G(this,`panSpeed`,1),G(this,`screenSpacePanning`,!0),G(this,`keyPanSpeed`,7),G(this,`zoomToCursor`,!1),G(this,`autoRotate`,!1),G(this,`autoRotateSpeed`,2),G(this,`reverseOrbit`,!1),G(this,`reverseHorizontalOrbit`,!1),G(this,`reverseVerticalOrbit`,!1),G(this,`keys`,{LEFT:`ArrowLeft`,UP:`ArrowUp`,RIGHT:`ArrowRight`,BOTTOM:`ArrowDown`}),G(this,`mouseButtons`,{LEFT:C.ROTATE,MIDDLE:C.DOLLY,RIGHT:C.PAN}),G(this,`touches`,{ONE:s.ROTATE,TWO:s.DOLLY_PAN}),G(this,`target0`),G(this,`position0`),G(this,`zoom0`),G(this,`_domElementKeyEvents`,null),G(this,`getPolarAngle`),G(this,`getAzimuthalAngle`),G(this,`setPolarAngle`),G(this,`setAzimuthalAngle`),G(this,`getDistance`),G(this,`getZoomScale`),G(this,`listenToKeyEvents`),G(this,`stopListenToKeyEvents`),G(this,`saveState`),G(this,`reset`),G(this,`update`),G(this,`connect`),G(this,`dispose`),G(this,`dollyIn`),G(this,`dollyOut`),G(this,`getScale`),G(this,`setScale`),this.object=e,this.domElement=t,this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this.getPolarAngle=()=>f.phi,this.getAzimuthalAngle=()=>f.theta,this.setPolarAngle=e=>{let t=ve(e,2*Math.PI),r=f.phi;r<0&&(r+=2*Math.PI),t<0&&(t+=2*Math.PI);let i=Math.abs(t-r);2*Math.PI-i<i&&(t<r?t+=2*Math.PI:r+=2*Math.PI),p.phi=t-r,n.update()},this.setAzimuthalAngle=e=>{let t=ve(e,2*Math.PI),r=f.theta;r<0&&(r+=2*Math.PI),t<0&&(t+=2*Math.PI);let i=Math.abs(t-r);2*Math.PI-i<i&&(t<r?t+=2*Math.PI:r+=2*Math.PI),p.theta=t-r,n.update()},this.getDistance=()=>n.object.position.distanceTo(n.target),this.listenToKeyEvents=e=>{e.addEventListener(`keydown`,Y),this._domElementKeyEvents=e},this.stopListenToKeyEvents=()=>{this._domElementKeyEvents.removeEventListener(`keydown`,Y),this._domElementKeyEvents=null},this.saveState=()=>{n.target0.copy(n.target),n.position0.copy(n.object.position),n.zoom0=n.object.zoom},this.reset=()=>{n.target.copy(n.target0),n.object.position.copy(n.position0),n.object.zoom=n.zoom0,n.object.updateProjectionMatrix(),n.dispatchEvent(r),n.update(),l=o.NONE},this.update=(()=>{let t=new x,i=new x(0,1,0),a=new te().setFromUnitVectors(e.up,i),s=a.clone().invert(),c=new x,u=new te,g=2*Math.PI;return function(){let _=n.object.position;a.setFromUnitVectors(e.up,i),s.copy(a).invert(),t.copy(_).sub(n.target),t.applyQuaternion(a),f.setFromVector3(t),n.autoRotate&&l===o.NONE&&P(M()),n.enableDamping?(f.theta+=p.theta*n.dampingFactor,f.phi+=p.phi*n.dampingFactor):(f.theta+=p.theta,f.phi+=p.phi);let v=n.minAzimuthAngle,y=n.maxAzimuthAngle;isFinite(v)&&isFinite(y)&&(v<-Math.PI?v+=g:v>Math.PI&&(v-=g),y<-Math.PI?y+=g:y>Math.PI&&(y-=g),v<=y?f.theta=Math.max(v,Math.min(y,f.theta)):f.theta=f.theta>(v+y)/2?Math.max(v,f.theta):Math.min(y,f.theta)),f.phi=Math.max(n.minPolarAngle,Math.min(n.maxPolarAngle,f.phi)),f.makeSafe(),n.enableDamping===!0?n.target.addScaledVector(h,n.dampingFactor):n.target.add(h),n.zoomToCursor&&k||n.object.isOrthographicCamera?f.radius=ce(f.radius):f.radius=ce(f.radius*m),t.setFromSpherical(f),t.applyQuaternion(s),_.copy(n.target).add(t),n.object.matrixAutoUpdate||n.object.updateMatrix(),n.object.lookAt(n.target),n.enableDamping===!0?(p.theta*=1-n.dampingFactor,p.phi*=1-n.dampingFactor,h.multiplyScalar(1-n.dampingFactor)):(p.set(0,0,0),h.set(0,0,0));let b=!1;if(n.zoomToCursor&&k){let r=null;if(n.object instanceof ne&&n.object.isPerspectiveCamera){let e=t.length();r=ce(e*m);let i=e-r;n.object.position.addScaledVector(ee,i),n.object.updateMatrixWorld()}else if(n.object.isOrthographicCamera){let e=new x(D.x,D.y,0);e.unproject(n.object),n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/m)),n.object.updateProjectionMatrix(),b=!0;let i=new x(D.x,D.y,0);i.unproject(n.object),n.object.position.sub(i).add(e),n.object.updateMatrixWorld(),r=t.length()}else console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled.`),n.zoomToCursor=!1;r!==null&&(n.screenSpacePanning?n.target.set(0,0,-1).transformDirection(n.object.matrix).multiplyScalar(r).add(n.object.position):(he.origin.copy(n.object.position),he.direction.set(0,0,-1).transformDirection(n.object.matrix),Math.abs(n.object.up.dot(he.direction))<_e?e.lookAt(n.target):(ge.setFromNormalAndCoplanarPoint(n.object.up,n.target),he.intersectPlane(ge,n.target))))}else n.object instanceof O&&n.object.isOrthographicCamera&&(b=m!==1,b&&(n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/m)),n.object.updateProjectionMatrix()));return m=1,k=!1,b||c.distanceToSquared(n.object.position)>d||8*(1-u.dot(n.object.quaternion))>d?(n.dispatchEvent(r),c.copy(n.object.position),u.copy(n.object.quaternion),b=!1,!0):!1}})(),this.connect=e=>{n.domElement=e,n.domElement.style.touchAction=`none`,n.domElement.addEventListener(`contextmenu`,X),n.domElement.addEventListener(`pointerdown`,we),n.domElement.addEventListener(`pointercancel`,K),n.domElement.addEventListener(`wheel`,J)},this.dispose=()=>{var e,t,r,i,a,o;n.domElement&&(n.domElement.style.touchAction=`auto`),(e=n.domElement)==null||e.removeEventListener(`contextmenu`,X),(t=n.domElement)==null||t.removeEventListener(`pointerdown`,we),(r=n.domElement)==null||r.removeEventListener(`pointercancel`,K),(i=n.domElement)==null||i.removeEventListener(`wheel`,J),(a=n.domElement)==null||a.ownerDocument.removeEventListener(`pointermove`,Te),(o=n.domElement)==null||o.ownerDocument.removeEventListener(`pointerup`,K),n._domElementKeyEvents!==null&&n._domElementKeyEvents.removeEventListener(`keydown`,Y)};let n=this,r={type:`change`},i={type:`start`},a={type:`end`},o={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},l=o.NONE,d=1e-6,f=new u,p=new u,m=1,h=new x,g=new c,_=new c,v=new c,y=new c,b=new c,S=new c,w=new c,T=new c,E=new c,ee=new x,D=new c,k=!1,A=[],j={};function M(){return 2*Math.PI/60/60*n.autoRotateSpeed}function N(){return .95**n.zoomSpeed}function P(e){n.reverseOrbit||n.reverseHorizontalOrbit?p.theta+=e:p.theta-=e}function F(e){n.reverseOrbit||n.reverseVerticalOrbit?p.phi+=e:p.phi-=e}let I=(()=>{let e=new x;return function(t,n){e.setFromMatrixColumn(n,0),e.multiplyScalar(-t),h.add(e)}})(),re=(()=>{let e=new x;return function(t,r){n.screenSpacePanning===!0?e.setFromMatrixColumn(r,1):(e.setFromMatrixColumn(r,0),e.crossVectors(n.object.up,e)),e.multiplyScalar(t),h.add(e)}})(),L=(()=>{let e=new x;return function(t,r){let i=n.domElement;if(i&&n.object instanceof ne&&n.object.isPerspectiveCamera){let a=n.object.position;e.copy(a).sub(n.target);let o=e.length();o*=Math.tan(n.object.fov/2*Math.PI/180),I(2*t*o/i.clientHeight,n.object.matrix),re(2*r*o/i.clientHeight,n.object.matrix)}else i&&n.object instanceof O&&n.object.isOrthographicCamera?(I(t*(n.object.right-n.object.left)/n.object.zoom/i.clientWidth,n.object.matrix),re(r*(n.object.top-n.object.bottom)/n.object.zoom/i.clientHeight,n.object.matrix)):(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - pan disabled.`),n.enablePan=!1)}})();function ie(e){n.object instanceof ne&&n.object.isPerspectiveCamera||n.object instanceof O&&n.object.isOrthographicCamera?m=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),n.enableZoom=!1)}function ae(e){ie(m/e)}function oe(e){ie(m*e)}function se(e){if(!n.zoomToCursor||!n.domElement)return;k=!0;let t=n.domElement.getBoundingClientRect(),r=e.clientX-t.left,i=e.clientY-t.top,a=t.width,o=t.height;D.x=r/a*2-1,D.y=-(i/o)*2+1,ee.set(D.x,D.y,1).unproject(n.object).sub(n.object.position).normalize()}function ce(e){return Math.max(n.minDistance,Math.min(n.maxDistance,e))}function R(e){g.set(e.clientX,e.clientY)}function le(e){se(e),w.set(e.clientX,e.clientY)}function ue(e){y.set(e.clientX,e.clientY)}function de(e){_.set(e.clientX,e.clientY),v.subVectors(_,g).multiplyScalar(n.rotateSpeed);let t=n.domElement;t&&(P(2*Math.PI*v.x/t.clientHeight),F(2*Math.PI*v.y/t.clientHeight)),g.copy(_),n.update()}function z(e){T.set(e.clientX,e.clientY),E.subVectors(T,w),E.y>0?ae(N()):E.y<0&&oe(N()),w.copy(T),n.update()}function fe(e){b.set(e.clientX,e.clientY),S.subVectors(b,y).multiplyScalar(n.panSpeed),L(S.x,S.y),y.copy(b),n.update()}function B(e){se(e),e.deltaY<0?oe(N()):e.deltaY>0&&ae(N()),n.update()}function V(e){let t=!1;switch(e.code){case n.keys.UP:L(0,n.keyPanSpeed),t=!0;break;case n.keys.BOTTOM:L(0,-n.keyPanSpeed),t=!0;break;case n.keys.LEFT:L(n.keyPanSpeed,0),t=!0;break;case n.keys.RIGHT:L(-n.keyPanSpeed,0),t=!0}t&&(e.preventDefault(),n.update())}function H(){if(A.length==1)g.set(A[0].pageX,A[0].pageY);else{let e=.5*(A[0].pageX+A[1].pageX),t=.5*(A[0].pageY+A[1].pageY);g.set(e,t)}}function U(){if(A.length==1)y.set(A[0].pageX,A[0].pageY);else{let e=.5*(A[0].pageX+A[1].pageX),t=.5*(A[0].pageY+A[1].pageY);y.set(e,t)}}function pe(){let e=A[0].pageX-A[1].pageX,t=A[0].pageY-A[1].pageY,n=Math.sqrt(e*e+t*t);w.set(0,n)}function me(){n.enableZoom&&pe(),n.enablePan&&U()}function W(){n.enableZoom&&pe(),n.enableRotate&&H()}function ye(e){if(A.length==1)_.set(e.pageX,e.pageY);else{let t=Z(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);_.set(n,r)}v.subVectors(_,g).multiplyScalar(n.rotateSpeed);let t=n.domElement;t&&(P(2*Math.PI*v.x/t.clientHeight),F(2*Math.PI*v.y/t.clientHeight)),g.copy(_)}function be(e){if(A.length==1)b.set(e.pageX,e.pageY);else{let t=Z(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);b.set(n,r)}S.subVectors(b,y).multiplyScalar(n.panSpeed),L(S.x,S.y),y.copy(b)}function xe(e){let t=Z(e),r=e.pageX-t.x,i=e.pageY-t.y,a=Math.sqrt(r*r+i*i);T.set(0,a),E.set(0,(T.y/w.y)**+n.zoomSpeed),ae(E.y),w.copy(T)}function Se(e){n.enableZoom&&xe(e),n.enablePan&&be(e)}function Ce(e){n.enableZoom&&xe(e),n.enableRotate&&ye(e)}function we(e){var t,r;n.enabled!==!1&&(A.length===0&&((t=n.domElement)==null||t.ownerDocument.addEventListener(`pointermove`,Te),(r=n.domElement)==null||r.ownerDocument.addEventListener(`pointerup`,K)),ke(e),e.pointerType===`touch`?De(e):Ee(e))}function Te(e){n.enabled!==!1&&(e.pointerType===`touch`?Oe(e):q(e))}function K(e){var t,r,i;Ae(e),A.length===0&&((t=n.domElement)==null||t.releasePointerCapture(e.pointerId),(r=n.domElement)==null||r.ownerDocument.removeEventListener(`pointermove`,Te),(i=n.domElement)==null||i.ownerDocument.removeEventListener(`pointerup`,K)),n.dispatchEvent(a),l=o.NONE}function Ee(e){let t;switch(e.button){case 0:t=n.mouseButtons.LEFT;break;case 1:t=n.mouseButtons.MIDDLE;break;case 2:t=n.mouseButtons.RIGHT;break;default:t=-1}switch(t){case C.DOLLY:if(n.enableZoom===!1)return;le(e),l=o.DOLLY;break;case C.ROTATE:if(e.ctrlKey||e.metaKey||e.shiftKey){if(n.enablePan===!1)return;ue(e),l=o.PAN}else{if(n.enableRotate===!1)return;R(e),l=o.ROTATE}break;case C.PAN:if(e.ctrlKey||e.metaKey||e.shiftKey){if(n.enableRotate===!1)return;R(e),l=o.ROTATE}else{if(n.enablePan===!1)return;ue(e),l=o.PAN}break;default:l=o.NONE}l!==o.NONE&&n.dispatchEvent(i)}function q(e){if(n.enabled!==!1)switch(l){case o.ROTATE:if(n.enableRotate===!1)return;de(e);break;case o.DOLLY:if(n.enableZoom===!1)return;z(e);break;case o.PAN:if(n.enablePan===!1)return;fe(e)}}function J(e){n.enabled===!1||n.enableZoom===!1||l!==o.NONE&&l!==o.ROTATE||(e.preventDefault(),n.dispatchEvent(i),B(e),n.dispatchEvent(a))}function Y(e){n.enabled!==!1&&n.enablePan!==!1&&V(e)}function De(e){switch(je(e),A.length){case 1:switch(n.touches.ONE){case s.ROTATE:if(n.enableRotate===!1)return;H(),l=o.TOUCH_ROTATE;break;case s.PAN:if(n.enablePan===!1)return;U(),l=o.TOUCH_PAN;break;default:l=o.NONE}break;case 2:switch(n.touches.TWO){case s.DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;me(),l=o.TOUCH_DOLLY_PAN;break;case s.DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;W(),l=o.TOUCH_DOLLY_ROTATE;break;default:l=o.NONE}break;default:l=o.NONE}l!==o.NONE&&n.dispatchEvent(i)}function Oe(e){switch(je(e),l){case o.TOUCH_ROTATE:if(n.enableRotate===!1)return;ye(e),n.update();break;case o.TOUCH_PAN:if(n.enablePan===!1)return;be(e),n.update();break;case o.TOUCH_DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;Se(e),n.update();break;case o.TOUCH_DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;Ce(e),n.update();break;default:l=o.NONE}}function X(e){n.enabled!==!1&&e.preventDefault()}function ke(e){A.push(e)}function Ae(e){delete j[e.pointerId];for(let t=0;t<A.length;t++)if(A[t].pointerId==e.pointerId){A.splice(t,1);return}}function je(e){let t=j[e.pointerId];t===void 0&&(t=new c,j[e.pointerId]=t),t.set(e.pageX,e.pageY)}function Z(e){let t=e.pointerId===A[0].pointerId?A[1]:A[0];return j[t.pointerId]}this.dollyIn=(e=N())=>{oe(e),n.update()},this.dollyOut=(e=N())=>{ae(e),n.update()},this.getScale=()=>m,this.setScale=e=>{ie(e),n.update()},this.getZoomScale=()=>N(),t!==void 0&&this.connect(t),this.update()}},be=new f,xe=new x,Se=class extends D{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type=`LineSegmentsGeometry`,this.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]),this.setAttribute(`position`,new S([-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],3)),this.setAttribute(`uv`,new S([-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],2))}applyMatrix4(e){let t=this.attributes.instanceStart,n=this.attributes.instanceEnd;return t!==void 0&&(t.applyMatrix4(e),n.applyMatrix4(e),t.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new h(t,6,1);return this.setAttribute(`instanceStart`,new g(n,3,0)),this.setAttribute(`instanceEnd`,new g(n,3,3)),this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e,t=3){let n;e instanceof Float32Array?n=e:Array.isArray(e)&&(n=new Float32Array(e));let r=new h(n,t*2,1);return this.setAttribute(`instanceColorStart`,new g(r,t,0)),this.setAttribute(`instanceColorEnd`,new g(r,t,t)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new b(e.geometry)),this}fromLineSegments(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new f);let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;e!==void 0&&t!==void 0&&(this.boundingBox.setFromBufferAttribute(e),be.setFromBufferAttribute(t),this.boundingBox.union(be))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new k),this.boundingBox===null&&this.computeBoundingBox();let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(e!==void 0&&t!==void 0){let n=this.boundingSphere.center;this.boundingBox.getCenter(n);let r=0;for(let i=0,a=e.count;i<a;i++)xe.fromBufferAttribute(e,i),r=Math.max(r,n.distanceToSquared(xe)),xe.fromBufferAttribute(t,i),r=Math.max(r,n.distanceToSquared(xe));this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.`,this)}}toJSON(){}applyMatrix(e){return console.warn(`THREE.LineSegmentsGeometry: applyMatrix() has been renamed to applyMatrix4().`),this.applyMatrix4(e)}},Ce=class extends Se{constructor(){super(),this.isLineGeometry=!0,this.type=`LineGeometry`}setPositions(e){let t=e.length-3,n=new Float32Array(2*t);for(let r=0;r<t;r+=3)n[2*r]=e[r],n[2*r+1]=e[r+1],n[2*r+2]=e[r+2],n[2*r+3]=e[r+3],n[2*r+4]=e[r+4],n[2*r+5]=e[r+5];return super.setPositions(n),this}setColors(e,t=3){let n=e.length-t,r=new Float32Array(2*n);if(t===3)for(let i=0;i<n;i+=t)r[2*i]=e[i],r[2*i+1]=e[i+1],r[2*i+2]=e[i+2],r[2*i+3]=e[i+3],r[2*i+4]=e[i+4],r[2*i+5]=e[i+5];else for(let i=0;i<n;i+=t)r[2*i]=e[i],r[2*i+1]=e[i+1],r[2*i+2]=e[i+2],r[2*i+3]=e[i+3],r[2*i+4]=e[i+4],r[2*i+5]=e[i+5],r[2*i+6]=e[i+6],r[2*i+7]=e[i+7];return super.setColors(r,t),this}fromLine(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}},we=class extends a{constructor(e){super({type:`LineMaterial`,uniforms:o.clone(o.merge([y.common,y.fog,{worldUnits:{value:1},linewidth:{value:1},resolution:{value:new c(1,1)},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}}])),vertexShader:`
				#include <common>
				#include <fog_pars_vertex>
				#include <logdepthbuf_pars_vertex>
				#include <clipping_planes_pars_vertex>

				uniform float linewidth;
				uniform vec2 resolution;

				attribute vec3 instanceStart;
				attribute vec3 instanceEnd;

				#ifdef USE_COLOR
					#ifdef USE_LINE_COLOR_ALPHA
						varying vec4 vLineColor;
						attribute vec4 instanceColorStart;
						attribute vec4 instanceColorEnd;
					#else
						varying vec3 vLineColor;
						attribute vec3 instanceColorStart;
						attribute vec3 instanceColorEnd;
					#endif
				#endif

				#ifdef WORLD_UNITS

					varying vec4 worldPos;
					varying vec3 worldStart;
					varying vec3 worldEnd;

					#ifdef USE_DASH

						varying vec2 vUv;

					#endif

				#else

					varying vec2 vUv;

				#endif

				#ifdef USE_DASH

					uniform float dashScale;
					attribute float instanceDistanceStart;
					attribute float instanceDistanceEnd;
					varying float vLineDistance;

				#endif

				void trimSegment( const in vec4 start, inout vec4 end ) {

					// trim end segment so it terminates between the camera plane and the near plane

					// conservative estimate of the near plane
					float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
					float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column
					float nearEstimate = - 0.5 * b / a;

					float alpha = ( nearEstimate - start.z ) / ( end.z - start.z );

					end.xyz = mix( start.xyz, end.xyz, alpha );

				}

				void main() {

					#ifdef USE_COLOR

						vLineColor = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

					#endif

					#ifdef USE_DASH

						vLineDistance = ( position.y < 0.5 ) ? dashScale * instanceDistanceStart : dashScale * instanceDistanceEnd;
						vUv = uv;

					#endif

					float aspect = resolution.x / resolution.y;

					// camera space
					vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
					vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

					#ifdef WORLD_UNITS

						worldStart = start.xyz;
						worldEnd = end.xyz;

					#else

						vUv = uv;

					#endif

					// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
					// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
					// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
					// perhaps there is a more elegant solution -- WestLangley

					bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

					if ( perspective ) {

						if ( start.z < 0.0 && end.z >= 0.0 ) {

							trimSegment( start, end );

						} else if ( end.z < 0.0 && start.z >= 0.0 ) {

							trimSegment( end, start );

						}

					}

					// clip space
					vec4 clipStart = projectionMatrix * start;
					vec4 clipEnd = projectionMatrix * end;

					// ndc space
					vec3 ndcStart = clipStart.xyz / clipStart.w;
					vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

					// direction
					vec2 dir = ndcEnd.xy - ndcStart.xy;

					// account for clip-space aspect ratio
					dir.x *= aspect;
					dir = normalize( dir );

					#ifdef WORLD_UNITS

						// get the offset direction as perpendicular to the view vector
						vec3 worldDir = normalize( end.xyz - start.xyz );
						vec3 offset;
						if ( position.y < 0.5 ) {

							offset = normalize( cross( start.xyz, worldDir ) );

						} else {

							offset = normalize( cross( end.xyz, worldDir ) );

						}

						// sign flip
						if ( position.x < 0.0 ) offset *= - 1.0;

						float forwardOffset = dot( worldDir, vec3( 0.0, 0.0, 1.0 ) );

						// don't extend the line if we're rendering dashes because we
						// won't be rendering the endcaps
						#ifndef USE_DASH

							// extend the line bounds to encompass  endcaps
							start.xyz += - worldDir * linewidth * 0.5;
							end.xyz += worldDir * linewidth * 0.5;

							// shift the position of the quad so it hugs the forward edge of the line
							offset.xy -= dir * forwardOffset;
							offset.z += 0.5;

						#endif

						// endcaps
						if ( position.y > 1.0 || position.y < 0.0 ) {

							offset.xy += dir * 2.0 * forwardOffset;

						}

						// adjust for linewidth
						offset *= linewidth * 0.5;

						// set the world position
						worldPos = ( position.y < 0.5 ) ? start : end;
						worldPos.xyz += offset;

						// project the worldpos
						vec4 clip = projectionMatrix * worldPos;

						// shift the depth of the projected points so the line
						// segments overlap neatly
						vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
						clip.z = clipPose.z * clip.w;

					#else

						vec2 offset = vec2( dir.y, - dir.x );
						// undo aspect ratio adjustment
						dir.x /= aspect;
						offset.x /= aspect;

						// sign flip
						if ( position.x < 0.0 ) offset *= - 1.0;

						// endcaps
						if ( position.y < 0.0 ) {

							offset += - dir;

						} else if ( position.y > 1.0 ) {

							offset += dir;

						}

						// adjust for linewidth
						offset *= linewidth;

						// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
						offset /= resolution.y;

						// select end
						vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

						// back to clip space
						offset *= clip.w;

						clip.xy += offset;

					#endif

					gl_Position = clip;

					vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

					#include <logdepthbuf_vertex>
					#include <clipping_planes_vertex>
					#include <fog_vertex>

				}
			`,fragmentShader:`
				uniform vec3 diffuse;
				uniform float opacity;
				uniform float linewidth;

				#ifdef USE_DASH

					uniform float dashOffset;
					uniform float dashSize;
					uniform float gapSize;

				#endif

				varying float vLineDistance;

				#ifdef WORLD_UNITS

					varying vec4 worldPos;
					varying vec3 worldStart;
					varying vec3 worldEnd;

					#ifdef USE_DASH

						varying vec2 vUv;

					#endif

				#else

					varying vec2 vUv;

				#endif

				#include <common>
				#include <fog_pars_fragment>
				#include <logdepthbuf_pars_fragment>
				#include <clipping_planes_pars_fragment>

				#ifdef USE_COLOR
					#ifdef USE_LINE_COLOR_ALPHA
						varying vec4 vLineColor;
					#else
						varying vec3 vLineColor;
					#endif
				#endif

				vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

					float mua;
					float mub;

					vec3 p13 = p1 - p3;
					vec3 p43 = p4 - p3;

					vec3 p21 = p2 - p1;

					float d1343 = dot( p13, p43 );
					float d4321 = dot( p43, p21 );
					float d1321 = dot( p13, p21 );
					float d4343 = dot( p43, p43 );
					float d2121 = dot( p21, p21 );

					float denom = d2121 * d4343 - d4321 * d4321;

					float numer = d1343 * d4321 - d1321 * d4343;

					mua = numer / denom;
					mua = clamp( mua, 0.0, 1.0 );
					mub = ( d1343 + d4321 * ( mua ) ) / d4343;
					mub = clamp( mub, 0.0, 1.0 );

					return vec2( mua, mub );

				}

				void main() {

					#include <clipping_planes_fragment>

					#ifdef USE_DASH

						if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

						if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

					#endif

					float alpha = opacity;

					#ifdef WORLD_UNITS

						// Find the closest points on the view ray and the line segment
						vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
						vec3 lineDir = worldEnd - worldStart;
						vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

						vec3 p1 = worldStart + lineDir * params.x;
						vec3 p2 = rayEnd * params.y;
						vec3 delta = p1 - p2;
						float len = length( delta );
						float norm = len / linewidth;

						#ifndef USE_DASH

							#ifdef USE_ALPHA_TO_COVERAGE

								float dnorm = fwidth( norm );
								alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

							#else

								if ( norm > 0.5 ) {

									discard;

								}

							#endif

						#endif

					#else

						#ifdef USE_ALPHA_TO_COVERAGE

							// artifacts appear on some hardware if a derivative is taken within a conditional
							float a = vUv.x;
							float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
							float len2 = a * a + b * b;
							float dlen = fwidth( len2 );

							if ( abs( vUv.y ) > 1.0 ) {

								alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

							}

						#else

							if ( abs( vUv.y ) > 1.0 ) {

								float a = vUv.x;
								float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
								float len2 = a * a + b * b;

								if ( len2 > 1.0 ) discard;

							}

						#endif

					#endif

					vec4 diffuseColor = vec4( diffuse, alpha );
					#ifdef USE_COLOR
						#ifdef USE_LINE_COLOR_ALPHA
							diffuseColor *= vLineColor;
						#else
							diffuseColor.rgb *= vLineColor;
						#endif
					#endif

					#include <logdepthbuf_fragment>

					gl_FragColor = diffuseColor;

					#include <tonemapping_fragment>
					#include <${fe>=154?`colorspace_fragment`:`encodings_fragment`}>
					#include <fog_fragment>
					#include <premultiplied_alpha_fragment>

				}
			`,clipping:!0}),this.isLineMaterial=!0,this.onBeforeCompile=function(){this.transparent?this.defines.USE_LINE_COLOR_ALPHA=`1`:delete this.defines.USE_LINE_COLOR_ALPHA},Object.defineProperties(this,{color:{enumerable:!0,get:function(){return this.uniforms.diffuse.value},set:function(e){this.uniforms.diffuse.value=e}},worldUnits:{enumerable:!0,get:function(){return`WORLD_UNITS`in this.defines},set:function(e){e===!0?this.defines.WORLD_UNITS=``:delete this.defines.WORLD_UNITS}},linewidth:{enumerable:!0,get:function(){return this.uniforms.linewidth.value},set:function(e){this.uniforms.linewidth.value=e}},dashed:{enumerable:!0,get:function(){return`USE_DASH`in this.defines},set(e){!!e!=`USE_DASH`in this.defines&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH=``:delete this.defines.USE_DASH}},dashScale:{enumerable:!0,get:function(){return this.uniforms.dashScale.value},set:function(e){this.uniforms.dashScale.value=e}},dashSize:{enumerable:!0,get:function(){return this.uniforms.dashSize.value},set:function(e){this.uniforms.dashSize.value=e}},dashOffset:{enumerable:!0,get:function(){return this.uniforms.dashOffset.value},set:function(e){this.uniforms.dashOffset.value=e}},gapSize:{enumerable:!0,get:function(){return this.uniforms.gapSize.value},set:function(e){this.uniforms.gapSize.value=e}},opacity:{enumerable:!0,get:function(){return this.uniforms.opacity.value},set:function(e){this.uniforms.opacity.value=e}},resolution:{enumerable:!0,get:function(){return this.uniforms.resolution.value},set:function(e){this.uniforms.resolution.value.copy(e)}},alphaToCoverage:{enumerable:!0,get:function(){return`USE_ALPHA_TO_COVERAGE`in this.defines},set:function(e){!!e!=`USE_ALPHA_TO_COVERAGE`in this.defines&&(this.needsUpdate=!0),e===!0?(this.defines.USE_ALPHA_TO_COVERAGE=``,this.extensions.derivatives=!0):(delete this.defines.USE_ALPHA_TO_COVERAGE,this.extensions.derivatives=!1)}}}),this.setValues(e)}},Te=new i,K=new x,Ee=new x,q=new i,J=new i,Y=new i,De=new x,Oe=new _,X=new T,ke=new x,Ae=new f,je=new k,Z=new i,Q,Me;function Ne(e,t,n){return Z.set(0,0,-t,1).applyMatrix4(e.projectionMatrix),Z.multiplyScalar(1/Z.w),Z.x=Me/n.width,Z.y=Me/n.height,Z.applyMatrix4(e.projectionMatrixInverse),Z.multiplyScalar(1/Z.w),Math.abs(Math.max(Z.x,Z.y))}function Pe(e,t){let n=e.matrixWorld,r=e.geometry,i=r.attributes.instanceStart,a=r.attributes.instanceEnd,o=Math.min(r.instanceCount,i.count);for(let r=0,s=o;r<s;r++){X.start.fromBufferAttribute(i,r),X.end.fromBufferAttribute(a,r),X.applyMatrix4(n);let o=new x,s=new x;Q.distanceSqToSegment(X.start,X.end,s,o),s.distanceTo(o)<Me*.5&&t.push({point:s,pointOnLine:o,distance:Q.origin.distanceTo(s),object:e,face:null,faceIndex:r,uv:null,[B]:null})}}function Fe(e,t,n){let r=t.projectionMatrix,i=e.material.resolution,a=e.matrixWorld,o=e.geometry,s=o.attributes.instanceStart,c=o.attributes.instanceEnd,l=Math.min(o.instanceCount,s.count),u=-t.near;Q.at(1,Y),Y.w=1,Y.applyMatrix4(t.matrixWorldInverse),Y.applyMatrix4(r),Y.multiplyScalar(1/Y.w),Y.x*=i.x/2,Y.y*=i.y/2,Y.z=0,De.copy(Y),Oe.multiplyMatrices(t.matrixWorldInverse,a);for(let t=0,o=l;t<o;t++){if(q.fromBufferAttribute(s,t),J.fromBufferAttribute(c,t),q.w=1,J.w=1,q.applyMatrix4(Oe),J.applyMatrix4(Oe),q.z>u&&J.z>u)continue;if(q.z>u){let e=q.z-J.z,t=(q.z-u)/e;q.lerp(J,t)}else if(J.z>u){let e=J.z-q.z,t=(J.z-u)/e;J.lerp(q,t)}q.applyMatrix4(r),J.applyMatrix4(r),q.multiplyScalar(1/q.w),J.multiplyScalar(1/J.w),q.x*=i.x/2,q.y*=i.y/2,J.x*=i.x/2,J.y*=i.y/2,X.start.copy(q),X.start.z=0,X.end.copy(J),X.end.z=0;let o=X.closestPointToPointParameter(De,!0);X.at(o,ke);let l=v.lerp(q.z,J.z,o),d=l>=-1&&l<=1,f=De.distanceTo(ke)<Me*.5;if(d&&f){X.start.fromBufferAttribute(s,t),X.end.fromBufferAttribute(c,t),X.start.applyMatrix4(a),X.end.applyMatrix4(a);let r=new x,i=new x;Q.distanceSqToSegment(X.start,X.end,i,r),n.push({point:i,pointOnLine:r,distance:Q.origin.distanceTo(i),object:e,face:null,faceIndex:t,uv:null,[B]:null})}}}var Ie=class extends d{constructor(e=new Se,t=new we({color:Math.random()*16777215})){super(e,t),this.isLineSegments2=!0,this.type=`LineSegments2`}computeLineDistances(){let e=this.geometry,t=e.attributes.instanceStart,n=e.attributes.instanceEnd,r=new Float32Array(2*t.count);for(let e=0,i=0,a=t.count;e<a;e++,i+=2)K.fromBufferAttribute(t,e),Ee.fromBufferAttribute(n,e),r[i]=i===0?0:r[i-1],r[i+1]=r[i]+K.distanceTo(Ee);let i=new h(r,2,1);return e.setAttribute(`instanceDistanceStart`,new g(i,1,0)),e.setAttribute(`instanceDistanceEnd`,new g(i,1,1)),this}raycast(e,t){let n=this.material.worldUnits,r=e.camera;r===null&&!n&&console.error(`LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.`);let i=e.params.Line2===void 0?0:e.params.Line2.threshold||0;Q=e.ray;let a=this.matrixWorld,o=this.geometry,s=this.material;Me=s.linewidth+i,o.boundingSphere===null&&o.computeBoundingSphere(),je.copy(o.boundingSphere).applyMatrix4(a);let c;if(c=n?Me*.5:Ne(r,Math.max(r.near,je.distanceToPoint(Q.origin)),s.resolution),je.radius+=c,Q.intersectsSphere(je)===!1)return;o.boundingBox===null&&o.computeBoundingBox(),Ae.copy(o.boundingBox).applyMatrix4(a);let l;l=n?Me*.5:Ne(r,Math.max(r.near,Ae.distanceToPoint(Q.origin)),s.resolution),Ae.expandByScalar(l),Q.intersectsBox(Ae)!==!1&&(n?Pe(this,t):Fe(this,r,t))}onBeforeRender(e){let t=this.material.uniforms;t&&t.resolution&&(e.getViewport(Te),this.material.uniforms.resolution.value.set(Te.z,Te.w))}},Le=class extends Ie{constructor(e=new Ce,t=new we({color:Math.random()*16777215})){super(e,t),this.isLine2=!0,this.type=`Line2`}},Re=M.forwardRef(function({points:e,color:t=16777215,vertexColors:n,linewidth:r,lineWidth:a,segments:o,dashed:s,...l},u){var d;let f=E(e=>e.size),p=M.useMemo(()=>o?new Ie:new Le,[o]),[h]=M.useState(()=>new we),g=(n==null||(d=n[0])==null?void 0:d.length)===4?4:3,_=M.useMemo(()=>{let r=o?new Se:new Ce,a=e.map(e=>{let t=Array.isArray(e);return e instanceof x||e instanceof i?[e.x,e.y,e.z]:e instanceof c?[e.x,e.y,0]:t&&e.length===3?[e[0],e[1],e[2]]:t&&e.length===2?[e[0],e[1],0]:e});if(r.setPositions(a.flat()),n){t=16777215;let e=n.map(e=>e instanceof m?e.toArray():e);r.setColors(e.flat(),g)}return r},[e,o,n,g]);return M.useLayoutEffect(()=>{p.computeLineDistances()},[e,p]),M.useLayoutEffect(()=>{s?h.defines.USE_DASH=``:delete h.defines.USE_DASH,h.needsUpdate=!0},[s,h]),M.useEffect(()=>()=>{_.dispose(),h.dispose()},[_]),M.createElement(`primitive`,j({object:p,ref:u},l),M.createElement(`primitive`,{object:_,attach:`geometry`}),M.createElement(`primitive`,j({object:h,attach:`material`,color:t,vertexColors:!!n,resolution:[f.width,f.height],linewidth:r??a??1,dashed:s,transparent:g===4},l)))}),ze=M.forwardRef(({makeDefault:e,camera:t,regress:n,domElement:r,enableDamping:i=!0,keyEvents:a=!1,onChange:o,onStart:s,onEnd:c,...l},u)=>{let d=E(e=>e.invalidate),f=E(e=>e.camera),p=E(e=>e.gl),m=E(e=>e.events),h=E(e=>e.setEvents),g=E(e=>e.set),_=E(e=>e.get),v=E(e=>e.performance),y=t||f,b=r||m.connected||p.domElement,x=M.useMemo(()=>new ye(y),[y]);return w(()=>{x.enabled&&x.update()},-1),M.useEffect(()=>(a&&x.connect(a===!0?b:a),x.connect(b),()=>void x.dispose()),[a,b,n,x,d]),M.useEffect(()=>{let e=e=>{d(),n&&v.regress(),o&&o(e)},t=e=>{s&&s(e)},r=e=>{c&&c(e)};return x.addEventListener(`change`,e),x.addEventListener(`start`,t),x.addEventListener(`end`,r),()=>{x.removeEventListener(`start`,t),x.removeEventListener(`end`,r),x.removeEventListener(`change`,e)}},[o,s,c,x,d,h]),M.useEffect(()=>{if(e){let e=_().controls;return g({controls:x}),()=>g({controls:e})}},[e,x]),M.createElement(`primitive`,j({ref:u,object:x,enableDamping:i},l))});function Be(e,t){let n=e+`Geometry`;return M.forwardRef(({args:e,children:r,...i},a)=>{let o=M.useRef(null);return M.useImperativeHandle(a,()=>o.current),M.useLayoutEffect(()=>void t?.(o.current)),M.createElement(`mesh`,j({ref:o},i),M.createElement(n,{attach:`geometry`,args:e}),r)})}var Ve=Be(`sphere`),$=n();function He({data:e}){(0,M.useRef)(null);let t=(0,M.useMemo)(()=>{let t=new Map;return e.nodes.forEach(e=>{let n=Math.random()*Math.PI*2,r=Math.acos(Math.random()*2-1),i=10+Math.random()*10,a=i*Math.sin(r)*Math.cos(n),o=i*Math.sin(r)*Math.sin(n),s=i*Math.cos(r);t.set(e.id,new x(a,o,s))}),t},[e.nodes]),n=(0,M.useMemo)(()=>e.links.map(e=>{let n=t.get(e.source),r=t.get(e.target);return n&&r?{source:n,target:r}:null}).filter(Boolean),[e.links,t]),r=(0,M.useRef)(null);return w(e=>{r.current&&(r.current.rotation.y+=.001,r.current.rotation.x+=5e-4)}),(0,$.jsxs)(`group`,{ref:r,children:[e.nodes.map(e=>{let n=t.get(e.id),r=e.type===`report`,i=r?`#ff4040`:`#ffb700`;return(0,$.jsxs)(`group`,{position:n,children:[(0,$.jsx)(Ve,{args:[r?.6:.4,16,16],children:(0,$.jsx)(`meshStandardMaterial`,{color:i,emissive:i,emissiveIntensity:.5,roughness:.2})}),(0,$.jsx)(z,{distanceFactor:15,center:!0,zIndexRange:[100,0],children:(0,$.jsx)(`div`,{className:`pointer-events-none text-xs font-mono text-white/50 bg-background/50 px-1 py-0.5 rounded backdrop-blur-sm opacity-0 hover:opacity-100 transition-opacity`,children:e.label})})]},e.id)}),n.map((e,t)=>(0,$.jsx)(Re,{points:[e.source,e.target],color:`#ffb700`,opacity:.15,transparent:!0,lineWidth:1},t))]})}function Ue({data:e,className:t}){return e.nodes.length===0?(0,$.jsx)(`div`,{className:A(`flex items-center justify-center bg-deep border-hairline border rounded-2xl`,t),children:(0,$.jsx)(`p`,{className:`text-muted-foreground font-mono text-sm`,children:`No threat relations available.`})}):(0,$.jsxs)(`div`,{className:A(`relative w-full rounded-2xl overflow-hidden bg-deep border-hairline border`,t),children:[(0,$.jsxs)(ee,{camera:{position:[0,0,35],fov:45},children:[(0,$.jsx)(`color`,{attach:`background`,args:[`#030712`]}),(0,$.jsx)(`ambientLight`,{intensity:.5}),(0,$.jsx)(`pointLight`,{position:[10,10,10],intensity:1,color:`#ffb700`}),(0,$.jsx)(`pointLight`,{position:[-10,-10,-10],intensity:.5,color:`#4338ca`}),(0,$.jsx)(He,{data:e}),(0,$.jsx)(ze,{enablePan:!1,enableZoom:!0,maxDistance:60,minDistance:10,autoRotate:!1})]}),(0,$.jsxs)(`div`,{className:`absolute top-4 left-4 pointer-events-none`,children:[(0,$.jsx)(`p`,{className:`font-mono text-xs text-muted-foreground uppercase tracking-wider`,children:`Intelligence Graph (3D)`}),(0,$.jsxs)(`div`,{className:`flex gap-4 mt-2`,children:[(0,$.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,$.jsx)(`span`,{className:`w-2 h-2 rounded-full bg-[#ff4040]`}),(0,$.jsx)(`span`,{className:`text-[10px] text-foreground/70 font-mono`,children:`Reports`})]}),(0,$.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,$.jsx)(`span`,{className:`w-2 h-2 rounded-full bg-[#ffb700]`}),(0,$.jsx)(`span`,{className:`text-[10px] text-foreground/70 font-mono`,children:`Entities`})]})]})]})]})}export{Ue as ThreatGraph};