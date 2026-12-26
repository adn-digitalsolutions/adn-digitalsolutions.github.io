import * as TH from './three.module.min.js';
{
const $=i=>document.getElementById('v-'+i),gl=$('gl').getContext('webgl',{antialias:false});
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),tramo=(p,a,b)=>cl((p-a)/(b-a)),suave=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Tramos del recorrido (0 a 1) ---------- */
const T={lapiz:[-.3,-.02],vol:[-.02,.06],sube:[.045,.24],abre:[.27,.44],cierra:[.58,.7],baja:[.66,.81],real:[.8,.9]};

/* ---------- Papel, dibujo y foto ---------- */
const vs='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const fs=`precision highp float;varying vec2 v;uniform sampler2D casa,lapiz,mapa;uniform vec4 k;uniform vec2 tam;uniform float pl,pr,lu,td;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 foto(vec2 u,vec2 q){vec3 f=texture2D(casa,clamp(u,vec2(0.),vec2(1.))).rgb;vec3 lp=texture2D(lapiz,clamp(u,vec2(0.),vec2(1.))).rgb;if(u.y<.02){lp.g=0.;lp.b=0.;}
 if(u.y<.16){vec3 c=vec3(0.);for(int i=0;i<9;i++)c+=texture2D(casa,vec2(.06+.11*float(i),.02)).rgb/9.;f=mix(c,f,smoothstep(0.,.16,u.y));}
 float cielo=(1.-lp.g)*(1.-lp.b)*(1.-smoothstep(.563,.569,u.y));float yy=q.y/tam.y;return mix(f,vec3(.47,.66,.72),cielo*(1.-smoothstep(.12,.50,yy))*.9);}
void main(){vec2 s=vec2(v.x,1.-v.y)*tam;vec2 u=(s-k.xy)/k.zw;
 float g=n(s*.9)*.5+n(s*.33)*.5;
 vec3 papel=vec3(.973,.961,.929)*(.985+.03*(g-.5));
 vec3 m=texture2D(mapa,u).rgb;float tinta=(1.-texture2D(lapiz,u).r)*smoothstep(0.,.03,u.y)*(1.-smoothstep(.95,1.,u.y));
 float ver=smoothstep(0.,.018,pl*1.03-m.r-.008);
 vec3 dib=mix(papel,vec3(.40,.365,.335),clamp(tinta*ver*(.86+.3*g)*td,0.,1.));
 gl_FragColor=vec4(mix(dib,foto(u,vec2(s.x,s.y)),pr),1.);}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
const pg=gl.createProgram();gl.attachShader(pg,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pg,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pg);gl.useProgram(pg);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const la=gl.getAttribLocation(pg,'a');gl.enableVertexAttribArray(la);gl.vertexAttribPointer(la,2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(pg,n),uk=U('k'),ut=U('tam'),upl=U('pl'),upr=U('pr'),ulu=U('lu'),utd=U('td');
const textura=async(n,archivo,i)=>{const b=await(await fetch(archivo)).blob(),im=await createImageBitmap(b,{colorSpaceConversion:'none'});
 gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 for(const q of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);
 for(const q of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.LINEAR);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);gl.uniform1i(U(n),i)};

/* ---------- Plano: líneas reales en el suelo, vistas por una cámara que se inclina ---------- */
const F=541,CX=688,CY=384,AL=Math.atan(75/F),co=Math.cos(AL),se=Math.sin(AL);
const suelo=(x,y)=>{const a=(x-CX)/F,b=(y-CY)/F,t=1/(b*co-se);return[a*t,t*(b*se+co)]};
const C=suelo(573,533),A=suelo(376,512),D=suelo(765,497);
const q=(a,b)=>[C[0]+(A[0]-C[0])*a+(D[0]-C[0])*b,C[1]+(A[1]-C[1])*a+(D[1]-C[1])*b];
const L=[];const li=(p1,p2,w=1.5,o=.85)=>L.push({a:p1,b:p2,w,o}),caja=(a0,b0,a1,b1,w,o)=>{const e=[q(a0,b0),q(a1,b0),q(a1,b1),q(a0,b1)];e.forEach((x,i)=>li(x,e[(i+1)%4],w,o))};
const M=1.57,g=.035;
/* guías */
for(const a of[0,M]){li(q(a,-.55),q(a,1.5),.7,.3)}for(const b of[0,1]){li(q(-.4,b),q(M+.45,b),.7,.3)}
/* muros exteriores e interiores */
caja(0,0,M,1,2.4,.95);caja(g,g,M-g,1-g,1.3,.8);
const muro=(a0,b0,a1,b1)=>{const h=a0===a1;li(q(a0,b0),q(a1,b1),1.6,.9);li(h?q(a0+g,b0):q(a0,b0+g),h?q(a1+g,b1):q(a1,b1+g),1.6,.9)};
muro(.95,g,.95,.36);muro(.95,.52,.95,1-g);muro(.95,.52,M-g,.52);muro(g,.62,.3,.62);muro(.52,.62,.95,.62);
/* puertas */
const arco=(a,b,r,i,s)=>{let u=q(a+r*Math.cos(i)*1.45,b+r*Math.sin(i));li(q(a,b),u,1.1,.7);for(let k=1;k<=6;k++){const t=i+s*k*Math.PI/12,w=q(a+r*Math.cos(t)*1.45,b+r*Math.sin(t));li(u,w,.9,.6);u=w}};
arco(.95,.36,.16,Math.PI/2,1);arco(.3,.62,.15,0,1);
/* escalera y muebles */
for(let i=0;i<7;i++)li(q(1.05+i*.06,.57),q(1.05+i*.06,.76),.9,.6);
caja(.16,.12,.3,.5,1,.6);caja(.3,.12,.52,.24,1,.6);caja(.4,.31,.54,.45,1,.55);caja(.14,.72,.48,.88,1,.6);caja(.62,.9,.92,.96,1,.6);caja(1.08,.1,1.42,.36,1,.6);
/* escalones, piscina y borde infinito */
const s=suelo;li(s(-60,705),s(830,497),1.1,.7);li(s(-60,737),s(838,504),1.1,.7);
const P1=s(478,653),P2=s(875,507),P3=s(1025,510),P4=[1.87,1.49];li(P1,P2,2.2,.9);li(P2,P3,2,.85);li(P3,P4,2.2,.9);li(P4,P1,2,.85);
const me=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
for(let i=1;i<8;i++){const a=me(P1,P2,i/8),b=me(P4,P3,i/8);li(me(a,b,.3),me(a,b,.3+.12+.25*((i*37%10)/10)),.7,.4)}
/* cotas */
const cota=(p1,p2)=>{li(p1,p2,.9,.6);const x=p2[0]-p1[0],z=p2[1]-p1[1],n=Math.hypot(x,z),e=[(x+z)/n*.22,(z-x)/n*.22];for(const p of[p1,p2])li([p[0]-e[0],p[1]-e[1]],[p[0]+e[0],p[1]+e[1]],1.1,.8)};
cota(q(0,1.22),q(M,1.22));cota(q(M+.25,0),q(M+.25,1));
const T0=[['Living',.64,.36,1],['Comedor',.6,.8,.9],['Dormitorio',1.26,.24,.85],['Escalera',1.24,.86,.8],['10,00 m',.78,1.34,.85],['9,50 m',M+.52,.5,.85]].map(t=>[t[0],q(t[1],t[2]),t[3]]);
T0.push(['Piscina infinita',me(me(P1,P2,.5),me(P4,P3,.5),.55),1.05],['Mar',[8.6,6.6],1.25],['Terraza',[-7.2,5.2],1]);
/* tiempos de cada trazo */
const lar=l=>Math.hypot(l.a[0]-l.b[0],l.a[1]-l.b[1]);let tot=0;for(const l of L){l.i=tot;tot+=lar(l)**.6;l.f=tot}
const arr=[.2,11.6,18],cam=t=>{const e=suave(t);return{x:mix(arr[0],0,e),z:mix(arr[1],0,suave(cl(t*1.15))),h:mix(arr[2],1,1-(1-e)**1.6),a:mix(-Math.PI/2,AL,e)}};
const ver=(p,c)=>{const x=p[0]-c.x,z=p[1]-c.z,y=-c.h,cs=Math.cos(c.a),sn=Math.sin(c.a);return[x,-(y*cs-z*sn),z*cs+y*sn]};
const pan=v=>[(CX+F*v[0]/v[2]-160)/1190*1376,(CY+F*v[1]/v[2]-82)/1190*1376];

let W=0,H=0,dpr=1,K=[0,0,1,1],e=1;
const medir=()=>{const r=$('hoja').getBoundingClientRect();if(!r.width)return;W=r.width;H=r.height;dpr=Math.min(devicePixelRatio||1,2);$('gl').width=W*dpr;$('gl').height=H*dpr;
 e=Math.max(W/1376,Math.min(H/768,W/(1376*.54)));const w=1376*e,h=768*e;
 K=[cl(W/2-w*(W<H?.36:.45),W-w,0),h<H?H-h:(H-h)*.58,w,h];gl.viewport(0,0,W*dpr,H*dpr);rd.setPixelRatio(dpr);rd.setSize(W,H,false)};
/* ---------- La casa en 3D, medida sobre la foto con la misma cámara ---------- */
const v3=(x,h,z)=>new TH.Vector3(x,h,-z);
const rayo=(x,y)=>{const a=(x-CX)/F,b=(y-CY)/F;return[a,b*co-se,b*se+co]};
const alto=(x,y,h)=>{const r=rayo(x,y),t=(1-h)/r[1];return[r[0]*t,r[2]*t]};           /* punto a una altura dada */
const altura=(G,x,y)=>{const r=rayo(x,y);return 1-r[1]/r[2]*G[1]};                      /* altura sobre un punto del suelo */
const ma=(p,d,k)=>[p[0]+d[0]*k,p[1]+d[1]*k],re=(a,b)=>[a[0]-b[0],a[1]-b[1]],un=d=>{const n=Math.hypot(...d);return[d[0]/n,d[1]/n]};
const G0=suelo(277,510),HR=altura(G0,277,343),HC=altura(C,573,419);
const RT=[alto(277,343,HR),alto(658,211,HR),alto(838,357,HR)],hb=altura(RT[1],658,236);
const SL=alto(376,430,HC),SC=alto(688,409,HC),SR=alto(838,437,HC),HS=altura(SR,838,421);
const at=un(re(SR,SC)),iz=un(re(SL,SC));                                                  /* hacia el fondo / hacia la izquierda */
const plan=(x,y)=>{const r=rayo(x,y),n=[-iz[1],iz[0]],t=(SC[0]*n[0]+SC[1]*n[1])/(r[0]*n[0]+r[2]*n[1]);return[[r[0]*t,r[2]*t],Math.max(0,1-r[1]*t)]}; /* punto sobre el plano del frente */
const cub=$('tres'),rd=new TH.WebGLRenderer({canvas:cub,alpha:true,antialias:true});rd.setClearColor(0,0);rd.shadowMap.enabled=true;rd.shadowMap.type=TH.PCFSoftShadowMap;rd.localClippingEnabled=true;
const es=new TH.Scene(),cm=new TH.PerspectiveCamera();cm.matrixAutoUpdate=true;
const corte=new TH.Plane(new TH.Vector3(0,-1,0),9);
es.add(new TH.HemisphereLight(0xffffff,0xf3e6d6,2.55));
const sol=new TH.DirectionalLight(0xfff0dc,1.35),cen=v3(-2.2,.6,11.5);sol.position.copy(cen).add(new TH.Vector3(-9,17,11));sol.target.position.copy(cen);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:45});sol.shadow.radius=5;sol.shadow.bias=-.006;sol.shadow.normalBias=.18;es.add(sol,sol.target);
const O3={polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,clippingPlanes:[corte]};
const bl=new TH.MeshLambertMaterial({color:0xf7f2ea,emissive:0x24201b,side:TH.DoubleSide,...O3}),ma2=new TH.MeshLambertMaterial({color:0xd8b48a,side:TH.DoubleSide,...O3}),
 vi=new TH.MeshLambertMaterial({color:0xb7c3c6,transparent:true,opacity:.3,side:TH.DoubleSide,depthWrite:false,...O3}),
 lz=new TH.LineBasicMaterial({color:0x7d7064,transparent:true,opacity:.8,clippingPlanes:[corte]}),lf=new TH.LineBasicMaterial({color:0x7d7064,transparent:true,opacity:.45,clippingPlanes:[corte]});
const piso0=new TH.Group(),piso1=new TH.Group(),techo=new TH.Group();es.add(piso0,piso1,techo);
const malla=(g,geo,mat,li=lz)=>{const m=new TH.Mesh(geo,mat);if(mat!==vi)m.castShadow=m.receiveShadow=true;g.add(m);if(li)g.add(new TH.LineSegments(new TH.EdgesGeometry(geo,20),li));return m};
/* prisma: contorno en planta, de una altura a otra */
const pr=(g,pts,h0,h1,mat,li)=>{const n=pts.length,V=[],I=[];for(const h of[h0,h1])for(const q of pts)V.push(q[0],h,-q[1]);
 for(let i=1;i<n-1;i++)I.push(0,i,i+1,n,n+i+1,n+i);for(let i=0;i<n;i++){const j=(i+1)%n;I.push(i,n+i,j,j,n+i,n+j)}
 const G=new TH.BufferGeometry();G.setAttribute('position',new TH.Float32BufferAttribute(V,3));G.setIndex(I);const H=G.toNonIndexed();H.computeVertexNormals();return malla(g,H,mat,li)};
/* placa parada: polígono con alturas, engrosado hacia el fondo */
const placa=(g,pts,gr,mat)=>{const n=pts.length,V=[],I=[];for(const k of[0,gr])for(const[q,h]of pts){const w=ma(q,at,k);V.push(w[0],h,-w[1])}
 for(let i=1;i<n-1;i++)I.push(0,i,i+1,n,n+i+1,n+i);for(let i=0;i<n;i++){const j=(i+1)%n;I.push(i,n+i,j,j,n+i,n+j)}
 const G=new TH.BufferGeometry();G.setAttribute('position',new TH.Float32BufferAttribute(V,3));G.setIndex(I);const H=G.toNonIndexed();H.computeVertexNormals();return malla(g,H,mat)};
const muro3=(g,a,b,gr,h0,h1,mat=bl,li)=>{const d=un(re(b,a)),n=[-d[1]*gr,d[0]*gr];return pr(g,[a,b,[b[0]+n[0],b[1]+n[1]],[a[0]+n[0],a[1]+n[1]]],h0,h1,mat,li)};
const lin=(g,a,h0,b,h1,m=lz)=>g.add(new TH.LineSegments(new TH.BufferGeometry().setFromPoints([v3(a[0],h0,a[1]),v3(b[0],h1,b[1])]),m));
const fondo=re(RT[2],RT[1]),RB=[RT[0][0]+fondo[0],RT[0][1]+fondo[1]];
/* techo */
pr(techo,[RT[0],RT[1],RT[2],RB],hb,HR,bl);
/* planta alta: losa, panel inclinado, muro del fondo y vidrios */
const SLB=[SL[0]+SR[0]-SC[0],SL[1]+SR[1]-SC[1]];
pr(piso1,[SL,SC,SR,SLB],HC,HS,bl);
placa(piso1,[plan(412,322),plan(661,249),plan(695,390),plan(412,411)].map(([q,h],i)=>[q,i>1?HS:Math.min(h,hb-.02)]),.22,bl);
const UR=alto(788,405,HS),largo=(Math.hypot(...re(SR,SC))),kU=(re(UR,SC)[0]*at[0]+re(UR,SC)[1]*at[1]),u1=ma(ma(SC,at,.35),iz,.75),u2=ma(ma(SC,at,kU),iz,.75),aL=Math.hypot(...re(SL,SC)),u0=ma(ma(SC,at,.35),iz,aL*.98),u3=ma(ma(SC,at,kU),iz,aL*.98);
muro3(piso1,u3,u2,.12,HS,hb,bl);muro3(piso1,u0,u3,.12,HS,hb,bl);
muro3(piso1,u1,u2,.04,HS,hb-.01,vi,lf);for(const k of[0,.33,.66,1]){const q=ma(u1,re(u2,u1),k);lin(piso1,q,HS,q,hb)}
muro3(piso1,u0,ma(u1,iz,aL*.55),.04,HS,hb-.01,vi,lf);
muro3(piso1,ma(ma(SC,at,.4),iz,aL*.52),ma(ma(SC,at,kU),iz,aL*.52),.1,HS,hb-.03,bl);
/* camas y mesa de arriba */
const mue=(g,o,a,b,l,w,h0,h1,mat=bl)=>{const q=ma(ma(o,at,a),iz,b);pr(g,[q,ma(q,iz,w),ma(ma(q,iz,w),at,l),ma(q,at,l)],h0,h1,mat,lf)};
mue(piso1,SC,1.6,1.3,1.5,1.5,HS,HS+.22);mue(piso1,SC,4.2,1.5,1.3,.8,HS,HS+.25,ma2);mue(piso1,SC,1.8,aL*.62,1.6,1.4,HS,HS+.22);
/* planta baja: muro izquierdo, pata inclinada, vidrios, muros del plano */
const g2=ma(G0,un(re(RT[1],RT[0])),.32);pr(piso0,[G0,g2,ma(g2,at,largo*.92),ma(G0,at,largo*.92)],0,hb,bl);
placa(piso0,[plan(358,413),plan(383,430),plan(350,514),plan(325,513)].map(([q,h],i)=>[q,i>1?0:HC+(i?0:.12)]),.5,bl);
const e0=q(1.05,0),e3=q(1.05,1);
muro3(piso0,C,D,.04,0,HC,vi,lf);muro3(piso0,e0,C,.04,0,HC,vi,lf);
for(const x of[427,466,513,573])lin(piso0,suelo(x,512+(x-376)*.1066),0,suelo(x,512+(x-376)*.1066),HC);for(const k of[.24,.62,.8,1]){const w=q(0,k);lin(piso0,w,0,w,HC)}
const hm=HC*.96,m3=(a0,b0,a1,b1,mat=bl)=>muro3(piso0,q(a0,b0),q(a1,b1),.12,0,hm,mat);
m3(M,.05,M,1);m3(M,1,0,1);m3(.95,.02,.95,.36);m3(.95,.52,.95,1);m3(.95,.52,M,.52);m3(0.02,.62,.3,.62);m3(.52,.62,.95,.62);
const cj=(a0,b0,a1,b1,h,mat=bl)=>pr(piso0,[q(a0,b0),q(a1,b0),q(a1,b1),q(a0,b1)],0,h,mat,lf);
cj(.16,.12,.3,.5,.26);cj(.3,.12,.52,.24,.26);cj(.4,.31,.54,.45,.14,ma2);cj(.14,.72,.48,.88,.3,ma2);cj(.62,.9,.92,.96,.34);cj(1.08,.1,1.42,.36,.24);
for(let i=0;i<7;i++)cj(1.05+i*.06,.57,1.11+i*.06,.76,HC*(i+1)/8);
/* pileta, reposeras y plano sobre la hoja */
const wc=document.createElement('canvas');wc.width=wc.height=512;const w2=wc.getContext('2d'),wg=w2.createLinearGradient(0,512,0,0);wg.addColorStop(0,'#3fa9b0');wg.addColorStop(.55,'#74c5c8');wg.addColorStop(1,'#cfe9e4');w2.fillStyle=wg;w2.fillRect(0,0,512,512);
w2.lineCap='round';for(let i=0;i<90;i++){const x=(i*197)%512,y=(i*313)%512,l=18+(i*37)%60;w2.strokeStyle=`rgba(255,255,255,${.12+(i%5)*.05})`;w2.lineWidth=1+(i%3)*.6;w2.beginPath();w2.moveTo(x,y);w2.quadraticCurveTo(x+l/2,y-5+(i%4)*3,x+l,y);w2.stroke()}
const mar=new TH.CanvasTexture(wc);mar.colorSpace=TH.SRGBColorSpace;mar.anisotropy=8;
const agua=new TH.Mesh(new TH.ShapeGeometry(new TH.Shape([P1,P2,P3,P4].map(w=>new TH.Vector2(w[0],w[1])))),new TH.MeshBasicMaterial({map:mar,transparent:true,opacity:0,side:TH.DoubleSide}));agua.rotation.x=-Math.PI/2;agua.position.y=.012;{const g=agua.geometry,P=g.attributes.position,u=g.attributes.uv;g.computeBoundingBox();const b=g.boundingBox;for(let i=0;i<P.count;i++)u.setXY(i,(P.getX(i)-b.min.x)/(b.max.x-b.min.x),(P.getY(i)-b.min.y)/(b.max.y-b.min.y))}es.add(agua);
const rep=(x,y)=>{const o=suelo(x,y),d=un(re(suelo(x+34,y-9),o)),n=[-d[1],d[0]];const c=(a,b)=>[o[0]+d[0]*a+n[0]*b,o[1]+d[1]*a+n[1]*b];pr(piso0,[c(0,0),c(.42,0),c(.42,.95),c(0,.95)],.1,.18,ma2,lf)};
const LT=1024*(rd.capabilities.maxTextureSize>=4096?4:2),EX=34,tc=document.createElement('canvas');tc.width=tc.height=LT;const t2=tc.getContext('2d'),px=w=>[(w[0]+2+EX/2)/EX*LT,(EX/2-(w[1]-10))/EX*LT];
t2.strokeStyle='#7d7064';t2.lineCap='round';for(const l of L){t2.globalAlpha=Math.min(1,l.o*1.15);t2.lineWidth=l.w*LT/1500;t2.beginPath();t2.moveTo(...px(l.a));t2.lineTo(...px(l.b));t2.stroke()}
const tx=new TH.CanvasTexture(tc);tx.anisotropy=8;tx.colorSpace=TH.SRGBColorSpace;const hoja=new TH.Mesh(new TH.PlaneGeometry(EX,EX),new TH.MeshBasicMaterial({map:tx,transparent:true,opacity:0,depthWrite:false}));hoja.rotation.x=-Math.PI/2;hoja.position.set(-2,.004,-10);es.add(hoja);
const som=new TH.Mesh(new TH.PlaneGeometry(90,90),new TH.ShadowMaterial({color:0x8a6f55,opacity:0}));som.rotation.x=-Math.PI/2;som.position.set(0,.002,-12);som.receiveShadow=true;es.add(som);
techo.traverse(m=>m.receiveShadow=false);
/* cámara: de la mirada de la foto a la vista de maqueta */
const mir0=v3(0,1+Math.tan(AL)*12,12),mir1=v3(-.9,.4,9.2),esf=new TH.Vector3(),pos0=v3(0,1,0);
let extra=.3,baja=0,medido='';const proy=(s,dy=0)=>{const a=F/1190*1376*e,bx=mix((CX-160)/1190*1376*e+K[0],W*.5,s),by=mix((CY-82)/1190*1376*e+K[1],H*(W<H?.5:.57),s)+dy,n=.1,f=120;
 cm.projectionMatrix.set(2*a/W,0,-(2*bx/W-1),0,0,2*a/H,-(1-2*by/H),0,0,0,-(f+n)/(f-n),-2*f*n/(f-n),0,0,-1,0);cm.projectionMatrixInverse.copy(cm.projectionMatrix).invert()};
const ubica=(s,ab)=>{const az=mix(0,-.34,s),el=mix(0,.72,s),d0=pos0.distanceTo(mir1),dist=mix(1,W<H?1.75:cl(1.5*1.9/Math.max(1.9,1)*Math.max(1,W/H/1.75),1.5,1.95),s)+ab*extra;
 const r0=new TH.Vector3().subVectors(pos0,mir1),el0=Math.asin(r0.y/d0),az0=Math.atan2(r0.x,r0.z),E=mix(el0,.5,s)+ab*.17,Z=az0+mix(0,.16,s),R=d0*dist;
 cm.position.set(mir1.x+R*Math.cos(E)*Math.sin(Z),mir1.y+R*Math.sin(E),mir1.z+R*Math.cos(E)*Math.cos(Z));
 esf.lerpVectors(mir0,mir1,s);esf.y+=ab*2.9;cm.lookAt(esf);proy(s,baja*ab);cm.updateMatrixWorld()};
/* al abrirse, la cámara se aleja lo justo para que entren el techo y la pileta completos */
const encuadra=()=>{medido=W+'x'+H;const arr=W>760?116:158,aba=W>760?Math.max(34,H*.06):130,alt=()=>{let a=1e9,b=-1e9;for(const[g,h]of[[RT[0],HR+5.5],[RT[1],HR+5.5],[RT[2],HR+5.5],[RB,HR+5.5],[P1,0],[P2,0],[P3,0],[P4,0]]){const y=(.5-v3(g[0],h,g[1]).project(cm).y*.5)*H;a=Math.min(a,y);b=Math.max(b,y)}return[a,b]};
 baja=0;for(extra=.2;extra<2.4;extra+=.04){ubica(1,1);const[a,b]=alt();if(b-a<=H-arr-aba){baja=arr+(H-arr-aba-(b-a))/2-a;break}}};
const tres=p=>{const on=p>T.vol[0];cub.style.display=on?'block':'none';if(!on)return;
 const vol=suave(tramo(p,...T.vol)),s=suave(tramo(p,...T.sube))*(1-suave(tramo(p,...T.baja))),ab=suave(tramo(p,...T.abre))*(1-suave(tramo(p,...T.cierra)));if(p>=T.real[1]){cub.style.display='none';return}cub.style.opacity=1-suave(tramo(p,...T.real));
 corte.constant=vol>=1?20:vol*(HR+.03);
 if(medido!==W+'x'+H)encuadra();ubica(s,ab);
 piso0.position.y=ab*2;piso1.position.y=ab*3.7;techo.position.y=ab*5.5;
 hoja.material.opacity=tramo(p,T.sube[0],T.sube[0]+.04)*(1-tramo(p,T.baja[1]-.05,T.baja[1]));som.material.opacity=.24*vol;agua.material.opacity=.92*suave(tramo(p,T.vol[0]+.04,T.vol[1]+.02));
 rd.render(es,cm)};

const ROT=[['r2',piso1,[SR[0],HS,SR[1]]],['r1',piso0,[D[0],HC*.45,D[1]]],['r0',{position:{y:0}},[(P3[0]+P4[0])/2,0,(P3[1]+P4[1])/2]]];
const pintar=p=>{const lle=p>=.88;$('hoja').classList.toggle('llego',lle);$('tit').style.opacity=1-suave(tramo(p,.6,.66));dispatchEvent(new CustomEvent('casa3d',{detail:p}));gl.uniform4f(uk,K[0]*dpr,K[1]*dpr,K[2]*dpr,K[3]*dpr);gl.uniform2f(ut,W*dpr,H*dpr);gl.uniform1f(upl,tramo(p,...T.lapiz));gl.uniform1f(upr,suave(tramo(p,...T.real)));gl.uniform1f(utd,1-tramo(p,T.sube[0]-.005,T.sube[0]+.05));gl.drawArrays(gl.TRIANGLES,0,3);tres(p);
 const o=suave(tramo(p,.41,.47))*(1-suave(tramo(p,.56,.6)));for(const [id,g,pt] of ROT){const el=$(id),v=new TH.Vector3(pt[0],pt[1]+g.position.y,-pt[2]).project(cm);el.style.opacity=o;if(W<=760)el.style.transform='none';if(W>760)el.style.transform=`translate(${Math.round((v.x*.5+.5)*W)}px,${Math.round((.5-v.y*.5)*H)}px)`}};
let act=null,cam0=true;const ent=()=>innerHeight/($('pista').offsetHeight-innerHeight),meta=()=>{const q=ent();T.lapiz[0]=-q*.82;T.lapiz[1]=-q*.1;return cl(-$('pista').getBoundingClientRect().top/($('pista').offsetHeight-innerHeight),-q,1)};
const paso=()=>{const m=meta(),n=act===null||quieto?m:act+(m-act)*.12,fin=Math.abs(m-n)<.00005?m:n;if(fin!==act||cam0){act=fin;cam0=false;pintar(act)}cerca?requestAnimationFrame(paso):anda=false};let cerca=true,anda=true;new IntersectionObserver(([x])=>{cerca=x.isIntersecting;if(cerca&&!anda&&window.listo3&&!location.search.includes('prueba')){anda=true;paso()}}).observe($('pista'));
window.probar3=p=>{act=p;pintar(p)};
addEventListener('resize',()=>{medir();cam0=true});
medir();
Promise.all([textura('casa','casa.jpg',0),textura('lapiz','lapiz.png',1),textura('mapa','mapa.png',2)]).then(()=>{if(!location.search.includes('prueba'))paso();window.listo3=1;cam0=true}).catch(x=>{console.error(x)});
}