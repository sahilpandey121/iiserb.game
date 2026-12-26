// Campus Drive · units are metres. X east, Y up, Z south. Heading clockwise from north.
'use strict'
const $ = s => document.getElementById(s), S = Math.sin, C = Math.cos, PI = Math.PI, TAU = 2 * PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, rad = PI / 180,
  hypot = Math.hypot, dist = (a, b) => hypot(a.x - b.x, a.z - b.z), angle = x => Math.atan2(S(x), C(x)),
  touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0 || /Android/i.test(navigator.userAgent)
const planned271=[]
let seed = 4237
function rnd() { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296 }
function choose(ar) { return ar[Math.floor(rnd() * ar.length)] }
const memStore = new Map()
function read(k, def) { try { return memStore.has(k) ? JSON.parse(memStore.get(k)) ?? def : def } catch (e) { return def } }
function save(k, v) { try { memStore.set(k, JSON.stringify(v)) } catch (e) { } }
const uni = a => { let n = hypot(...a) || 1; return a.map(t => t / n) }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, k) => a.map(v => v * k)
const legacy=savedChoice('detail',['High','Balanced','Low'],touch?'Adaptive':'High')
let preset=savedChoice('graphics',presetNames,legacy==='Balanced'?'Medium':legacy),graphics=profile(preset)
let level=0,renderScale=1,fpsCap=savedChoice('fpsCap',caps,0),targetFPS=savedChoice('targetFPS',caps.slice(1),touch?30:60)
let ratioCap=savedChoice('ratio',[1,1.25,1.5,2,3],3),antialias=read('antialias',!touch)===true
let hudSize=savedChoice('hudSize',[85,95,100,105,110],100),sensitivity=savedChoice('sensitivity',[.5,.75,1,1.25,1.5,2],1)
let fovOffset=savedChoice('fovOffset',[-10,-5,0,5,10,15],0),cameraShake=read('cameraShake',true)
let reduceMotion=read('motion',matchMedia('(prefers-reduced-motion: reduce)').matches)
const cvs = $('gl'), gl = cvs.getContext('webgl2', { alpha: false, antialias, depth: true, powerPreference: 'high-performance', preserveDrawingBuffer: false })
if (!gl) throw Error('WebGL 2 is unavailable. Enable graphics acceleration or try the bundled HTML in Chrome.')
let quality = baseDetail(graphics), dusk = read('dusk', false)
let mirrorTick = -1, mirrorOrigin = null, hasReflection = false, rearTarget = null
function resize() {
  const d = Math.min(devicePixelRatio || 1, ratioCap, graphics.width/Math.max(innerWidth,innerHeight))*renderScale
  const width=Math.max(1,Math.round(innerWidth*d)),height=Math.max(1,Math.round(innerHeight*d))
  if(cvs.width!==width)cvs.width=width
  if(cvs.height!==height)cvs.height=height
  mirrorOrigin = null
  hasReflection = false
}
addEventListener('resize', resize); resize()
function program(v, f) {
  let p = gl.createProgram()
  for (let [src, type] of [[v, gl.VERTEX_SHADER], [f, gl.FRAGMENT_SHADER]]) {
    let sh = gl.createShader(type); gl.shaderSource(sh, '#version 300 es\nprecision highp float;\nprecision highp sampler2DArray;\n' + src); gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh))
    gl.attachShader(p, sh); gl.deleteShader(sh)
  }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p))
  const a = { p }
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { let n = gl.getActiveUniform(p, i).name; a[n] = gl.getUniformLocation(p, n) }
  return a
}
const vertex = [
  'layout(location=0) in vec3 pos;layout(location=1) in vec3 normal;layout(location=2) in vec3 col;layout(location=3) in vec2 uvIn;layout(location=4) in float tile;',
  'uniform float evening;uniform float clockTime;uniform mat4 vp; uniform mat4 model; uniform mat4 sunvp; out vec3 uv; out vec3 world; out vec3 n; out vec3 color; out vec3 shadow;',
  'void main(){vec3 tc=vec3(uvIn,tile);vec4 w=model*vec4(pos,1.);if(tc.z>=16.&&tc.z<21.){float breeze=sin(w.z*.69+clockTime*1.53)+.36*sin(w.x*2.6+clockTime*2.51);w.x+=breeze*.045;w.z+=cos(w.x*.65+clockTime)*.022;}if(tc.z==42.||tc.z==43.){float wave=tc.x;w.z+=wave*(sin(w.x*1.5-clockTime*3.7)*.48+sin(w.x*3.1-clockTime*4.0)*.1);w.y+=wave*sin(w.x*.95-clockTime*2.3)*.29;}if(tc.z==254.){float duskRise=smoothstep(.4,.92,evening);w.y=11.324+(w.y-11.324)*mix(.236,1.,duskRise)*(.976+.024*sin(clockTime*4.6+w.x*2.));}world=w.xyz; n=mat3(model)*normal;uv=tc; color=col; shadow=(sunvp*w).xyz*.5+.5;gl_Position=vp*w;}'].join('\n')
const mirrorMaterial = 256 // outside every valid atlas layer (0–255)
const mat = program(vertex, `
const int MAX_LIGHTS = 24;
in vec3 uv,world,n,color,shadow;out vec4 outColor;
uniform sampler2DArray tex;uniform highp sampler2DShadow sh;uniform sampler2D lightmap,rearImage;
uniform float clockTime;
uniform vec3 sun,eye;uniform float evening,haze,texel,qualityLevel;uniform vec2 focus;uniform vec4 wheelPose;
uniform float uNight, uGolden, uPaintMode, uBrakeGlow;
uniform vec3 uBodyTint, uAccentTint, uCarFwd, uCarTail;
uniform vec4 uCarLight;
uniform int uLightCount;
uniform vec4 uLightPos[MAX_LIGHTS];
uniform vec4 uLightCol[MAX_LIGHTS];

float sampleT(vec2 x){return texture(tex,vec3(x,36.)).r;}
float hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float shadeAt(vec3 s,float diff){
 if(min(min(s.x,s.y),s.z)<=0.||max(max(s.x,s.y),s.z)>=1.)return 1.;
 s.z-=.000174+.000285*(1.-diff);vec2 h=vec2(texel*.78);
 if(texel>=.00097)return mix(1.,texture(sh,s),1.-smoothstep(.374,.498,max(abs(s.x-.5),abs(s.y-.5))));
 float q=texture(sh,s)*.20+(.2*(texture(sh,s+vec3(h,0))+texture(sh,s-vec3(h,0))+texture(sh,s+vec3(h.x,-h.y,0))+texture(sh,s+vec3(-h.x,h.y,0))));
 return mix(1.,q,1.-smoothstep(.374,.498,max(abs(s.x-.5),abs(s.y-.5))));
}
vec3 aces(vec3 x){
 return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);
}
void main(){
 float id=floor(uv.z+.5);
 if(id==${mirrorMaterial}.){
  vec3 refl=textureLod(rearImage,uv.xy,0.).rgb;
  vec3 fallback=mix(vec3(.273,.373,.386),vec3(.703,.847,.929),smoothstep(.32,.77,uv.y));
  fallback=mix(fallback,vec3(.07,.10,.17),uNight);
  vec3 mirror=mix(fallback,refl*mix(vec3(.85,.94,.98),vec3(.65,.72,.84),uNight)+vec3(.05,.05,.06),qualityLevel);
  outColor=vec4(mirror,1.);return;
 }
 vec4 t=texture(tex,uv);
 vec3 N=normalize(n);vec3 V=eye-world;float d=length(V);V/=max(d,.01);
 bool plant=(id>=16.&&id<24.)||id==4.||id==37.;
 if((id>=62.&&id<176.)||(id>=196.&&id<254.)){
  float grad=length(vec2(dFdx(uv.x),dFdy(uv.x)))*256.;
  float level=clamp(log2(max(1.,grad))-.12,0.,6.);
  t=textureLod(tex,uv,level);
 }
 if(t.a<(((id>=62.&&id<176.)||id>=196.)?.31:plant?mix(.31,.155,smoothstep(20.,93.,d)):.45))discard;
 vec3 base=t.rgb*color;
 // Dynamic vehicle livery re-tinting without rebuilding meshes
 if(uPaintMode>.5 && uPaintMode<1.5 && id==9.){
  if(color.r>.75 && color.g<.35 && color.b<.25) base=t.rgb*uBodyTint;
  else if(color.r>.62 && color.g<.25 && color.b<.2) base=t.rgb*uBodyTint*0.78;
 }else if(uPaintMode>1.5 && id==9. && color.r>.85 && color.g>.85 && color.b>.80){
  base=t.rgb*uBodyTint;
 }
 if(uPaintMode>.5 && uPaintMode<1.5 && id==10. && color.r>.9 && color.g>.6 && color.b<.35){
  base=t.rgb*uAccentTint;
 }
 float nd=dot(N,sun),diff=max(0.,nd),shadowing=shadeAt(shadow,diff);
 if(plant&&(id<16.||id>20.))base/=max(.23,t.a);
 vec2 p=world.xz;vec2 lp=p/vec2(2360.,1180.)+.5;
 float occ=texture(lightmap,lp).r;
 float noise1=sampleT(p*.031+vec2(.12,.41));
 float gy=world.y-texture(lightmap,lp).b*52.;
 float ao=mix(occ,1.,smoothstep(.1,3.1,gy));
 float spec=0.,rough=38.;vec3 R=reflect(-V,N);
 float nightFactor=clamp(uNight*.95+evening*.52,0.,1.);
 if(id==1.||id==3.||id==40.||id==38.||id==54.){
  float sc=sampleT(p*.128)-.5;
  float wear=texture(lightmap,lp).g;
  base*=1.+.106*(noise1-.5)+.061*sc;
  if(id==1.){
   float grit=texture(tex,vec3(mat2(1.21,-.73,.73,1.21)*p*.78,1.)).g;
   float edge=smoothstep(.014,.17,wear);
   float granular=sampleT(p*2.34);
   base*=vec3(.974,.984,1.01)*(1.-.104*edge);
   base+=vec3((grit-.39)*.66+(granular-.5)*.049);
   float streak=sampleT(vec2(.0089,.0376)*p);
   base+=.04*(streak-.47);
   spec=mix(.055,.15,nightFactor);rough=mix(18.,28.,nightFactor);
  }else if(id==3.||id==40.){
   base*=1.015+.17*(sampleT(p*1.39)-.52);
   base=mix(base,vec3(.57,.49,.4),.132);
   spec=.04;rough=22.;
  }else if(id==38.){
   float chips=sampleT(p*1.44)+.3*sc+.11*noise1;
   base=mix(base,vec3(.502,.477,.416),smoothstep(.79,.93,chips)*.64);
  }
  ao=min(ao,occ);
 }
 if(id==2.){
  float coarse=sampleT(p*.0097)-.53,fine=sampleT(p*.207)-.5;
  float dry=smoothstep(.35,.89,noise1+.68*coarse+.36*fine);
  float blades=sampleT(p*.691);
  base*=mix(vec3(.729,.822,.773),vec3(1.21,1.029,.919),dry)*(1.+coarse*.295+fine*.242+(blades-.5)*.223);
  ao=occ;
 }
 if(id==5.||id==14.||id==52.||id==176.){
  vec2 side=vec2(dot(p,vec2(N.z,-N.x)),world.y);
  float k=sampleT(side*vec2(.071,.008));
  float stain=smoothstep(.39,.78,k)*(.15+.73*(1.-smoothstep(.13,2.86,gy)));
  base*=.981-stain*.136+.075*(sampleT(side*.233)-.49);
  if(abs(N.y)<.5){
base*=mix(vec3(.694,.678,.609),vec3(1.),smoothstep(-.024,.51+stain*.54,gy));
base*=.952+.047*sampleT(side*.051);
  }
  ao*=.91+.09*smoothstep(.05,1.5,gy);
 }
 float winLit=0.;
 if(id==6.||id==7.||(id>=179.&&id<=182.)||(id>=24.&&id<=33.)||(id>=44.&&id<=51.)){
  float glass=smoothstep(.048,.16,t.b-t.r);
  if(id>=179.&&id<=182.)glass=.69*smoothstep(.06,.15,fract(uv.y))*(1.-smoothstep(.675,.74,fract(uv.y)))*(1.-smoothstep(.39,.47,abs(fract(uv.x)-.5)));
  if(id>=44.&&id<=51.){
   float h=1.-smoothstep(id==49.?1.:id>=46.&&id<=48.?.716:.517,id==49.?1.01:id>=46.&&id<=48.?.75:.555,fract(uv.y));
   glass=max(glass,h*(1.-smoothstep(.07,.31,t.r-t.b)));
  }
  float sky=smoothstep(-.22,.58,R.y);
  float shine=texel>.001?.5:sampleT(vec2(R.x+R.z*.43,R.y)*.52+world.xz*.0014);
  float foliage=texel>.001?0.:texture(tex,vec3(fract(vec2(atan(R.x,R.z)*2.47+.2,R.y*1.93+.74)),16.)).a;
  vec3 dayRefl=mix(vec3(.095,.139,.134),vec3(.655,.766,.92),sky)*(.79+.35*shine);
  vec3 sunsetRefl=mix(vec3(.12,.09,.12),vec3(.96,.52,.30),sky);
  vec3 nightRefl=mix(vec3(.03,.05,.09),vec3(.10,.16,.28),sky);
  vec3 reflectCol=mix(mix(dayRefl,sunsetRefl,clamp(evening,0.,1.)),nightRefl,uNight);
  reflectCol=mix(reflectCol,vec3(.119,.167,.11)*(1.-.65*uNight),.76*foliage*(1.-smoothstep(.0,.31,R.y)));
  float paneSeed=hash21(floor(world.xz/3.2)+vec2(floor(world.y/3.35)*13.7,id));
  float isRoomLit=step(.44,paneSeed)*smoothstep(.15,.72,evening*.75+uNight*1.15);
  winLit=glass*isRoomLit*(.45+.55*step(.40,t.g+t.b*.3));
  vec3 warmWin=mix(vec3(1.0,.72,.34),vec3(1.0,.86,.58),fract(paneSeed*7.13));
  base=mix(base,mix(base,reflectCol,.30+.22*sky),glass)+warmWin*winLit*mix(.48,1.25,uNight);
  spec=.26*glass;
  ao*=.77+.23*smoothstep(.01,.76,fract(uv.y));
 }
 if(plant){
  diff=.338+.345*abs(nd)+.198*max(0.,-dot(V,sun));base=mix(base,vec3(dot(base,vec3(.26,.61,.13))),.087);
  if(id>=16.&&id<21.){
   float top=1.-uv.y;
   base*=.79+.39*top+.13*noise1;
   diff+=.194*pow(max(0.,-dot(V,sun)),4.)*(1.-uNight);
  }
  ao=max(.65,ao);
 }
 if(id==12.)base*=vec3(.83,.81,.78)*(.79+.28*sampleT(vec2(world.x+world.z,world.y*.17)));
 if(id==0.&&N.y>.89&&gy<.36&&base.r>.69&&base.b>.5){
  float paint=sampleT(vec2(1.03,.89)*p)+.46*(sampleT(.267*p)-.5);
  float pit=1.-smoothstep(.15,.39,paint);
  base=mix(base*(.974+.147*(noise1-.52)),vec3(.34,.338,.329),.7*pit);
  ao=occ;
 }
 // Animated reflective Niralaya water!
 vec3 waterCol=vec3(0.);
 bool isWater=(id==15.);
 if(isWater){
  vec2 wp=world.xz*.28;
  float w1=sampleT(wp*0.65+vec2(clockTime*.035,-clockTime*.024));
  float w2=sampleT(wp*1.12+vec2(-clockTime*.028,clockTime*.041));
  float w3=sin(world.x*.42+clockTime*1.3)*cos(world.z*.39-clockTime*1.05);
  vec3 Nw=normalize(vec3((w1-.5)*.28+(w2-.5)*.18+w3*.045,1.0,(w2-.5)*.28-(w1-.5)*.18));
  float fres=0.06+0.94*pow(1.0-max(dot(Nw,V),0.0),4.0);
  vec3 Rw=reflect(-V,Nw);
  float rSky=clamp(Rw.y*1.6,0.0,1.0);
  vec3 skyD=mix(vec3(.78,.86,.88),vec3(.24,.50,.78),rSky);
  vec3 skyS=mix(vec3(.98,.58,.36),vec3(.26,.22,.40),rSky);
  vec3 skyN=mix(vec3(.07,.11,.18),vec3(.03,.06,.14),rSky);
  vec3 skyR=mix(mix(skyD,skyS,clamp(evening,0.,1.)),skyN,uNight);
  vec3 deep=mix(mix(vec3(.07,.32,.36),vec3(.12,.22,.28),evening),vec3(.02,.07,.11),uNight);
  float sunGlint=pow(max(dot(Rw,sun),0.0),mix(90.,140.,uNight))*mix(1.2,0.75,uNight);
  vec3 glintCol=mix(mix(vec3(1.,.96,.85),vec3(1.,.68,.38),evening),vec3(.75,.86,1.0),uNight);
  waterCol=mix(deep,skyR,fres*0.78)+glintCol*sunGlint*1.15;
  base=waterCol;
  N=Nw;
  spec=.45;rough=68.;
 }
 if(id==8.){spec=.62;rough=56.;base*=.84+.25*R.y;}
 if(id==9.){spec=.48;rough=58.;base*=.9+.135*R.y;}
 if(id==1.||id==2.||id==3.){
   vec2 dif=world.xz-wheelPose.xy;
   vec2 q=vec2(dot(dif,vec2(-wheelPose.w,wheelPose.z)),dot(dif,wheelPose.zw));
   float m=length((q-vec2(0.,-.04))*vec2(1.43,.74));
   float l=length((q+vec2(.39,.35))*vec2(1.25,.66));
   ao*=.48+.52*smoothstep(.7,1.36,m);
   shadowing*=.21+.79*smoothstep(.85,1.16,l);
 }
 // 4-stage Lighting: Day -> Golden Hour -> Sunset -> Night
 vec3 ambDay=vec3(.59,.64,.71);
 vec3 ambGold=vec3(.60,.51,.48);
 vec3 ambSun=vec3(.36,.34,.46);
 vec3 ambNight=vec3(.13,.17,.28);
 vec3 ambient=mix(mix(ambDay,ambSun,clamp(evening,0.,1.)),ambNight,uNight);
 ambient=mix(ambient,ambGold,uGolden*.55)*(.91+.09*N.y);
 vec3 beamDay=vec3(.82,.75,.63);
 vec3 beamGold=vec3(1.05,.72,.40);
 vec3 beamSun=vec3(1.0,.52,.22);
 vec3 beamNight=vec3(.24,.30,.46);
 vec3 beam=mix(mix(beamDay,beamSun,clamp(evening,0.,1.)),beamNight,uNight);
 beam=mix(beam,beamGold,uGolden*.65);
 vec3 rgb=base*(ambient*ao+diff*shadowing*beam*mix(.72,1.,ao));
 if(uPaintMode>2.5){
  float wrap=clamp(.56+.38*dot(N,normalize(V+vec3(.39,.65,-.17)))+.09*N.y,.18,1.);
  vec3 fill=base*(.53+.64*wrap)*mix(vec3(1.,.986,.98),vec3(.43,.44,.57),uNight);
  rgb=mix(rgb,fill,.65)+vec3(.04,.041,.06)*pow(1.-max(0.,dot(N,V)),2.);
 }
 if(isWater) rgb=mix(rgb,waterCol,.62);
 // Dynamic Street Lights + Floodlights!
 float lampScale=clamp(evening*.72+uNight*1.12+uGolden*.25,0.,1.25);
 vec3 lampSum=vec3(0.);
 if(lampScale>.04){
  for(int i=0;i<MAX_LIGHTS;i++){
   if(i>=uLightCount)break;
   vec3 lp3=uLightPos[i].xyz;
   float rng=uLightPos[i].w;
   vec3 L=lp3-world;
   float d2=dot(L,L);
   if(d2>rng*rng)continue;
   float distL=sqrt(max(d2,.01));
   vec3 Ld=L/distL;
   float att=clamp(1.0-d2/(rng*rng),0.0,1.0);
   att=att*att/(1.0+d2*.022);
   float kind=uLightCol[i].w;
   if(kind>.5){
// Downward street lamp / floodlight cone for crisp illuminated pools
float cone=smoothstep(.08,.62,-Ld.y);
att*=mix(.32,1.15,cone);
   }
   float lnd=max(0.0,dot(N,Ld));
   float wrap=plant?(.45+.55*abs(dot(N,Ld))):(max(.10,lnd));
   lampSum+=uLightCol[i].rgb*(wrap*att*1.85);
   if(spec>0.&&kind>.5){
vec3 H=normalize(Ld+V);
lampSum+=uLightCol[i].rgb*(pow(max(dot(N,H),0.),rough)*spec*att*1.65);
   }
  }
  rgb+=base*lampSum*lampScale;
 }
 // Vehicle Dual-Beam Headlights!
 if(uCarLight.w>.01){
  vec3 hL=world-uCarLight.xyz;
  float hd=length(hL);
  float hRange=uCarLight.w>1.3?78.:48.;
  if(hd>0.4 && hd<hRange){
   vec3 hDir=hL/hd;
   vec3 aim=normalize(uCarFwd+vec3(0.,uCarLight.w>1.3?-.055:-.095,0.));
   float spot=dot(hDir,aim);
   float beamCone=smoothstep(uCarLight.w>1.3?.78:.82,0.97,spot);
   float att=clamp(1.0-hd/hRange,0.0,1.0);
   att=att*att/(1.0+hd*.032);
   float face=max(0.18,dot(N,-hDir));
   vec3 hCol=vec3(1.0,.94,.76)*(uCarLight.w*2.6*beamCone*att*face);
   rgb+=base*hCol;
   if(spec>0.){
vec3 Hh=normalize(-hDir+V);
rgb+=vec3(1.,.95,.82)*pow(max(dot(N,Hh),0.),rough)*spec*beamCone*att*uCarLight.w*1.9;
   }
  }
 }
 // Vehicle Red Tail / Brake Light Spill on road
 if(uBrakeGlow>.05){
  vec3 tL=world-uCarTail;
  float td2=dot(tL,tL);
  if(td2<24.){
   float tatt=clamp(1.0-td2/24.,0.,1.);
   tatt=tatt*tatt;
   rgb+=vec3(1.0,.11,.06)*base*(tatt*uBrakeGlow*.92*clamp(.35+nightFactor,0.,1.2));
  }
 }
 if(spec>0.)rgb+=vec3(1.,.936,.81)*spec*(pow(max(dot(normalize(sun+V),N),0.),rough)*shadowing*mix(1.,.35,uNight)+.29*pow(1.-clamp(abs(dot(V,N)),0.,1.),3.)*mix(1.,.4,uNight));
 if((id>=62.&&id<176.)||id>=196.)rgb=mix(rgb,base,mix(.34,.14,uNight));
 if(id==10.||id==42.)rgb=base*(uNight>.5?.68:1.1);
 if(id==11.)rgb=base*mix(1.,.55,uNight);
 // Street lamp lenses & vehicle headlights glow warmly at dusk/night!
 if(id==13.){
  float glow=mix(1.05,4.2,clamp(evening*.65+uNight*1.15,0.,1.));
  rgb=base*glow;
 }
 if(id==184.||id==185.||id==254.){
   float swirl=sampleT(.46*world.xz+vec2(clockTime*.24,-.07*clockTime)+.34*world.y);
   float glitter=.48+.52*sin(world.y*21.-clockTime*11.+world.x*1.1+world.z*3.+.5*swirl);
   float flick=pow(max(0.,glitter),6.);
   float nightF=clamp(evening*.7+uNight,0.,1.);
   if(id==184.||id==254.)rgb=mix(vec3(.52,.84,.91),vec3(1.,.12,.26),smoothstep(.36,.79,nightF))*(.74+.48*swirl)+flick*vec3(.45,.6,.52);
   else rgb=mix(vec3(.075,.39,.45),vec3(.88,.08,.22),nightF)*(.62+.64*swirl)+.26*swirl*flick;
 }
 // Preserve bright lit windows
 if(winLit>.05) rgb+=vec3(1.,.74,.34)*winLit*.42*clamp(evening*.6+uNight,0.,1.);
 vec3 fogDay=vec3(.808,.841,.844);
 vec3 fogGold=vec3(.93,.80,.62);
 vec3 fogSun=vec3(.929,.65,.46);
 vec3 fogNight=vec3(.055,.085,.145);
 vec3 fog=mix(mix(fogDay,fogSun,clamp(evening,0.,1.)),fogNight,uNight);
 fog=mix(fog,fogGold,uGolden*.55);
 float f=1.-exp(-pow(max(0.,(d-24.)/haze),1.92)*1.28);
 rgb=mix(rgb,fog,min(1.,f));
 // Subtle ACES filmic tone map + crisp contrast
 vec3 mapped=aces(rgb*1.04);
 rgb=mix(rgb*(1.035-.03*rgb),mapped,mix(.28,.62,nightFactor));
 rgb=rgb*.97+.03*dot(rgb,vec3(.26,.6,.14));
 outColor=vec4(rgb,1.);
}`)
const shade = program(vertex, `in vec3 uv;uniform sampler2DArray tex;
void main(){if(((uv.z>=16.&&uv.z<24.)||uv.z==4.||uv.z==34.||uv.z==37.)&&texture(tex,uv).a<.32)discard;}`)
const skyP = program('out vec2 xy;void main(){vec2 t=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));xy=t*2.-1.;gl_Position=vec4(xy,1.,1.);}', `
in vec2 xy;out vec4 outColor;uniform vec3 look,right,up,sun;uniform float evening,uNight,uGolden,tm;
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise(vec2 p){vec2 i=floor(p);vec2 u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
void main(){
 vec3 rd=normalize(look+xy.x*right+xy.y*up);float h=max(0.,rd.y);
 vec3 zenD=vec3(.25,.48,.82),hzD=vec3(.86,.89,.89);
 vec3 zenG=vec3(.24,.42,.68),hzG=vec3(.99,.78,.54);
 vec3 zenS=vec3(.18,.21,.42),hzS=vec3(1.0,.64,.38);
 vec3 zenN=vec3(.018,.032,.082),hzN=vec3(.08,.11,.19);
 vec3 zen=mix(mix(zenD,zenS,clamp(evening,0.,1.)),zenN,uNight);
 vec3 hz=mix(mix(hzD,hzS,clamp(evening,0.,1.)),hzN,uNight);
 zen=mix(zen,zenG,uGolden*.6);hz=mix(hz,hzG,uGolden*.6);
 vec3 col=mix(hz,zen,pow(clamp(h*1.28,0.,1.),.52));
 // Warm Bhopal city glow near horizon at night
 if(uNight>.05){
  float city=exp(-abs(rd.y-.02)*9.5)*(0.55+0.45*noise(vec2(atan(rd.x,rd.z)*3.2,1.5)));
  col+=vec3(.32,.19,.09)*city*uNight*.55;
 }
 // Twinkling stars at sunset/night!
 float starAmt=smoothstep(.25,.95,uNight)*smoothstep(.04,.24,rd.y);
 if(starAmt>.01){
  vec2 sp=vec2(atan(rd.z,rd.x)*92.0,asin(clamp(rd.y,-1.,1.))*92.0);
  vec2 si=floor(sp),sf=fract(sp)-.5;
  float st=hash(si);
  if(st>.986){
   float tw=.65+.35*sin(tm*2.8+st*417.0);
   float glow=smoothstep(.34,.02,length(sf))*tw;
   vec3 sc=mix(vec3(.82,.89,1.0),vec3(1.0,.90,.72),fract(st*37.0));
   col+=sc*glow*starAmt*1.65;
  }
 }
 // Layered drifting clouds
 vec2 p=rd.xz/(h+.15)*1.86+tm*.0038;
 float a=max(0.,dot(rd,sun));float cloud=0.;float weight=.52;
 for(int i=0;i<6;i++){cloud+=noise(p)*weight;p=mat2(1.73,1.07,-1.07,1.73)*p;weight*=.49;}
 float edge=smoothstep(.49,.67,cloud)*smoothstep(.00,.16,h);
 vec3 clD=mix(vec3(.99,.98,.96),vec3(.72,.79,.84),smoothstep(.57,.87,cloud));
 vec3 clS=mix(vec3(1.0,.72,.50),vec3(.45,.34,.44),smoothstep(.57,.87,cloud));
 vec3 clN=mix(vec3(.13,.17,.26),vec3(.04,.06,.11),smoothstep(.57,.87,cloud));
 vec3 cloudCol=mix(mix(clD,clS,clamp(evening,0.,1.)),clN,uNight);
 cloudCol=mix(cloudCol,vec3(1.,.86,.64),uGolden*.38);
 col=mix(col,cloudCol,edge*(.36+.46*clamp(evening,0.,1.)-.18*uNight));
 // Sun or Moon disc + atmospheric halo
 if(uNight>.5){
  float m=smoothstep(.99925,.99958,a);
  float craters=0.82+0.18*noise(rd.xy*85.0);
  col+=vec3(.78,.88,1.0)*(pow(a,28.)*.16+pow(a,220.)*.22+m*craters*1.15)*(1.-edge*.78)*uNight;
 }else{
  vec3 sc=mix(vec3(1.,.90,.68),vec3(1.,.62,.32),clamp(evening,0.,1.));
  col+=sc*(pow(a,15.)*.19+pow(a,340.)*.50+smoothstep(.99950,.99982,a))*(1.-edge*.82)*(1.-uNight);
 }
 // Distant wooded Bhauri ridges
 if(rd.y<.13){
  vec2 dir=rd.xz/max(.0001,length(rd.xz));
  float high=.005+.049*noise(dir*5.8)+.013*noise(dir*22.6)+.004*noise(dir*137.);
  float low=-.013+.036*noise(dir*6.2+22.)+.011*noise(dir*31.9)+.007*noise(dir*177.);
  vec3 fog=mix(mix(vec3(.808,.841,.844),vec3(.929,.65,.46),clamp(evening,0.,1.)),vec3(.055,.085,.145),uNight);
  fog=mix(fog,vec3(.93,.80,.62),uGolden*.55);
  vec3 hills=mix(mix(vec3(.343,.424,.385),vec3(.26,.20,.26),clamp(evening,0.,1.)),vec3(.028,.045,.07),uNight);
  col=mix(col,mix(fog,hills,.24),1.-smoothstep(high-.002,high,rd.y));
  col=mix(col,mix(fog,hills,.32+.05*noise(dir*93.)),1.-smoothstep(low-.001,low,rd.y));
  col=mix(col,mix(fog,hills,.07),1.-smoothstep(-.096,.008,rd.y));
 }
 outColor=vec4(col,1.);
}`)

// Dedicated additive billboard glow & particle shader!
const glowP = program(
  'layout(location=0) in vec4 aPosSize; layout(location=1) in vec4 aCol; uniform mat4 vp; uniform vec3 camR, camU; out vec2 q; out vec4 vCol; void main(){ vec2 c = vec2(float((gl_VertexID<<1)&2)-1., float(gl_VertexID&2)-1.); q = c; vec3 w = aPosSize.xyz + (camR*c.x + camU*c.y)*aPosSize.w; vCol = aCol; gl_Position = vp*vec4(w,1.); }',
  'in vec2 q; in vec4 vCol; out vec4 outColor; void main(){ float r = dot(q,q); if(r>1.) discard; float halo = exp(-r*4.2); float core = exp(-r*22.0); outColor = vec4(vCol.rgb*(halo*0.62+core*0.85), vCol.a*halo); }'
)
const glowVao = gl.createVertexArray(), glowBufPos = gl.createBuffer(), glowBufCol = gl.createBuffer()
const MAX_GLOWS = 420
const glowPosData = new Float32Array(MAX_GLOWS * 4)
const glowColData = new Float32Array(MAX_GLOWS * 4)
gl.bindVertexArray(glowVao)
gl.bindBuffer(gl.ARRAY_BUFFER, glowBufPos); gl.bufferData(gl.ARRAY_BUFFER, glowPosData.byteLength, gl.DYNAMIC_DRAW)
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(0, 1)
gl.bindBuffer(gl.ARRAY_BUFFER, glowBufCol); gl.bufferData(gl.ARRAY_BUFFER, glowColData.byteLength, gl.DYNAMIC_DRAW)
gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(1, 1)
gl.bindVertexArray(null)
let glowCount = 0
function resetGlows() { glowCount = 0 }
function addGlow(x, y, z, size, r, g, b, a = 1) {
  if (glowCount >= MAX_GLOWS || a <= 0.004) return
  const i = glowCount * 4
  glowPosData[i] = x; glowPosData[i + 1] = y; glowPosData[i + 2] = z; glowPosData[i + 3] = size
  glowColData[i] = r; glowColData[i + 1] = g; glowColData[i + 2] = b; glowColData[i + 3] = a
  glowCount++
}
function flushGlows(cam) {
  if (!glowCount) return
  gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE)
  gl.useProgram(glowP.p)
  gl.uniformMatrix4fv(glowP.vp, false, cam.vp)
  gl.uniform3fv(glowP.camR, cam.r); gl.uniform3fv(glowP.camU, cam.u)
  gl.bindVertexArray(glowVao)
  gl.bindBuffer(gl.ARRAY_BUFFER, glowBufPos); gl.bufferSubData(gl.ARRAY_BUFFER, 0, glowPosData.subarray(0, glowCount * 4))
  gl.bindBuffer(gl.ARRAY_BUFFER, glowBufCol); gl.bufferSubData(gl.ARRAY_BUFFER, 0, glowColData.subarray(0, glowCount * 4))
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, glowCount)
  gl.bindVertexArray(null)
  gl.disable(gl.BLEND); gl.depthMask(true)
}



// Procedural physical materials. No network assets.
const atlas = gl.createTexture(), sz = 256, art = document.createElement('canvas'); art.width = sz; art.height = sz; let ctx = art.getContext('2d', { willReadFrequently: true }), nextTile = 62
gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, atlas); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 9, gl.RGBA8, sz, sz, 256)
function upload(i) { gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, sz, sz, 1, gl.RGBA, gl.UNSIGNED_BYTE, art) }
function paint(col, x = 0, y = 0, w = 256, h = 256) { ctx.fillStyle = col; ctx.fillRect(x, y, w, h) }
function speck(r) {
  let a = ctx.getImageData(0, 0, sz, sz)
  for (let i = 0; i < a.data.length; i += 4) { let v = (rnd() + rnd() - 1) * r; for (let j = 0; j < 3; j++)a.data[i + j] += v }
  ctx.putImageData(a, 0, 0)
}
function texture(i) {
  ctx.clearRect(0, 0, sz, sz); paint('#ffffff')
  if (i === 1) { paint('#737679'); speck(39); for (let k = 0; k < 1400; k++)paint(rnd() < .5 ? '#35383d55' : '#d8d2c45d', rnd() * 256, rnd() * 256, rnd() * 1.6, .9) }
  if (i === 2) { paint('#819946'); for (let k = 0; k < 18000; k++) { let x = rnd() * 256, y = rnd() * 256; ctx.fillStyle = choose(['#4a6b27a4', '#adc456ad', '#e0c3709d', '#5a8333a8', '#26462266']); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rnd() * 4 - 2, y - rnd() * 6); ctx.lineTo(x + 1.7, y); ctx.fill() } speck(27) }
  if (i === 3) { paint('#736864'); for (let y = -1; y < 12; y++)for (let x = -1; x < 6; x++) { let a = (x + (y % 2) * .5) * 42.667, b = y * 21.334; paint(choose(['#bf8b72', '#d39e87', '#d6aa8a', '#b8836e', '#c99077']), a + 1, b + 1, 41.1, 20); paint('#efcfb689', a + 1, b + 1, 41, 1.6) } speck(22) }
  if (i === 4) {
    ctx.clearRect(0, 0, 256, 256)
    for (let g = 0; g < 46; g++) {
      let a = rnd() * TAU, r = Math.sqrt(rnd()) * 102, x = 128 + C(a) * r, y = 133 + S(a) * r
      for (let j = 0; j < 105; j++) {
        let px = x + (rnd() + rnd() - 1) * 37, py = y + (rnd() + rnd() - 1) * 36
        let l = clamp(63 + (128 - py) * .26 + rnd() * 43, 36, 160)
        ctx.fillStyle = 'rgb(' + Math.round(l * .78) + ',' + Math.round(l * 1.22) + ',' + Math.round(l * .45) + ')'
        ctx.beginPath(); ctx.ellipse(px, py, 3 + rnd() * 6, 1.4 + rnd() * 3, rnd() * PI, 0, TAU); ctx.fill()
      }
    }
  }
  if (i === 5) { paint('#e4e0d8'); speck(17); for (let k = 0; k < 200; k++)paint('#78787310', rnd() * 256, rnd() * 256, rnd() * 2, rnd() * 55) }
  if (i === 6 || i === 7) {
    paint(i === 6 ? '#e9e6d8' : '#d9c2a8'); paint('#bcb5a5', 0, 0, 256, 28); paint('#777365', 0, 24, 256, 6)
    for (let x of [15, 137]) {
      paint('#524d48', x, 47, 105, 151); paint('#d5dddc', x + 2, 49, 101, 147)
      for (let k = 0; k < 2; k++) {
        let u = x + 5 + 48 * k; let gr = ctx.createLinearGradient(0, 53, 0, 195); gr.addColorStop(0, '#173247'); gr.addColorStop(.64, '#557a8d'); gr.addColorStop(1, '#254252'); ctx.fillStyle = gr; ctx.fillRect(u, 53, 45, 139)
        paint('#071d2e73', u, 54, 44, 21); paint('#d2dfdb', u, 95, 45, 3); if ((x === 137 && k === 1) || i === 7) paint('#f4e5c96d', u, 98, 16, 94)
      }
      paint('#fffdf2', x - 4, 197, 113, 5); paint('#9f988b', x - 3, 202, 111, 5)
    }
    paint('#fffcf0', 0, 242, 256, 12); paint('#938f88', 0, 254, 256, 2); speck(6)
  }
  if (i === 12) { paint('#765d42'); for (let j = 0; j < 220; j++)paint(choose(['#4c3928a4', '#b691677d', '#d3af751e']), rnd() * 256, rnd() * 256, 1 + rnd() * 5, rnd() * 99); speck(34) }
  if (i === 14) { paint('#b47e53'); speck(30); for (let y = 0; y < 16; y++) { paint('#efc598', 0, y * 16, 256, 1.5); for (let x = 0; x < 6; x++)paint('#efc598', x * 50 + (y % 2) * 25, y * 16, 1.5, 15) } }
  if (i === 15) { paint('#abc6c7'); speck(15); for (let j = 0; j < 1800; j++)paint('#e7f0d753', rnd() * 256, rnd() * 256, rnd() * 34, 1.5) }
  upload(i)
}
for (let i = 0; i < 16; i++)texture(i)
// The scene atlas is rebuilt locally on launch. Foliage cutouts use several independent branch structures.
function rectStroke(x, y, w, h, col, t = 1) { ctx.strokeStyle = col; ctx.lineWidth = t; ctx.strokeRect(x, y, w, h) }
function line(x, y, x2, y2, t, col) { ctx.strokeStyle = col; ctx.lineWidth = t; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke() }
function oval2(x, y, r, s, col, a = 0) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, r, s, a, 0, TAU); ctx.fill() }
function fillGrad(x, y, w, h, c, d) { let g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, c); g.addColorStop(1, d); paint(g, x, y, w, h) }
function grains(i) {
  let field = new Float32Array(65536)
  for (let n = 2; n <= 128; n *= 2) {
    let a = Float32Array.from({ length: n * n }, () => rnd() - .5)
    for (let y = 0; y < 256; y++)for (let x = 0; x < 256; x++) {
      let u = x * n / 256, v = y * n / 256, x1 = Math.floor(u), y1 = Math.floor(v); u -= x1; v -= y1
      let x2 = (x1 + 1) % n, y2 = (y1 + 1) % n
      u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v)
      field[x + 256 * y] += mix(mix(a[y1 * n + x1], a[y1 * n + x2], u), mix(a[y2 * n + x1], a[y2 * n + x2], u), v) * Math.pow(n / 2, -.25)
    }
  }
  let im = ctx.createImageData(256, 256)
  for (let k = 0; k < 65536; k++) {
    let q = Math.round(128 + field[k] * 101)
    im.data[k * 4] = im.data[k * 4 + 1] = im.data[k * 4 + 2] = q; im.data[k * 4 + 3] = 255
  }
  ctx.putImageData(im, 0, 0); upload(i)
}
function greenery(id) {
  ctx.clearRect(0, 0, 256, 256)
  let flowers = id === 19 || id === 20 || id === 22, hedge = id >= 21
  let col = id === 16 ? ['#1f3926', '#334d2e', '#496131', '#62803e', '#90a756', '#b8bf66'] : id === 17 ? ['#233625', '#304b2e', '#456438', '#668649', '#89aa5b', '#a5bb68'] : id === 18 ? ['#162f28', '#274338', '#3c5b32', '#537544', '#658941', '#94a957'] : ['#254528', '#3b5726', '#5d7e31', '#7a9836', '#9fad46', '#b3c254']
  let groups = []
  if (hedge) paint('#3d5825', 0, 23, 256, 245)
  for (let i = 0; i < (hedge ? 140 : 96); i++) {
    let a = rnd() * TAU, r = Math.sqrt(rnd()), x = hedge ? rnd() * 256 : 128 + C(a) * r * (96 + S(a * 6) * 9), y = hedge ? rnd() * 232 + 25 : 132 + S(a) * r * (99 + S(a * 7) * 7)
    groups.push({ x, y, r, lit: rnd() * .53 + .14 + (160 - y) * .003, sz: hedge ? 1.12 : rnd() * .64 + .51 })
    if (!hedge && r > .54) {
      let mx = mix(128, x, .44) + rnd() * 25 - 12, my = mix(202, y, .5)
      line(128, 189, mx, my, 1.5, '#4d4430'); line(mx, my, x, y, .97, '#53472b')
    }
  }
  groups.sort((a, b) => a.lit - b.lit)
  for (let { x, y, sz, lit, r } of groups) {
    let m = flowers && rnd() < (id === 22 ? .44 : .22)
    for (let k = 0; k < 88; k++) {
      let a = rnd() * TAU, l = Math.sqrt(rnd()) * 21 * sz, u = x + C(a) * l, v = y + S(a) * l * .79
      let n = Math.floor(clamp(lit * 3.3 + (y - v) * .085 + rnd() * 2 - .98, 0, 5))
      let tint = m && k > 48 ? (id === 20 ? choose(['#ffbf3d', '#f2a026', '#ffe66d']) : id === 22 ? choose(['#e3e0bc', '#ffbbd2', '#be3659', '#ff656d']) : choose(['#d14c23', '#f98042', '#c33b1d', '#fb5348'])) : col[n]
      oval2(u, v, (1.45 + rnd() * 2.5) * sz, (.75 + rnd() * 1.24) * sz, tint, a * .38 - .74)
    }
  }
  upload(id)
}
function windows(i) {
  const yellow = i === 24 || i === 25 || i === 30, hostel = i === 26 || i === 27 || i === 28
  let glass = i === 29 || i === 31, metal = i === 32, brick = i === 33
  paint(hostel ? (i === 28 ? '#ede6d5' : '#e9dfc8') : i === 30 ? '#bdb7a4' : i === 31 ? '#e2a442' : brick ? '#dbbe96' : '#cbc8bd')
  if (yellow || glass) {
    for (let j = 0; j < 4; j++) {
      line(j * 64, 0, j * 64, 256, 1, '#887f7659'); for (let q = 0; q < 5; q++)oval2(6 + j * 64, 14 + 50 * q, .9, .9, '#7e7c76')
    }
  }
  let top = glass ? 8 : hostel ? 38 : metal ? 27 : 52, ht = glass ? 232 : hostel ? 134 : metal ? 181 : 127
  let n = glass ? 4 : hostel ? 2 : 3, gap = glass ? 0 : hostel ? 20 : yellow ? 9 : 13, W = (256 - gap * 2) / n
  fillGrad(0, 0, 256, 46, '#1b1b1b92', '#24201800')
  paint('#1d292d', gap - 3, top - 4, 256 - gap * 2 + 6, ht + 8)
  for (let j = 0; j < n; j++) {
    let x = gap + j * W
    let shade = ['#344750', '#253a40', '#1c2b30', '#364141'][(j + i) % 4]
    fillGrad(x + 2, top, W - 4, ht, '#5e7b88', shade)
    if ((j + i) % 4 === 2 && !glass) fillGrad(x + 3, top + 4, W - 7, ht - 8, '#c0b494', '#837b6a')
    if (yellow && ((i === 25 && j === 0) || (i === 24 && j === 2))) paint('#dfa12f', x + 1, top, W - 2, ht)
    rectStroke(x, top, W, ht, glass ? '#8d9798' : '#c9ccc5', 3.1)
    paint('#21323b', x + 1, top + ht * .265, W - 3, 4); paint('#d9d8c9', x + 1, top + ht * .265, W - 3, 2)
    if (hostel) {
      for (let g = 2; g <= 9; g++)paint('#292c30da', x + 4, top + ht * g / 10, W - 8, 1.9)
      for (let g = 1; g < 9; g++)paint('#2c3034c9', x + W * g / 9, top, 1.8, ht)
      paint(i === 28 ? '#436f92' : i === 27 ? '#5d686f' : '#bb9958', x + 1, top, 18, ht)
    }
  }
  let warm = i === 25 ? '#e78429' : '#f6b938'
  if (yellow) { rectStroke(gap, top - 1, 256 - gap * 2, ht + 4, warm, 9); paint(warm, 0, top + ht + 7, 256, i === 30 ? 26 : 12) }
  if (metal) for (let k = 0; k < 18; k++)paint('#989a92', 0, top + 10 * k, 256, 5)
  fillGrad(gap, top, 256 - gap * 2, 33, '#1123299c', '#10101500')
  if (!glass) {
    paint('#ede6d6', gap * .5, top + ht + 5, 256 - gap, 6)
    fillGrad(gap * .5, top + ht + 11, 256 - gap, 14, '#35342967', '#4c433300')
    paint('#665f58', 0, 251, 256, 5)
  }
  if (i === 27) { paint('#5c9b9a', 42, 138, 28, 37); paint('#a65544', 74, 138, 29, 27) }
  if (i === 26 || i === 33) {
    paint('#e2e1d8', 157, 153, 73, 50); rectStroke(157, 153, 73, 50, '#7c776a', 2)
    oval2(182, 178, 21, 19, '#777b77'); oval2(182, 178, 16, 15, '#434646')
    for (let k = 1; k < 10; k++)line(162, 158 + 4 * k, 201, 158 + 4 * k, 1.8, '#bfc4c0')
  }
  speck(8); upload(i)
}
function materials() {
  let s = seed; seed = 372048
  grains(36)
  paint('#686967'); speck(33)
  for (let k = 0; k < 20000; k++) {
    let x = rnd() * 256, y = rnd() * 256
    paint(choose(['#c1baae46', '#201e204f', '#eadedc22', '#3d393549']), x, y, rnd() * 1.6 + .31, .45 + rnd() * .91)
  }
  for (let j = 0; j < 4; j++) {
    let x = 25 + rnd() * 203, y = 43 + rnd() * 171
    for (let k = 0; k < 21; k++) { let u = x + rnd() * 6 - 2, v = y + rnd() * 6 - 2; line(x, y, u, v, .51, '#201f2142'); x = u; y = v }
  }
  upload(1)
  paint('#818e4a'); for (let k = 0; k < 29000; k++) { let x = rnd() * 256, y = rnd() * 256; line(x, y, x + rnd() * 2 - 1, y - rnd() * 4, .72, choose(['#c4bc6db3', '#365224aa', '#8da848b5', '#cab5718f'])) } speck(30); upload(2)
  paint('#70635a')
  for (let j = -1; j < 16; j++)for (let i = -1; i < 8; i++) {
    let x = i * 32 + (j % 2) * 16, y = j * 16
    paint((i + 2 * j) % 7 === 0 ? '#bba58f' : choose(['#aa6652', '#b27663', '#b67151', '#bb8166', '#c38e75']), x + .6, y + .6, 30.8, 14.8); paint('#d9b29694', x + 1, y + .6, 30, 1)
  }
  speck(24); upload(3)
  for (let i = 16; i <= 22; i++)greenery(i)
  ctx.clearRect(0, 0, 256, 256)
  for (let j = 0; j < 110; j++) {
    let u = j * 2.2, r = 62 * (1 - (j / 116) ** 2)
    for (let k of [-1, 1]) line(10 + u, 128, 10 + u + 19 + rnd() * 24, 128 + (r + rnd() * 7) * k, 2, choose(['#455e31', '#709148', '#869943']))
  }
  line(0, 128, 249, 128, 4, '#977e3d'); upload(23)
  for (let j = 24; j <= 33; j++)windows(j)
  ctx.clearRect(0, 0, 256, 256)
  for (let i = -16; i < 32; i++) { line(i * 16, 0, i * 16 - 256, 256, 1.45, '#5c6b64'); line(i * 16, 0, i * 16 + 256, 256, 1.45, '#465955') }
  upload(34)
  paint('#465349'); for (let j = 0; j < 5100; j++)oval2(rnd() * 256, rnd() * 256, 1 + rnd() * 4, 1 + rnd() * 2, choose(['#60773e', '#7a8b38', '#394b29', '#6e9134', '#9aaa41']), rnd() * PI)
  upload(35)
  ctx.clearRect(0, 0, 256, 256)
  for (let j = 0; j < 210; j++) {
    let x = rnd() * 256, y = 48 + rnd() * 161
    line(x, 258, x + rnd() * 53 - 26, y, 2.4, choose(['#9e9d56', '#747e32', '#b8a453', '#648544', '#4a6729']))
  }
  upload(37)
  paint('#ffffff'); for (let j = 38; j < 42; j++)upload(j)
  paint('#f78e2f'); paint('#fdfbf5', 0, 85, 256, 86); paint('#167941', 0, 171, 256, 86)
  ctx.save(); ctx.translate(128, 128); ctx.scale(2 / 3, 1)
  oval2(0, 0, 38, 38, '#113c78'); oval2(0, 0, 34, 34, '#fdfbf5'); oval2(0, 0, 6, 6, '#113c78')
  for (let j = 0; j < 24; j++)line(0, 0, 35 * C(j * PI / 12), 35 * S(j * PI / 12), 1.7, '#14356b')
  ctx.restore(); upload(42); seed = s
}
materials()



// Specific envelope materials for the twelve reference views.
function cladding() {
  let prior = seed; seed = 58403
  function pane(x, y, w, h, frames = 3, grill = false, lit = false) {
    paint('#272a27', x, y, w, h)
    let pw = w / frames
    for (let j = 0; j < frames; j++) {
      let tint = lit && j === 0
      fillGrad(x + j * pw + 3, y + 3, pw - 6, h - 7, tint ? '#c9b999' : '#486074', tint ? '#aa9064' : '#16222c')
      if (j % 2 === 1) paint('#14222c66', x + j * pw + 3, y + 7, pw * .4, h - 11)
      if (!grill) {
        paint('#070b0d9c', x + j * pw, y, pw, 12)
        paint('#a7a592', x + j * pw + 3, y + h * .28, pw - 6, 2)
      } else {
        for (let i = 1; i < 11; i++)paint('#d3d4cdba', x + j * pw + i * pw / 11, y, 1.8, h)
        for (let i = 1; i < 12; i++)paint('#b3b6afbd', x + j * pw, y + h * i / 12, pw, 1.8)
        rectStroke(x + pw * j, y, pw, h, '#c2bdae', 3.4)
      }
    }
  }
  for (let j = 44; j <= 51; j++) {
    let hostel = j === 46 || j === 47 || j === 48, admin = j === 44 || j === 45, cc = j === 49
    paint(hostel ? j === 48 ? '#c9a678' : '#e6e3d7' : '#ecdfc3')
    if (admin) {
      paint(j === 44 ? '#e0a135' : '#dca136')
      pane(2, 15, 252, 124, 3, false, j === 45)
      paint('#67615a', 0, 137, 256, 3); paint('#f2cc78', 0, 141, 256, 5)
    } else if (cc) pane(0, 0, 256, 256, 4)
    else if (hostel) {
      paint(j === 48 ? '#d0ad81' : '#dedacc')
      pane(13, 22, 230, 163, 3, true, j === 47)
      paint('#aca899', 10, 185, 235, 6)
      if (j === 47) { paint('#ab5744', 142, 171, 43, 27); paint('#697e90', 62, 172, 29, 37) }
    } else {
      paint('#ce8c32')
      pane(14, 24, 228, j === 50 ? 130 : 186, 3, false, j === 51)
    }
    fillGrad(0, 0, 256, 47, '#161e2b6a', '#15170d00')
    for (let i = 0; i < 14; i++) { paint('#00000013', i, 0, 1, 256); paint('#ffffff0b', 255 - i, 0, 1, 256) }
    speck(5); upload(j)
  }
  paint('#f4f1e8'); for (let j = 0; j < 4; j++)for (let i = 0; i < 4; i++) {
    paint(choose(['#e1dcd2', '#e6e1d7', '#e9e5db', '#e1e0d9']), i * 64, j * 64, 64, 64)
    rectStroke(i * 64, j * 64, 64, 64, '#9f998c7e', .91)
    for (let [a, b] of [[6, 6], [58, 6], [6, 58], [58, 58]]) oval2(i * 64 + a, j * 64 + b, .64, .64, '#8f867844')
  } speck(8); upload(52)
  paint('#c9934d'); speck(12); upload(53)
  paint('#887c76'); for (let i = 0; i < 8; i++)for (let j = 0; j < 8; j++)paint(choose(['#b5aba4', '#b6aaa0', '#b5afa8', '#afa69e']), i * 32 + 1, j * 32 + 1, 31, 31)
  speck(12); upload(54)
  paint('#334223'); for (let j = 0; j < 9500; j++)oval2(rnd() * 256, rnd() * 256, 1 + rnd() * 3, 1 + rnd() * 2, choose(['#4c5921', '#4a672d', '#324822', '#596e31', '#233f1b', '#7d8a43']), rnd() * PI); upload(55)
  paint('#343e57')
  for (let i = 0; i < 12; i++)for (let j = 0; j < 12; j++) {
    fillGrad(i * 21.33 + .6, j * 21.33 + .7, 20.22, 20.1, '#4b5876', '#34415c')
    rectStroke(i * 21.33, j * 21.33, 21.33, 21.33, '#93a1ad', .77)
  }
  rectStroke(0, 0, 256, 256, '#c0c1c2', 7); upload(56)
  // A small decorative roundel, without reproducing an institutional seal.
  ctx.clearRect(0, 0, 256, 256)
  for (let [r, c] of [[125, '#ebe6d4'], [116, '#244269'], [111, '#eae6dc'], [84, '#224579'], [78, '#dedfd8']]) oval2(128, 128, r, r, c)
  ctx.strokeStyle = '#224579'; ctx.lineWidth = 6
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(128, 128, 66, 24, k * PI / 3, 0, TAU); ctx.stroke() }
  for (let k = 0; k < 48; k++)oval2(128 + 97 * C(TAU * k / 48), 128 + 97 * S(TAU * k / 48), 2.1, 3.4, '#234265')
  oval2(128, 128, 10, 10, '#214173'); upload(57)
  paint('#e5d5b7'); for (let x = 0; x < 3; x++)for (let y = 0; y < 3; y++) { paint('#382e24', x * 76 + 29, y * 74 + 27, 45, 48); paint('#806b56', x * 76 + 29, y * 74 + 68, 45, 7) } speck(8); upload(58)
  paint('#babdc0'); for (let x of [64, 192]) for (let y of [64, 192]) {
    oval2(x, y, 58, 58, '#777674'); oval2(x, y, 51, 51, '#22282a')
    for (let i = 0; i < 8; i++)oval2(x + 25 * C(i * PI / 4), y + 25 * S(i * PI / 4), 22, 10, '#485053', i * PI / 4 + .44)
    for (let j = 7; j < 54; j += 5) { ctx.strokeStyle = '#7a7d7f'; ctx.lineWidth = .9; ctx.beginPath(); ctx.arc(x, y, j, 0, TAU); ctx.stroke() }
  } upload(59)
  paint('#4c682f'); for (let j = 0; j < 2900; j++)oval2(rnd() * 256, rnd() * 256, 1 + rnd() * 4, 1 + rnd() * 2, choose(['#39542b', '#536c30', '#74893b', '#f2e8d2', '#edecde']), rnd() * PI); upload(60)
  paint('#a56453')
  for (let j = 0; j < 4; j++)for (let i = 0; i < 4; i++)paint(choose(['#cac2b2', '#c7bba9', '#cac2b5', '#b8af9e']), i * 64 + 3, j * 64 + 3, 61, 61)
  speck(12); upload(61)
  seed = prior
}
cladding()


const words = new Map()
function signTile(t, bg = '#153d42', fg = '#fff6dd', subt = '') {
  let key = [t, bg, fg, subt].join('|'); if (words.has(key)) return words.get(key)
  if (nextTile === 176) nextTile = 196; if (nextTile >= 254) throw Error('Sign atlas capacity')
  paint(bg); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = fg; ctx.save(); ctx.scale(1, 3.5); ctx.font = 'bold 36px Arial'; ctx.fillText(t, 128, subt ? 27 : 37, 234); if (subt) { ctx.font = 'bold 13px Arial'; ctx.fillText(subt, 128, 54, 215) } ctx.restore(); upload(nextTile); words.set(key, nextTile); return nextTile++
}
function finishAtlas() {
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, atlas); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  let an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, 4)
}
const chunkMap = new Map(), chunks = [], colors = new Map()
let buf = null, geom = null
function rgb(t) { if (Array.isArray(t)) return t; if (!colors.has(t)) { let h = parseInt(t.replace('#', ''), 16); colors.set(t, [(h >> 16) / 255, (h >> 8 & 255) / 255, (h & 255) / 255]) } return colors.get(t) }
function chunk(x, z) { let a = Math.floor(x / 55), b = Math.floor(z / 55), k = a + ',' + b; if (!chunkMap.has(k)) { let m = { x: (a + .5) * 55, z: (b + .5) * 55, v: new VertexStore() }; chunkMap.set(k, m); chunks.push(m) } buf = chunkMap.get(k).v }
let landBaking = false, levelBase = null
function push(p, n, k, u, v, i) {
  if (landBaking) p = [p[0], p[1] + (levelBase ?? terrainAt(p[0], p[2])), p[2]]
  buf.vertex(p, n, k, u, v, i)
}
function tri(a, b, c, k, m = 0, n = null) { n = n || uni(cross(sub(b, a), sub(c, a))); k = rgb(k); push(a, n, k, 0, 1, m); push(b, n, k, 1, 1, m); push(c, n, k, .5, 0, m) }
function quad(a, b, c, d, k, m = 0, u = 1, v = 1, n = null) {
  n = n || uni(cross(sub(b, a), sub(c, a))); k = rgb(k); let off = m >= 16 ? .006 : 0
  push(a, n, k, off, v - off, m); push(b, n, k, u - off, v - off, m); push(c, n, k, u - off, off, m); buf.repeatCorner(3); buf.repeatCorner(2); push(d, n, k, off, off, m)
}
function box(x, y, z, w, h, d, k, m = 0, yaw = 0) {
  const first = buf.count
  let a = C(yaw) * w * .5, b = S(yaw) * w * .5, e = -S(yaw) * d * .5, f = C(yaw) * d * .5, l = y - h * .5, t = y + h * .5
  let vs = [[x - a + e, l, z - b + f], [x + a + e, l, z + b + f], [x + a - e, l, z + b - f], [x - a - e, l, z - b - f]], up = vs.map(v => [v[0], t, v[2]])
  for (let j = 0; j < 4; j++) { let j2 = (j + 1) % 4; quad(vs[j], vs[j2], up[j2], up[j], k, m, m === 14 ? (j % 2 ? d : w) / 3 : 1, m === 14 ? h / 3 : 1) }
  quad(...up, k, m); if (geom || l > .2) quad(vs[3], vs[2], vs[1], vs[0], k, m)
  if (!geom && Math.max(w,h,d) < .33) buf.detail(first, Math.max(w,h,d))
}
function tube(a, b, r, k, m = 0, sides = 8, r2 = r, ends = true, twig = false) {
  const first = buf.count
  let axis = uni(sub(b, a)), i = uni(cross(axis, Math.abs(axis[1]) < .8 ? [0, 1, 0] : [0, 0, 1])), j = cross(axis, i)
  function pt(th) { return add(mul(i, C(th)), mul(j, S(th))) }
  for (let u = 0; u < sides; u++) {
    let p = pt(TAU * u / sides), q = pt(TAU * (u + 1) / sides)
    let v = add(a, mul(p, r)), w = add(a, mul(q, r)), t = add(b, mul(q, r2)), s = add(b, mul(p, r2))
    quad(v, w, t, s, k, m, m === 12 ? .34 : 1, 1); if (ends) { tri(a, w, v, k, m, mul(axis, -1)); tri(b, s, t, k, m, axis) }
  }
  // Keep trunks and leaf cards at every distance. Thin terminal branches
  // can share the existing trim ranges, with no extra draw or vertex buffer.
  if (!geom && twig) buf.detail(first, 2 * r)
  else if (!geom && Math.max(r,r2) < .16) {
    const span = Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]),Math.abs(a[2]-b[2]),2*r,2*r2)
    if (span < .33) buf.detail(first,span)
  }
}
function disk(x, y, z, r, k, m = 0, sides = 32, rz = r) { for (let j = 0; j < sides; j++) { let a = j * TAU / sides, b = (j + 1) * TAU / sides; tri([x, y, z], [x + r * S(a), y, z + rz * C(a)], [x + r * S(b), y, z + rz * C(b)], k, m, [0, 1, 0]) } }
function mesh(fn) { let old = buf; buf = new VertexStore(); geom = true; fn(); const m = uploadMesh(buf); buf = old; geom = null; return m }
// Interleaved campus geometry. Shared quad corners reuse the previous triangle's vertices.
let residentSize = 0
class VertexStore {
  constructor() {
    this.trim = []
    this.minX=this.minY=this.minZ=Infinity
    this.maxX=this.maxY=this.maxZ=-Infinity
    this.size = 0; this.count = 0; this.block = new ArrayBuffer(8192); this.f = new Float32Array(this.block); this.b = new Uint8Array(this.block); this.words=new Uint32Array(this.block); this.ix = new Uint32Array(512)
  }
  repeatCorner(back){
    if(this.count===this.ix.length){
      const larger=new Uint32Array(this.count*2)
      larger.set(this.ix);this.ix=larger
    }
    this.ix[this.count]=this.ix[this.count-back];this.count++
  }
  detail(start,span) { this.trim.push(start,this.count,span<.14?2:1) }
  // One index buffer, three draw lengths. Only complete small solids can drop out.
  partition(mesh) {
    let offset=0, head=0
    const sorted=new Uint32Array(this.count)
    for(let i=0;i<this.trim.length;i+=3){
      const start=this.trim[i]
      sorted.set(this.ix.subarray(head,start),offset)
      offset+=start-head;head=this.trim[i+1]
    }
    sorted.set(this.ix.subarray(head,this.count),offset)
    offset+=this.count-head;mesh.farCount=offset
    for(let tier=1;tier<=2;tier++){
      for(let i=0;i<this.trim.length;i+=3)if(this.trim[i+2]===tier){
        const start=this.trim[i],end=this.trim[i+1]
        sorted.set(this.ix.subarray(start,end),offset);offset+=end-start
      }
      if(tier===1)mesh.midCount=offset
    }
    this.ix=sorted
  }
  vertex(p, n, col, u, v, m) {
    this.minX=Math.min(this.minX,p[0]);this.maxX=Math.max(this.maxX,p[0])
    this.minY=Math.min(this.minY,p[1]);this.maxY=Math.max(this.maxY,p[1])
    this.minZ=Math.min(this.minZ,p[2]);this.maxZ=Math.max(this.maxZ,p[2])
    let h = this.size
    if (h * 28 + 28 > this.block.byteLength) {
      const copy = new ArrayBuffer(this.block.byteLength * 2), b = new Uint8Array(copy)
      b.set(this.b); this.block = copy; this.b = b; this.f = new Float32Array(copy);this.words=new Uint32Array(copy)
    }
    if (this.count === this.ix.length) { let q = new Uint32Array(this.count * 2); q.set(this.ix); this.ix = q }
    let b = this.b, f = this.f, i = h * 7, j = h * 28
    f[i] = p[0]; f[i + 1] = p[1]; f[i + 2] = p[2]
    for (let a = 0; a < 3; a++) { b[j + 12 + a] = Math.round(clamp(n[a], -1, 1) * 127); b[j + 15 + a] = Math.round(clamp(col[a], 0, 1) * 255) }
    f[i + 5] = u; f[i + 6] = v; b[j+18]=m; b[j+19]=m>>8
    let candidate = this.count % 3 === 0 ? this.count - 3 : this.count % 3 === 1 ? this.count - 2 : -1
    if (candidate >= 0) {
      let k = this.ix[candidate] * 7
      if (f[k] === f[i] && f[k + 1] === f[i + 1] && f[k + 2] === f[i + 2] && f[k + 5] === f[i + 5] && f[k + 6] === f[i + 6] && this.words[k+3]===this.words[i+3] && this.words[k+4]===this.words[i+4]) {
        this.ix[this.count++] = k / 7; return
      }
    }
    this.ix[this.count++] = h; this.size++
  }
}
function uploadMesh(ar) {
  const vao = gl.createVertexArray(), b = gl.createBuffer(), indexBuffer = gl.createBuffer()
  const raw = ar.b.subarray(0, ar.size * 28), small = ar.size < 65535
  const idx = small ? Uint16Array.from(ar.ix.subarray(0, ar.count)) : ar.ix.subarray(0, ar.count)
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, raw, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW)
  const types = [gl.FLOAT, gl.BYTE, gl.UNSIGNED_BYTE, gl.FLOAT, gl.UNSIGNED_SHORT], offsets = [0, 12, 15, 20, 18]
  for (let i = 0; i < 5; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, i===4?1:i===3?2:3, types[i], i === 1 || i === 2, 28, offsets[i]) }
  gl.bindVertexArray(null); residentSize += raw.byteLength + idx.byteLength
  return { vao, b, indexBuffer, bytes:raw.byteLength+idx.byteLength, count: ar.count, indexType: small ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT }
}



function pose(x = 0, y = 0, z = 0, yaw = 0, pitch = 0, roll = 0) {
  // Compose directly. Every articulated limb previously built multiple temporary vectors.
  const cy=C(yaw),sy=S(yaw),cp=C(pitch),sp=S(pitch),cr=C(roll),sr=S(roll)
  return [cy*cr-sy*sp*sr,cp*sr,sy*cr+cy*sp*sr,0,
    -cy*sr-sy*sp*cr,cp*cr,-sy*sr+cy*sp*cr,0,
    -sy*cp,-sp,cy*cp,0,x,y,z,1]
}
const ident = pose()
function local(m,v){
  const x=v[0],y=v[1],z=v[2]
  return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]]
}
function view(eye, look, fov, ar, clip = 650, ortho = false) {
  const r = uni(cross(look, [0, 1, 0])), u = cross(r, look), k = ortho ? 1 / fov : 1 / Math.tan(fov / 2), near = ortho ? .066 : phase === "tour" ? clamp((eye[1] - terrainAt(eye[0], eye[2])) * .026, .38, 2.7) : aerial ? 4.8 : .066, A = ortho ? 2 / clip : (clip + near) / (clip - near), B = ortho ? -1 : -2 * near * clip / (clip - near), vp = []
  for (let i = 0; i < 4; i++) { let d = i === 3 ? -dot(look, eye) : look[i]; vp.push((i === 3 ? -dot(r, eye) : r[i]) * k / ar, (i === 3 ? -dot(u, eye) : u[i]) * k, A * d + (i === 3 ? B : 0), ortho ? +(i === 3) : d) }
  return { r, u, k, vp, eye, look, ar }
}
const depth = gl.createTexture(), fb = gl.createFramebuffer()
// Time of day presets: 0=Daylight, 1=Golden Hour, 2=Sunset, 3=Night
let tod = clamp(+read('tod', read('dusk', false) ? 2 : 0), 0, 3)
const todNames = ['Daylight', 'Golden', 'Sunset', 'Night']
const todShort = ['DAY', 'GOLD', 'DUSK', 'NIGHT']
const todParams = [
  { evening: 0.0, night: 0.0, golden: 0.0, sun: [.59, .76, .66] },
  { evening: 0.35, night: 0.04, golden: 0.90, sun: [.78, .44, .58] },
  { evening: 0.95, night: 0.28, golden: 0.35, sun: [.72, .24, .76] },
  { evening: 1.0, night: 1.0, golden: 0.0, sun: [-.52, .48, -.70] },
]
// headlightMode: 0=Auto, 1=On (Low), 2=High Beam, 3=Off
let headlightMode = clamp(+read('headlights', 0), 0, 3)
let beamFlash = 0
let trafficEnabled = read('traffic', true)
let northUpMini = read('northUp', false)
let paintIdx = clamp(+read('paint', 0), 0, 4)
const carThemes = [
  { name: 'Bhouri Red', body: [.94, .16, .085], accent: [1, .78, .21] },
  { name: 'IISER Blue', body: [0.14, 0.48, 0.92], accent: [1.0, 0.88, 0.28] },
  { name: 'Emerald Eco', body: [0.13, 0.62, 0.44], accent: [0.72, 1.0, 0.86] },
  { name: 'Solar Gold', body: [0.98, 0.68, 0.09], accent: [0.16, 0.26, 0.31] },
  { name: 'Stealth Slate', body: [0.24, 0.31, 0.37], accent: [0.38, 0.96, 0.78] },
]
let mapShowLamps = false, mapShowZones = false, mapFilterCat = 'all', mapSearchQ = '', tourAutoOrbit = false

const lightPosBuf = new Float32Array(24 * 4)
const lightColBuf = new Float32Array(24 * 4)
function effectiveHeadlights() {
  if (beamFlash > 0) return 2.15
  if (headlightMode === 3) return 0
  if (headlightMode === 2) return 1.85
  if (headlightMode === 1) return 1.15
  // AUTO: on during Golden (subtle), Sunset, Night
  return tod === 3 ? 1.55 : tod === 2 ? 1.05 : tod === 1 ? 0.35 : 0
}
function syncTodBodyAttr() {
  document.body.dataset.time = String(tod)
  dusk = tod >= 2
  save('tod', tod)
  save('dusk', dusk)
}

let res = 0, lastShadow = [1e6, 1e6], sunvp = ident, sun, shadowNight, frames = 0
function makeShadow(x, z) {
  const wide = phase === 'tour' && camera.eye[1] - terrainAt(x, z) > 44 || phase !== 'tour' && aerial; const size = wide && quality==='High'?3072:graphics.shadow
  if (size === res && Math.abs(x - lastShadow[0]) < 32 && Math.abs(z - lastShadow[1]) < 32 && shadowNight === tod && makeShadow.wide === wide) return
  lastShadow = [x, z]; shadowNight = tod; makeShadow.wide = wide
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, depth); gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
  if (size !== res) {
    res = size; gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, res, res, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null)
    for (let [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE)
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('Depth target unavailable')
  }
  sunvp = view(add([x, groundY(x, z), z], mul(sun, wide ? 478 : 230)), mul(sun, -1), wide ? 256 : 88, 1, wide ? 970 : 475, true).vp
  gl.viewport(0, 0, res, res); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.useProgram(shade.p); gl.uniformMatrix4fv(shade.vp, false, sunvp); gl.uniformMatrix4fv(shade.model, false, ident); gl.uniform1i(shade.tex, 0); gl.uniform1f(shade.clockTime, 0)
  submitCells(sunvp, x, z, wide ? 480 : 217, 'shadow')
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
}
const lightRanks=new Float64Array(24),lightQueue=new Array(24)
function selectActiveLights(fx, fz) {
  const tp = todParams[tod]
  if (tp.night < 0.02 && tp.evening < 0.25 && tp.golden < 0.4) return 0
  let cnt=0
  const limit=graphics.lights
  for (let i = 0; i < allLights.length; i++) {
    const l = allLights[i]
    const dx = l.x - fx, dz = l.z - fz
    const d2 = dx * dx + dz * dz
    if (d2 > 145 * 145 && !l.flood) continue
    if (d2 > 220 * 220) continue
    const pri = d2 / (l.range * l.range * 0.002 + 1)
    let j=cnt
    while(j && pri<lightRanks[j-1]){
      if(j<limit){lightRanks[j]=lightRanks[j-1];lightQueue[j]=lightQueue[j-1]}
      j--
    }
    if(j<limit){lightRanks[j]=pri;lightQueue[j]=l;cnt=Math.min(limit,cnt+1)}
  }
  for (let i = 0; i < cnt; i++) {
    const l = lightQueue[i]
    lightPosBuf[i * 4] = l.x; lightPosBuf[i * 4 + 1] = l.y; lightPosBuf[i * 4 + 2] = l.z; lightPosBuf[i * 4 + 3] = l.range
    lightColBuf[i * 4] = l.r * l.intensity; lightColBuf[i * 4 + 1] = l.g * l.intensity; lightColBuf[i * 4 + 2] = l.b * l.intensity; lightColBuf[i * 4 + 3] = l.kind
  }
  return cnt
}
function draw(m, tr, count=m.count) { if (tr) gl.uniformMatrix4fv(mat.model, false, tr); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, count, m.indexType, 0) }
let camera
function world(cam, x, z, tm, rear = false) {
  const tp = todParams[tod]
  camera = cam; sun = uni(tp.sun); makeShadow(x, z); frames++
  // makeShadow can change the framebuffer. Bind the intended output after it.
  gl.activeTexture(gl.TEXTURE3)
  gl.bindTexture(gl.TEXTURE_2D, !rear && hasReflection ? rearTarget.color : ambientTex)
  gl.bindFramebuffer(gl.FRAMEBUFFER, rear ? rearTarget.fb : null)
  gl.viewport(0, 0, rear ? rearTarget.size : cvs.width, rear ? rearTarget.size : cvs.height); gl.disable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(skyP.p)
  gl.uniform3fv(skyP.look, cam.look); gl.uniform3fv(skyP.right, mul(cam.r, cam.ar / cam.k)); gl.uniform3fv(skyP.up, mul(cam.u, 1 / cam.k)); gl.uniform3fv(skyP.sun, sun)
  gl.uniform1f(skyP.evening, tp.evening); gl.uniform1f(skyP.uNight, tp.night); gl.uniform1f(skyP.uGolden, tp.golden); gl.uniform1f(skyP.tm, tm)
  gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLES, 0, 3)
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.useProgram(mat.p)
  gl.uniform1i(mat.rearImage, 3)
  const far = rear ? (quality === 'Low' ? 72 : 116) : phase === 'tour' ? 545 : graphics.range
  gl.uniformMatrix4fv(mat.vp, false, cam.vp); gl.uniformMatrix4fv(mat.sunvp, false, sunvp); gl.uniformMatrix4fv(mat.model, false, ident)
  gl.uniform1i(mat.tex, 0); gl.uniform1i(mat.sh, 1); gl.uniform3fv(mat.sun, sun); gl.uniform3fv(mat.eye, cam.eye)
  gl.uniform1f(mat.texel, 1 / res); gl.uniform1f(mat.evening, tp.evening); gl.uniform1f(mat.uNight, tp.night); gl.uniform1f(mat.uGolden, tp.golden)
  gl.uniform1f(mat.haze, phase === 'tour' ? 565 : aerial ? 680 : far * .82)
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, ambientTex); gl.uniform1i(mat.lightmap, 2)
  gl.uniform1f(mat.clockTime, tm); gl.uniform1f(mat.qualityLevel, inside && hasReflection && !rear ? 1 : 0); gl.uniform2f(mat.focus, x, z)
  gl.uniform4f(mat.wheelPose, phase === 'tour' ? 1e4 : car.x, car.z, S(car.yaw), -C(car.yaw))
  // Dynamic street lights
  const fx = phase === 'tour' || onFoot ? x : car.x + S(car.yaw) * 14, fz = phase === 'tour' || onFoot ? z : car.z - C(car.yaw) * 14
  const lCnt = Math.min(graphics.lights,selectActiveLights(rear ? x : fx, rear ? z : fz))
  gl.uniform1i(mat.uLightCount, lCnt)
  if (lCnt > 0) {
    const lpLoc = mat['uLightPos[0]'] || mat.uLightPos
    const lcLoc = mat['uLightCol[0]'] || mat.uLightCol
    if (lpLoc) gl.uniform4fv(lpLoc, lightPosBuf)
    if (lcLoc) gl.uniform4fv(lcLoc, lightColBuf)
  }
  // Player vehicle headlight & taillight ground spill
  const hl = (phase === 'tour' || rear) ? 0 : effectiveHeadlights()
  const cy = groundY(car.x, car.z)
  const fwX = S(car.yaw), fwZ = -C(car.yaw)
  gl.uniform4f(mat.uCarLight, car.x + fwX * 1.25, cy + 0.88, car.z + fwZ * 1.25, hl)
  gl.uniform3f(mat.uCarFwd, fwX, 0, fwZ)
  gl.uniform3f(mat.uCarTail, car.x - fwX * 1.35, cy + 0.72, car.z - fwZ * 1.35)
  gl.uniform1f(mat.uBrakeGlow, (phase === 'tour' || rear) ? 0 : (car.braking ? 1.8 : hl > 0.1 ? 0.42 : 0))
  gl.uniform1f(mat.uPaintMode, 0)
  draw(ground)
  submitCells(cam.vp, cam.eye[0], cam.eye[2], aerial && phase!=='tour' ? altitude*1.95+105 : far+36, rear?'rear':'main')
  drawInteriors(cam,rear)
}



function safeRecords(){
  const raw=read('records',{})||{}
  return Object.fromEntries(['clean','total','jobs','time','lap'].map(k=>[k,
    Number.isSafeInteger(raw[k]) && raw[k]>=0 && raw[k]<1e9 ? raw[k] : 0]))
}
