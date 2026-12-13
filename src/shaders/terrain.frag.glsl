#version 300 es
// Topographic map of real terrain, drawn per pixel in screen space through a moving camera.
//
// Style: what makes good topographic backgrounds read as calm is a smooth, large-scale height
// field and a few thin, evenly weighted lines in one colour at low opacity, with nothing else
// competing. Real terrain at these scales is full of small bumps, so before drawing contours
// the ground is generalised the way cartographers do for small-scale maps: each grid comes as
// a pyramid of smoothed levels, and the shader reads the level whose cells are about 14 screen
// pixels across. Only shapes bigger than ~35 px survive, at every zoom.
//
// Heights come from three nested grids (see scripts/geo/elevation.mjs):
//   0 metro: the Las Vegas area   1 detail: Nevada and around   2 wide: most of North America
precision highp float;

uniform vec2 uRes;      // viewport, css px
uniform float uDpr;
uniform vec3 uCam;      // ox, oy, ky: screen px of lon -120 / lat 42, px per degree of latitude
uniform float uIv;      // fine contour interval, m
uniform float uFr;      // 0..1 toward the next coarser interval
uniform vec2 uMouse;    // cursor, screen px
uniform float uLens;    // 0..1 cursor over open map
uniform float uReveal;  // 0..1 intro
uniform float uDim;     // 0..1(.5) once the hero scrolls away
uniform vec4 uMask[8];  // screen rects where lines fade so the text on top stays easy to read
uniform vec4 uPing[4];  // screen x, y, age (s), amplitude
uniform float uHasE;    // 1 once elevation is loaded
uniform vec2 uLV;       // Las Vegas, screen px

uniform sampler2D uT0, uT1, uT2; // each with a full pyramid of smoothed levels
uniform vec4 uB0, uB1, uB2;      // lon0, lat0, lon1, lat1
uniform vec3 uL;                 // top pyramid level of each grid
uniform vec3 uF;                 // edge fade of grids 0 and 1, in degrees
uniform vec3 uOn;                // how much of each grid to use at this zoom

out vec4 o;

const float COS = 0.78260815685; // cos(38.5°), the projection's longitude scale
const float CELL = 14.;          // target size of one grid cell on screen, px
const float LINE = 1.1;          // contour width, css px

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+vec2(17.1,9.2);a*=.45;}return v;}

vec4 bw(float f){float f2=f*f,f3=f2*f;
  return vec4(1.-3.*f+3.*f2-f3,4.-6.*f2+3.*f3,1.+3.*f+3.*f2-3.*f3,f3)/6.;}

// Cubic B-spline over the 4x4 cells around a point on one pyramid level, with exact float
// reads (hardware filtering's low-precision weights show up as stair steps in the lines).
float bspAt(sampler2D t,vec4 b,vec2 ll,int L){
  vec2 sz=vec2(textureSize(t,L));
  vec2 uv=vec2((ll.x-b.x)/(b.z-b.x),(b.y-ll.y)/(b.y-b.w))*sz-.5;
  vec2 i=floor(uv),f=uv-i;
  vec4 wx=bw(f.x),wy=bw(f.y);
  ivec2 I=ivec2(i)-1,M=ivec2(sz)-1;
  float s=0.;
  for(int y=0;y<4;y++){
    int yy=clamp(I.y+y,0,M.y);
    s+=wy[y]*(wx.x*texelFetch(t,ivec2(clamp(I.x,0,M.x),yy),L).r
             +wx.y*texelFetch(t,ivec2(clamp(I.x+1,0,M.x),yy),L).r
             +wx.z*texelFetch(t,ivec2(clamp(I.x+2,0,M.x),yy),L).r
             +wx.w*texelFetch(t,ivec2(clamp(I.x+3,0,M.x),yy),L).r);
  }
  return s;
}
// The generalised ground: the pyramid level whose cells are ~CELL px on screen, blended with
// the next one so the smoothing changes continuously while the camera zooms.
float gen(sampler2D t,vec4 b,float top,vec2 ll){
  float px=uCam.z*COS*(b.z-b.x)/float(textureSize(t,0).x); // screen px per level-0 cell
  float lod=clamp(log2(CELL/px),0.,top);
  float l0=floor(lod),f=lod-l0;
  float a=bspAt(t,b,ll,int(l0));
  return f<.02?a:mix(a,bspAt(t,b,ll,int(l0)+1),f);
}
float inside(vec4 b,vec2 ll,float fade){
  float d=min(min(ll.x-b.x,b.z-ll.x),min(b.y-ll.y,ll.y-b.w));
  return clamp(d/fade,0.,1.);
}

// Ground height in meters: the finest grid that covers the point, blended at its edges.
float ground(vec2 ll){
  float k0=uOn.x>0.?inside(uB0,ll,uF.x)*uOn.x:0.;
  if(k0>=1.)return gen(uT0,uB0,uL.x,ll);
  float k1=uOn.y>0.?inside(uB1,ll,uF.y)*uOn.y:0.;
  float e=k1>=1.?0.:(uOn.z>.5&&inside(uB2,ll,1e-4)>0.?gen(uT2,uB2,uL.z,ll):-4500.);
  if(k1>0.)e=mix(e,gen(uT1,uB1,uL.y,ll),k1);
  if(k0>0.)e=mix(e,gen(uT0,uB0,uL.x,ll),k0);
  return e;
}

void main(){
  vec2 c=vec2(gl_FragCoord.x,uRes.y*uDpr-gl_FragCoord.y)/uDpr;
  vec2 ll=vec2((c.x-uCam.x)/(uCam.z*COS)-120.,42.-(c.y-uCam.y)/uCam.z);
  float e=uHasE>.5?ground(ll):fbm(c/420.)*2600.-300.; // stand-in until the data arrives

  // ground: almost flat, land a shade warmer than sea
  vec3 bg=vec3(.075,.034,.026);
  vec3 col=mix(vec3(.056,.024,.019),vec3(.086,.039,.029),smoothstep(-40.,40.,e));
  col=mix(col,bg,min(uDim,1.)*.5);
  // intro: the map develops outward from Las Vegas
  float rv=1.-smoothstep(uReveal*2600.-320.,uReveal*2600.,length(c-uLV));
  col=mix(bg,col,rv);

  float m=0.;
  for(int i=0;i<8;i++){vec4 r=uMask[i];vec2 q=max(r.xy-c,c-r.zw);m=max(m,1.-smoothstep(-30.,16.,max(q.x,q.y)));}

  // Contours. Intervals are powers of two (… 25, 50, 100, 200 m …) picked from the zoom;
  // lines that drop out at the next coarser interval fade with uFr instead of popping.
  // Every 8th fine line (4th coarse line) is an index line.
  // Every line is drawn at one fixed width: the distance to the nearest line is the height
  // difference over the true gradient length (fwidth's |dx|+|dy| overstates the slope on
  // diagonals, which made lines thin out and swell again as they turned).
  float iv=e>0.?uIv:uIv*3.;
  float v=e/iv,fw=max(length(vec2(dFdx(v),dFdy(v))),1e-4);
  float rn=floor(v+.5),dist=abs(v-rn)/fw; // device px from the nearest line
  float on2=1.-step(.5,mod(rn,2.)),on4=1.-step(.5,mod(rn,4.)),on8=1.-step(.5,mod(rn,8.));
  float keep=mix(1.-uFr,1.,on2);
  float idx=max(on8,on4*(1.-uFr));
  // where a class of lines would run closer than ~5 px (cliffs) it steps out, quickly, so
  // no line fades away gradually along its length
  float gap=(on8>.5?8.:on4>.5?4.:on2>.5?2.:1.)/(fw*uDpr);
  float hw=LINE*uDpr*.5; // half the line width, device px
  float line=clamp(hw+.5-dist,0.,1.)*keep*smoothstep(4.5,6.,gap);

  // one colour, one width, low opacity; index lines are only a step more opaque
  float la=(e>0.?mix(.2,.34,idx):mix(.11,.19,idx));
  // the cursor brightens the lines near it a little; click rings pass a little light along them
  vec2 dm=c-uMouse;
  float lift=uLens*exp(-dot(dm,dm)/(2.*190.*190.))*.9;
  for(int i=0;i<4;i++){vec4 g=uPing[i];if(g.w<=0.)continue;
    float x=length(c-g.xy)-g.z*520.;lift=max(lift,exp(-x*x/(2.*26.*26.))*(1.-g.z/1.8)*g.w);}
  la*=1.+lift*.8;
  float fade=mix(1.,.28,m)*mix(1.,.6,uDim)*rv;
  vec3 lc=vec3(.93,.58,.36);
  col=mix(col,lc,clamp(line*la*fade,0.,1.));
  col=mix(col,bg,m*.3); // a little darker under text

  // coastline, a touch stronger than a contour
  float coast=clamp(hw+.5-abs(e)/max(length(vec2(dFdx(e),dFdy(e))),1e-3),0.,1.);
  col=mix(col,lc,coast*.3*fade*uHasE);
  o=vec4(col,1.);
}
