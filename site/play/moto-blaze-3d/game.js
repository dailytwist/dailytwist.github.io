'use strict';
(function () {
// ---------- math ----------
function mul(a, b) { var o = new Float32Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
function persp(fy, as, n, f) { var t = 1 / Math.tan(fy / 2), o = new Float32Array(16); o[0] = t / as; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; }
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function look(e, t, u) { var z = norm(sub(e, t)), x = norm(cross(u, z)), y = cross(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); }
function model(x, y, z, ry, rx, rz, sx, sy, sz) {
  sx = sx || 1; sy = sy || sx; sz = sz || sx;
  var cy = Math.cos(ry || 0), sy_ = Math.sin(ry || 0), cx = Math.cos(rx || 0), sx_ = Math.sin(rx || 0), cz = Math.cos(rz || 0), sz_ = Math.sin(rz || 0);
  var Ry = new Float32Array([cy, 0, -sy_, 0, 0, 1, 0, 0, sy_, 0, cy, 0, 0, 0, 0, 1]);
  var Rx = new Float32Array([1, 0, 0, 0, 0, cx, sx_, 0, 0, -sx_, cx, 0, 0, 0, 0, 1]);
  var Rz = new Float32Array([cz, sz_, 0, 0, -sz_, cz, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  var m = mul(mul(Ry, Rx), Rz);
  for (var i = 0; i < 3; i++) { m[i] *= sx; m[4 + i] *= sy; m[8 + i] *= sz; }
  m[12] = x; m[13] = y; m[14] = z; return m;
}
function hex(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255]; }
function lerp(a, b, t) { return a + (b - a) * t; }
function lerp3(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
function rnd(a, b) { return a + Math.random() * (b - a); }
function shade(c, k) { return [c[0] * k, c[1] * k, c[2] * k]; }

// ---------- gl ----------
var cv = document.getElementById('c');
var gl = cv.getContext('webgl', { antialias: true, alpha: false }) || cv.getContext('experimental-webgl');
// 3D can be switched off by the browser for a minute or two (graphics driver restart, too many 3D pages): say so, keep checking, start by itself
var w3D = 0;
function note3D(on, t) { var e = document.getElementById('nogl'); e.innerHTML = t || 'Starting 3D graphics...'; e.style.display = on ? 'flex' : 'none'; }
function wait3D() {
  if (w3D) return; var n = 0, tries = +((location.hash.match(/g3d(\d)/) || [])[1] || 0); note3D(1);
  try { var b = window.bridge; if (!loaded && b && b.initialize) b.initialize().then(function () { b.setGameLoadingProgress(100); b.platform.sendMessage('game_ready'); }).catch(function () {}); } catch (e) {}
  w3D = setInterval(function () {
    if (document.hidden) return; n++; var g = null; try { g = document.createElement('canvas').getContext('webgl'); } catch (e) {}
    if (g && !g.isContextLost() && tries < 5) { clearInterval(w3D); location.hash = 'g3d' + (tries + 1); location.reload(); }
    else if (n === 9) note3D(1, 'Your browser has switched off 3D graphics.<br>Close other tabs or restart the browser, then open the game again.');
  }, 2500);
}
if (!gl || gl.isContextLost()) { wait3D(); return; }
var PROGS = [], MESHES = [], IMGS = {}, glLost = false, lostT = 0;
function prog(vs, fs, attrs) { var o = mkProg(vs, fs, attrs); PROGS.push([o, vs, fs, attrs]); return o; }
function mkProg(vs, fs, attrs) {
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { if (gl.isContextLost()) { if (glLost) throw 'lost'; wait3D(); } throw new Error('shader: ' + gl.getShaderInfoLog(o)); } return o; }
  var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
  attrs.forEach(function (a, i) { gl.bindAttribLocation(p, i, a); }); gl.linkProgram(p);
  var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (var i = 0; i < n; i++) { var nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
  return { p: p, u: u };
}
var HP = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
var P = prog(
  'attribute vec3 p;attribute vec3 n;attribute vec4 c;uniform mat4 uP,uV,uM;uniform vec3 uS;varying vec4 vc;varying vec3 vn;varying float vd;varying vec3 vw;varying vec3 vl;' +
  'void main(){vec4 w=uM*vec4(p,1.);vec4 e=uV*w;gl_Position=uP*e;vn=(uM*vec4(n,0.)).xyz;vc=c;vd=-e.z;vw=w.xyz;vl=p*uS;}',
  HP + 'varying vec4 vc;varying vec3 vn;varying float vd;varying vec3 vw;varying vec3 vl;uniform vec3 uL,uFog,uTint,uSun,uAmb,uEye,uSky;uniform vec2 uFogR;uniform vec4 uFac;uniform float uA,uMode,uScroll,uNight,uSpec,uSeed,uZb,uLz,uPx,uTm;uniform sampler2D uT,uT2;' +
  'float hs(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}' +
  'float pool(vec3 w){float a=mod(w.z-uLz+16.,32.)-16.,b=mod(w.z-uLz,32.)-16.;return exp(-((w.x+5.6)*(w.x+5.6)*.055+a*a*.022))+exp(-((w.x-5.6)*(w.x-5.6)*.055+b*b*.022));}' +
  'float beam(vec3 w){float d=-w.z;if(d<.6)return 0.;float x=(w.x-uPx)/(.55+d*.13);return exp(-x*x)*smoothstep(.6,5.,d)*exp(-d*.035);}' +
  'void main(){vec3 n=normalize(vn);float d=max(dot(n,uL),0.);float h=.5+.5*n.y;vec3 b=vc.rgb*uTint;vec3 em=vec3(0.);vec3 V=normalize(uEye-vw);float al=uA,rf=0.;' +
  'if(uMode>.5&&uMode<1.5){vec2 g=vec2(vw.x,vw.z-uScroll);vec3 t=texture2D(uT,g*.21).rgb;vec3 t2=texture2D(uT,g.yx*.047).rgb;vec3 as=mix(vec3(.2,.2,.21),t,.5)*(.62+t2.g*1.15);' +
  'float lane=abs(fract((vw.x+6.)/3.)-.5);as*=.86+.16*smoothstep(.0,.16,abs(lane-.21));float li=smoothstep(.55,.8,vc.g);b=mix(as*1.05,b*(.62+t.g*.9),li);rf=.09+.5*pow(1.-max(V.y,0.),6.);rf*=1.-li*.5;}' +
  'else if(uMode>1.5&&uMode<2.5&&n.y<.5){vec2 q=abs(n.x)>.5?vec2(vl.z,vl.y):vec2(vl.x,vl.y);' +
  'if(q.y>4.2){vec2 uv=vec2(q.x,4.2-q.y)/uFac.xy;vec4 tx=texture2D(uT,uv);float g=clamp((1.-tx.a)*2.,0.,1.);b=tx.rgb*uTint;float rr=hs(floor(uv*uFac.zw)+uSeed);' +
  'float fr=.12+.5*pow(1.-abs(dot(n,V)),3.);b=mix(b,uSky,g*fr*(1.-uNight*.7));em=mix(vec3(1.,.74,.42),vec3(.85,.92,1.),step(.86,rr))*(tx.rgb*.9+.35)*g*uNight*step(.52,rr)*(.55+.6*rr);}' +
  'else{float c=q.x/3.67+uSeed;float k=fract(c),id=hs(vec2(floor(c),uSeed));vec3 aw=id<.3?vec3(.5,.1,.1):id<.55?vec3(.1,.26,.2):id<.8?vec3(.12,.16,.28):vec3(.55,.45,.3);float fm=step(.06,k)*step(k,.94)*step(.45,q.y)*step(q.y,2.9);' +
  'b=mix(vec3(.56,.54,.51)*uTint*(.9+.1*step(.12,fract(q.y*1.6))),vec3(.1,.12,.14),fm);b=mix(b,uSky*(.45+.5*smoothstep(.2,2.9,q.y)),fm*(.5+.15*sin(q.x*1.7+q.y*1.1))*(1.-uNight));em=vec3(1.,.82,.55)*fm*(.4+.6*uNight)*(.2+.5*id)*(.45+.55*smoothstep(.3,2.8,q.y))*(.75+.25*sin(q.x*5.+id*40.)*step(q.y,1.7))*(1.-.7*step(.965,fract(c*3.)));if(q.y>2.95&&q.y<3.6)b=aw*(.75+.25*step(.5,fract(q.x*1.8)));}' +
  'b*=(.95+.35*smoothstep(0.,7.,vw.y))*(1.-.2*uNight);em+=b*vec3(1.,.75,.45)*uNight*1.3*exp(-vw.y*.22);}' +
  'else if(uMode>2.5&&uMode<3.5){vec2 g=vec2(vw.x,vw.z-uScroll);float zb=vw.z+6.*sin(vw.x*.35)+3.*sin(vw.x*1.3);vec3 t=zb>uZb?texture2D(uT,g*.21).rgb:texture2D(uT2,g*.21).rgb;vec3 t2=zb>uZb?texture2D(uT,g*.031).rgb:texture2D(uT2,g*.031).rgb;b=t*(.6+t2.g*.75)*uTint;}' +
  'else if(uMode>4.5&&uMode<5.5){vec2 g=vec2(vw.x,vw.z-uScroll);float w1=sin(g.x*.9+uTm*1.3+sin(g.y*.31))+sin(g.y*1.3-uTm*1.7+sin(g.x*.4))+.6*sin((g.x+g.y)*2.7+uTm*2.3);n=normalize(vec3(w1*.05,1.,cos(g.y*1.1+g.x*.5-uTm*1.4)*.06));float F=.06+.8*pow(1.-max(dot(n,V),0.),4.);b=mix(vec3(.02,.17,.26)*(.35+uAmb*1.2),uSky,F);em=b;b=vec3(0.);em+=uSun*pow(max(dot(n,normalize(uL+V)),0.),60.)*.8;' +
  'float fo=smoothstep(3.2,.2,abs(vl.x+uFac.x))*.0;em+=fo;}' +
  'else if(uMode>5.5){al*=(1.-smoothstep(.22,.5,abs(vl.x)))*(1.-smoothstep(.34,.5,abs(vl.z)));}' +
  'vec3 H2=normalize(uL+V);float sp=pow(max(dot(n,H2),0.),36.)*uSpec;vec3 li2=uAmb*(.6+.4*h)+uSun*d;' +
  'if(uNight>.02&&vw.y<9.){float P0=pool(vw)*exp(-vw.y*.12);li2+=vec3(1.,.72,.42)*uNight*.95*P0;li2+=vec3(.95,.97,1.)*uNight*1.1*beam(vw);}' +
  'vec3 lit=b*li2+uSun*sp+em;if(rf>0.)lit=mix(lit,uSky,rf*(.55-.2*uNight));vec3 col=mix(lit,b*(1.1-.35*uNight*step(vc.a,.7)),uMode>5.5?1.:vc.a);float f=1.-exp(-pow(max(vd-uFogR.x,0.)/uFogR.y,1.35)*2.6);' +
  'gl_FragColor=vec4(mix(col,uFog,clamp(f,0.,1.)),al);}', ['p', 'n', 'c']);
function mkTex(cv) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t; }
var ANI = gl.getExtension('EXT_texture_filter_anisotropic');
var TEX = {}, IMGN = {}, BASE = ['bikes', 'cars', 'trees', 'sky', 'road', 'pave', 'sand', 'red'];
function blankTex(n) { var t = gl.createTexture(); TEX[n] = t; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(n[0] === 'f' ? [150, 146, 140, 255] : [90, 90, 92, 0])); return t; }
function upTex(n) {
  var im = IMGS[n]; if (!im) return; gl.bindTexture(gl.TEXTURE_2D, TEX[n]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
  var sky = n === 'sky', cl = sky || n === 'bikes' || n === 'cars' || n === 'trees' || n === 'garage'; if (cl) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (sky) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  else { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (ANI && !cl) gl.texParameterf(gl.TEXTURE_2D, ANI.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
}
function tex(n) {
  if (TEX[n]) return TEX[n];
  var t = blankTex(n);
  IMGN[n] = new Promise(function (ok) {
    var im = new Image(), tries = 0, src = (window.__IMG && window.__IMG[n]) || ('img/' + n + '.webp');
    im.onload = function () { IMGS[n] = im; try { if (!glLost) upTex(n); } catch (e) {} IMGN[n].done = 1; ok(1); };
    im.onerror = function () { if (++tries < 3 && !window.__IMG) setTimeout(function () { im.src = src + '?r=' + tries; }, 400 * tries); else ok(0); };
    im.src = src;
  });
  return t;
}
function loadAll(list, onP) { var k = 0; return Promise.all(list.map(function (n) { tex(n); return IMGN[n].then(function () { k++; if (onP) onP(k / list.length); }); })); }
function bindT(n, u) { gl.activeTexture(gl.TEXTURE0 + (u || 0)); gl.bindTexture(gl.TEXTURE_2D, tex(n)); if (u) gl.activeTexture(gl.TEXTURE0); }
BASE.forEach(function (n) { tex(n); });
function md(m, spec, sc) { gl.uniform1f(P.u.uMode, m || 0); gl.uniform1f(P.u.uSpec, spec || 0); gl.uniform3fv(P.u.uS, sc || ONE3); }
var ONE3 = [1, 1, 1];
var SK = prog('attribute vec2 q;uniform vec3 fx,fy,fz;varying vec3 dr;void main(){dr=fz+fx*q.x+fy*q.y;gl_Position=vec4(q,.999,1.);}',
  HP + 'varying vec3 dr;uniform vec3 w,top,fog;uniform sampler2D uT;' +
  'vec3 S(float k,float u,float v){return texture2D(uT,vec2(u,(k+v)*.25)).rgb;}' +
  'void main(){vec3 d=normalize(dr);float az=atan(d.x,-d.z)/2.0944+.5,u=abs(mod(az+1.,2.)-1.);u=clamp(u,.002,.998);float el=asin(clamp(d.y,-1.,1.));float v=clamp(1.-el/.6,.006,.99);' +
  'vec3 c=vec3(0.);if(w.x>.001)c+=w.x*S(0.,u,v);if(w.y>.001)c+=w.y*S(1.,u,v);if(w.z>.001)c+=w.z*S(2.,u,v);c=mix(c,top,smoothstep(.36,.62,el));c=mix(c,fog,.55*(1.-smoothstep(0.,.07,el)));gl_FragColor=vec4(c,1.);}', ['q']);
// photo-textured things: cars (solid shapes built from their photos), riders and trees
var Q = prog('attribute vec3 p;attribute vec3 n;attribute vec2 t;uniform mat4 uP,uV,uM;uniform vec4 uUV;varying vec2 uv;varying vec3 vn,vw;varying float vd;' +
  'void main(){vec4 w=uM*vec4(p,1.);vec4 e=uV*w;gl_Position=uP*e;uv=uUV.xy+t*uUV.zw;vn=(uM*vec4(n,0.)).xyz;vw=w.xyz;vd=-e.z;}',
  HP + 'varying vec2 uv;varying vec3 vn,vw;varying float vd;uniform vec3 uL,uFog,uTint,uSun,uAmb,uEye,uSky;uniform vec2 uFogR;uniform vec4 uTL;uniform float uMode,uNight,uLz,uA,uBrk;uniform sampler2D uT;' +
  'float pool(vec3 w){float a=mod(w.z-uLz+16.,32.)-16.,b=mod(w.z-uLz,32.)-16.;return exp(-((w.x+5.6)*(w.x+5.6)*.05+a*a*.018))+exp(-((w.x-5.6)*(w.x-5.6)*.05+b*b*.018));}' +
  'void main(){if(uMode>2.5){vec2 q=uv*2.-1.;float g=max(0.,1.-length(q));gl_FragColor=vec4(uTint,uA*g*g);return;}' +
  'vec4 t=texture2D(uT,uv);if(t.a<(uMode<.5?.5:.22))discard;vec3 b=t.rgb;vec3 V=normalize(uEye-vw);float mx=max(b.r,max(b.g,b.b)),mn=min(b.r,min(b.g,b.b));float red=b.r-max(b.g,b.b);vec3 em=vec3(0.);vec3 li;' +
  'if(uMode<.5){vec3 n=normalize(vn);float nv=dot(n,V);if(nv<-.25){b*=.08;}float k=smoothstep(.42,.62,mx)*(1.-smoothstep(.1,.22,(mx-mn)/max(mx,.01)));b=mix(b,b*uTint,k);em=vec3(1.,.07,.05)*smoothstep(.22,.45,red)*(uNight*1.1+uBrk);' +
  'float F=.05+.4*pow(1.-clamp(nv,0.,1.),4.);li=uAmb*(.72+.28*n.y+.12)+uSun*(.35+.75*max(dot(n,uL),0.));b=mix(b*1.02,uSky,F*(1.-uNight*.6)*step(-.25,nv)*.6);b+=uSun*pow(max(dot(n,normalize(uL+V)),0.),40.)*.35/max(li,vec3(.2));}' +
  'else{li=uAmb*.92+uSun*.62;if(uMode<1.5){float k=smoothstep(.1,.3,red/max(b.r,.01))*smoothstep(.12,.25,b.r);float tl=step(uTL.x,uv.x)*step(uv.x,uTL.z)*step(uTL.y,uv.y)*step(uv.y,uTL.w);float m=min(b.g,b.b);vec3 nb=uTint*(b.r-m)*1.12+vec3(m)*(.75+.5*uTint);b=mix(b,nb,k*(1.-tl));em=vec3(1.,.08,.05)*tl*smoothstep(.2,.45,red)*(.45+uNight*.9);}}' +
  'li+=vec3(1.,.74,.45)*uNight*.8*pool(vw);if(uMode<1.5&&uMode>.5)li+=uNight*.12;float f=1.-exp(-pow(max(vd-uFogR.x,0.)/uFogR.y,1.35)*2.6);vec3 c=mix(b*li+em,uFog,clamp(f,0.,1.));float al=uMode<.5?1.:smoothstep(.22,.7,t.a);gl_FragColor=vec4(c,al*uA);}', ['p', 'n', 't']);
function QMesh(a) { var d = new Float32Array(a); this.n = d.length / 8; this.d = d; upMesh(this); MESHES.push(this); }
var FULLUV = [0, 0, 1, 1], qLast = null;
QMesh.prototype.draw = function (m, tint, uv, a) {
  if (qLast !== this) { gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24); qLast = this; }
  gl.uniformMatrix4fv(Q.u.uM, false, m); gl.uniform3fv(Q.u.uTint, tint || ONE); uv = uv || FULLUV; gl.uniform4f(Q.u.uUV, uv[0], uv[1], uv[2], uv[3]); gl.uniform1f(Q.u.uA, a === undefined ? 1 : a); gl.drawArrays(gl.TRIANGLES, 0, this.n);
};
var mQuad = new QMesh([-0.5, 0, 0, 0, 0, 1, 0, 1, 0.5, 0, 0, 0, 0, 1, 1, 1, 0.5, 1, 0, 0, 0, 1, 1, 0, -0.5, 0, 0, 0, 0, 1, 0, 1, 0.5, 1, 0, 0, 0, 1, 1, 0, -0.5, 1, 0, 0, 0, 1, 0, 0]);
var PIC = {"rear":[[0.0078125,0.01171875,0.234375,0.9765625,0.481],[0.267578125,0.01171875,0.2138671875,0.9765625,0.438],[0.50390625,0.150390625,0.2421875,0.837890625,0.577],[0.759765625,0.01171875,0.2294921875,0.9765625,0.471]],"side":[[0.00390625,0.00390625,0.4921875,0.2900390625,1.695],[0.50390625,0.00390625,0.4921875,0.306640625,1.604],[0.00390625,0.50390625,0.4921875,0.28515625,1.723],[0.50390625,0.50390625,0.4921875,0.28125,1.749]],"tree":[[0.001953125,0.00390625,0.1533203125,0.5859375,0.524],[0.1640625,0.00390625,0.1689453125,0.5859375,0.579],[0.3388671875,0.00390625,0.1943359375,0.5859375,0.663],[0.5390625,0.00390625,0.1015625,0.5859375,0.349],[0.646484375,0.00390625,0.2470703125,0.48828125,1.012],[0.001953125,0.60546875,0.1767578125,0.3828125,0.924]],"car":[{"d":[1.84,4.6,1.46],"s":[0.001953125,0.001953125,0.49609375,0.1953125],"r":[0.001953125,0.6015625,0.3291015625,0.1962890625],"w":[1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.994,0.951,0.915,0.854,0.757,0.702,0.635,0.489],"z":[0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.986,0.986,0.98,0.972,0.866,0.822,0.771,0.738],"h":[0.41,0.579,0.623,0.65,0.672,0.689,0.705,0.716,0.776,0.847,0.913,0.962,0.989,1.0,1.0,1.0,1.0,0.995,0.984,0.945,0.902,0.847,0.781,0.754,0.743,0.454]},{"d":[1.92,4.7,1.72],"s":[0.501953125,0.001953125,0.49609375,0.1953125],"r":[0.3349609375,0.6015625,0.3291015625,0.1962890625],"w":[0.994,0.994,0.994,0.994,0.994,1.0,1.0,1.0,1.0,0.965,0.93,0.912,0.795,0.742,0.683,0.572],"z":[0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.983,0.981,0.981,0.966,0.939,0.912,0.902,0.803],"h":[0.452,0.613,0.65,0.668,0.687,0.7,0.71,0.728,0.797,0.857,0.917,0.949,0.982,0.995,1.0,1.0,1.0,1.0,1.0,0.995,0.986,0.954,0.94,0.853,0.76,0.452]},{"d":[1.72,3.8,1.52],"s":[0.001953125,0.201171875,0.49609375,0.1953125],"r":[0.66796875,0.6015625,0.3291015625,0.1962890625],"w":[1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.973,0.94,0.907,0.907,0.787,0.734,0.674,0.475],"z":[0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.986,0.981,0.981,0.974,0.965,0.934,0.913,0.895,0.815],"h":[0.409,0.551,0.611,0.646,0.672,0.692,0.717,0.773,0.823,0.874,0.914,0.955,0.975,0.99,0.995,1.0,1.0,1.0,0.995,0.99,0.985,0.97,0.955,0.848,0.742,0.434]},{"d":[2.0,5.5,2.35],"s":[0.501953125,0.201171875,0.49609375,0.1953125],"r":[0.001953125,0.8017578125,0.3291015625,0.1962890625],"w":[1.0,1.0,0.976,1.0,1.0,1.0,1.0,1.0,0.995,0.981,0.962,0.943,0.914,0.881,0.833,0.524],"z":[0.99,0.988,0.99,0.99,0.99,0.99,0.99,0.988,0.988,0.988,0.984,0.98,0.976,0.97,0.962,0.952],"h":[0.27,0.489,0.544,0.578,0.633,0.717,0.793,0.865,0.928,0.979,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.958,0.35]},{"d":[2.35,7.2,3.1],"s":[0.001953125,0.400390625,0.49609375,0.1953125],"r":[0.3349609375,0.8017578125,0.3291015625,0.1962890625],"w":[1.0,1.0,0.93,0.93,0.93,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.96],"z":[0.99,0.986,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99],"h":[0.263,0.641,0.779,0.782,0.786,0.786,0.76,1.0,1.0,1.0,1.0,1.0,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996]},{"d":[1.84,4.6,1.46],"s":[0.501953125,0.400390625,0.49609375,0.1953125],"r":[0.66796875,0.8017578125,0.3291015625,0.1962890625],"w":[1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.957,0.909,0.862,0.862,0.719,0.65,0.43],"z":[0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.985,0.983,0.979,0.971,0.865,0.813,0.755,0.628,0.622],"h":[0.386,0.529,0.571,0.603,0.619,0.63,0.64,0.677,0.73,0.794,0.841,0.878,0.894,0.905,1.0,1.0,0.91,0.899,0.884,0.862,0.815,0.767,0.72,0.688,0.672,0.423]}],"fac":[[11,6.8,3,2],[11,7.4,3,2],[12,7,4,2],[11,7.2,3,2],[12,10.5,3,3],[12,10.5,10,3]],"fog":[[0.597,0.751,0.894],[0.615,0.304,0.244],[0.39,0.304,0.319]]};
function carMesh(c) {
  var W = c.d[0], L = c.d[1], H = c.d[2], a = [], N = c.w.length - 1, M = c.h.length - 1;
  function at(arr, t) { t = Math.max(0, Math.min(1, t)) * (arr.length - 1); var i = Math.min(arr.length - 2, Math.floor(t)); return arr[i] + (arr[i + 1] - arr[i]) * (t - i); }
  function tri(A, B, C) { [A, B, C].forEach(function (v) { var l = Math.hypot(v[3], v[4], v[5]) || 1; a.push(v[0], v[1], v[2], v[3] / l, v[4] / l, v[5] / l, v[6], v[7]); }); }
  function quad(A, B, C, E) { tri(A, B, C); tri(A, C, E); }
  function rearV(nx, y) { var w = at(c.w, y), z = at(c.z, y), dz = (at(c.z, y + 0.05) - at(c.z, y - 0.05)) * L / (0.1 * H); return [nx * w * W / 2, y * H, (z - 0.5) * L, nx * nx * nx * 0.8, -dz, 1, c.r[0] + (0.5 + nx * 0.488 * w) * c.r[2], c.r[1] + (1 - y) * c.r[3] * 0.985 + 0.002]; }
  for (var i = 0; i < 6; i++) for (var j = 0; j < N; j++) { var x0 = i / 3 - 1, x1 = (i + 1) / 3 - 1; quad(rearV(x0, j / N), rearV(x1, j / N), rearV(x1, (j + 1) / N), rearV(x0, (j + 1) / N)); }
  function sideV(s, u, t) { var y = t * at(c.h, u), w = at(c.w, y), dw = (at(c.w, y + 0.05) - at(c.w, y - 0.05)) * W / 2 / (0.1 * H); return [s * w * W / 2 * (u < 0.08 ? 0.82 + u * 2.25 : 1), y * H, (u - 0.5) * L, s, -dw, u > 0.94 ? 0.5 : 0, c.s[0] + u * c.s[2], c.s[1] + (1 - y) * c.s[3]]; }
  [-1, 1].forEach(function (s) { for (var i = 0; i < M; i++) for (var j = 0; j < 9; j++) quad(sideV(s, i / M, j / 9), sideV(s, (i + 1) / M, j / 9), sideV(s, (i + 1) / M, (j + 1) / 9), sideV(s, i / M, (j + 1) / 9)); });
  var ue = c.z[N], pu = c.s[0] + 0.62 * c.s[2], pv = c.s[1] + (H > 2 ? 0.3 : 0.55) * c.s[3];
  function topV(nx, u) { var h = at(c.h, u), w = at(c.w, h), dh = (at(c.h, u + 0.04) - at(c.h, u - 0.04)) * H / (0.08 * L); return [nx * w * W / 2, h * H, (u - 0.5) * L, nx * 0.5, 1, -dh, pu, pv]; }
  for (i = 0; i < M; i++) { var u0 = Math.min(ue, i / M), u1 = Math.min(ue, (i + 1) / M); if (u1 <= u0) break; for (j = 0; j < 4; j++) quad(topV(j / 2 - 1, u0), topV(j / 2 - 0.5, u0), topV(j / 2 - 0.5, u1), topV(j / 2 - 1, u1)); }
  return new QMesh(a);
}
var skyBuf; function mkSky() { skyBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, skyBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); } mkSky();

// ---------- geometry ----------
function G() { this.a = []; }
G.prototype.face = function (pts, col, ctr, e) {
  var n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
  var fc = [0, 0, 0]; pts.forEach(function (p) { fc[0] += p[0] / pts.length; fc[1] += p[1] / pts.length; fc[2] += p[2] / pts.length; });
  if (dot(n, sub(fc, ctr)) < 0) { pts = pts.slice().reverse(); n = [-n[0], -n[1], -n[2]]; }
  for (var i = 1; i < pts.length - 1; i++) [pts[0], pts[i], pts[i + 1]].forEach(function (p) { this.a.push(p[0], p[1], p[2], n[0], n[1], n[2], col[0], col[1], col[2], e || 0); }, this);
};
G.prototype.prism = function (b, t, col, e) {
  function rect(r, y) { return [[r.x - r.w / 2, y, r.z - r.d / 2], [r.x + r.w / 2, y, r.z - r.d / 2], [r.x + r.w / 2, y, r.z + r.d / 2], [r.x - r.w / 2, y, r.z + r.d / 2]]; }
  b.x = b.x || 0; t.x = t.x === undefined ? b.x : t.x; b.z = b.z || 0; t.z = t.z === undefined ? b.z : t.z;
  if (t.w === undefined) t.w = b.w; if (t.d === undefined) t.d = b.d;
  var B = rect(b, b.y), T = rect(t, t.y), c = [0, 0, 0];
  B.concat(T).forEach(function (p) { c[0] += p[0] / 8; c[1] += p[1] / 8; c[2] += p[2] / 8; });
  this.face(B, col, c, e); this.face(T, col, c, e);
  this.face([B[0], B[1], T[1], T[0]], col, c, e); this.face([B[2], B[3], T[3], T[2]], col, c, e);
  this.face([B[3], B[0], T[0], T[3]], col, c, e); this.face([B[1], B[2], T[2], T[1]], col, c, e);
  return this;
};
G.prototype.box = function (x, y, z, w, h, d, col, e) { return this.prism({ x: x, y: y, z: z, w: w, d: d }, { y: y + h }, col, e); };
G.prototype.cyl = function (ax, cx, cy, cz, r, len, col, seg, e) {
  seg = seg || 12; var A = [], B = [], ctr = [cx, cy, cz];
  for (var i = 0; i < seg; i++) { var a = i / seg * Math.PI * 2, u = Math.cos(a) * r, v = Math.sin(a) * r;
    if (ax === 'x') { A.push([cx - len / 2, cy + v, cz + u]); B.push([cx + len / 2, cy + v, cz + u]); }
    else if (ax === 'z') { A.push([cx + u, cy + v, cz - len / 2]); B.push([cx + u, cy + v, cz + len / 2]); }
    else { A.push([cx + u, cy - len / 2, cz + v]); B.push([cx + u, cy + len / 2, cz + v]); } }
  for (i = 0; i < seg; i++) { var j = (i + 1) % seg; this.face([A[i], A[j], B[j], B[i]], col, ctr, e); }
  this.face(A, col, ctr, e); this.face(B, col, ctr, e); return this;
};
G.prototype.wheel = function (x, y, z, r, w) {
  this.cyl('x', x, y, z, r, w, TIRE, 14);
  var s = x > 0 ? 1 : -1; this.cyl('x', x + s * 0.01, y, z, r * 0.58, w + 0.02, RIM, 10);
  this.cyl('x', x + s * 0.02, y, z, r * 0.2, w + 0.04, TIRE, 6); return this;
};
function Mesh(g) { var d = new Float32Array(g.a); this.n = d.length / 10; this.d = d; upMesh(this); MESHES.push(this); }
function upMesh(m) { m.b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.bufferData(gl.ARRAY_BUFFER, m.d, gl.STATIC_DRAW); }
var curTint = null;
Mesh.prototype.draw = function (m, tint, a) {
  gl.bindBuffer(gl.ARRAY_BUFFER, this.b);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 40, 24);
  gl.uniformMatrix4fv(P.u.uM, false, m); gl.uniform3fv(P.u.uTint, tint || ONE); gl.uniform1f(P.u.uA, a === undefined ? 1 : a);
  gl.drawArrays(gl.TRIANGLES, 0, this.n);
};
var ONE = [1, 1, 1], TIRE = [0.09, 0.09, 0.1], RIM = [0.72, 0.74, 0.78], DARK = [0.12, 0.12, 0.14], GLASS = [0.1, 0.15, 0.22],
  HEAD = [1, 0.96, 0.82], TAIL = [1, 0.08, 0.1], CHROME = [0.8, 0.82, 0.85];

// ---------- vehicles ----------
var CARS = [
  { name: 'Streak R', type: 'Sport bike', price: 0, top: 260, hand: 1.25, w: 0.8, l: 2.1, bike: true },
  { name: 'Nomad 900', type: 'Naked street bike', price: 700, top: 280, hand: 1.4, w: 0.8, l: 2.1, bike: true },
  { name: 'Titan 1800', type: 'Heavy cruiser · survives 1 hit', price: 1500, top: 275, hand: 1.0, w: 1.0, l: 2.6, bike: true, armor: 1 },
  { name: 'Hyperion RR', type: 'Superbike', price: 3000, top: 340, hand: 1.5, w: 0.8, l: 2.1, bike: true }
];
var PAINTS = ['#e8322f', '#2563eb', '#f5c518', '#f1f1f1', '#1f1f24', '#22b573', '#ff7a1a', '#8b4dff', '#00d0ff', '#ff3d9a'];

// ---------- save ----------
var S = { coins: 0, best: 0, owned: [0], sel: 0, paint: [0, 4, 1, 3], snd: 1, tut: 0, map: 0, st: 0, up: { e: 0, g: 0, n: 0 }, wins: 0 }, VER = '1.2.1';
var BR = null, adOk = false, adOpen = false, sysPause = false, sdkMute = false, overCount = 0;
function starHtml(n, big) { var o = ''; for (var i = 0; i < 3; i++) o += '<i class="st' + (i < n ? ' on' : '') + (big ? ' big' : '') + '"></i>'; return o; }
function save() { if (!loaded) return; var j = JSON.stringify(S); if (BR) { try { BR.storage.set('moto_blaze_3d', j).catch(function () {}); } catch (e) {} } }
var loaded = false;
function tele(n, d) { try { if (BR && BR.analytics && BR.analytics.send) BR.analytics.send(n, d || {}); } catch (e) {} }

// ---------- world meshes ----------
var ROAD_HALF = 6.6, LANES = [-4.5, -1.5, 1.5, 4.5], LSPD = [46, 56, 66, 76];
var gGround = new G(); gGround.box(0, -0.06, -120, 600, 0.05, 520, ONE); var mGround = new Mesh(gGround);
var gRoad = new G();
gRoad.box(0, -0.02, -120, ROAD_HALF * 2, 0.02, 320, [0.2, 0.2, 0.23]);
gRoad.box(-ROAD_HALF - 0.6, -0.02, -120, 1.2, 0.07, 320, [0.4, 0.39, 0.38]); gRoad.box(ROAD_HALF + 0.6, -0.02, -120, 1.2, 0.07, 320, [0.4, 0.39, 0.38]);
gRoad.box(-6.0, 0.001, -120, 0.16, 0.005, 320, [0.95, 0.95, 0.95]); gRoad.box(6.0, 0.001, -120, 0.16, 0.005, 320, [0.95, 0.95, 0.95]);

var mRoad = new Mesh(gRoad);
var gDeco = new G();
for (var z = 30; z > -270; z -= 9) {
  [-3, 0, 3].forEach(function (x) { gDeco.box(x, 0.001, z, 0.14, 0.006, 3.2, [0.93, 0.93, 0.9]); });
}
var mDeco = new Mesh(gDeco);
var gRail = new G(), RC = [0.62, 0.65, 0.68]; [-7.3, 7.3].forEach(function (x) { gRail.box(x, 0.52, 0, 0.05, 0.1, 40, RC); gRail.box(x, 0.4, 0, 0.09, 0.1, 40, shade(RC, 0.8)); gRail.box(x, 0.68, 0, 0.09, 0.1, 40, RC); for (var i = -18; i < 20; i += 4) gRail.box(x * 1.012, 0, i, 0.1, 0.74, 0.12, [0.42, 0.43, 0.45]); }); var mRail = new Mesh(gRail);
var gWalk = new G(); [-1, 1].forEach(function (s) { gWalk.box(s * 9.5, 0, 0, 4.6, 0.16, 40, ONE); }); var mWalk = new Mesh(gWalk);
var gCurb = new G(); [-1, 1].forEach(function (s) { gCurb.box(s * 7.1, 0, 0, 0.24, 0.17, 40, [0.62, 0.61, 0.59]); }); var mCurb = new Mesh(gCurb);
var gLamp = new G(), LG = [0.2, 0.22, 0.24]; gLamp.cyl('y', 0, 0.45, 0, 0.15, 0.9, LG, 10); gLamp.cyl('y', 0, 3.7, 0, 0.065, 6.4, LG, 8); gLamp.cyl('x', 1.0, 6.85, 0, 0.045, 2.0, LG, 8); gLamp.prism({ x: 2.0, y: 6.78, w: 0.75, d: 0.26 }, { y: 6.9, w: 0.6, d: 0.16 }, LG); gLamp.box(2.0, 6.75, 0, 0.62, 0.03, 0.2, [1, 0.9, 0.7], 1);
var mLamp = new Mesh(gLamp);
var gBld = new G(); gBld.box(0, 0, 0, 1, 1, 1, ONE);
for (var wy = 0.12; wy < 0.92; wy += 0.12) { gBld.box(0, wy, 0, 1.01, 0.045, 1.01, [0.3, 0.35, 0.45]); }
gBld.box(0, 1, 0, 0.92, 0.02, 0.92, shade(ONE, 0.6)); var mBld = new Mesh(gBld);
var gHill = new G(); gHill.prism({ y: -1, w: 1, d: 1 }, { y: 1, w: 0.25, d: 0.3, x: 0.08 }, ONE); var mHill = new Mesh(gHill);
var gShadow = new G(); gShadow.box(0, 0.015, 0, 1, 0.001, 1, [0, 0, 0]); var mShadow = new Mesh(gShadow);
var gBeam = new G(); gBeam.face([[-0.8, 0.03, 0], [0.8, 0.03, 0], [3.2, 0.03, -22], [-3.2, 0.03, -22]], [1, 0.85, 0.55], [0, -1, -10], 1); var mBeam = new Mesh(gBeam);
var gCoin = new G(); gCoin.cyl('x', 0, 0, 0, 0.44, 0.09, [0.95, 0.66, 0.1], 30, 0.25); gCoin.cyl('x', 0, 0, 0, 0.35, 0.11, [1, 0.84, 0.3], 26, 0.4); gCoin.cyl('x', 0, 0, 0, 0.28, 0.12, [0.97, 0.72, 0.16], 24, 0.3); var mCoin = new Mesh(gCoin);

var TCOL = ['#ffffff', '#cfd3d8', '#8d949e', '#4a5160', '#b5262b', '#2d56a0', '#e9e4d8', '#2a2c31', '#5d6b52', '#6d4a34'].map(hex);
var CM = PIC.car.map(carMesh), CKEY = { sedan: 0, suv: 1, hatch: 2, van: 3, truck: 4, taxi: 5 }, TLY = [0.95, 1.12, 1.0, 0.95, 0.72, 0.95];
var BH = [1.62, 1.86, 1.8, 1.6], BIKE_TL = [[0.4, 0.33, 0.62, 0.4], [0.42, 0.4, 0.6, 0.54], [0.26, 0.5, 0.74, 0.64], [0.41, 0.29, 0.63, 0.36]];
var curBike = { i: 0, c: ONE };
function buildPlayer() { curBike = { i: S.sel, c: hex(PAINTS[S.paint[S.sel]]) }; }
buildPlayer();
function drawBike(i, tint, m4) { var r = PIC.rear[i], t = BIKE_TL[i]; gl.uniform4f(Q.u.uTL, r[0] + t[0] * r[2], r[1] + t[1] * r[3], r[0] + t[2] * r[2], r[1] + t[3] * r[3]); mQuad.draw(m4, tint, r); }

// scenery pool
var mPalm = 0, mRound = 1, mPink = 2, mCactus = 3, mAcac = 4, TH = [9.5, 8.5, 7, 4.2, 6.5];
var gBldN = new G(); gBldN.box(0, 0, 0, 1, 1, 1, ONE);
for (var wy2 = 0.06; wy2 < 0.95; wy2 += 0.07) { gBldN.box(0, wy2, 0, 1.01, 0.03, 1.01, [0.95, 0.78, 0.45], 1); }
var mBldN = new Mesh(gBldN);
var gBox = new G(); gBox.box(0, 0, 0, 1, 1, 1, ONE); gBox.box(0, 1, 0, 0.94, 0.03, 0.94, shade(ONE, 0.55)); gBox.box(0, 0, 0, 1.02, 0.12, 1.02, shade(ONE, 0.7)); var mBox = new Mesh(gBox);
var MAPS = [
  { name: 'Casablanca', bcol: [[0.96, 0.96, 0.94], [0.86, 0.87, 0.9], [0.78, 0.8, 0.85], [0.93, 0.9, 0.84]], h: [12, 48], tree: 'palm', gr: [0.62, 0.62, 0.62], phase: 0, fc: [0, 0, 0, 4] },
  { name: 'Marrakech', bcol: [[0.8, 0.4, 0.27], [0.85, 0.47, 0.32], [0.74, 0.35, 0.23], [0.88, 0.55, 0.38]], h: [6, 15], tree: 'palm', gr: [0.78, 0.52, 0.36], phase: 1.0, fc: [1] },
  { name: 'New York', bcol: [[0.46, 0.5, 0.58], [0.62, 0.63, 0.67], [0.36, 0.4, 0.48], [0.72, 0.67, 0.6]], h: [30, 95], tree: 'round', gr: [0.5, 0.5, 0.52], phase: 0, fc: [2, 2, 5, 4] },
  { name: 'Paris', bcol: [[0.92, 0.88, 0.78], [0.87, 0.83, 0.73], [0.95, 0.92, 0.84]], h: [14, 21], tree: 'round', gr: [0.6, 0.58, 0.54], phase: 0.3, fc: [3] },
  { name: 'Tokyo', bcol: [[0.32, 0.34, 0.42], [0.52, 0.54, 0.62], [0.86, 0.86, 0.9], [0.26, 0.26, 0.32]], h: [20, 75], tree: 'pink', gr: [0.48, 0.48, 0.52], phase: 2.0, fc: [4, 4, 5] },
  { name: 'Dubai', bcol: [[0.62, 0.76, 0.86], [0.82, 0.86, 0.9], [0.92, 0.86, 0.72]], h: [40, 130], tree: 'palm', gr: [0.86, 0.74, 0.55], phase: 1.0, fc: [5, 5, 0] }
];
var gRamp = new G(); gRamp.prism({ y: 0, z: 0, w: 2.8, d: 7 }, { y: 1.3, z: -3.45, w: 2.8, d: 0.1 }, [0.95, 0.75, 0.1]);
for (var rs = 0; rs < 4; rs++) gRamp.prism({ x: -1.05 + rs * 0.7, y: 0.02, z: 0, w: 0.32, d: 7 }, { y: 1.33, z: -3.45, w: 0.32, d: 0.1 }, [0.1, 0.1, 0.12]);
gRamp.box(0, 0, -3.5, 2.8, 1.3, 0.15, [0.25, 0.2, 0.15]); var mRamp = new Mesh(gRamp);
var gGate = new G(); gGate.box(-7.6, 0, 0, 0.8, 7.5, 0.8, [0.15, 0.15, 0.18]); gGate.box(7.6, 0, 0, 0.8, 7.5, 0.8, [0.15, 0.15, 0.18]);
for (var gx = 0; gx < 16; gx++) for (var gy = 0; gy < 2; gy++) gGate.box(-8 + gx + 0.5, 6.2 + gy * 0.65, 0, 1, 0.65, 0.3, (gx + gy) % 2 ? [0.05, 0.05, 0.05] : [1, 1, 1], 0.6);
gGate.box(0, 7.5, 0, 16.8, 0.3, 0.4, [1, 0.7, 0.1], 1); var mGate = new Mesh(gGate);
var gSea = new G(); gSea.box(0, 0.002, 0, 1, 0.01, 1, [0.12, 0.45, 0.72]); gSea.box(0.495, 0.004, 0, 0.01, 0.01, 1, [0.95, 0.95, 0.95]); var mSea = new Mesh(gSea);
var gRock = new G(); gRock.prism({ y: 0, w: 1, d: 1 }, { y: 1, w: 0.45, d: 0.55, x: 0.1 }, ONE); var mRock = new Mesh(gRock);
var ZONES = ['city', 'coast', 'desert', 'city', 'canyon'];
var ZLEN = 1600;
var zOff = 0, tOff = 0;
function zoneAt(d) { return ZONES[Math.floor(Math.max(0, d + zOff) / ZLEN) % ZONES.length]; }
var ZNAME = { city: 'CITY', coast: 'COAST ROAD', desert: 'DESERT HIGHWAY', canyon: 'RED CANYON' };
var SPAN = 320, scen = [];
function buildScenery() {
  var M = MAPS[S.map] || MAPS[0]; scen = [];
  [-1, 1].forEach(function (s) {
    for (var z = 30; z > 30 - SPAN; ) { var F0 = PIC.fac[M.fc[0]][0], sz = F0 * (Math.random() < 0.45 ? 2 : 1), sx = F0; scen.push({ bld: 1, x: s * (rnd(11.6, 12.4) + sx / 2), z: z - sz / 2, sx: sx, sy: rnd(M.h[0], M.h[1]), sz: sz, tint: M.bcol[Math.floor(Math.random() * M.bcol.length)] }); z -= sz + (Math.random() < 0.25 ? rnd(3, 6) : 0.05); }
    for (var z2 = 30; z2 > 30 - SPAN; ) { var sz2 = rnd(14, 26), sx2 = rnd(14, 24); scen.push({ bld: 1, far: 1, x: s * (rnd(32, 40) + sx2 / 2), z: z2 - sz2 / 2, sx: sx2, sy: rnd(M.h[0] * 1.2, M.h[1] * 1.4), sz: sz2, tint: M.bcol[Math.floor(Math.random() * M.bcol.length)] }); z2 -= sz2 + rnd(2, 8); }
    for (var z3 = 25; z3 > 30 - SPAN; z3 -= 16) scen.push({ m: M.tree === 'palm' ? mPalm : M.tree === 'pink' ? mPink : mRound, x: s * 9.2, z: z3 + (s > 0 ? 8 : 0), ry: rnd(0, 6), s: rnd(0.9, 1.15) });
    for (var z4 = 30; z4 > 30 - SPAN; z4 -= 32) scen.push({ m: mLamp, x: s * 8.1, z: z4 + (s > 0 ? 16 : 0), ry: s > 0 ? Math.PI : 0, s: 1, lamp: 1 });
  });
  scen.forEach(function (o) { if (o.bld) dress(o, M); setKind(o, -o.z); }); M.fc.concat([0]).forEach(function (f) { tex('f' + f); });
}
buildScenery();
function dress(o, M) { var f = M.fc[Math.floor(Math.random() * M.fc.length)]; if (o.sy > 45 && M.fc.indexOf(5) >= 0) f = 5; var F = PIC.fac[f], fh = F[1] / F[3]; o.f = f; o.sy = 4.2 + Math.max(2, Math.round((o.sy - 4.2) / fh)) * fh; var k = 0.86 + Math.random() * 0.2; o.tint = [k, k * (0.96 + Math.random() * 0.06), k * (0.93 + Math.random() * 0.08)]; }
function setKind(o, wd) {
  var z = zoneAt(wd), M = MAPS[S.map] || MAPS[0];
  o.zone = z;
  if (o.bld) { o.kind = z === 'city' ? 'bld' : z === 'coast' ? (o.x < 0 ? 'sea' : (o.far ? 'rock' : 'bld')) : 'rock';
    if (o.kind === 'bld' && z === 'coast') { o.sy2 = rnd(5, 10);  } else { o.sy2 = 0; } }
  else if (!o.lamp) o.m2 = z === 'city' ? o.m : z === 'coast' ? mPalm : z === 'desert' ? (Math.random() < 0.6 ? mCactus : mAcac) : Math.random() < 0.5 ? mAcac : -1;
}

// ---------- environment ----------
var ENV = [
  { w: [1, 0, 0], top: [0.1, 0.42, 0.86], fog: [0.66, 0.79, 0.92], amb: [0.6, 0.64, 0.72], sun: [0.62, 0.58, 0.5], sky: [0.55, 0.72, 0.93], L: [-0.45, 0.8, 0.35], night: 0 },
  { w: [0, 1, 0], top: [0.36, 0.26, 0.36], fog: [0.74, 0.42, 0.29], amb: [0.5, 0.42, 0.45], sun: [0.78, 0.46, 0.24], sky: [0.86, 0.5, 0.32], L: [0.4, 0.5, 0.5], night: 0.3 },
  { w: [0, 0, 1], top: [0.01, 0.05, 0.16], fog: [0.16, 0.14, 0.19], amb: [0.31, 0.33, 0.45], sun: [0.1, 0.11, 0.18], sky: [0.15, 0.17, 0.28], L: [-0.45, 0.8, 0.35], night: 1 }
];
function envAt(d) {
  d += ((MAPS[S.map] || MAPS[0]).phase) * 2200 + tOff; var seg = 2200, p = d / seg, i = Math.floor(p) % 3, f = p - Math.floor(p), a = ENV[i], b = ENV[(i + 1) % 3];
  var t = f < 0.82 ? 0 : (f - 0.82) / 0.18; t = t * t * (3 - 2 * t);
  var o = {}; for (var k in a) o[k] = Array.isArray(a[k]) ? lerp3(a[k], b[k], t) : lerp(a[k], b[k], t); return o;
}

// ---------- audio (bundled files) ----------
var AC = null, BUF = {}, LP = {}, SN = ['engine', 'wind', 'nitro', 'click', 'beep', 'go', 'coin', 'whoosh', 'crash', 'boost', 'pass', 'horn', 'win', 'up', 'gear', 'music'];
var LEN = { engine: 2, wind: 3, nitro: 2, music: 48 };
var RAW = {}, OUT = null, MF = null;
// files are fetched early so the first sound plays at once
function raw(n) {
  if (RAW[n]) return RAW[n];
  var s = window.__SND && window.__SND[n];
  if (s) { var b = atob(s.slice(s.indexOf(',') + 1)), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return RAW[n] = Promise.resolve(u.buffer); }
  return RAW[n] = fetch('snd/' + n + '.mp3').then(function (q) { if (!q.ok) throw 0; return q.arrayBuffer(); }).catch(function (e) { delete RAW[n]; throw e; });
}
['pointerup', 'touchend', 'click', 'keydown'].forEach(function (e) { window.addEventListener(e, function () { audioInit(); }, true); });
function audioInit() {
  if (AC) { if (AC.state !== 'running') applyAudio(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  OUT = AC.createDynamicsCompressor(); OUT.threshold.value = -14; OUT.knee.value = 18; OUT.ratio.value = 5; OUT.attack.value = 0.004; OUT.release.value = 0.16;
  var mg = AC.createGain(); mg.gain.value = 1.3; OUT.connect(mg); mg.connect(AC.destination);
  MF = AC.createBiquadFilter(); MF.type = 'lowpass'; MF.frequency.value = 900; MF.connect(OUT);
  applyAudio();
  SN.forEach(function (n) {
    raw(n).then(function (d) {
      AC.decodeAudioData(d, function (b) { BUF[n] = b; if (LEN[n]) loop(n); }, function () {});
    }).catch(function () {});
  });
}
function loop(n) {
  var o = AC.createBufferSource(), g = AC.createGain(); o.buffer = BUF[n]; o.loop = true; o.loopStart = 0.15; o.loopEnd = 0.15 + LEN[n]; g.gain.value = 0;
  o.connect(g); g.connect(n === 'music' ? MF : OUT); o.start(0, 0.15); LP[n] = { o: o, g: g };
}
function lp(n, vol, rate) { var l = LP[n]; if (!l) return; l.g.gain.setTargetAtTime(S.snd ? vol : 0, AC.currentTime, 0.08); if (rate) l.o.playbackRate.setTargetAtTime(rate, AC.currentTime, 0.05); }
// the track sits behind a filter in the menus and opens up when the race starts
function music(vol, open, rate) { if (!AC || !MF) return; MF.frequency.setTargetAtTime(open ? 19000 : 700, AC.currentTime, open ? 0.12 : 0.35); lp('music', vol, rate || 1); }
function snd(n, vol, rate) {
  if (!AC || !S.snd || !BUF[n]) return;
  try { var o = AC.createBufferSource(), g = AC.createGain(); o.buffer = BUF[n]; o.playbackRate.value = rate || 1; g.gain.value = vol; o.connect(g); g.connect(OUT); o.start(); } catch (e) {}
}
function sCoin() { snd('coin', 0.35, 1 + Math.random() * 0.1); }
function sNear() { snd('whoosh', 0.6, 1.2); }
function sCrash() { snd('crash', 0.8); }
function sClick() { snd('click', 0.6); }
function sHorn() { snd('horn', 0.25, 0.95 + Math.random() * 0.2); }
function sWhoosh(v) { snd('whoosh', 0.45 * v, 0.8 + Math.random() * 0.2); }
function sNitro() { snd('boost', 0.6); }
function sBeep(hi) { snd(hi ? 'go' : 'beep', 0.5); }
function sFanfare() { snd('win', 0.6); }
function sMilestone() { snd('up', 0.35); }

// ---------- UI ----------
var $ = function (id) { return document.getElementById(id); };
function show(id) { ['menu', 'garage', 'over'].forEach(function (p) { $(p).classList.toggle('on', p === id); }); }
var txt = {};
function setT(id, v) { v = String(v); if (txt[id] !== v) { txt[id] = v; $(id).textContent = v; } }
function fmtD(m) { return m < 1000 ? Math.floor(m) + ' m' : (m / 1000).toFixed(2) + ' km'; }
function refreshTop() { $('coinsTop').textContent = S.coins; if ($('mBest')) $('mBest').textContent = fmtD(S.best); var st = stageInfo(S.st); $('mRace').textContent = 'RACE ' + (S.st + 1) + '  ' + MAPS[st.city].name.toUpperCase(); }
var popT = null;
function pop(txt, cls) { var p = $('pop'); p.textContent = txt; p.className = ''; void p.offsetWidth; p.className = 'show ' + (cls || ''); }

// ---------- game state ----------
var btnSteer = 0, wh = 0, whT = 0, whBtn = 0, airT = 0, airDur = 1.1, airH = 3.2, ramps = [], nextRamp = 500, stuntCoins = 0, gasOn = false, gasBtn = 0, brakeBtn = 0, cd = 0, lastKm = 0, topHit = 0, lastGear = 1, nearCount = 0, nitro = 0.5, nitroOn = false, nitroBtn = 0, state = 'menu', px = 0, vx = 0, roll = 0, speed = 80, dist = 0, menuDist = 2600, runCoins = 0, streak = 0, streakT = 0,
  inv = 0, crashT = 0, cont = 1, armor = 0, traffic = [], coins = [], nextSpawn = 0, nextCoin = 0, shake = 0, orbit = 0, tGame = 0,
  crash = { ry: 0, vr: 0, y: 0, vy: 0, x: 0 }, keys = {}, touchSteer = 0, garIdx = S.sel, lastNearD = 0;
show('menu');

var lastNq = -1, mission = null, race = null, lives = 3, lastPlace = 6, raceCoins = 0, runNo = 0;
var RNAMES = ['Viper', 'Kaito', 'Luna', 'Rex', 'Zara', 'Diego', 'Nova', 'Axel', 'Mira', 'Bolt'], RCOL = ['#2f7bff', '#22c573', '#ffb020', '#c04bff', '#f1f1f1', '#ff5fa2', '#00d0ff', '#ffe14a'];
RCOL = RCOL.map(hex);
function topOf(i) { return CARS[i].top * (1 + 0.035 * S.up.e); }
function handOf(i) { return CARS[i].hand * (1 + 0.05 * S.up.g); }
function stageInfo(n) { return { n: n, city: Math.floor(n / 2) % MAPS.length, km: Math.min(6, 2.2 + n * 0.25), tr: Math.min(1.5, 0.5 + n * 0.05) }; }
refreshTop();
function startRace() {
  var st = stageInfo(S.st); S.map = st.city; mission = { km: st.km, tr: st.tr, i: 0 };
  zOff = (S.st * 3 % 5) * ZLEN + (S.st % 2) * 500; tOff = (S.st * 5 % 6) * 1100;
  var lead = S.st === 0 ? 0.97 : Math.min(1.16, 1.0 + S.st * 0.009), rv = [], order = RCOL.map(function (_, i) { return i; }).sort(function () { return Math.random() - 0.5; });
  for (var i = 0; i < 5; i++) rv.push({ name: RNAMES[(order[i] + S.st) % RNAMES.length], c: order[i], lane: [0, 3, 1, 2, 0][i], x: LANES[[0, 3, 1, 2, 0][i]], d: 5 + i * 5, v: 0, k: lead - (4 - i) * (S.st < 2 ? 0.03 : 0.022), fin: 0, roll: 0, tx: 0, sp: 0 });
  race = { rv: rv, st: st, t: 0 }; lastPlace = 6; startRun();
  tele('race_started', { stage: S.st + 1, city: MAPS[st.city].name });
}
function startEndless() { race = null; mission = null; zOff = 0; tOff = 0; startRun(); tele('endless_started', {}); }
function placeNow() { var p = 1; if (race) race.rv.forEach(function (r) { if (r.fin || r.d > dist) p++; }); return p; }
function ord(n) { return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'); }
function updRivals(dt) {
  var car = CARS[S.sel], end = mission.km * 1000; race.t += dt;
  race.rv.forEach(function (r, i) {
    if (cd > 0.05) return;
    var gap = r.d - dist, t = car.top * r.k * (gap > 220 ? 0.74 : gap > 130 ? 0.84 : gap > 60 ? 0.93 : gap < -90 ? 1.13 : gap < -30 ? 1.06 : 1) + Math.sin(race.t * 0.7 + i * 2) * 5;
    // the pack stays close: whoever is behind hunts the leader, the best rider hardest of all
    if (gap < -10 - (4 - i) * 11) t = Math.max(t, speed * (0.985 + Math.min(0.2, -gap / 420) + (i - 4) * 0.012 + Math.min(0.07, S.st * 0.006) - (S.st === 0 ? 0.03 : 0)));
    r.v += Math.max(-90 * dt, Math.min((r.v < 150 || gap < -20 ? 130 + i * 4 : 60) * dt, t - r.v)); r.d += r.v / 3.6 * dt; r.tx -= dt;
    if (!r.fin && r.d >= end && dist < end) r.fin = 1;
    var z = -(r.d - dist);
    // look ahead and change lane before slower cars
    function busy(L) { return traffic.some(function (c) { return c.lane === L && c.z < z + 5 && c.z > z - 24 - Math.max(0, r.v - c.v) * 0.42; }) || ramps.some(function (q) { return q.lane === L && q.z < z && q.z > z - 40; }); }
    if (r.tx <= 0 && (busy(r.lane) || Math.random() < dt * 0.25)) {
      var o = [r.lane - 1, r.lane + 1].filter(function (L) { return L >= 0 && L < 4 && !busy(L) && !race.rv.some(function (q) { return q !== r && q.lane === L && Math.abs(q.d - r.d) < 4; }); });
      if (o.length) { r.lane = o[Math.floor(Math.random() * o.length)]; r.tx = 0.5; r.sp = 0; } else if (busy(r.lane)) { r.sp = r.lane === 0 ? 1 : r.lane === 3 ? -1 : r.sp || (i % 2 ? 1 : -1); r.tx = 0.3; } else r.sp = 0;
    }
    var dx = LANES[r.lane] + (r.sp ? r.sp * 1.5 : i % 2 ? 0.45 : -0.45) - r.x, m = Math.max(-9 * dt, Math.min(9 * dt, dx)); r.x += m; r.roll += ((-m / dt / 9) - r.roll) * Math.min(1, dt * 7);
    // light contact only pushes the two bikes apart
    if (state === 'play' && airT <= 0 && Math.abs(z) < 1.9 && Math.abs(r.x - px) < 0.85) { var s1 = px >= r.x ? 1 : -1; px += s1 * 4 * dt; vx += s1 * 14 * dt; r.x -= s1 * 5 * dt; if (r.tx < 0.2) { r.tx = 0.3; shake = Math.max(shake, 0.2); snd('gear', 0.6, 0.7); } }
  });
  // slipstream: tuck in behind a rival to fill the nitro
  var sl = cd <= 0 && state === 'play' && race.rv.some(function (r) { var g = r.d - dist; return g > 2 && g < 20 && Math.abs(r.x - px) < 1; });
  if (sl) { nitro = Math.min(1, nitro + dt * 0.3); race.sl = (race.sl || 0) + dt; if (race.sl > 0.35 && !race.slp) { race.slp = 1; pop('SLIPSTREAM!  + NITRO', ''); snd('whoosh', 0.5, 0.7); } } else { race.sl = 0; race.slp = 0; }
  var p = placeNow();
  if (cd <= 0 && race.t > 4 && p < lastPlace && state === 'play') { runCoins += 3; $('runCoins').textContent = runCoins; nitro = Math.min(1, nitro + 0.12); pop(p === 1 ? 'YOU TAKE THE LEAD!' : 'OVERTAKE!  ' + ord(p), 'gold'); snd('pass', 0.45); }
  lastPlace = p; $('place').innerHTML = p + '<small>/6</small>';
  race.rv.forEach(function (r, i) { $('mr' + i).style.left = Math.min(100, r.d / end * 100) + '%'; }); $('mrP').style.left = Math.min(100, dist / end * 100) + '%';
}
var BIKEAT = [0, 3, 7, 12];
function missionDone() {
  var p = placeNow(), st = p === 1 ? 3 : p <= 3 ? 2 : 1, n = S.st, prize = Math.round([120, 85, 65, 50, 40, 30][p - 1] * (1 + n * 0.1));
  state = 'done'; $('hint').classList.remove('on'); $('hud').classList.remove('on'); raceCoins = prize + runCoins; S.coins += raceCoins; S.st = n + 1; if (p === 1) S.wins++;
  var gift = -1; BIKEAT.forEach(function (at, i) { if (S.st >= at && S.owned.indexOf(i) < 0) { S.owned.push(i); gift = i; } }); if (gift > 0) { S.sel = gift; buildPlayer(); }
  save(); refreshTop();
  tele('race_finished', { stage: n + 1, place: p, seconds: Math.round(race.t), crashes: race.cr || 0 });
  $('oTitle').textContent = p === 1 ? 'VICTORY!' : p <= 3 ? 'PODIUM!' : 'FINISHED!'; $('oTitle').className = 'crash' + (p <= 3 ? ' win' : '');
  $('oDist').textContent = ord(p) + ' PLACE'; $('oBest').innerHTML = starHtml(st, 1); $('oCoins').textContent = '+' + raceCoins;
  $('bCont').style.display = adOk ? '' : 'none'; lab('bCont', 'ad', 'WATCH AD<small>2X COINS</small>'); lab('bAgain', 'flag', 'NEXT RACE'); drawUps(gift); show('over');
  if (p <= 3) { sFanfare(); confetti(); } else sMilestone(); flash('rgba(255,255,255,.6)'); if (gift > 0) pop('NEW BIKE: ' + CARS[gift].name.toUpperCase() + '!', 'gold');
}
// ---------- upgrades ----------
var UPS = [['e', 'ENGINE', 'Top speed'], ['g', 'GRIP', 'Steering'], ['n', 'NITRO', 'Lasts longer']];
function upCost(k) { return Math.round(50 * Math.pow(1.45, S.up[k]) / 5) * 5; }
var IC = {
  flag: '<path d="M5 21V3"/><path d="M5 4h14l-3 4.5L19 13H5z" fill="currentColor"/>', loop: '<path d="M7.5 8a4 4 0 1 0 0 8c4 0 5-8 9-8a4 4 0 1 1 0 8c-4 0-5-8-9-8z"/>',
  wrench: '<path d="M14.5 6.5a4.5 4.5 0 0 1 5.8-1.2l-3 3 .5 2.4 2.4.5 1.6-1.6a4.5 4.5 0 0 1-6 5.3L8.6 22 5 18.4l7.2-7.2a4.5 4.5 0 0 1 2.3-4.7z" transform="translate(-1 -1)" fill="currentColor" stroke="none"/>',
  home: '<path d="M3 11.5L12 4l9 7.5"/><path d="M6 10v10h4.5v-5h3v5H18V10" fill="currentColor"/>', back: '<path d="M14.5 5l-7 7 7 7"/>', next: '<path d="M9.5 5l7 7-7 7"/>',
  ad: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M10 8.8v6.4l5.4-3.2z" fill="currentColor"/>', lock: '<rect x="5" y="10.5" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>', ok: '<path d="M4.5 12.5l5 5L19.5 7"/>', cart: '<path d="M3 4h3l2.4 11h10L21 7.5H7"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  e: '<path d="M4.5 17a8.5 8.5 0 1 1 15 0"/><path d="M12 13.5l4-4.5"/><circle cx="12" cy="13.8" r="1.6" fill="currentColor"/>', g: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.2"/><path d="M12 3v4.8M12 16.200v4.8M3 12h4.800M16.200 12H21"/>',
  n: '<path d="M12.500 2.500c.6 4-4.700 5.600-4.700 11a4.700 4.700 0 0 0 9.400.6c.2-2.300-1-3.700-1.700-5-.4 1.500-1 2.100-1.900 2.600.6-3.500.2-6.700-1.100-9.200z" fill="currentColor"/>',
  w: '<circle cx="6.500" cy="16.500" r="4"/><circle cx="17.500" cy="7" r="3.500"/><path d="M6.500 16.500l5-6 6-3.500M11.500 10.500L9 7"/>', son: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', soff: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>'
};
function ic(k) { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">' + IC[k] + '</svg>'; }
function lab(id, k, t) { $(id).innerHTML = '<span class="ib">' + ic(k) + '</span><span class="lb">' + t + '</span>'; }
function sndIcon() { $('snd').innerHTML = ic(S.snd ? 'son' : 'soff'); $('snd').classList.toggle('off', !S.snd); }
lab('bPlay', 'flag', 'RACE'); lab('bEnd', 'loop', 'ENDLESS<small>BEST <b id="mBest">0 m</b></small>'); lab('bGarage', 'wrench', 'GARAGE'); lab('bGar2', 'wrench', 'GARAGE'); lab('bHome', 'home', 'MENU'); lab('bBack', 'back', 'BACK');
$('gPrev').innerHTML = ic('back'); $('gNext').innerHTML = ic('next'); $('nitroBtn').innerHTML = '<i class="ring"></i>' + ic('n') + '<em>NITRO</em>'; $('whBtn').innerHTML = ic('w') + '<em>WHEELIE</em>'; sndIcon();
function drawUps(gift) {
  var h = ''; UPS.forEach(function (u) { var l = S.up[u[0]], c = upCost(u[0]), mx = l >= 10; h += '<button class="up' + (!mx && S.coins >= c ? ' ok' : '') + '" data-u="' + u[0] + '">' + ic(u[0]) + '<b>' + u[1] + '</b><em>' + u[2] + '</em><i class="lv sg"><i style="width:' + l * 10 + '%"></i></i><span>' + (mx ? 'MAX' : '<i class="ci"></i> ' + c) + '</span></button>'; }); $('ups').innerHTML = h;
  var nx = -1; for (var i = 0; i < BIKEAT.length; i++) if (S.owned.indexOf(i) < 0) { nx = i; break; }
  $('nextB').innerHTML = gift > 0 ? 'NEW BIKE UNLOCKED: <b>' + CARS[gift].name + '</b>' : nx < 0 ? '' : '<b>' + CARS[nx].name + '</b> in ' + (BIKEAT[nx] - S.st) + (BIKEAT[nx] - S.st === 1 ? ' race' : ' races') + '<i class="lv"><i style="width:' + Math.max(4, Math.round((S.st - BIKEAT[nx - 1]) / (BIKEAT[nx] - BIKEAT[nx - 1]) * 100)) + '%"></i></i>';
  $('oWal').textContent = S.coins;
}
function starless(n) { var o = ''; for (var i = 0; i < 3; i++) o += '<i class="ht' + (i < n ? ' on' : '') + '"></i>'; return o; }
function flash(c) { var f = $('flash'); f.style.background = c; f.className = ''; void f.offsetWidth; f.className = 'go'; }
function big(t) { var b = $('big'); b.textContent = t; b.className = ''; void b.offsetWidth; b.className = 'go'; }
var conf = [];
function confetti() { for (var i = 0; i < 160; i++) conf.push({ x: W * Math.random(), y: -Math.random() * H * 0.5, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 4, r: Math.random() * 6, c: ['#ffd25a', '#ff4b6b', '#4bd1ff', '#7cff6b', '#ffffff', '#b06bff'][i % 6], s: (4 + Math.random() * 5) * (W / 800) }); }
var kbT = 0; function kbHint() { document.body.classList.add('kb'); clearTimeout(kbT); kbT = setTimeout(function () { document.body.classList.remove('kb'); }, 9000); }
function startRun() { kbHint();
  runNo++; lives = 3; $('oTitle').className = 'crash'; $('hearts').style.display = race ? 'none' : ''; $('race').style.display = race ? '' : 'none'; $('hearts').innerHTML = starless(3);
  audioInit(); if (AC && AC.state === 'suspended') AC.resume();
  traffic = []; coins = []; px = 0; vx = 0; dist = 0; runCoins = 0; streak = 0; inv = 0; cont = 1; armor = CARS[S.sel].armor || 0;
  wh = 0; whT = 0; airT = 0; ramps = []; nextRamp = rnd(300, 450); speed = 0; cd = race && S.st === 0 ? 2.2 : 3.2; px = 1.5; lastKm = 0; topHit = 0; nitro = 0.5; nearCount = 0; buildScenery(); nextSpawn = race ? 60 : 8; nextCoin = 60; crash = { ry: 0, vr: 0, y: 0, vy: 0, x: 0 }; tGame = 0;
  state = 'play'; show(null); $('hud').classList.add('on'); $('runCoins').textContent = 0; lastZone = ''; $('progW').style.display = race ? '' : 'none'; quietHint();
}
function gameOver() {
  state = 'over'; $('hint').classList.remove('on'); $('hud').classList.remove('on'); $('oTitle').textContent = 'RIDE OVER'; $('oTitle').className = 'crash'; lab('bCont', 'ad', 'WATCH AD<small>CONTINUE</small>'); lab('bAgain', 'loop', 'RIDE AGAIN'); tele('endless_over', { metres: Math.round(dist) });
  var bonus = Math.floor(dist / 100); runCoins += bonus;  S.coins += runCoins; var nb = dist > S.best; if (nb) { S.best = Math.floor(dist); setTimeout(function () { sFanfare(); confetti(); }, 300); } save(); refreshTop();
  $('oDist').textContent = fmtD(dist); $('oBest').textContent = nb ? 'NEW BEST!' : 'Best ' + fmtD(S.best);
  $('oCoins').textContent = '+' + runCoins; $('bCont').style.display = cont > 0 && adOk ? '' : 'none'; drawUps(-1); show('over'); overCount++;
}
function quietHint() { var h = $('hint'), k = document.body.classList.contains('desk'); if (S.st < 2) { h.innerHTML = k ? '<span>&#8592; &#8594; STEER &nbsp; SPACE = NITRO</span>' : '<span>HOLD LEFT</span><span>HOLD RIGHT</span>'; h.classList.add('on'); setTimeout(function () { h.classList.remove('on'); }, 6000); } }
function doContinue() {
  cont--; lives = 2; $('hearts').innerHTML = starless(2); state = 'play'; show(null); $('hud').classList.add('on'); inv = 2.5; crash = { ry: 0, vr: 0, y: 0, vy: 0, x: 0 };
  traffic = traffic.filter(function (c) { return c.z < -60; }); speed = Math.max(speed * 0.7, CARS[S.sel].top * 0.4); runCoins -= Math.floor(dist / 100);
}
function hit(car) {
  if (inv > 0) return;
  if (armor > 0) { armor--; inv = 1.5; shake = 0.5; snd('crash', 0.5, 1.3); pop('ARMOR SAVED YOU!', 'gold'); car.knock = 1; car.vx = (car.x > px ? 1 : -1) * 6; return; }
  state = 'crash'; crashT = 0; shake = 1; crash.vr = (Math.random() < 0.5 ? -1 : 1) * rnd(5, 8); crash.vy = 5; sCrash();
  car.knock = 1; car.vx = (car.x > px ? 1 : -1) * 5;
}

function spawnTraffic() {
  var far = traffic.filter(function (c) { return c.z < -110; }), occ = {};
  far.forEach(function (c) { occ[c.lane] = 1; });
  var order = [0, 1, 2, 3].sort(function () { return Math.random() - 0.5; }), n = Math.random() < 0.35 ? 2 : 1;
  for (var k = 0; k < order.length && n > 0; k++) {
    var L = order[k];
    if (traffic.some(function (c) { return c.lane === L && c.z < -165; })) continue;
    var occN = Object.keys(occ).length; if (occN >= 3 && !occ[L]) continue;
    var r = Math.random(), type = r < 0.28 ? 'sedan' : r < 0.46 ? 'suv' : r < 0.6 ? 'hatch' : r < 0.74 ? 'van' : r < 0.88 ? 'truck' : 'taxi';
    if (type === 'truck' && L < 2 && Math.random() < 0.7) type = 'sedan';
    var ci = CKEY[type], d = PIC.car[ci].d;
    traffic.push({ i: ci, c: ci === 5 ? ONE : ci > 2 ? TCOL[Math.floor(Math.random() * 3)] : TCOL[Math.floor(Math.random() * TCOL.length)], lane: L, x: LANES[L] + rnd(-0.55, 0.55), z: -195 - rnd(0, 20), v: LSPD[L] + rnd(-4, 4) - (type === 'truck' ? 10 : 0), w: d[0], l: d[1], vx: 0, knock: 0, prevZ: -999 });
    occ[L] = 1; n--;
  }
}
function spawnCoins() {
  var L = Math.floor(Math.random() * 4), z0 = -225;
  if (traffic.some(function (c) { return c.lane === L && Math.abs(c.z - z0) < 40; })) L = (L + 2) % 4;
  for (var i = 0; i < 6; i++) coins.push({ x: LANES[L], z: z0 - i * 4.5, t: 0 });
}

// ---------- input ----------
var ptrs = {};
function updTouch() { var s = 0; for (var k in ptrs) s += ptrs[k]; touchSteer = Math.max(-1, Math.min(1, s)); }
cv.addEventListener('pointerdown', function (e) { audioInit(); ptrs[e.pointerId] = e.clientX < innerWidth / 2 ? -1 : 1; updTouch(); e.preventDefault(); });
window.addEventListener('pointerup', function (e) { delete ptrs[e.pointerId]; updTouch(); });
window.addEventListener('pointercancel', function (e) { delete ptrs[e.pointerId]; updTouch(); });
window.addEventListener('keydown', function (e) { keys[e.key] = 1; if (/^Arrow|^ $/.test(e.key)) e.preventDefault(); if (e.repeat) return; if (/^(Arrow.*|Enter| |[wasdWASD])$/.test(e.key) && state === 'menu') { audioInit(); startRace(); } else if (e.key === 'Enter' && (state === 'done' || state === 'over')) $('bAgain').onclick(); });
window.addEventListener('blur', function () { keys = {}; ptrs = {}; btnSteer = nitroBtn = gasBtn = brakeBtn = whBtn = 0; touchSteer = 0; });
window.addEventListener('keyup', function (e) { keys[e.key] = 0; });
$('bPlay').onclick = function () { audioInit(); sClick(); startRace(); };
$('bEnd').onclick = function () { audioInit(); sClick(); startEndless(); };
$('menu').addEventListener('click', function (e) { if (!e.target.closest('button') && state === 'menu') $('bPlay').onclick(); });
$('bAgain').onclick = function () { sClick(); breakAd(); if (race) startRace(); else startEndless(); };
$('bHome').onclick = function () { sClick(); state = 'menu'; refreshTop(); show('menu'); };
$('bCont').onclick = function () { sClick(); if (race) rewarded(function () { S.coins += raceCoins; save(); refreshTop(); $('oCoins').textContent = '+' + raceCoins * 2; $('bCont').style.display = 'none'; sFanfare(); drawUps(-1); }); else rewarded(doContinue); };
$('ups').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var k = b.dataset.u, c = upCost(k); if (S.up[k] < 10 && S.coins >= c) { S.coins -= c; S.up[k]++; save(); refreshTop(); snd('up', 0.6); tele('upgrade_bought', { upgrade_id: k, level: S.up[k] }); drawUps(-1); } else snd('beep', 0.4, 0.6); });
$('bGarage').onclick = $('bGar2').onclick = function () { audioInit(); sClick(); garIdx = S.sel; state = 'garage'; drawGarage(); show('garage'); };
$('bBack').onclick = function () { sClick(); if (S.owned.indexOf(garIdx) < 0) { garIdx = S.sel; } S.sel = garIdx; buildPlayer(); save(); state = 'menu'; refreshTop(); show('menu'); };
$('gPrev').onclick = function () { sClick(); garIdx = (garIdx + CARS.length - 1) % CARS.length; previewCar(); };
$('gNext').onclick = function () { sClick(); garIdx = (garIdx + 1) % CARS.length; previewCar(); };
$('gAct').onclick = function () {
  var c = CARS[garIdx];
  if (S.owned.indexOf(garIdx) >= 0) { S.sel = garIdx; save(); sClick(); }
  else if (S.coins >= c.price) { S.coins -= c.price; S.owned.push(garIdx); S.sel = garIdx; save(); sCoin(); pop('UNLOCKED!', 'gold'); }
  else { snd('beep', 0.4, 0.6); }
  drawGarage();
};
$('snd').onclick = function () { audioInit(); S.snd = S.snd ? 0 : 1; save(); sndIcon(); };
(function () { [['gasBtn', 'gasBtn'], ['brakeBtn', 'brakeBtn']].forEach(function (p) { var el = $(p[0]); el.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); audioInit(); if (p[1] === 'gasBtn') gasBtn = 1; else brakeBtn = 1; el.classList.add('on'); try { el.setPointerCapture(e.pointerId); } catch (x) {} }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { el.addEventListener(ev, function () { if (p[1] === 'gasBtn') gasBtn = 0; else brakeBtn = 0; el.classList.remove('on'); }); }); }); })();
(function () { [['lBtn', -1], ['rBtn', 1]].forEach(function (p) { var el = $(p[0]), held = {}; el.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); audioInit(); held[e.pointerId] = 1; btnSteer = p[1]; el.classList.add('on'); try { el.setPointerCapture(e.pointerId); } catch (x) {} }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { el.addEventListener(ev, function (e) { delete held[e.pointerId]; if (!Object.keys(held).length) { if (btnSteer === p[1]) btnSteer = 0; el.classList.remove('on'); } }); }); }); })();
(function () { var wb = $('whBtn'); wb.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); audioInit(); whBtn = 1; wb.classList.add('on'); try { wb.setPointerCapture(e.pointerId); } catch (x) {} }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { wb.addEventListener(ev, function () { whBtn = 0; wb.classList.remove('on'); }); }); })();
(function () { var nb = $('nitroBtn'); nb.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); audioInit(); nitroBtn = 1; try { nb.setPointerCapture(e.pointerId); } catch (x) {} }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { nb.addEventListener(ev, function () { nitroBtn = 0; }); }); })();
sndIcon();
function previewCar() { tex('garage'); var keep = S.sel; S.sel = garIdx; buildPlayer(); S.sel = keep; drawGarage(); }
function drawGarage() {
  var c = CARS[garIdx], own = S.owned.indexOf(garIdx) >= 0;
  $('gName').textContent = c.name; $('gType').textContent = c.type;
  $('gCoins').textContent = S.coins;
  $('stSpd').style.width = Math.round(c.top / 340 * 100) + '%'; $('stHnd').style.width = Math.round(c.hand / 1.5 * 100) + '%';
  $('stSpdV').textContent = c.top + ' km/h';
  var a = $('gAct'); a.className = 'btn';
  if (own && S.sel === garIdx) { lab('gAct', 'ok', 'SELECTED'); a.className = 'btn sel'; }
  else if (own) lab('gAct', 'ok', 'SELECT');
  else { lab('gAct', S.coins < c.price ? 'lock' : 'cart', 'BUY <i class="ci"></i> ' + c.price); if (S.coins < c.price) a.className = 'btn lock'; }
  var pc = $('gPaint'); pc.innerHTML = '';
  PAINTS.forEach(function (p, i) {
    var b = document.createElement('button'); b.style.background = p; if (S.paint[garIdx] === i) b.className = 'on';
    b.onclick = function () { S.paint[garIdx] = i; save(); sClick(); previewCar(); }; pc.appendChild(b);
  });
}

// ---------- update ----------
function update(dt) {
  var car = CARS[S.sel], ds;
  orbit += dt * 0.35;
  if ((state === 'menu' || state === 'garage')) {
    speed = 70; ds = speed / 3.6 * dt; menuDist += ds; px = lerp(px, 0, dt * 2); roll = 0;
    scroll(ds); traffic = []; coins = [];
    quiet(); music(0.5, 0);
    return;
  }
  if (state === 'over' || state === 'done') { ds = speed / 3.6 * dt; speed = Math.max(0, speed - 60 * dt); scroll(ds); quiet(); music(0.5, 0); return; }
  var slow = state === 'crash' ? 0.35 : 1, sdt = dt * slow;
  if (state === 'play') {
    tGame += dt;
    var wasN = nitroOn;
    nitroOn = cd <= 0 && (keys[' '] || keys.Shift || nitroBtn) && nitro > 0.02;
    gasOn = cd <= 0 && (keys.ArrowUp || keys.w || keys.W || gasBtn); var brk = keys.ArrowDown || keys.s || keys.S || brakeBtn;
    var top = topOf(S.sel), desk = document.body.classList.contains('desk'), target = cd > 0 ? 0 : brk ? 60 : gasOn || !desk ? top : top * 0.93;
    if (!race) target = Math.min(target, 150 + dist * 0.03);
    if (nitroOn) { target = top * 1.24; nitro = Math.max(0, nitro - dt * 0.3 / (1 + 0.13 * S.up.n)); if (!wasN) { sNitro(); flash('rgba(120,220,255,.5)'); } } else nitro = Math.min(1, nitro + dt * 0.045);
    var acc = brk ? 2.4 : nitroOn ? 2.0 : gasOn ? 1.5 : 1.0; if (target > speed) speed = Math.min(target, speed + Math.max(25, (target - speed) * acc) * dt * (gasOn || nitroOn ? 2.2 : 1.3)); else speed += (target - speed) * Math.min(1, dt * acc);
    if (cd > 0) { var c0 = Math.ceil(cd); cd -= dt; var c1 = Math.ceil(cd); if (c1 !== c0) { if (c1 > 0) { big(String(c1)); sBeep(0); } else { big('GO!'); sBeep(1); speed = Math.max(speed, 80); } } }
    var kmN = Math.floor(dist / 1000); if (kmN > lastKm) { lastKm = kmN; if (!race) { pop(kmN + ' KM!', 'gold'); sMilestone(); } }
    if (race && !race.last && mission.km * 1000 - dist < 500) { race.last = 1; pop('LAST 500 M!', 'gold'); snd('go', 0.4); }
    [250, 300, 350].forEach(function (v) { if (speed >= v && topHit < v) { topHit = v; pop(v === 350 ? 'SPEED DEMON! 350' : v + ' KM/H!', 'gold'); flash('rgba(255,200,80,.35)'); } });
    $('nitroBar').style.width = Math.round(nitro * 100) + '%'; $('nitroBtn').classList.toggle('on', nitroOn); var nq = Math.round(nitro * 50) * 2; if (nq !== lastNq) { lastNq = nq; $('nitroBtn').style.setProperty('--n', nq + '%'); $('nitroBtn').classList.toggle('rdy', nq > 30); }
    var st = touchSteer + btnSteer + ((keys.ArrowRight || keys.d || keys.D) ? 1 : 0) - ((keys.ArrowLeft || keys.a || keys.A) ? 1 : 0);
    st = Math.max(-1, Math.min(1, st));
    var whOn = cd <= 0 && (keys.x || keys.X || keys.e || keys.E || whBtn) && speed > 60 && airT <= 0;
    wh += ((whOn ? 1 : 0) - wh) * Math.min(1, dt * (whOn ? 4 : 6));
    if (wh > 0.6) { whT += dt; if (Math.floor(whT) > Math.floor(whT - dt)) { stuntCoins += 3; runCoins += 3; $('runCoins').textContent = runCoins; nitro = Math.min(1, nitro + 0.08); sMilestone(); pop('WHEELIE ' + Math.floor(whT) + 's  +3', 'gold'); } }
    else if (whT > 0) { if (whT >= 3) { pop('WHEELIE MASTER! +' + Math.floor(whT) * 2, 'gold'); runCoins += Math.floor(whT) * 2; $('runCoins').textContent = runCoins; } whT = 0; }
    if (airT > 0) { airT -= dt; if (airT <= 0) { airT = 0; shake = Math.max(shake, 0.35); snd('crash', 0.25, 1.7); var ab = 10 + (wh > 0.5 ? 10 : 0); runCoins += ab; $('runCoins').textContent = runCoins; nitro = Math.min(1, nitro + 0.3); pop((wh > 0.5 ? 'WHEELIE LANDING! ' : 'BIG AIR! ') + '+' + ab, 'gold'); } }
    var maxV = 9.5 * handOf(S.sel) * (0.8 + speed / 500) * (wh > 0.5 ? 0.55 : 1) * (airT > 0 ? 0.4 : 1);
    vx += (st * maxV - vx) * Math.min(1, dt * 7);
    px += vx * dt;
    var lim = ROAD_HALF - car.w / 2 - 0.15;
    if (px > lim || px < -lim) { px = Math.max(-lim, Math.min(lim, px)); vx *= 0.3; speed *= 1 - dt * 0.6; }
    roll = lerp(roll, -vx / maxV, Math.min(1, dt * 8));
    if (inv > 0) inv -= dt;
    if (streakT > 0) { streakT -= dt; if (streakT <= 0) streak = 0; }
  } else if (state === 'crash') {
    crashT += dt; speed = Math.max(0, speed - 140 * dt);
    crash.ry += crash.vr * sdt; crash.vr *= 1 - dt * 1.2; crash.vy -= 18 * sdt; crash.y = Math.max(0, crash.y + crash.vy * sdt); if (crash.y === 0) crash.vy = Math.abs(crash.vy) * 0.35;
    if (crashT > (race ? 0.95 : 1.15)) {
      if (!race) { lives--; $('hearts').innerHTML = starless(lives); }
      if (!race && lives <= 0) gameOver();
      else { state = 'play'; inv = 2.2; speed = 110; vx = 0; roll = 0; crash = { ry: 0, vr: 0, y: 0, vy: 0, x: 0 }; traffic = traffic.filter(function (c) { return c.z < -45 || c.z > 6; }); nitro = Math.max(nitro, 0.35); if (race) { race.cr = (race.cr || 0) + 1; pop('BACK IN THE RACE!', ''); } }
    }
  }
  if (state === 'play' && mission && dist >= mission.km * 1000) { missionDone(); return;
  }
  ds = speed / 3.6 * sdt; dist += ds; scroll(ds);
  if (race && (state === 'play' || state === 'crash')) updRivals(dt);
  if (state === 'play') {
    nextSpawn -= ds; if (nextSpawn <= 0) { spawnTraffic(); nextSpawn = (Math.max(8, 22 - dist / 300) + rnd(-3, 5)) / (mission ? mission.tr : 1); }
    nextCoin -= ds; if (nextCoin <= 0) { spawnCoins(); nextCoin = rnd(110, 200); }
    nextRamp -= ds; if (nextRamp <= 0) { var rl2 = Math.floor(Math.random() * 4); traffic = traffic.filter(function (c) { return !(c.lane === rl2 && c.z < -150); }); ramps.push({ x: LANES[rl2], z: -230, lane: rl2 }); nextRamp = rnd(380, 700); }
  }
  var pl = car.l, pw = car.w;
  for (var i = traffic.length - 1; i >= 0; i--) {
    var c = traffic[i]; c.prevZ = c.z; c.z += (speed - c.v) / 3.6 * sdt;
    if (c.knock) { c.x += c.vx * sdt; c.vx *= 1 - dt * 2; }
    if (c.z > 40 || c.z < -290) { traffic.splice(i, 1); continue; }
    if (state !== 'play') continue;
    var dx = Math.abs(c.x - px), dz = Math.abs(c.z); if (!c.wh && c.prevZ < 0 && c.z >= 0 && dx < 5) { c.wh = 1; sWhoosh(Math.max(0.3, 1 - dx / 5)); }
    if (!c.knock && airT <= 0 && dx < (c.w + pw) / 2 * 0.8 && dz < (c.l + pl) / 2 * 0.9) hit(c);
    else if (!c.knock && !c.near && c.prevZ < 0 && c.z >= 0 && dx < (c.w + pw) / 2 + 0.75) {
      c.near = 1; nearCount++; nitro = Math.min(1, nitro + 0.2); streak = Math.min(5, streak + 1); streakT = 3; var g = 5 * streak; runCoins += g; $('runCoins').textContent = runCoins;
      pop((['', 'CLOSE CALL', 'NICE x2', 'CRAZY x3', 'INSANE x4', 'UNSTOPPABLE x5'][streak]) + '  +' + g, streak > 2 ? 'gold' : ''); sNear(); if (Math.random() < 0.5) setTimeout(sHorn, 120); if (streak >= 3) flash('rgba(255,255,255,.25)'); shake = Math.max(shake, 0.15);
    }
  }
  for (i = ramps.length - 1; i >= 0; i--) { var rp = ramps[i], pz = rp.z; rp.z += ds; if (rp.z > 30) { ramps.splice(i, 1); continue; }
    if (state === 'play' && airT <= 0 && pz < -3.5 && rp.z >= -3.5 && Math.abs(rp.x - px) < 1.7) { airT = airDur = 0.9 + speed / 400; airH = 2.2 + speed / 90; snd('boost', 0.4, 1.3); pop('JUMP!', ''); } }
  for (i = coins.length - 1; i >= 0; i--) {
    var k = coins[i]; k.z += ds; k.t += dt;
    if (k.z > 20) { coins.splice(i, 1); continue; }
    if (state === 'play' && Math.abs(k.x - px) < (pw / 2 + 0.8) && Math.abs(k.z) < pl / 2 + 0.4) { coins.splice(i, 1); runCoins += 1; nitro = Math.min(1, nitro + 0.015); $('runCoins').textContent = runCoins; sCoin(); }
  }
  var zz = zoneAt(dist); if (zz !== lastZone) { if (lastZone && state === 'play') pop(ZNAME[zz], 'gold'); lastZone = zz; } setT('dist', race ? Math.max(0, Math.round(mission.km * 1000 - dist)) + ' m' : fmtD(dist)); setT('spd', Math.round(speed));
  var gears = [0, 70, 120, 170, 220, 270, 9999], gi = 1; while (speed > gears[gi]) gi++;
  var lo = gears[gi - 1], hi = Math.min(gears[gi], car.top * 1.25), rpm = 0.35 + 0.65 * Math.min(1, (speed - lo) / Math.max(1, hi - lo));
  if (gi !== lastGear) { if (gi > lastGear && state === 'play') { snd('gear', 0.35); shake = Math.max(shake, 0.05); } lastGear = gi; }
  if (state === 'play') { lp('engine', nitroOn ? 0.42 : gasOn ? 0.36 : 0.3, (0.62 + rpm * 1.05) * (S.sel === 2 ? 0.8 : 1)); lp('wind', Math.min(0.4, Math.pow(speed / 300, 2) * 0.35), 0.8 + speed / 500); lp('nitro', nitroOn ? 0.42 : 0); music(nitroOn ? 0.62 : 0.52, cd <= 0, race && race.t > 5 && mission.km * 1000 - dist < 500 ? 1.05 : 1); }
  else { quiet(); music(0.42, 0); }
  shake = Math.max(0, shake - dt * 1.8);
}
function quiet() { lp('engine', 0); lp('wind', 0); lp('nitro', 0); }
function scroll(ds) {
  var D0 = (state === 'menu' || state === 'garage') ? 0 : dist;
  scen.forEach(function (o) { o.z += ds; if (o.z - (o.sz || 0) / 2 > 40) { o.z -= SPAN; setKind(o, D0 - o.z); } });
}

// ---------- render ----------
var QUAL = 1, slowN = 0, frN = 0, frS = 0;
function watchSpeed(ms) { if (ms <= 0 || ms > 250) return; frN++; frS += ms; if (frS < 1000) return; var a = frS / frN; frN = frS = 0; if (a > 21) { if (++slowN >= 2 && QUAL > 0.5) { QUAL = Math.max(0.5, QUAL * 0.78); slowN = 0; resize(); tele('quality_lowered', { quality: Math.round(QUAL * 100), frame_ms: Math.round(a) }); } } else slowN = 0; }
var sizeW = -1, sizeH = -1, W = 0, H = 0, gZ = [0.6, 0.6, 0.6], lastZone = '';
function resize() { var dpr = Math.min(window.devicePixelRatio || 1, 1.6) * QUAL; W = Math.floor(innerWidth * dpr); H = Math.floor(innerHeight * dpr); cv.width = W; cv.height = H; sizeW = innerWidth; sizeH = innerHeight; }
window.addEventListener('resize', resize); resize();
function glState() { gl.enable(gl.DEPTH_TEST); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2); }
glState();
// the browser can take the graphics card away (driver reset, too many 3D pages, phone asleep): rebuild everything instead of staying black
function glGone() { if (glLost) return; glLost = true; tele('graphics_lost', {}); clearInterval(lostT); var v = 0; lostT = setInterval(function () { if (!glLost) { clearInterval(lostT); return; } if (document.hidden) return; v++; if (v === 3) note3D(1); if (v === 10) { clearInterval(lostT); try { save(); } catch (e) {} wait3D(); } }, 500); }
function glBack() {
  try {
    PROGS.forEach(function (q) { var n = mkProg(q[1], q[2], q[3]); q[0].p = n.p; q[0].u = n.u; });
    MESHES.forEach(upMesh); mkSky(); ANI = gl.getExtension('EXT_texture_filter_anisotropic'); Object.keys(TEX).forEach(function (n) { blankTex(n); upTex(n); });
    qLast = null; glState(); resize(); glLost = false; clearInterval(lostT); if (w3D) { clearInterval(w3D); w3D = 0; } note3D(0); last = performance.now(); tele('graphics_restored', {});
  } catch (e) {}
}
cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); glGone(); });
cv.addEventListener('webglcontextrestored', glBack);

var fx = document.getElementById('fx'), fctx = fx.getContext('2d'), streaks = [], fxOn = 0;
function drawFx() {
  var k0 = state === 'play' ? Math.max(0, (speed - 190) / 190) + (nitroOn ? 0.8 : 0) : 0; $('vig').style.opacity = Math.min(1, k0);
  if (!conf.length && k0 <= 0) { if (fxOn) { fctx.clearRect(0, 0, W, H); fxOn = 0; } return; } fxOn = 1;
  if (fx.width !== (W >> 1) || fx.height !== (H >> 1)) { fx.width = W >> 1; fx.height = H >> 1; } fctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
  fctx.clearRect(0, 0, W, H);
  if (conf.length) { conf.forEach(function (p) { p.x += p.vx; p.y += p.vy * (W / 800); p.r += 0.1; fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.r); fctx.fillStyle = p.c; fctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); fctx.restore(); }); conf = conf.filter(function (p) { return p.y < H + 20; }); }
  if (state !== 'play') return;
  var k = k0; if (k <= 0) return;
  while (streaks.length < 36) streaks.push({ a: Math.random() * Math.PI * 2, r: Math.random(), v: 0.6 + Math.random() });
  var cx = W / 2, cy = H * 0.45, R = Math.hypot(W, H) * 0.6;
  fctx.lineCap = 'round';
  streaks.forEach(function (s) { s.r += s.v * 0.035 * (1 + k); if (s.r > 1) { s.r = 0.15 + Math.random() * 0.2; s.a = Math.random() * Math.PI * 2; }
    var r1 = R * s.r, r2 = R * (s.r + 0.08 + 0.12 * k); fctx.strokeStyle = nitroOn ? 'rgba(140,230,255,' + Math.min(0.55, 0.25 * k) + ')' : 'rgba(255,255,255,' + Math.min(0.35, 0.2 * k) + ')';
    fctx.lineWidth = (1 + s.r * 3) * (W / 800); fctx.beginPath(); fctx.moveTo(cx + Math.cos(s.a) * r1, cy + Math.sin(s.a) * r1); fctx.lineTo(cx + Math.cos(s.a) * r2, cy + Math.sin(s.a) * r2); fctx.stroke(); });
}
function render() {
  gl.viewport(0, 0, W, H); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  var asp = W / H, env = envAt((state === 'menu' || state === 'garage') ? menuDist : dist);
  var car = CARS[S.sel], portrait = asp < 1;
  var eye, tgt, fovH = portrait ? 52 : 70;
  var inMenu = state === 'menu' || state === 'garage';
  if (inMenu) {
    var gx = innerHeight <= 520 && !portrait ? 1.0 : 0; if (state === 'garage') { eye = [gx + Math.sin(orbit * 0.7) * 0.22, 1.15, portrait ? 7.4 : 5.6]; tgt = [gx, gx ? 0.65 : portrait ? 0.2 : 0.35, 0]; fovH = portrait ? 30 : 48; }
    else { eye = [Math.sin(orbit * 0.6) * 0.5 - (portrait ? 0 : 0.2), portrait ? 1.7 : 1.45, portrait ? 6.6 : 4.6]; tgt = [portrait ? 0 : -0.2, portrait ? 1.5 : 1.35, -8]; }
  } else {
    var sh = shake * 0.35 + (speed > 230 ? (speed - 230) / 2500 : 0), back = portrait ? 6.0 : 5.4, up = portrait ? 2.9 : 2.5;
    var aY = airT > 0 ? 4 * airH * (1 - airT / airDur) * (airT / airDur) * 0.6 : 0; eye = [px * 0.85 + rnd(-sh, sh), up + aY + rnd(-sh, sh), back]; tgt = [px * 0.95, portrait ? 0.6 : 1.0, -14];
    fovH += (speed / 300) * 16 + (nitroOn ? 8 : 0);
  }
  var fovV = 2 * Math.atan(Math.tan(fovH * Math.PI / 360) / asp); fovV = Math.max(fovV, 50 * Math.PI / 180);
  var cr = state === 'play' ? roll * 0.12 : 0, Pm = persp(fovV, asp, 0.2, 600), Vm = look(eye, tgt, [Math.sin(cr), Math.cos(cr), 0]);
  var hz = mul(Pm, Vm), hp = [hz[8] * -1000 + hz[12], hz[9] * -1000 + hz[13], hz[11] * -1000 + hz[15]], hy = (hp[1] / hp[2]) * 0.5 + 0.5;
  var D = inMenu ? menuDist : dist, Dz = D + zOff, L = norm(env.L), M = MAPS[S.map] || MAPS[0], tn = performance.now() / 1000;
  // sky
  gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.useProgram(SK.p); gl.bindBuffer(gl.ARRAY_BUFFER, skyBuf); bindT('sky');
  gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  var tf = Math.tan(fovV / 2); gl.uniform3f(SK.u.fx, Vm[0] * tf * asp, Vm[4] * tf * asp, Vm[8] * tf * asp); gl.uniform3f(SK.u.fy, Vm[1] * tf, Vm[5] * tf, Vm[9] * tf); gl.uniform3f(SK.u.fz, -Vm[2], -Vm[6], -Vm[10]);
  gl.uniform3fv(SK.u.w, env.w); gl.uniform3fv(SK.u.top, env.top); gl.uniform3fv(SK.u.fog, env.fog); gl.uniform1i(SK.u.uT, 0);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
  var lz = 0; for (var li = 0; li < scen.length; li++) if (scen[li].lamp && scen[li].x < 0) { lz = scen[li].z; break; }
  [Q, P].forEach(function (g) { var u = g.u; gl.useProgram(g.p); gl.uniformMatrix4fv(u.uP, false, Pm); gl.uniformMatrix4fv(u.uV, false, Vm); gl.uniform3fv(u.uL, L); gl.uniform3fv(u.uFog, env.fog); gl.uniform3fv(u.uSun, env.sun); gl.uniform3fv(u.uAmb, env.amb); gl.uniform3fv(u.uSky, env.sky);
    gl.uniform2f(u.uFogR, 30, 210); gl.uniform3fv(u.uEye, eye); gl.uniform1f(u.uNight, env.night); gl.uniform1i(u.uT, 0); gl.uniform1f(u.uLz, lz); });
  gl.uniform1i(P.u.uT2, 1); gl.uniform1f(P.u.uScroll, -D); gl.uniform1f(P.u.uPx, inMenu ? 0 : px); gl.uniform1f(P.u.uTm, tn);
  var GT = { city: 'pave', coast: 'sand', desert: 'sand', canyon: 'red' }, nb = (Math.floor(Math.max(0, Dz) / ZLEN) + 1) * ZLEN, zn = zoneAt(D), z2n = ZONES[Math.floor(nb / ZLEN) % ZONES.length];
  gl.uniform1f(P.u.uZb, Dz - nb); bindT(GT[zn]); bindT(GT[z2n], 1); md(3); mGround.draw(model(0, 0, 0));
  bindT('road'); md(1, 0.1); mRoad.draw(model(0, 0, 0)); mDeco.draw(model(0, 0, (D % 9)));
  bindT('pave'); var s0 = Math.floor(Dz / 40) * 40; gl.uniform1f(P.u.uZb, -1e4);
  for (var si = -1; si < 7; si++) { var sd = s0 + si * 40 + 20, sz = Dz - sd; if (ZONES[Math.floor(Math.max(0, sd) / ZLEN) % ZONES.length] === 'city') { md(3); mWalk.draw(model(0, 0, sz)); md(0, 0.1); mCurb.draw(model(0, 0, sz)); } else { md(0, 0.7); mRail.draw(model(0, 0, sz)); } }
  var bf = -1;
  scen.forEach(function (o) {
    if (!o.bld || o.kind !== 'bld') return; var f = o.sy2 ? 0 : o.f, syy = o.sy2 || o.sy; if (f !== bf) { bf = f; bindT('f' + f); }
    md(2, 0.05, [o.sx, syy, o.sz]); gl.uniform4fv(P.u.uFac, PIC.fac[f]); gl.uniform1f(P.u.uSeed, Math.floor(o.sx * 7 + syy * 3) + (o.x > 0 ? 5 : 0)); mBox.draw(model(o.x, 0, o.z, 0, 0, 0, o.sx, syy, o.sz), o.sy2 ? ONE : o.tint);
  });
  md(5); scen.forEach(function (o) { if (o.bld && o.kind === 'sea') mSea.draw(model(o.x - 150 + o.sx / 2 - 4, 0, o.z, 0, 0, 0, 300 + o.sx, 1, o.sz + 14)); });
  md(0, 0.4); scen.forEach(function (o) { if (o.lamp) mLamp.draw(model(o.x, 0, o.z, o.ry, 0, 0, o.s)); });
  if (race && (state === 'play' || state === 'crash' || state === 'done')) { if (dist < 30) mGate.draw(model(0, 0, dist - 34)); var gz = -(mission.km * 1000 - dist); if (state !== 'done' && gz > -300 && gz < 20) { mGate.draw(model(0, 0, gz)); } }
  md(0, 0.3); ramps.forEach(function (r) { mRamp.draw(model(r.x, 0, r.z)); }); md(0, 0.1);
  coins.forEach(function (k) { mCoin.draw(model(k.x, 0.9 + Math.sin(k.t * 4) * 0.12, k.z, k.t * 3 + k.z)); });
  var airY = airT > 0 ? (function () { var u = 1 - airT / airDur; return 4 * airH * u * (1 - u); })() : 0; var pY = state === 'crash' || state === 'over' ? crash.y : airY, pR = state === 'crash' || state === 'over' ? crash.ry : 0;
  var yaw = state === 'play' ? -vx * 0.008 : 0, rl = roll * 0.6;
  var blink = inv > 0 && Math.floor(inv * 10) % 2 === 0;
  var pitch = state === 'play' ? wh * 0.42 + (airT > 0 ? Math.sin((1 - airT / airDur) * Math.PI) * 0.25 : 0) : 0; 
  // soft contact shadows
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); md(6);
  if (!inMenu) traffic.forEach(function (c) { mShadow.draw(model(c.x, 0.005, c.z, 0, 0, 0, c.w * 1.7, 1, c.l * 1.3), null, 0.85); });
  if (race && !inMenu) race.rv.forEach(function (r) { var z = dist - r.d; if (z < 8 && z > -160) mShadow.draw(model(r.x, 0.005, z, 0, 0, 0, 1.4, 1, 2.9), null, 0.7); });
  if (state === 'garage') mShadow.draw(model(0, 0.006, 0.1, 0, 0, 0, 3.1, 1, 1.5), null, 0.85); else mShadow.draw(model(px * (inMenu ? 0 : 1), 0.006, 0, 0, 0, 0, 1.5, 1, 3), null, 0.75 / (1 + airY * 0.6));
  scen.forEach(function (o) { if (o.m2 >= 0 && !o.bld && !o.lamp && o.z > -120) mShadow.draw(model(o.x, o.zone === 'city' ? 0.17 : 0.006, o.z, 0, 0, 0, 5, 1, 5), null, 0.45); });
  // photo things
  gl.useProgram(Q.p); qLast = null; gl.depthMask(true); gl.uniform1f(Q.u.uMode, 2); bindT('trees');
  scen.slice().sort(function (a, b) { return a.z - b.z; }).forEach(function (o) {
    if (o.bld) { if (o.kind === 'rock' && (o.zone === 'canyon' || !o.far || o.x > 0)) { var rk = PIC.tree[5], rh = (o.zone === 'canyon' ? 0.4 * Math.min(60, o.sy) + 9 : 3 + o.sx * 0.16), rw = rh * rk[4] * 1.5; mQuad.draw(model(o.x + (o.x > 0 ? 1 : -1) * (rw * 0.5 - o.sx * 0.4 + (o.zone === 'canyon' ? 0 : 9)), -0.4, o.z, 0, 0, 0, o.sz > 18 ? -rw : rw, rh, 1), o.zone === 'canyon' ? ONE : [1.1, 1.05, 0.85], rk); } }
    else if (!o.lamp && o.m2 >= 0) { var t = PIC.tree[o.m2], h = TH[o.m2] * o.s; mQuad.draw(model(o.x, o.zone === 'city' ? 0.12 : -0.05, o.z, 0, 0, 0, (o.ry > 3 ? -1 : 1) * h * t[4], h, 1), ONE, t); }
  });
  if (!inMenu) { gl.uniform1f(Q.u.uMode, 0); bindT('cars'); gl.disable(gl.BLEND); traffic.forEach(function (c) { gl.uniform1f(Q.u.uBrk, c.knock ? 0.9 : 0.12); CM[c.i].draw(model(c.x, 0, c.z, c.knock ? c.vx * 0.05 : 0), c.c); }); gl.enable(gl.BLEND); }
  gl.uniform1f(Q.u.uMode, 1);
  if (race && !inMenu) { bindT('bikes'); race.rv.slice().sort(function (a, b) { return b.d - a.d; }).forEach(function (r) { var z = dist - r.d, bi = r.c % 4; if (z < 5 && z > -240) drawBike(bi, RCOL[r.c % RCOL.length], model(r.x, 0, z, 0, 0, r.roll * 0.75, BH[bi] * PIC.rear[bi][4], BH[bi], 1)); }); }
  var bi = curBike.i, bh = BH[bi];
  if (state === 'garage') { bindT('garage'); gl.uniform4f(Q.u.uTL, 9, 9, 9, 9); var sr = PIC.side[bi], bw = bi === 2 ? 2.45 : 2.1; if (IMGN.garage && IMGN.garage.done) mQuad.draw(model(0, 0, 0, 0, 0, 0, bw, bw / sr[4], 1), curBike.c, sr); }
  else if (!blink) { bindT('bikes'); drawBike(bi, curBike.c, model(inMenu ? 0 : px, pY + Math.sin(pitch) * 0.12 + (state === 'play' ? Math.sin(tn * 47) * 0.006 * speed / 200 : 0), 0.2, 0, pitch * 0.9, rl * 1.25 + pR * 0.55, bh * PIC.rear[bi][4], bh, 1)); }
  // lights that bloom
  gl.uniform1f(Q.u.uMode, 3); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.depthMask(false);
  var N0 = env.night, RG = [1, 0.12, 0.06], WG = [1, 0.8, 0.5]; function glow(x, y, z, s, c, a) { mQuad.draw(model(x, y - s / 2, z, 0, 0, 0, s, s, 1), c, FULLUV, a); }
  if (N0 > 0.05) { scen.forEach(function (o) { if (o.lamp && o.z < 4 && o.z > -230) glow(o.x + (o.x < 0 ? 2 : -2) * o.s, 6.74, o.z, 2.6, WG, 0.75 * N0); });
    if (!inMenu) traffic.forEach(function (c) { if (c.z < 3) { var y = TLY[c.i], hx = c.w * 0.4; glow(c.x - hx, y, c.z + c.l / 2 + 0.05, 1.1, RG, 0.55 * N0); glow(c.x + hx, y, c.z + c.l / 2 + 0.05, 1.1, RG, 0.55 * N0); } }); }
  if (race && !inMenu) race.rv.forEach(function (r) { var z = dist - r.d; if (z < 3 && z > -200) glow(r.x, 0.98, z + 0.06, 0.8, RG, 0.2 + 0.5 * N0); });
  if (state === 'play' && nitroOn) { var fl = 0.75 + Math.random() * 0.5; glow(px + 0.2, 0.55 + pY, 0.35, 1.0 * fl, [0.35, 0.7, 1], 0.9); glow(px + 0.2, 0.55 + pY, 0.36, 0.45 * fl, [1, 0.95, 0.85], 0.9); }
  gl.depthMask(true); gl.disable(gl.BLEND);
}

var last = performance.now(), paused = false;
function applyAudio() { if (!AC) return; var off = adOpen || sysPause || sdkMute || document.hidden; try { if (off) AC.suspend(); else AC.resume(); } catch (e) {} }
// the game only picks the calm moment (between two races, once the first races are done); the Bridge paces the ads
function breakAd() { if (race ? S.st >= 3 && S.st % 2 === 1 : S.st >= 2 && dist > 1500) interstitial(); }
function interstitial() { if (!BR) return; try { BR.advertisement.showInterstitial(); } catch (e) {} }
var rewardCb = null;
function rewarded(cb) { if (window.__PREVIEW) { cb(); return; } if (!BR) return; rewardCb = cb; try { BR.advertisement.showRewarded(); } catch (e) { rewardCb = null; } }
document.addEventListener('visibilitychange', function () { paused = document.hidden || sysPause || adOpen; applyAudio(); last = performance.now(); });
document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
(async function () {
  BR = window.bridge || null; try { if (BR) BR.gameVersion = VER; } catch (e) {}
  if (BR) { try { await BR.initialize(); } catch (e) { BR = null; } }
  if (BR) {
    try { sdkMute = BR.platform.isAudioEnabled === false; BR.platform.on('audio_state_changed', function (on) { sdkMute = !on; applyAudio(); }); } catch (e) {}
    try { BR.platform.on('pause_state_changed', function (p) { sysPause = !!p; paused = sysPause || adOpen || document.hidden; applyAudio(); last = performance.now(); }); } catch (e) {}
    var adEv = function (st, rw) { if (st === 'opened') { adOpen = true; } else if (rw && st === 'rewarded') { var cb = rewardCb; rewardCb = null; if (cb) cb(); } else if (st === 'closed' || st === 'failed') { adOpen = false; if (rw) { if (st === 'failed') pop('NO AD AVAILABLE NOW', ''); rewardCb = null; } } paused = adOpen || sysPause || document.hidden; applyAudio(); last = performance.now(); };
    try { BR.advertisement.on('interstitial_state_changed', function (st) { adEv(st, false); }); } catch (e) {}
    try { BR.advertisement.on('rewarded_state_changed', function (st) { adEv(st, true); }); } catch (e) {}
    try { adOk = BR.advertisement.isRewardedSupported !== false; } catch (e) { adOk = false; }
    try { var sv2 = await BR.storage.get('moto_blaze_3d'); if (sv2) { var o = typeof sv2 === 'string' ? JSON.parse(sv2) : sv2; for (var k2 in o) S[k2] = o[k2]; if (!S.up) S.up = { e: 0, g: 0, n: 0 }; if (!S.st) S.st = 0; if (!S.wins) S.wins = 0; if (S.map >= MAPS.length) S.map = 0; buildPlayer(); buildScenery(); } } catch (e) {}
    try { if (BR.device.type === 'desktop') document.body.classList.add('desk'); } catch (e) {}
  } else { adOk = !!window.__PREVIEW; if (!('ontouchstart' in window)) document.body.classList.add('desk'); }
  try { await Promise.race([loadAll(BASE.concat((MAPS[S.map] || MAPS[0]).fc.map(function (f) { return 'f' + f; })), function (q) { try { if (BR) BR.setGameLoadingProgress(Math.round(10 + q * 85)); } catch (e) {} }), new Promise(function (k) { setTimeout(k, 9000); })]); } catch (e) {}
  loaded = true; refreshTop(); garIdx = S.sel; sndIcon(); document.body.classList.remove('boot'); try { if (BR) BR.setGameLoadingProgress(100); } catch (e) {}
  requestAnimationFrame(function () { requestAnimationFrame(function () { try { if (BR) BR.platform.sendMessage('game_ready'); } catch (e) {} SN.forEach(function (n) { raw(n).catch(function () {}); }); setTimeout(function () { tex('garage'); }, 1500); }); });
})();
var fr = [], frT = 0;
function perf(ms) {
  if (ms > 0 && ms < 5000) { fr.push(ms); frT += ms; } if (frT < 30000) return;
  var a = fr.slice().sort(function (x, y) { return x - y; }), n = a.length, q = function (p) { return Math.round(a[Math.min(n - 1, Math.floor(n * p))] * 10) / 10; }, ov = function (t) { return a.filter(function (x) { return x > t; }).length; };
  tele('performance_sample', { target_fps: 60, window_ms: Math.round(frT), active_ms: Math.round(frT), frame_count: n, fps_avg: Math.round(n / frT * 10000) / 10, fps_p10: Math.round(10000 / q(0.9)) / 10, frame_time_p50_ms: q(0.5), frame_time_p95_ms: q(0.95), frame_time_p99_ms: q(0.99), frame_time_max_ms: q(1), frames_over_50ms: ov(50), frames_over_100ms: ov(100), frames_over_250ms: ov(250), frames_over_500ms: ov(500), frames_over_1000ms: ov(1000), game_version: VER });
  fr = []; frT = 0;
}
function frame(t) {
  if (state === 'play' && !document.hidden) { watchSpeed(t - last); perf(t - last); }
  var dt = Math.min(0.05, (t - last) / 1000); last = t;
  if (innerWidth !== sizeW || innerHeight !== sizeH) resize();
  if (!glLost && gl.isContextLost()) glGone();
  if (!paused && !glLost) { update(dt); if (W > 0 && H > 0) { render(); drawFx(); } }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__hb = { get state() { return state; }, get S() { return S; }, race: startRace, endless: startEndless, info: function () { return { px: px, dist: dist, speed: speed, place: placeNow(), nitro: nitro, traffic: traffic, coins: coins, ramps: ramps, race: race, mission: mission, lives: lives, t: tGame, cd: cd, runCoins: runCoins }; }, keys: function (k) { keys = k; }, step: function (n, dt) { for (var i = 0; i < n; i++) update(dt); }, render: function () { render(); drawFx(); }, pause: function (p) { paused = p; } };
})();
