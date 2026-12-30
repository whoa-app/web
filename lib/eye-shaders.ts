/* Ported from reel-v17/tools/iris.py and liquid.py. Everything is measured in "reel units"
   (the reel is 1080 wide); k converts them to CSS pixels, half_ is half the canvas in units.
   mid is the middle of the picture, which sits above the canvas's own middle where the canvas is taller than the screen. */

const COMMON = `#version 300 es
precision highp float;precision highp int;
#define PI 3.14159265
#define GOLD 2.39996323
uniform vec2 half_,mid;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec4 project(vec3 v){float w=max((1500.+v.z)/1500.,.02);vec2 c=v.xy+(mid-half_)*w;return vec4(c.x/half_.x,-c.y/half_.y,clamp(v.z/6000.,-.99,.99)*w,w);}
`;

const TILE_IO = `
out vec2 uv;out vec2 px;flat out vec2 hs;flat out float layer;flat out vec3 tint;flat out vec2 ep;flat out float lit;flat out float glow;flat out float alpha;flat out float asp;
layout(location=0) in vec2 q;
`;

/** The living eye: a sunflower of tiles that take on the colours of the eye photo behind them. */
export const EYE_VERT = `${COMMON}${TILE_IO}
uniform float zoom,phi,bend,burst,fall,turn,shade,csize,layers,osc;uniform vec2 cen,oc;
void main(){
 float n=float(gl_InstanceID),r=15.8*sqrt(n),th=n*GOLD+phi;vec2 P=r*vec2(cos(th),sin(th));float rn=h1(n+3.);
 ep=vec2(1200,1030)+P;vec2 s=vec2(23.,34.);if(n<.5)s=vec2(csize*.6667,csize);
 asp=s.x/s.y;hs=s*.5;px=q*hs;uv=q*.5+.5;layer=n<.5?-1.:mod(n-1.+5.*floor((n-1.)/layers),layers);
 tint=vec3(1);alpha=1.;glow=0.;
 vec2 p=P*zoom;float R=length(p),e=R/1100.;vec2 dir=n<.5?vec2(0):P/r;
 float z=bend*420.*e*e*(n<.5?0.:1.)+(rn-.5)*bend*520.*smoothstep(.12,.6,e),tl=bend*clamp(e*.75,0.,1.1);
 vec3 a=vec3(-dir.y*tl,-dir.x*tl,0)+bend*(vec3(h1(n+7.),h1(n+9.),h1(n+11.))-.5)*vec3(.5,.5,.25)*smoothstep(.1,.5,e);
 lit=1.-.45*bend*smoothstep(.2,1.3,e)+bend*.35*max(0.,dot(-dir,vec2(.5,.8)))*smoothstep(.1,.6,e);
 if(n>.5)lit*=shade;
 float S=zoom;vec2 C=cen;
 if(r<359.){C=mix(cen,oc,fall);S=mix(zoom,osc,fall);p=rot(turn)*P*S;s*=S;}
 else{float d=clamp(burst*1.5-.5*h1(n+1.)*(1.-burst*.2),0.,1.);p*=1.+3.2*d*d;z-=1150.*d*d;
  a+=d*vec3(4,5,3)*(vec3(h1(n+2.),h1(n+4.),h1(n+6.))-.5);s*=S;alpha=1.-smoothstep(.75,1.,d);lit*=1.-.5*d;}
 vec3 v=vec3(q*s*.5,0);v.yz=rot(a.x)*v.yz;v.xz=rot(a.y)*v.xz;v.xy=rot(a.z)*v.xy;
 gl_Position=project(v+vec3(C+p-mid,z));if(n<.5)gl_Position.z-=.02*gl_Position.w;
}`;

/** The giant iris: one endless spiral. The tiles stay upright as it turns. count is a Fibonacci number, so the spiral closes on itself without a seam. */
export const IRIS_VERT = `${COMMON}${TILE_IO}
const int WORDS=0x7f01fe,LOW=0x3f0016;
uniform float spin,flow,pupil,fade,layers,count,dive,ptrOn,calmK,swell;uniform vec2 oc,look,ptr;uniform vec2 wv[4];uniform vec4 calm;
void main(){
 float n=float(gl_InstanceID),a0=.0031,m=mod(n+flow,count),r=52.*exp(a0*m),th=n*GOLD+spin;vec2 dir=vec2(cos(th),sin(th));
 float s=r*sqrt(2.*PI*a0)*1.03;asp=.6667;hs=s*vec2(.35,.525);px=q*hs;ep=vec2(0);layer=mod(n+5.*floor(n/layers),layers);
 float g=0.,fl=0.,push=0.;
 for(int i=0;i<4;i++){float d=(r-wv[i].x)/(90.+max(wv[i].x,0.)*.16);g+=wv[i].y*exp(-d*d);if(wv[i].y>0.)fl+=1.-smoothstep(-1.1,1.1,d);push+=wv[i].y*exp(-d*d*.6);}
 float f=.5+.5*sin(th*3.+r*.004)+.35*sin(th*17.);
 vec3 T=vec3(.80,.88,.87),V=vec3(.87,.86,.90),A=vec3(1.12,.90,.70);float u=clamp((r-300.)/1000.+(f-.5)*.35,0.,1.);
 tint=u<.45?mix(A,T,smoothstep(0.,.45,u)):mix(T,V,smoothstep(.45,1.,u));
 float open=smoothstep(pupil*.80,pupil*1.28,r);
 lit=mix(.05,1.,open)*(.72+.4*f);glow=g*mix(.05,.62,open);lit+=g*mix(.06,.7,open);
 alpha=fade*smoothstep(50.,90.,r)*min(1.,open+.55*g);
 float w=fl*PI,bowl=.3*(1.-smoothstep(500.,1500.,r))+.08;
 float ty=w-dir.x*bowl,tx=dir.y*bowl*.4,tz=(h1(n+3.)-.5)*.14;
 vec2 c=oc+(mid-oc)*smoothstep(400.,1500.,r)*.6+look*(1.-.75*smoothstep(300.,1500.,r));
 float R=r*(1.+dive*dive*1.4);vec2 at=c+dir*R;
 // quiet behind the words
 vec2 bx=max(abs(at-calm.xy)-calm.zw,0.);float q0=calmK*(1.-smoothstep(10.,170.,length(bx)));lit*=1.-.94*q0;glow*=1.-q0;alpha*=1.-.92*q0;
 // tiles rise towards the pointer
 float h=length(at-ptr)/210.;h=ptrOn*exp(-h*h)*open;lit*=1.+.75*h;ty+=h*.3;
 float z=170.*(1.-smoothstep(200.,1100.,r))-h*170.-swell*(push*150.*open+dive*dive*500.);
 vec3 v=vec3(q*hs,0);v.yz=rot(tx)*v.yz;v.xz=rot(ty)*v.xz;v.xy=rot(tz)*v.xy;
 float back=mod(floor((w+PI*.5)/PI),2.);uv=q*(back>.5?vec2(-1,1):vec2(1))*.5+.5;
 gl_Position=project(v+vec3(at-mid,z));
 // cards with words go in front, and where two with words at the bottom meet, the upper one wins
 int l=int(layer);if((WORDS>>l&1)==1)gl_Position.z-=((LOW>>l&1)==1?.17-.1*clamp((at.y-mid.y)/900.,-1.,1.):.05)*gl_Position.w;
}`;

export const TILE_FRAG = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;
in vec2 uv;in vec2 px;flat in vec2 hs;flat in float layer;flat in vec3 tint;flat in vec2 ep;flat in float lit;flat in float glow;flat in float alpha;flat in float asp;
uniform sampler2DArray T;uniform sampler2D E;uniform sampler2D B;uniform float mixv,sharp,blink,rad,baspect;uniform vec2 edge;out vec4 o;
vec3 eyec(vec2 p,float lod){float x=(p.x-1200.)/1000.,u=790.+190.*x*x-40.*x,l=1395.-150.*x*x,d=blink*(l-u)*.99,e=u+d;
 if(p.y<e&&p.y>450.)p.y=450.+(p.y-450.)*(u-450.)/(e-450.);return textureLod(E,p/vec2(2400,2160),lod).rgb;}
void main(){
 float r=min(hs.x,hs.y)*rad;vec2 d=abs(px)-hs+r;float s=length(max(d,0.))-r,aa=fwidth(s),a=1.-smoothstep(aa*edge.x,aa*edge.y,s);
 vec3 c=layer<0.?texture(B,(uv-.5)*(asp>baspect?vec2(1.,baspect/asp):vec2(asp/baspect,1.))+.5).rgb:texture(T,vec3(uv,layer)).rgb;
 a*=alpha;if(a<.01)discard;
 float L=dot(c,vec3(.25,.6,.15));vec3 k=tint;
 if(mixv>=0.){vec3 f=eyec(ep+px,0.),m=eyec(ep,3.2)*1.12;k=mix(m*(.5+1.05*L),f,sharp);c=mix(c,k,mixv);}
 else c=mix(c,(L*1.25+.06)*tint,.27);
 c=c*lit+tint*glow*(.35+L);
 o=vec4(min(c,1.)*a,a);
}`;

export const QUAD_VERT = `#version 300 es
layout(location=0) in vec2 q;out vec2 u;void main(){u=vec2(q.x*.5+.5,.5-q.y*.5);gl_Position=vec4(q,0,1);}`;

/** Slow black liquid: soft strip lights on a folded glossy surface. Stored as a square root to keep the darks smooth. */
export const LIQUID_FRAG = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform vec2 res;uniform float s,k,view;uniform vec3 hit[3];uniform vec2 ptr;uniform float ptrOn;
float fld(vec2 p,out vec2 w){vec2 a=p*vec2(2.1,1.5);
 for(int i=1;i<5;i++){float f=float(i);a.x+=.62/f*sin(f*1.25*a.y+s*(.9+.13*f)+f*1.7);a.y+=.55/f*cos(f*1.15*a.x-s*(.7+.11*f)+f*2.3);}
 w=a;float h=sin(a.x*1.5+a.y*1.1)*.5+.22*sin(a.y*2.3-a.x*.8+s);
 for(int i=0;i<3;i++){float t=hit[i].z;if(t<2.2){float r=length(p-hit[i].xy),f=r-t*1.05;h+=.07*exp(-t*1.5)*sin(f*34.)*exp(-(f/.16)*(f/.16));}}
 float d=length(p-ptr);h+=ptrOn*.05*exp(-d*d*26.);return h;}
float st(float v,float c,float w){float d=(v-c)/w;return exp(-d*d);}
void main(){
 float S=max(res.x*.62,view*.5625);vec2 p=(u*res-.5*vec2(res.x,view))/S,w,_;const float e=.004;
 float h=fld(p,w),hx=fld(p+vec2(e,0),_),hy=fld(p+vec2(0,e),_);vec2 n=-vec2(hx-h,hy-h)/e*.3;n/=sqrt(dot(n,n)+1.);
 float a=n.x*.55+n.y*.84,b=n.x*.9-n.y*.44;
 float key=st(a,-.72,.12)+.32*st(a,-.3,.1)+.55*st(a,.62,.1),rim=st(b,.74,.1)+.2*st(b,-.45,.12);
 float soft=.5*st(a,-.72,.3)+.3*st(a,.62,.28)+.8*st(b,.74,.26);
 float x=p.x*2.6+p.y*1.7+.5*sin(w.y*1.1)+s*.55;vec3 m=vec3(exp(1.5*cos(x)),exp(1.5*cos(x-2.094)),exp(1.5*cos(x-4.188)));m/=m.x+m.y+m.z;
 vec3 hue=m.x*vec3(.40,.455,.445)+m.y*vec3(.43,.42,.45)+m.z*vec3(.62,.485,.38);
 float line=pow(key,1.8)*26.+pow(rim,1.2)*46.;
 vec3 c=vec3(3.4)+line*(.24+.62*hue)+soft*17.*hue;
 o=vec4(sqrt(clamp(c*k/255.,0.,1.)),1);
}`;

/** Puts it together: liquid, tiles with the reel's motion blur, impact light, liquid lettering and its reflection. */
export const FINAL_FRAG = `#version 300 es
precision highp float;in vec2 u;out vec4 o;
uniform sampler2D C,L,W,E;uniform vec2 res,cen,blur;uniform float seed,flashA,flashR,ringR,ringA,k,wt,wordOn,refl,time;
uniform vec4 wr;uniform vec3 eyeO;uniform vec4 halo;uniform float base;
float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453);}
vec4 word(vec2 p){vec2 w=(p-wr.xy)/wr.zw;if(w.x<0.||w.y<0.||w.x>1.||w.y>1.)return vec4(0);return texture(W,w);}
void main(){
 vec2 p=u*res,d=p-cen;vec4 t;
 vec2 v=d*blur.x+vec2(-d.y,d.x)*blur.y;v*=min(1.,130./max(length(v),.001));
 vec2 uf=vec2(u.x,1.-u.y);
 if(dot(v,v)<2.)t=texture(C,uf);
 else{t=vec4(0);float j=rnd(p);for(int i=0;i<12;i++){vec2 g=v*((float(i)+j)/12.-.5)/res;t+=texture(C,uf+vec2(g.x,-g.y));}t/=12.;}
 vec3 q=texture(L,uf).rgb;q*=q;float r=length(d);
 if(halo.w>0.)q+=halo.w*textureLod(E,((p-halo.xy)/halo.z+vec2(1200,1030))/vec2(2400,2160),3.).rgb;
 q+=flashA*vec3(1.,.93,.82)*exp(-r*r/(flashR*flashR));
 float g=(r-ringR)/(26.*k);q+=ringA*vec3(.92,.91,.88)*exp(-g*g);
 vec3 c=t.rgb+q*(1.-t.a);
 float eo=length(p-eyeO.xy);
 if(wordOn>0.){
  float am=exp(-wt*5.2)*92.*k;vec2 s=p+am*vec2(sin(p.y*.021/k+wt*9.)+.6*sin(p.y*.052/k-wt*13.),.55*sin(p.x*.016/k-wt*8.)+.4*sin(p.x*.041/k+wt*11.));
  vec4 w=word(s);float f=wt*2100.*k;w*=(1.-smoothstep(f-190.*k,f,abs(p.x-eyeO.x)))*smoothstep(eyeO.z*.96,eyeO.z*1.04,length(s-eyeO.xy))*wordOn;c=c*(1.-w.a)+w.rgb;}
 if(refl>0.&&p.y>base){
  float y=p.y-base,h=wr.w*.38;if(y<h){float a=(2.+y*.085)*(1.+2.*exp(-wt*1.5));
   vec2 s=vec2(p.x+a*(sin(y*.16/k-time*1.5)+.5*sin(y*.37/k+time*2.1+p.x*.004/k)),base-y*1.12-a*.35*sin(y*.21/k-time*1.9));
   vec4 w=word(s);float f=refl*pow(1.-y/h,1.7)*.30;c=c*(1.-w.a*f)+w.rgb*f;}}
 c=mix(c,.8+.2*tanh((c-.8)/.2),step(.8,c));
 o=vec4(c+(rnd(p+7.)-.5)/200.,1);
}`;
