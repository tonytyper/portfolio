#version 300 es
// Topographic map of real terrain, drawn per pixel.
// Heights come from two packed-elevation textures (see scripts/geo/elevation.mjs).
// Everything is in page coordinates, so the map scrolls with the page.
precision highp float;

uniform vec2 uRes;      // viewport, css px
uniform float uDpr;
uniform float uScroll;  // page scroll, css px
uniform vec2 uMouse;    // cursor, page px
uniform float uPeak;    // 0..1 cursor summit strength
uniform float uReveal;  // 0..1 intro
uniform float uDim;     // 0..1 once the hero scrolls away
uniform vec4 uMask[5];  // page rects where lines fade behind text
uniform vec4 uPing[4];  // x, y, age (s), amplitude
uniform vec4 uProj;     // ox, oy, kx, ky: page px of lon -120 / lat 42, px per degree
uniform float uHasE;    // 1 once elevation textures are loaded
uniform vec2 uLV;       // Las Vegas, page px

uniform sampler2D uDet;  // detail grid around Nevada
uniform sampler2D uWide; // wide grid
uniform vec4 uDetB;      // lon0, lat0, lon1, lat1
uniform vec4 uWideB;
uniform vec2 uDetS;      // texture size
uniform vec2 uWideS;

out vec4 o;

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+vec2(17.1,9.2);a*=.45;}return v;}

// Packed height: R * 256 + G - 11000 meters.
float dec(vec4 c){return floor(c.r*255.+.5)*256.+floor(c.g*255.+.5)-11000.;}

float sampleGrid(sampler2D t,vec2 sz,vec4 b,vec2 ll){
  vec2 uv=vec2((ll.x-b.x)/(b.z-b.x),(b.y-ll.y)/(b.y-b.w))*sz-.5;
  vec2 i=floor(uv),f=uv-i;
  ivec2 a=ivec2(clamp(i,vec2(0),sz-1.)),c=ivec2(clamp(i+1.,vec2(0),sz-1.));
  float h00=dec(texelFetch(t,a,0)),h10=dec(texelFetch(t,ivec2(c.x,a.y),0));
  float h01=dec(texelFetch(t,ivec2(a.x,c.y),0)),h11=dec(texelFetch(t,c,0));
  return mix(mix(h00,h10,f.x),mix(h01,h11,f.x),f.y);
}
float inside(vec4 b,vec2 ll,float fade){
  float d=min(min(ll.x-b.x,b.z-ll.x),min(b.y-ll.y,ll.y-b.w));
  return clamp(d/fade,0.,1.);
}

float ring=0.;
float elev(vec2 p){
  vec2 ll=vec2((p.x-uProj.x)/uProj.z-120.,42.-(p.y-uProj.y)/uProj.w);
  float e;
  if(uHasE>.5){
    float w=inside(uWideB,ll,1e-3)>0.?sampleGrid(uWide,uWideS,uWideB,ll):-4500.;
    float k=inside(uDetB,ll,.6);
    e=k>0.?mix(w,sampleGrid(uDet,uDetS,uDetB,ll),k):w;
  }else{
    e=fbm(p/420.)*2600.-300.; // placeholder until the data arrives
  }
  // a slow wobble so contours read as drawn, not rasterized
  e+=(fbm(p/260.)-.5)*25.;
  vec2 d=p-uMouse;e+=uPeak*1100.*exp(-dot(d,d)/(2.*130.*130.));
  ring=0.;
  for(int i=0;i<4;i++){vec4 g=uPing[i];if(g.w<=0.)continue;
    float r=g.z*560.;float dd=length(p-g.xy)-r;float k=exp(-dd*dd/(2.*24.*24.))*(1.-g.z/1.8);
    e+=g.w*320.*k;ring=max(ring,k*g.w);}
  return e;
}

void main(){
  vec2 c=vec2(gl_FragCoord.x,uRes.y*uDpr-gl_FragCoord.y)/uDpr;
  vec2 p=c+vec2(0.,uScroll);
  float e=elev(p);
  vec2 dm=p-uMouse;float bump=max(uPeak*exp(-dot(dm,dm)/(2.*110.*110.)),ring*.9);

  // hypsometric tint: oxblood sea, red-brown lowland, rust and burnt orange up high
  vec3 sea0=vec3(.040,.016,.013),sea1=vec3(.068,.028,.022);
  vec3 l0=vec3(.100,.042,.030),l1=vec3(.140,.060,.038),l2=vec3(.190,.082,.045),l3=vec3(.255,.112,.055);
  vec3 col=mix(sea0,sea1,smoothstep(-4000.,-150.,e));
  vec3 land=mix(l0,l1,smoothstep(300.,1300.,e));land=mix(land,l2,smoothstep(1300.,2300.,e));land=mix(land,l3,smoothstep(2300.,3600.,e));
  col=mix(col,land,smoothstep(-20.,20.,e));

  // hillshade from the north-west
  float s=.012;
  vec3 n=normalize(vec3(-dFdx(e)*s,dFdy(e)*s,1.));
  float sh=dot(n,normalize(vec3(-.55,.6,.58)));
  col*=mix(.78,1.16,clamp(sh*.9+.1,0.,1.));
  col=mix(col,vec3(.075,.034,.026),uDim*.5);
  // intro: the map develops outward from Las Vegas
  float R=uReveal*2600.;
  float rv=1.-smoothstep(R-320.,R,length(p-uLV));
  col=mix(vec3(.075,.034,.026),col,rv);

  float m=0.;
  for(int i=0;i<5;i++){vec4 r=uMask[i];vec2 q=max(r.xy-p,p-r.zw);m=max(m,1.-smoothstep(-26.,12.,max(q.x,q.y)));}

  // contours: every 250 m on land (heavier every 1000 m), every 750 m under water
  float v=e>0.?e/250.:e/750.;
  float fw=max(fwidth(v),1e-4),dist=abs(fract(v-.5)-.5)/fw;
  float idx=1.-step(.5,mod(floor(v+.5),4.));
  float line=1.-smoothstep(mix(.45,.7,idx)-.5,mix(.45,.7,idx)+.6,dist);
  line*=1.-smoothstep(.22,.55,fw); // drop lines where they would crowd into a smear
  vec3 cc=e>0.?mix(vec3(.46,.18,.10),vec3(.74,.34,.15),idx):mix(vec3(.30,.10,.07),vec3(.42,.15,.09),idx);
  float la=e>0.?mix(.34,.62,idx):mix(.24,.4,idx);
  // coastline
  float cd=abs(e)/max(fwidth(e),1e-3);
  float coast=1.-smoothstep(.4,1.4,cd);
  vec3 hotc=vec3(1.,.66,.36);
  float hot=smoothstep(.06,.55,bump);cc=mix(cc,hotc,hot);
  float fade=mix(1.,.14,m*(1.-hot))*mix(1.,.38,uDim*(1.-hot))*rv;
  col=mix(col,cc,line*la*fade);
  col=mix(col,vec3(.78,.42,.2),coast*.45*fade*uHasE);
  o=vec4(col,1.);
}
