import Af from './nuzroute/herbe.webp'
import Tf from './nuzroute/terre.webp'
import Ef from './nuzroute/paves.webp'
import Rf from './nuzroute/paves-relief.webp'
import Cf from './nuzroute/roche.webp'
import If from './nuzroute/feuilles.webp'
import Pf from './nuzroute/feuilles-forme.webp'

/* Décor 3D du Parcours, repris des maquettes (page « Parcours du run »), avec le même rendu.
   Ajouts : l'export à la fin, t.next pour le texte de la partie à jouer, et le chargement
   sans bloquer la page. Pour ce dernier :
   - les images du sol et des arbres sont des fichiers, dans nuzroute/ ;
   - prepare() calcule les formes une fois pour toutes, par petits morceaux (pause) ;
   - les formes « fondues » (Xi) sautent les calculs loin de la surface, pour le même maillage ;
   - les shaders se compilent en parallèle avant la première image (compileAsync, ombres comprises) ;
   - la première image se dessine par lots, cachée, puis s'affiche d'un coup ;
   - en avançant, le décor se construit par petits morceaux, le plus proche d'abord ;
   - ce qui est hors champ n'est pas dessiné, et au repos le décor se limite à 60 images par seconde ;
   - t.onready est appelé une fois la première image dessinée. */
var NuzRoute=(()=>{var Cc=Object.defineProperty;var Jf=Object.getOwnPropertyDescriptor;var Qf=Object.getOwnPropertyNames;var jf=Object.prototype.hasOwnProperty;var tp=(i,t)=>{for(var e in t)Cc(i,e,{get:t[e],enumerable:!0})},ep=(i,t,e,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of Qf(t))!jf.call(i,s)&&s!==e&&Cc(i,s,{get:()=>t[s],enumerable:!(n=Jf(t,s))||n.enumerable});return i};var np=i=>ep(Cc({},"__esModule",{value:!0}),i);var cv={};tp(cv,{mount:()=>lv,prepare:()=>prepare});var td=0,fh=1,ed=2;var rr=1,nd=2,qr=3,Hs=0,ri=1,On=2,or=0,Yr=1,Zr=2,ph=3,mh=4,id=5;var ar=100,sd=101,rd=102,od=103,ad=104,ld=200,cd=201,hd=202,ud=203,gh=204,_h=205,dd=206,fd=207,pd=208,md=209,gd=210,_d=211,xd=212,vd=213,yd=214,Ba=0,za=1,ka=2,Nr=3,Ga=4,Va=5,Ha=6,Wa=7,fl=0,Md=1,Sd=2,os=0,xh=1,vh=2,yh=3,zo=4,Mh=5,Sh=6,bh=7;var wh=300,Es=301,Ws=302,ko=303,Go=304,Os=1e3,ts=1001,Xa=1002,Tn=1003,pl=1004;var Ah=1005;var Wn=1006,bd=1007;var as=1008;var di=1009,Th=1010,Eh=1011,$r=1012,ml=1013,Gi=1014,oi=1015,Vi=1016,gl=1017,_l=1018,lr=1020,Rh=35902,Ch=35899,Ih=1021,Ph=1022,wi=1023,ns=1026,ls=1027,xl=1028,vl=1029,Xs=1030,yl=1031;var Ml=1033,Vo=33776,Ho=33777,Wo=33778,Xo=33779,Sl=35840,bl=35841,wl=35842,Al=35843,Tl=36196,El=37492,Rl=37496,Cl=37488,Il=37489,qo=37490,Pl=37491,Ll=37808,Dl=37809,Nl=37810,Ul=37811,Fl=37812,Ol=37813,Bl=37814,zl=37815,kl=37816,Gl=37817,Vl=37818,Hl=37819,Wl=37820,Xl=37821,ql=36492,Yl=36494,Zl=36495,$l=36283,Kl=36284,Yo=36285,Jl=36286;var mo=2300,qa=2301,Fa=2302,ih=2303,sh=2400,rh=2401,oh=2402;var wd=3200;var Ql=0,Ad=1,Rs="",zn="srgb",go="srgb-linear",_o="linear",an="srgb";var Oa=7680;var Td=519,Ed=512,Rd=513,Cd=514,Lh=515,Id=516,Pd=517,Dh=518,Nh=519,Ld=35044;var Uh="300 es",Ri=2e3,Ur=2001;function ip(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}var sp={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(sp.Float16Array=Float16Array);function rp(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function xo(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Dd(){let i=xo("canvas");return i.style.display="block",i}var yu={},Fr=null;function Fh(...i){let t="THREE."+i.shift();Fr?Fr("log",t,...i):console.log(t,...i)}function Nd(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function ge(...i){i=Nd(i);let t="THREE."+i.shift();if(Fr)Fr("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function pe(...i){i=Nd(i);let t="THREE."+i.shift();if(Fr)Fr("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function es(...i){let t=i.join(" ");t in yu||(yu[t]=!0,ge(...i))}function Ud(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var Fd={[Ba]:Ba,[ka]:Ha,[Ga]:Ga,[Nr]:Va,[za]:za,[Ha]:ka,[Wa]:Wa,[Va]:Nr},is=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},Kn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Ic=Math.PI/180,Ya=180/Math.PI;function Zo(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Kn[i&255]+Kn[i>>8&255]+Kn[i>>16&255]+Kn[i>>24&255]+"-"+Kn[t&255]+Kn[t>>8&255]+"-"+Kn[t>>16&15|64]+Kn[t>>24&255]+"-"+Kn[e&63|128]+Kn[e>>8&255]+"-"+Kn[e>>16&255]+Kn[e>>24&255]+Kn[n&255]+Kn[n>>8&255]+Kn[n>>16&255]+Kn[n>>24&255]).toLowerCase()}function Ne(i,t,e){return Math.max(t,Math.min(e,i))}function op(i,t){return(i%t+t)%t}function Pc(i,t,e){return(1-e)*i+e*t}function jl(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Oh(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function ap(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Oh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function lp(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Oh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var fe=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Ne(this.x,t.x,e.x),this.y=Ne(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Ne(this.x,t,e),this.y=Ne(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ne(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Ne(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},ii=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],p=n[s+3],d=r[o+0],u=r[o+1],g=r[o+2],x=r[o+3];if(p!==x||l!==d||c!==u||h!==g){let f=l*d+c*u+h*g+p*x;f<0&&(d=-d,u=-u,g=-g,x=-x,f=-f);let m=1-a;if(f<.9995){let v=Math.acos(f),T=Math.sin(v);m=Math.sin(m*v)/T,a=Math.sin(a*v)/T,l=l*m+d*a,c=c*m+u*a,h=h*m+g*a,p=p*m+x*a}else{l=l*m+d*a,c=c*m+u*a,h=h*m+g*a,p=p*m+x*a;let v=1/Math.sqrt(l*l+c*c+h*h+p*p);l*=v,c*=v,h*=v,p*=v}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=p}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],p=r[o],d=r[o+1],u=r[o+2],g=r[o+3];return t[e]=a*g+h*p+l*u-c*d,t[e+1]=l*g+h*d+c*p-a*u,t[e+2]=c*g+h*u+a*d-l*p,t[e+3]=h*g-a*p-l*d-c*u,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),p=a(r/2),d=l(n/2),u=l(s/2),g=l(r/2);switch(o){case"XYZ":this._x=d*h*p+c*u*g,this._y=c*u*p-d*h*g,this._z=c*h*g+d*u*p,this._w=c*h*p-d*u*g;break;case"YXZ":this._x=d*h*p+c*u*g,this._y=c*u*p-d*h*g,this._z=c*h*g-d*u*p,this._w=c*h*p+d*u*g;break;case"ZXY":this._x=d*h*p-c*u*g,this._y=c*u*p+d*h*g,this._z=c*h*g+d*u*p,this._w=c*h*p-d*u*g;break;case"ZYX":this._x=d*h*p-c*u*g,this._y=c*u*p+d*h*g,this._z=c*h*g-d*u*p,this._w=c*h*p+d*u*g;break;case"YZX":this._x=d*h*p+c*u*g,this._y=c*u*p+d*h*g,this._z=c*h*g-d*u*p,this._w=c*h*p-d*u*g;break;case"XZY":this._x=d*h*p-c*u*g,this._y=c*u*p-d*h*g,this._z=c*h*g+d*u*p,this._w=c*h*p+d*u*g;break;default:ge("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],p=e[10],d=n+a+p;if(d>0){let u=.5/Math.sqrt(d+1);this._w=.25/u,this._x=(h-l)*u,this._y=(r-c)*u,this._z=(o-s)*u}else if(n>a&&n>p){let u=2*Math.sqrt(1+n-a-p);this._w=(h-l)/u,this._x=.25*u,this._y=(s+o)/u,this._z=(r+c)/u}else if(a>p){let u=2*Math.sqrt(1+a-n-p);this._w=(r-c)/u,this._x=(s+o)/u,this._y=.25*u,this._z=(l+h)/u}else{let u=2*Math.sqrt(1+p-n-a);this._w=(o-s)/u,this._x=(r+c)/u,this._y=(l+h)/u,this._z=.25*u}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Ne(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let l=1-e;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},k=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Mu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Mu.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*n),h=2*(a*e-r*s),p=2*(r*n-o*e);return this.x=e+l*c+o*p-a*h,this.y=n+l*h+a*c-r*p,this.z=s+l*p+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Ne(this.x,t.x,e.x),this.y=Ne(this.y,t.y,e.y),this.z=Ne(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Ne(this.x,t,e),this.y=Ne(this.y,t,e),this.z=Ne(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ne(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Lc.copy(this).projectOnVector(t),this.sub(Lc)}reflect(t){return this.sub(Lc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Ne(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Lc=new k,Mu=new ii,Se=class{static{this.prototype.isMatrix3=!0}constructor(t,e,n,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c)}set(t,e,n,s,r,o,a,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],p=n[7],d=n[2],u=n[5],g=n[8],x=s[0],f=s[3],m=s[6],v=s[1],T=s[4],b=s[7],A=s[2],M=s[5],_=s[8];return r[0]=o*x+a*v+l*A,r[3]=o*f+a*T+l*M,r[6]=o*m+a*b+l*_,r[1]=c*x+h*v+p*A,r[4]=c*f+h*T+p*M,r[7]=c*m+h*b+p*_,r[2]=d*x+u*v+g*A,r[5]=d*f+u*T+g*M,r[8]=d*m+u*b+g*_,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],p=h*o-a*c,d=a*l-h*r,u=c*r-o*l,g=e*p+n*d+s*u;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return t[0]=p*x,t[1]=(s*c-h*n)*x,t[2]=(a*n-s*o)*x,t[3]=d*x,t[4]=(h*e-s*l)*x,t[5]=(s*r-a*e)*x,t[6]=u*x,t[7]=(n*l-c*e)*x,t[8]=(o*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return es("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Dc.makeScale(t,e)),this}rotate(t){return es("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Dc.makeRotation(-t)),this}translate(t,e){return es("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Dc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Dc=new Se,Su=new Se().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),bu=new Se().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function cp(){let i={enabled:!0,workingColorSpace:go,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===an&&(s.r=bs(s.r),s.g=bs(s.g),s.b=bs(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===an&&(s.r=Dr(s.r),s.g=Dr(s.g),s.b=Dr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Rs?_o:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[go]:{primaries:t,whitePoint:n,transfer:_o,toXYZ:Su,fromXYZ:bu,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:zn},outputColorSpaceConfig:{drawingBufferColorSpace:zn}},[zn]:{primaries:t,whitePoint:n,transfer:an,toXYZ:Su,fromXYZ:bu,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:zn}}}),i}var Ge=cp();function bs(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Dr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var vr,Za=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{vr===void 0&&(vr=xo("canvas")),vr.width=t.width,vr.height=t.height;let s=vr.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=vr}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=xo("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=bs(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(bs(e[n]/255)*255):e[n]=bs(e[n]);return{data:e,width:t.width,height:t.height}}else return ge("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},hp=0,Or=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:hp++}),this.uuid=Zo(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Nc(s[o].image)):r.push(Nc(s[o]))}else r=Nc(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Nc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Za.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(ge("Texture: Unable to serialize Texture."),{})}var up=0,Uc=new k,Xn=class i extends is{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=ts,s=ts,r=Wn,o=as,a=wi,l=di,c=i.DEFAULT_ANISOTROPY,h=Rs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:up++}),this.uuid=Zo(),this.name="",this.source=new Or(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new fe(0,0),this.repeat=new fe(1,1),this.center=new fe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Se,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Uc).x}get height(){return this.source.getSize(Uc).y}get depth(){return this.source.getSize(Uc).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){ge(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){ge(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==wh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Os:t.x=t.x-Math.floor(t.x);break;case ts:t.x=t.x<0?0:1;break;case Xa:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Os:t.y=t.y-Math.floor(t.y);break;case ts:t.y=t.y<0?0:1;break;case Xa:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Xn.DEFAULT_IMAGE=null;Xn.DEFAULT_MAPPING=wh;Xn.DEFAULT_ANISOTROPY=1;var xn=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=Ne(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],p=l[8],d=l[1],u=l[5],g=l[9],x=l[2],f=l[6],m=l[10];if(Math.abs(h-d)<.01&&Math.abs(p-x)<.01&&Math.abs(g-f)<.01){if(Math.abs(h+d)<.1&&Math.abs(p+x)<.1&&Math.abs(g+f)<.1&&Math.abs(c+u+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let T=(c+1)/2,b=(u+1)/2,A=(m+1)/2,M=(h+d)/4,_=(p+x)/4,y=(g+f)/4;return T>b&&T>A?T<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(T),s=M/n,r=_/n):b>A?b<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),n=M/s,r=y/s):A<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),n=_/r,s=y/r),this.set(n,s,r,e),this}let v=Math.sqrt((f-g)*(f-g)+(p-x)*(p-x)+(d-h)*(d-h));return Math.abs(v)<.001&&(v=1),this.x=(f-g)/v,this.y=(p-x)/v,this.z=(d-h)/v,this.w=Math.acos((c+u+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Ne(this.x,t.x,e.x),this.y=Ne(this.y,t.y,e.y),this.z=Ne(this.z,t.z,e.z),this.w=Ne(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Ne(this.x,t,e),this.y=Ne(this.y,t,e),this.z=Ne(this.z,t,e),this.w=Ne(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ne(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},$a=class extends is{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Wn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new xn(0,0,t,e),this.scissorTest=!1,this.viewport=new xn(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Xn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Wn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,o=this.textures.length;r<o;r++){let a=this.textures[r],l=a.images?a.images[0]:a.image;l.width=t,l.height=e,l.depth=n,a.isData3DTexture!==!0&&(a.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Or(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},yi=class extends $a{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},vo=class extends Xn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Tn,this.minFilter=Tn,this.wrapR=ts,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ka=class extends Xn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Tn,this.minFilter=Tn,this.wrapR=ts,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var je=class i{static{this.prototype.isMatrix4=!0}constructor(t,e,n,s,r,o,a,l,c,h,p,d,u,g,x,f){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c,h,p,d,u,g,x,f)}set(t,e,n,s,r,o,a,l,c,h,p,d,u,g,x,f){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=s,m[1]=r,m[5]=o,m[9]=a,m[13]=l,m[2]=c,m[6]=h,m[10]=p,m[14]=d,m[3]=u,m[7]=g,m[11]=x,m[15]=f,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/yr.setFromMatrixColumn(t,0).length(),r=1/yr.setFromMatrixColumn(t,1).length(),o=1/yr.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),p=Math.sin(r);if(t.order==="XYZ"){let d=o*h,u=o*p,g=a*h,x=a*p;e[0]=l*h,e[4]=-l*p,e[8]=c,e[1]=u+g*c,e[5]=d-x*c,e[9]=-a*l,e[2]=x-d*c,e[6]=g+u*c,e[10]=o*l}else if(t.order==="YXZ"){let d=l*h,u=l*p,g=c*h,x=c*p;e[0]=d+x*a,e[4]=g*a-u,e[8]=o*c,e[1]=o*p,e[5]=o*h,e[9]=-a,e[2]=u*a-g,e[6]=x+d*a,e[10]=o*l}else if(t.order==="ZXY"){let d=l*h,u=l*p,g=c*h,x=c*p;e[0]=d-x*a,e[4]=-o*p,e[8]=g+u*a,e[1]=u+g*a,e[5]=o*h,e[9]=x-d*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let d=o*h,u=o*p,g=a*h,x=a*p;e[0]=l*h,e[4]=g*c-u,e[8]=d*c+x,e[1]=l*p,e[5]=x*c+d,e[9]=u*c-g,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let d=o*l,u=o*c,g=a*l,x=a*c;e[0]=l*h,e[4]=x-d*p,e[8]=g*p+u,e[1]=p,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=u*p+g,e[10]=d-x*p}else if(t.order==="XZY"){let d=o*l,u=o*c,g=a*l,x=a*c;e[0]=l*h,e[4]=-p,e[8]=c*h,e[1]=d*p+x,e[5]=o*h,e[9]=u*p-g,e[2]=g*p-u,e[6]=a*h,e[10]=x*p+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(dp,t,fp)}lookAt(t,e,n){let s=this.elements;return _i.subVectors(t,e),_i.lengthSq()===0&&(_i.z=1),_i.normalize(),Ds.crossVectors(n,_i),Ds.lengthSq()===0&&(Math.abs(n.z)===1?_i.x+=1e-4:_i.z+=1e-4,_i.normalize(),Ds.crossVectors(n,_i)),Ds.normalize(),la.crossVectors(_i,Ds),s[0]=Ds.x,s[4]=la.x,s[8]=_i.x,s[1]=Ds.y,s[5]=la.y,s[9]=_i.y,s[2]=Ds.z,s[6]=la.z,s[10]=_i.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],p=n[5],d=n[9],u=n[13],g=n[2],x=n[6],f=n[10],m=n[14],v=n[3],T=n[7],b=n[11],A=n[15],M=s[0],_=s[4],y=s[8],I=s[12],E=s[1],U=s[5],B=s[9],F=s[13],G=s[2],H=s[6],Q=s[10],V=s[14],j=s[3],Y=s[7],lt=s[11],Pt=s[15];return r[0]=o*M+a*E+l*G+c*j,r[4]=o*_+a*U+l*H+c*Y,r[8]=o*y+a*B+l*Q+c*lt,r[12]=o*I+a*F+l*V+c*Pt,r[1]=h*M+p*E+d*G+u*j,r[5]=h*_+p*U+d*H+u*Y,r[9]=h*y+p*B+d*Q+u*lt,r[13]=h*I+p*F+d*V+u*Pt,r[2]=g*M+x*E+f*G+m*j,r[6]=g*_+x*U+f*H+m*Y,r[10]=g*y+x*B+f*Q+m*lt,r[14]=g*I+x*F+f*V+m*Pt,r[3]=v*M+T*E+b*G+A*j,r[7]=v*_+T*U+b*H+A*Y,r[11]=v*y+T*B+b*Q+A*lt,r[15]=v*I+T*F+b*V+A*Pt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],p=t[6],d=t[10],u=t[14],g=t[3],x=t[7],f=t[11],m=t[15],v=l*u-c*d,T=a*u-c*p,b=a*d-l*p,A=o*u-c*h,M=o*d-l*h,_=o*p-a*h;return e*(x*v-f*T+m*b)-n*(g*v-f*A+m*M)+s*(g*T-x*A+m*_)-r*(g*b-x*M+f*_)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],o=t[5],a=t[9],l=t[2],c=t[6],h=t[10];return e*(o*h-a*c)-n*(r*h-a*l)+s*(r*c-o*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],p=t[9],d=t[10],u=t[11],g=t[12],x=t[13],f=t[14],m=t[15],v=e*a-n*o,T=e*l-s*o,b=e*c-r*o,A=n*l-s*a,M=n*c-r*a,_=s*c-r*l,y=h*x-p*g,I=h*f-d*g,E=h*m-u*g,U=p*f-d*x,B=p*m-u*x,F=d*m-u*f,G=v*F-T*B+b*U+A*E-M*I+_*y;if(G===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let H=1/G;return t[0]=(a*F-l*B+c*U)*H,t[1]=(s*B-n*F-r*U)*H,t[2]=(x*_-f*M+m*A)*H,t[3]=(d*M-p*_-u*A)*H,t[4]=(l*E-o*F-c*I)*H,t[5]=(e*F-s*E+r*I)*H,t[6]=(f*b-g*_-m*T)*H,t[7]=(h*_-d*b+u*T)*H,t[8]=(o*B-a*E+c*y)*H,t[9]=(n*E-e*B-r*y)*H,t[10]=(g*M-x*b+m*v)*H,t[11]=(p*b-h*M-u*v)*H,t[12]=(a*I-o*U-l*y)*H,t[13]=(e*U-n*I+s*y)*H,t[14]=(x*T-g*A-f*v)*H,t[15]=(h*A-p*T+d*v)*H,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,p=a+a,d=r*c,u=r*h,g=r*p,x=o*h,f=o*p,m=a*p,v=l*c,T=l*h,b=l*p,A=n.x,M=n.y,_=n.z;return s[0]=(1-(x+m))*A,s[1]=(u+b)*A,s[2]=(g-T)*A,s[3]=0,s[4]=(u-b)*M,s[5]=(1-(d+m))*M,s[6]=(f+v)*M,s[7]=0,s[8]=(g+T)*_,s[9]=(f-v)*_,s[10]=(1-(d+x))*_,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let o=yr.set(s[0],s[1],s[2]).length(),a=yr.set(s[4],s[5],s[6]).length(),l=yr.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Li.copy(this);let c=1/o,h=1/a,p=1/l;return Li.elements[0]*=c,Li.elements[1]*=c,Li.elements[2]*=c,Li.elements[4]*=h,Li.elements[5]*=h,Li.elements[6]*=h,Li.elements[8]*=p,Li.elements[9]*=p,Li.elements[10]*=p,e.setFromRotationMatrix(Li),n.x=o,n.y=a,n.z=l,this}makePerspective(t,e,n,s,r,o,a=Ri,l=!1){let c=this.elements,h=2*r/(e-t),p=2*r/(n-s),d=(e+t)/(e-t),u=(n+s)/(n-s),g,x;if(l)g=r/(o-r),x=o*r/(o-r);else if(a===Ri)g=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===Ur)g=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=p,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=Ri,l=!1){let c=this.elements,h=2/(e-t),p=2/(n-s),d=-(e+t)/(e-t),u=-(n+s)/(n-s),g,x;if(l)g=1/(o-r),x=o/(o-r);else if(a===Ri)g=-2/(o-r),x=-(o+r)/(o-r);else if(a===Ur)g=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=p,c[9]=0,c[13]=u,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},yr=new k,Li=new je,dp=new k(0,0,0),fp=new k(1,1,1),Ds=new k,la=new k,_i=new k,wu=new je,Au=new ii,Oi=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],p=s[2],d=s[6],u=s[10];switch(e){case"XYZ":this._y=Math.asin(Ne(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,u),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ne(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,u),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-p,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ne(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-p,u),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Ne(p,-1,1)),Math.abs(p)<.9999999?(this._x=Math.atan2(d,u),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Ne(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-p,r)):(this._x=0,this._y=Math.atan2(a,u));break;case"XZY":this._z=Math.asin(-Ne(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,u),this._y=0);break;default:ge("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return wu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(wu,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Au.setFromEuler(this),this.setFromQuaternion(Au,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Oi.DEFAULT_ORDER="XYZ";var Br=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},pp=0,Tu=new k,Mr=new ii,xs=new je,ca=new k,lo=new k,mp=new k,gp=new ii,Eu=new k(1,0,0),Ru=new k(0,1,0),Cu=new k(0,0,1),Iu={type:"added"},_p={type:"removed"},Sr={type:"childadded",child:null},Fc={type:"childremoved",child:null},Oc=!0,Bc=!0,si=class i extends is{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:pp++}),this.uuid=Zo(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new k,e=new Oi,n=new ii,s=new k(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new je},normalMatrix:{value:new Se}}),this.matrix=new je,this.matrixWorld=new je,this.matrixAutoUpdate=Oc,this.matrixWorldAutoUpdate=Bc,this.matrixWorldNeedsUpdate=!1,this.layers=new Br,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Mr.setFromAxisAngle(t,e),this.quaternion.multiply(Mr),this}rotateOnWorldAxis(t,e){return Mr.setFromAxisAngle(t,e),this.quaternion.premultiply(Mr),this}rotateX(t){return this.rotateOnAxis(Eu,t)}rotateY(t){return this.rotateOnAxis(Ru,t)}rotateZ(t){return this.rotateOnAxis(Cu,t)}translateOnAxis(t,e){return Tu.copy(t).applyQuaternion(this.quaternion),this.position.add(Tu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Eu,t)}translateY(t){return this.translateOnAxis(Ru,t)}translateZ(t){return this.translateOnAxis(Cu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(xs.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?ca.copy(t):ca.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),lo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?xs.lookAt(lo,ca,this.up):xs.lookAt(ca,lo,this.up),this.quaternion.setFromRotationMatrix(xs),s&&(xs.extractRotation(s.matrixWorld),Mr.setFromRotationMatrix(xs),this.quaternion.premultiply(Mr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(pe("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Iu),Sr.child=t,this.dispatchEvent(Sr),Sr.child=null):pe("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(_p),Fc.child=t,this.dispatchEvent(Fc),Fc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),xs.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),xs.multiply(t.parent.matrixWorld)),t.applyMatrix4(xs),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Iu),Sr.child=t,this.dispatchEvent(Sr),Sr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(lo,t,mp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(lo,gp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let p=l[c];r(t.shapes,p)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),p=o(t.shapes),d=o(t.skeletons),u=o(t.animations),g=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),p.length>0&&(n.shapes=p),d.length>0&&(n.skeletons=d),u.length>0&&(n.animations=u),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return es('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Oc}static set DEFAULT_MATRIX_AUTO_UPDATE(t){es('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Oc=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return es('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Bc}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){es('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Bc=t}};si.DEFAULT_UP=new k(0,1,0);var Ke=class extends si{constructor(){super(),this.isGroup=!0,this.type="Group"}},xp={type:"move"},zr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ke,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ke,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new k,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new k),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ke,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new k,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new k,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let x of t.hand.values()){let f=e.getJointPose(x,n),m=this._getHandJoint(c,x);f!==null&&(m.matrix.fromArray(f.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=f.radius),m.visible=f!==null}let h=c.joints["index-finger-tip"],p=c.joints["thumb-tip"],d=h.position.distanceTo(p.position),u=.02,g=.005;c.inputState.pinching&&d>u+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=u-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(xp)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Ke;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Od={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Di={h:0,s:0,l:0},Ks={h:0,s:0,l:0};function zc(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var oe=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=zn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Ge.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=Ge.workingColorSpace){return this.r=t,this.g=e,this.b=n,Ge.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=Ge.workingColorSpace){if(t=op(t,1),e=Ne(e,0,1),n=Ne(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=zc(o,r,t+1/3),this.g=zc(o,r,t),this.b=zc(o,r,t-1/3)}return Ge.colorSpaceToWorking(this,s),this}setStyle(t,e=zn){function n(r){r!==void 0&&parseFloat(r)<1&&ge("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:ge("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);ge("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=zn){let n=Od[t.toLowerCase()];return n!==void 0?this.setHex(n,e):ge("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=bs(t.r),this.g=bs(t.g),this.b=bs(t.b),this}copyLinearToSRGB(t){return this.r=Dr(t.r),this.g=Dr(t.g),this.b=Dr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=zn){return Ge.workingToColorSpace(Jn.copy(this),t),Math.round(Ne(Jn.r*255,0,255))*65536+Math.round(Ne(Jn.g*255,0,255))*256+Math.round(Ne(Jn.b*255,0,255))}getHexString(t=zn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Ge.workingColorSpace){Ge.workingToColorSpace(Jn.copy(this),e);let n=Jn.r,s=Jn.g,r=Jn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let p=o-a;switch(c=h<=.5?p/(o+a):p/(2-o-a),o){case n:l=(s-r)/p+(s<r?6:0);break;case s:l=(r-n)/p+2;break;case r:l=(n-s)/p+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Ge.workingColorSpace){return Ge.workingToColorSpace(Jn.copy(this),e),t.r=Jn.r,t.g=Jn.g,t.b=Jn.b,t}getStyle(t=zn){Ge.workingToColorSpace(Jn.copy(this),t);let e=Jn.r,n=Jn.g,s=Jn.b;return t!==zn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Di),this.setHSL(Di.h+t,Di.s+e,Di.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Di),t.getHSL(Ks),Di.s===0&&(Di.h=Ks.h),Ks.s===0&&(Ks.h=Di.h);let n=Pc(Di.h,Ks.h,e),s=Pc(Di.s,Ks.s,e),r=Pc(Di.l,Ks.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Jn=new oe;oe.NAMES=Od;var yo=class extends si{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Oi,this.environmentIntensity=1,this.environmentRotation=new Oi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Ni=new k,vs=new k,kc=new k,ys=new k,br=new k,wr=new k,Pu=new k,Gc=new k,Vc=new k,Hc=new k,Wc=new xn,Xc=new xn,qc=new xn,Mo=class i{constructor(t=new k,e=new k,n=new k){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Ni.subVectors(t,e),s.cross(Ni);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Ni.subVectors(s,e),vs.subVectors(n,e),kc.subVectors(t,e);let o=Ni.dot(Ni),a=Ni.dot(vs),l=Ni.dot(kc),c=vs.dot(vs),h=vs.dot(kc),p=o*c-a*a;if(p===0)return r.set(0,0,0),null;let d=1/p,u=(c*l-a*h)*d,g=(o*h-a*l)*d;return r.set(1-u-g,g,u)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,ys)===null?!1:ys.x>=0&&ys.y>=0&&ys.x+ys.y<=1}static getInterpolation(t,e,n,s,r,o,a,l){return this.getBarycoord(t,e,n,s,ys)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,ys.x),l.addScaledVector(o,ys.y),l.addScaledVector(a,ys.z),l)}static getInterpolatedAttribute(t,e,n,s,r,o){return Wc.setScalar(0),Xc.setScalar(0),qc.setScalar(0),Wc.fromBufferAttribute(t,e),Xc.fromBufferAttribute(t,n),qc.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(Wc,r.x),o.addScaledVector(Xc,r.y),o.addScaledVector(qc,r.z),o}static isFrontFacing(t,e,n,s){return Ni.subVectors(n,e),vs.subVectors(t,e),Ni.cross(vs).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Ni.subVectors(this.c,this.b),vs.subVectors(this.a,this.b),Ni.cross(vs).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;br.subVectors(s,n),wr.subVectors(r,n),Gc.subVectors(t,n);let l=br.dot(Gc),c=wr.dot(Gc);if(l<=0&&c<=0)return e.copy(n);Vc.subVectors(t,s);let h=br.dot(Vc),p=wr.dot(Vc);if(h>=0&&p<=h)return e.copy(s);let d=l*p-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),e.copy(n).addScaledVector(br,o);Hc.subVectors(t,r);let u=br.dot(Hc),g=wr.dot(Hc);if(g>=0&&u<=g)return e.copy(r);let x=u*c-l*g;if(x<=0&&c>=0&&g<=0)return a=c/(c-g),e.copy(n).addScaledVector(wr,a);let f=h*g-u*p;if(f<=0&&p-h>=0&&u-g>=0)return Pu.subVectors(r,s),a=(p-h)/(p-h+(u-g)),e.copy(s).addScaledVector(Pu,a);let m=1/(f+x+d);return o=x*m,a=d*m,e.copy(n).addScaledVector(br,o).addScaledVector(wr,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},ss=class{constructor(t=new k(1/0,1/0,1/0),e=new k(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Ui.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Ui.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Ui.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Ui):Ui.fromBufferAttribute(r,o),Ui.applyMatrix4(t.matrixWorld),this.expandByPoint(Ui);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ha.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ha.copy(n.boundingBox)),ha.applyMatrix4(t.matrixWorld),this.union(ha)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,Ui),Ui.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(co),ua.subVectors(this.max,co),Ar.subVectors(t.a,co),Tr.subVectors(t.b,co),Er.subVectors(t.c,co),!Yc(vp,Ar,Tr,Er,ua)))return!1;Ns.subVectors(Tr,Ar),Us.subVectors(Er,Tr),Js.subVectors(Ar,Er);let e=[0,-Ns.z,Ns.y,0,-Us.z,Us.y,0,-Js.z,Js.y,Ns.z,0,-Ns.x,Us.z,0,-Us.x,Js.z,0,-Js.x,-Ns.y,Ns.x,0,-Us.y,Us.x,0,-Js.y,Js.x,0];return Yc(e,Ar,Tr,Er,ua)?(da.crossVectors(Ns,Us),e=[da.x,da.y,da.z],Yc(e,Ar,Tr,Er,ua)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Ui).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Ui).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Ms[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Ms[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Ms[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Ms[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Ms[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Ms[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Ms[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Ms[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Ms),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Ms=[new k,new k,new k,new k,new k,new k,new k,new k],Ui=new k,ha=new ss,Ar=new k,Tr=new k,Er=new k,Ns=new k,Us=new k,Js=new k,co=new k,ua=new k,da=new k,Qs=new k,vp=[1,0,0,0,1,0,0,0,1];function Yc(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Qs.fromArray(i,r);let a=s.x*Math.abs(Qs.x)+s.y*Math.abs(Qs.y)+s.z*Math.abs(Qs.z),l=t.dot(Qs),c=e.dot(Qs),h=n.dot(Qs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var Un=new k,fa=new fe,yp=0,vi=class extends is{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:yp++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Ld,this.updateRanges=[],this.gpuType=oi,this.version=0,this._normalizationScale=t!==void 0?Oh(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)fa.fromBufferAttribute(this,e),fa.applyMatrix3(t),this.setXY(e,fa.x,fa.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Un.fromBufferAttribute(this,e),Un.applyMatrix3(t),this.setXYZ(e,Un.x,Un.y,Un.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Un.fromBufferAttribute(this,e),Un.applyMatrix4(t),this.setXYZ(e,Un.x,Un.y,Un.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Un.fromBufferAttribute(this,e),Un.applyNormalMatrix(t),this.setXYZ(e,Un.x,Un.y,Un.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Un.fromBufferAttribute(this,e),Un.transformDirection(t),this.setXYZ(e,Un.x,Un.y,Un.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):ap(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):lp(t,this.array)}};var er=class extends vi{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var nr=class extends vi{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Kt=class extends vi{constructor(t,e,n){super(new Float32Array(t),e,n)}},Mp=new ss,ho=new k,Zc=new k,ws=class{constructor(t=new k,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Mp.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ho.subVectors(t,this.center);let e=ho.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(ho,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Zc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ho.copy(t.center).add(Zc)),this.expandByPoint(ho.copy(t.center).sub(Zc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Sp=0,Ei=new je,$c=new si,Rr=new k,xi=new ss,uo=new ss,Qi=new k,pa=new k,ma=new k,hn=class i extends is{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Sp++}),this.uuid=Zo(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(ip(t)?nr:er)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Se().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Ei.makeRotationFromQuaternion(t),this.applyMatrix4(Ei),this}rotateX(t){return Ei.makeRotationX(t),this.applyMatrix4(Ei),this}rotateY(t){return Ei.makeRotationY(t),this.applyMatrix4(Ei),this}rotateZ(t){return Ei.makeRotationZ(t),this.applyMatrix4(Ei),this}translate(t,e,n){return Ei.makeTranslation(t,e,n),this.applyMatrix4(Ei),this}scale(t,e,n){return Ei.makeScale(t,e,n),this.applyMatrix4(Ei),this}lookAt(t){return $c.lookAt(t),$c.updateMatrix(),this.applyMatrix4($c.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Rr).negate(),this.translate(Rr.x,Rr.y,Rr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Kt(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&ge("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ss);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){pe("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new k(-1/0,-1/0,-1/0),new k(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];xi.setFromBufferAttribute(r),this.morphTargetsRelative?(pa.addVectors(this.boundingBox.min,xi.min),ma.addVectors(this.boundingBox.max,xi.max),this.boundingBox.expandByPoint(pa),this.boundingBox.expandByPoint(ma)):(this.boundingBox.expandByPoint(xi.min),this.boundingBox.expandByPoint(xi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&pe('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ws);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){pe("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new k,1/0);return}if(t){let n=this.boundingSphere.center;if(xi.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];uo.setFromBufferAttribute(a),this.morphTargetsRelative?(pa.addVectors(xi.min,uo.min),ma.addVectors(xi.max,uo.max),xi.expandByPoint(pa),xi.expandByPoint(ma)):(xi.expandByPoint(uo.min),xi.expandByPoint(uo.max))}xi.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)Qi.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Qi));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Qi.fromBufferAttribute(a,c),l&&(Rr.fromBufferAttribute(t,c),Qi.add(Rr)),s=Math.max(s,n.distanceToSquared(Qi))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&pe('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){pe("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new vi(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(n.count);for(let I=0;I<n.count;I++)a[I]=new k,l[I]=new k;let h=new k,p=new k,d=new k,u=new fe,g=new fe,x=new fe,f=new k,m=new k;function v(I,E,U){c[I]=c[E]=c[U]=1,h.fromBufferAttribute(n,I),p.fromBufferAttribute(n,E),d.fromBufferAttribute(n,U),u.fromBufferAttribute(r,I),g.fromBufferAttribute(r,E),x.fromBufferAttribute(r,U),p.sub(h),d.sub(h),g.sub(u),x.sub(u);let B=1/(g.x*x.y-x.x*g.y);isFinite(B)&&(f.copy(p).multiplyScalar(x.y).addScaledVector(d,-g.y).multiplyScalar(B),m.copy(d).multiplyScalar(g.x).addScaledVector(p,-x.x).multiplyScalar(B),a[I].add(f),a[E].add(f),a[U].add(f),l[I].add(m),l[E].add(m),l[U].add(m))}let T=this.groups;T.length===0&&(T=[{start:0,count:t.count}]);for(let I=0,E=T.length;I<E;++I){let U=T[I],B=U.start,F=U.count;for(let G=B,H=Math.min(t.count,B+F);G<H;G+=3)v(t.getX(G+0),t.getX(G+1),t.getX(G+2))}let b=new k,A=new k,M=new k,_=new k;function y(I){M.fromBufferAttribute(s,I),_.copy(M);let E=a[I];b.copy(E),b.sub(M.multiplyScalar(M.dot(E))).normalize(),b.lengthSq()===0&&(Math.abs(_.x)<.9?b.set(1,0,0):b.set(0,1,0),b.crossVectors(_,b).normalize()),A.crossVectors(_,E);let B=A.dot(l[I])<0?-1:1;o.setXYZW(I,b.x,b.y,b.z,B)}for(let I=0,E=n.count;I<E;++I)c[I]&&y(I);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new vi(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,u=n.count;d<u;d++)n.setXYZ(d,0,0,0);let s=new k,r=new k,o=new k,a=new k,l=new k,c=new k,h=new k,p=new k;if(t)for(let d=0,u=t.count;d<u;d+=3){let g=t.getX(d+0),x=t.getX(d+1),f=t.getX(d+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,f),h.subVectors(o,r),p.subVectors(s,r),h.cross(p),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,f),a.add(h),l.add(h),c.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(f,c.x,c.y,c.z)}else for(let d=0,u=e.count;d<u;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),h.subVectors(o,r),p.subVectors(s,r),h.cross(p),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Qi.fromBufferAttribute(t,e),Qi.normalize(),t.setXYZ(e,Qi.x,Qi.y,Qi.z)}toNonIndexed(){function t(a,l){let c=a.array,h=a.itemSize,p=a.normalized,d=new c.constructor(l.length*h),u=0,g=0;for(let x=0,f=l.length;x<f;x++){a.isInterleavedBufferAttribute?u=l[x]*a.data.stride+a.offset:u=l[x]*h;for(let m=0;m<h;m++)d[g++]=c[u++]}return new vi(d,h,p)}if(this.index===null)return ge("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=t(l,n);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,p=c.length;h<p;h++){let d=c[h],u=t(d,n);l.push(u)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let p=0,d=c.length;p<d;p++){let u=c[p];h.push(u.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],p=r[c];for(let d=0,u=p.length;d<u;d++)h.push(p[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,h=o.length;c<h;c++){let p=o[c];this.addGroup(p.start,p.count,p.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Kc=new k,bp=new k,wp=new Se,Fi=class{constructor(t=new k(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Kc.subVectors(n,e).cross(bp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(Kc),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(s,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||wp.getNormalMatrix(t),s=this.coplanarPoint(Kc).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Ap=0,As=class extends is{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ap++}),this.uuid=Zo(),this.name="",this.type="Material",this.blending=Yr,this.side=Hs,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=gh,this.blendDst=_h,this.blendEquation=ar,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new oe(0,0,0),this.blendAlpha=0,this.depthFunc=Nr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Td,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Oa,this.stencilZFail=Oa,this.stencilZPass=Oa,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){ge(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){ge(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new oe().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Fi().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new fe().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new fe().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Ss=new k,Jc=new k,ga=new k,_a=new k,kr=class{constructor(t=new k,e=new k(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ss)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Ss.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ss.copy(this.origin).addScaledVector(this.direction,e),Ss.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Jc.copy(t).add(e).multiplyScalar(.5),ga.copy(e).sub(t).normalize(),_a.copy(this.origin).sub(Jc);let r=t.distanceTo(e)*.5,o=-this.direction.dot(ga),a=_a.dot(this.direction),l=-_a.dot(ga),c=_a.lengthSq(),h=Math.abs(1-o*o),p,d,u,g;if(h>0)if(p=o*l-a,d=o*a-l,g=r*h,p>=0)if(d>=-g)if(d<=g){let x=1/h;p*=x,d*=x,u=p*(p+o*d+2*a)+d*(o*p+d+2*l)+c}else d=r,p=Math.max(0,-(o*d+a)),u=-p*p+d*(d+2*l)+c;else d=-r,p=Math.max(0,-(o*d+a)),u=-p*p+d*(d+2*l)+c;else d<=-g?(p=Math.max(0,-(-o*r+a)),d=p>0?-r:Math.min(Math.max(-r,-l),r),u=-p*p+d*(d+2*l)+c):d<=g?(p=0,d=Math.min(Math.max(-r,-l),r),u=d*(d+2*l)+c):(p=Math.max(0,-(o*r+a)),d=p>0?r:Math.min(Math.max(-r,-l),r),u=-p*p+d*(d+2*l)+c);else d=o>0?-r:r,p=Math.max(0,-(o*d+a)),u=-p*p+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,p),s&&s.copy(Jc).addScaledVector(ga,d),u}intersectSphere(t,e){if(t.radius<0)return null;Ss.subVectors(t.center,this.origin);let n=Ss.dot(this.direction),s=Ss.dot(Ss)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,p=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,o=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,o=(t.min.y-d.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),p>=0?(a=(t.min.z-d.z)*p,l=(t.max.z-d.z)*p):(a=(t.max.z-d.z)*p,l=(t.min.z-d.z)*p),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Ss)!==null}intersectTriangle(t,e,n,s,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,p=t.x-o.x,d=t.y-o.y,u=t.z-o.z,g=e.x-o.x,x=e.y-o.y,f=e.z-o.z,m=n.x-o.x,v=n.y-o.y,T=n.z-o.z,b=Math.abs(l),A=Math.abs(c),M=Math.abs(h),_,y,I,E,U,B,F,G,H,Q,V,j;if(b>=A&&b>=M?(I=l,B=p,H=g,j=m,l>=0?(_=c,y=h,E=d,U=u,F=x,G=f,Q=v,V=T):(_=h,y=c,E=u,U=d,F=f,G=x,Q=T,V=v)):A>=M?(I=c,B=d,H=x,j=v,c>=0?(_=h,y=l,E=u,U=p,F=f,G=g,Q=T,V=m):(_=l,y=h,E=p,U=u,F=g,G=f,Q=m,V=T)):(I=h,B=u,H=f,j=T,h>=0?(_=l,y=c,E=p,U=d,F=g,G=x,Q=m,V=v):(_=c,y=l,E=d,U=p,F=x,G=g,Q=v,V=m)),I===0)return null;let Y=_/I,lt=y/I,Pt=1/I,Ht=E-Y*B,be=U-lt*B,rt=F-Y*H,Ft=G-lt*H,Zt=Q-Y*j,jt=V-lt*j,St=Zt*Ft-jt*rt,ye=Ht*jt-be*Zt,yn=rt*be-Ft*Ht;if(s){if(St<0||ye<0||yn<0)return null}else if((St<0||ye<0||yn<0)&&(St>0||ye>0||yn>0))return null;let se=St+ye+yn;if(se===0)return null;let He=Pt*(St*B+ye*H+yn*j);return(se>0?He<0:He>0)?null:this.at(He/se,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Mi=class extends As{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new oe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Oi,this.combine=fl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Lu=new je,js=new kr,xa=new ws,Du=new k,va=new k,ya=new k,Ma=new k,Nu=new k,Uu=new k,Fu=new k,Sa=new fe,ba=new fe,wa=new fe,Qc=new xn,Aa=new xn,Ou=new k,Ta=new k,_e=class extends si{constructor(t=new hn,e=new Mi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let s=this.geometry,r=s.attributes[t],o=s.morphAttributes[t],a=s.morphTargetsRelative;n.fromBufferAttribute(r,e);let l=this.morphTargetInfluences;if(o&&l){Aa.setScalar(0);for(let c=0,h=o.length;c<h;c++){let p=l[c];p!==0&&(Qc.fromBufferAttribute(o[c],e),a?Aa.addScaledVector(Qc,p):Aa.addScaledVector(Qc.sub(n),p))}n.add(Aa)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),xa.copy(n.boundingSphere),xa.applyMatrix4(r),js.copy(t.ray).recast(t.near),!(xa.containsPoint(js.origin)===!1&&(js.intersectSphere(xa,Du)===null||js.origin.distanceToSquared(Du)>(t.far-t.near)**2))&&(Lu.copy(r).invert(),js.copy(t.ray).applyMatrix4(Lu),!(n.boundingBox!==null&&js.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,js)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,p=r.attributes.normal,d=r.groups,u=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,x=d.length;g<x;g++){let f=d[g],m=o[f.materialIndex],v=Math.max(f.start,u.start),T=Math.min(a.count,Math.min(f.start+f.count,u.start+u.count));for(let b=v,A=T;b<A;b+=3){let M=a.getX(b),_=a.getX(b+1),y=a.getX(b+2);s=Ea(this,m,t,n,c,h,p,M,_,y),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=f.materialIndex,e.push(s))}}else{let g=Math.max(0,u.start),x=Math.min(a.count,u.start+u.count);for(let f=g,m=x;f<m;f+=3){let v=a.getX(f),T=a.getX(f+1),b=a.getX(f+2);s=Ea(this,o,t,n,c,h,p,v,T,b),s&&(s.faceIndex=Math.floor(f/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,x=d.length;g<x;g++){let f=d[g],m=o[f.materialIndex],v=Math.max(f.start,u.start),T=Math.min(l.count,Math.min(f.start+f.count,u.start+u.count));for(let b=v,A=T;b<A;b+=3){let M=b,_=b+1,y=b+2;s=Ea(this,m,t,n,c,h,p,M,_,y),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=f.materialIndex,e.push(s))}}else{let g=Math.max(0,u.start),x=Math.min(l.count,u.start+u.count);for(let f=g,m=x;f<m;f+=3){let v=f,T=f+1,b=f+2;s=Ea(this,o,t,n,c,h,p,v,T,b),s&&(s.faceIndex=Math.floor(f/3),e.push(s))}}}};function Tp(i,t,e,n,s,r,o,a){let l;if(t.side===ri?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,t.side===Hs,a),l===null)return null;Ta.copy(a),Ta.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Ta);return c<e.near||c>e.far?null:{distance:c,point:Ta.clone(),object:i}}function Ea(i,t,e,n,s,r,o,a,l,c){i.getVertexAttribute("position",a,va),i.getVertexAttribute("position",l,ya),i.getVertexAttribute("position",c,Ma);let h=Tp(i,t,e,n,va,ya,Ma,Ou);if(h){let p=new k;Mo.getBarycoord(Ou,va,ya,Ma,p),s&&(i.getVertexAttribute("uv",a,Sa),i.getVertexAttribute("uv",l,ba),i.getVertexAttribute("uv",c,wa),h.uv=new fe().addScaledVector(Sa,p.x).addScaledVector(ba,p.y).addScaledVector(wa,p.z)),r&&(i.getVertexAttribute("uv1",a,Sa),i.getVertexAttribute("uv1",l,ba),i.getVertexAttribute("uv1",c,wa),h.uv1=new fe().addScaledVector(Sa,p.x).addScaledVector(ba,p.y).addScaledVector(wa,p.z)),o&&(i.getVertexAttribute("normal",a,Nu),i.getVertexAttribute("normal",l,Uu),i.getVertexAttribute("normal",c,Fu),h.normal=new k().addScaledVector(Nu,p.x).addScaledVector(Uu,p.y).addScaledVector(Fu,p.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a,b:l,c,normal:new k,materialIndex:0};Mo.getNormal(va,ya,Ma,d.normal),h.face=d,h.barycoord=p}return h}var ir=class extends Xn{constructor(t=null,e=1,n=1,s,r,o,a,l,c=Tn,h=Tn,p,d){super(null,o,a,l,c,h,s,r,p,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Gr=class extends vi{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Cr=new je,Bu=new je,Ra=[],zu=new ss,Ep=new je,fo=new _e,po=new ws,So=class extends _e{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Gr(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Ep)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new ss),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Cr),zu.copy(t.boundingBox).applyMatrix4(Cr),this.boundingBox.union(zu)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ws),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Cr),po.copy(t.boundingSphere).applyMatrix4(Cr),this.boundingSphere.union(po)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(fo.geometry=this.geometry,fo.material=this.material,fo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),po.copy(this.boundingSphere),po.applyMatrix4(n),t.ray.intersectsSphere(po)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Cr),Bu.multiplyMatrices(n,Cr),fo.matrixWorld=Bu,fo.raycast(t,Ra);for(let o=0,a=Ra.length;o<a;o++){let l=Ra[o];l.instanceId=r,l.object=this,e.push(l)}Ra.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Gr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new ir(new Float32Array(s*this.count),s,this.count,xl,oi));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*t;return r[l]=a,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},tr=new ws,Rp=new fe(.5,.5),Ca=new k,Bs=class{constructor(t=new Fi,e=new Fi,n=new Fi,s=new Fi,r=new Fi,o=new Fi){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Ri,n=!1){let s=this.planes,r=t.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],p=r[5],d=r[6],u=r[7],g=r[8],x=r[9],f=r[10],m=r[11],v=r[12],T=r[13],b=r[14],A=r[15];if(s[0].setComponents(c-o,u-h,m-g,A-v).normalize(),s[1].setComponents(c+o,u+h,m+g,A+v).normalize(),s[2].setComponents(c+a,u+p,m+x,A+T).normalize(),s[3].setComponents(c-a,u-p,m-x,A-T).normalize(),n)s[4].setComponents(l,d,f,b).normalize(),s[5].setComponents(c-l,u-d,m-f,A-b).normalize();else if(s[4].setComponents(c-l,u-d,m-f,A-b).normalize(),e===Ri)s[5].setComponents(c+l,u+d,m+f,A+b).normalize();else if(e===Ur)s[5].setComponents(l,d,f,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),tr.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),tr.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(tr)}intersectsSprite(t){tr.center.set(0,0,0);let e=Rp.distanceTo(t.center);return tr.radius=.7071067811865476+e,tr.applyMatrix4(t.matrixWorld),this.intersectsSphere(tr)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Ca.x=s.normal.x>0?t.max.x:t.min.x,Ca.y=s.normal.y>0?t.max.y:t.min.y,Ca.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Ca)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},ku=new je,Ja=class i{constructor(){this.coordinateSystem=Ri,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];ku.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Bs),n[s].setFromProjectionMatrix(ku,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new Bs),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var sr=class extends As{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new oe(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Gu=new je,ah=new kr,Ia=new ws,Pa=new k,Vr=class extends si{constructor(t=new hn,e=new sr){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ia.copy(n.boundingSphere),Ia.applyMatrix4(s),Ia.radius+=r,t.ray.intersectsSphere(Ia)===!1)return;Gu.copy(s).invert(),ah.copy(t.ray).applyMatrix4(Gu);let a=r/s.getMaxScaleOnAxis(),l=a*a,c=n.index,p=n.attributes.position;if(c!==null){let d=Math.max(0,o.start),u=Math.min(c.count,o.start+o.count);for(let g=d,x=u;g<x;g++){let f=c.getX(g);Pa.fromBufferAttribute(p,f),Vu(Pa,f,l,s,t,e,this)}}else{let d=Math.max(0,o.start),u=Math.min(p.count,o.start+o.count);for(let g=d,x=u;g<x;g++)Pa.fromBufferAttribute(p,g),Vu(Pa,g,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Vu(i,t,e,n,s,r,o){let a=ah.distanceSqToPoint(i);if(a<e){let l=new k;ah.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var bo=class extends Xn{constructor(t=[],e=Es,n,s,r,o,a,l,c,h){super(t,e,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Bi=class extends Xn{constructor(t,e,n,s,r,o,a,l,c){super(t,e,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Ts=class extends Xn{constructor(t,e,n=Gi,s,r,o,a=Tn,l=Tn,c,h=ns,p=1){if(h!==ns&&h!==ls)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:p};super(d,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Or(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},wo=class extends Ts{constructor(t,e=Gi,n=Es,s,r,o=Tn,a=Tn,l,c=ns){let h={width:t,height:t,depth:1},p=[h,h,h,h,h,h];super(t,t,e,n,s,r,o,a,l,c),this.image=p,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Ao=class extends Xn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Si=class i extends hn{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],p=[],d=0,u=0;g("z","y","x",-1,-1,n,e,t,o,r,0),g("z","y","x",1,-1,n,e,-t,o,r,1),g("x","z","y",1,1,t,n,e,s,o,2),g("x","z","y",1,-1,t,n,-e,s,o,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Kt(c,3)),this.setAttribute("normal",new Kt(h,3)),this.setAttribute("uv",new Kt(p,2));function g(x,f,m,v,T,b,A,M,_,y,I){let E=b/_,U=A/y,B=b/2,F=A/2,G=M/2,H=_+1,Q=y+1,V=0,j=0,Y=new k;for(let lt=0;lt<Q;lt++){let Pt=lt*U-F;for(let Ht=0;Ht<H;Ht++){let be=Ht*E-B;Y[x]=be*v,Y[f]=Pt*T,Y[m]=G,c.push(Y.x,Y.y,Y.z),Y[x]=0,Y[f]=0,Y[m]=M>0?1:-1,h.push(Y.x,Y.y,Y.z),p.push(Ht/_),p.push(1-lt/y),V+=1}}for(let lt=0;lt<y;lt++)for(let Pt=0;Pt<_;Pt++){let Ht=d+Pt+H*lt,be=d+Pt+H*(lt+1),rt=d+(Pt+1)+H*(lt+1),Ft=d+(Pt+1)+H*lt;l.push(Ht,be,Ft),l.push(be,rt,Ft),j+=6}a.addGroup(u,j,I),u+=j,d+=V}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var zs=class i extends hn{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],o=[],a=[],l=[],c=new k,h=new fe;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let p=0,d=3;p<=e;p++,d+=3){let u=n+p/e*s;c.x=t*Math.cos(u),c.y=t*Math.sin(u),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[d]/t+1)/2,h.y=(o[d+1]/t+1)/2,l.push(h.x,h.y)}for(let p=1;p<=e;p++)r.push(p,p+1,0);this.setIndex(r),this.setAttribute("position",new Kt(o,3)),this.setAttribute("normal",new Kt(a,3)),this.setAttribute("uv",new Kt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}},qn=class i extends hn{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],p=[],d=[],u=[],g=0,x=[],f=n/2,m=0;v(),o===!1&&(t>0&&T(!0),e>0&&T(!1)),this.setIndex(h),this.setAttribute("position",new Kt(p,3)),this.setAttribute("normal",new Kt(d,3)),this.setAttribute("uv",new Kt(u,2));function v(){let b=new k,A=new k,M=0,_=(e-t)/n;for(let y=0;y<=r;y++){let I=[],E=y/r,U=E*(e-t)+t;for(let B=0;B<=s;B++){let F=B/s,G=F*l+a,H=Math.sin(G),Q=Math.cos(G);A.x=U*H,A.y=-E*n+f,A.z=U*Q,p.push(A.x,A.y,A.z),b.set(H,_,Q).normalize(),d.push(b.x,b.y,b.z),u.push(F,1-E),I.push(g++)}x.push(I)}for(let y=0;y<s;y++)for(let I=0;I<r;I++){let E=x[I][y],U=x[I+1][y],B=x[I+1][y+1],F=x[I][y+1];(t>0||I!==0)&&(h.push(E,U,F),M+=3),(e>0||I!==r-1)&&(h.push(U,B,F),M+=3)}c.addGroup(m,M,0),m+=M}function T(b){let A=g,M=new fe,_=new k,y=0,I=b===!0?t:e,E=b===!0?1:-1;for(let B=1;B<=s;B++)p.push(0,f*E,0),d.push(0,E,0),u.push(.5,.5),g++;let U=g;for(let B=0;B<=s;B++){let G=B/s*l+a,H=Math.cos(G),Q=Math.sin(G);_.x=I*Q,_.y=f*E,_.z=I*H,p.push(_.x,_.y,_.z),d.push(0,E,0),M.x=H*.5+.5,M.y=Q*.5*E+.5,u.push(M.x,M.y),g++}for(let B=0;B<s;B++){let F=A+B,G=U+B;b===!0?h.push(G,G+1,F):h.push(G+1,G,F),y+=3}c.addGroup(m,y,b===!0?1:2),m+=y}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Hr=class i extends qn{constructor(t=1,e=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},To=class i extends hn{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],o=[];a(s),c(n),h(),this.setAttribute("position",new Kt(r,3)),this.setAttribute("normal",new Kt(r.slice(),3)),this.setAttribute("uv",new Kt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(v){let T=new k,b=new k,A=new k;for(let M=0;M<e.length;M+=3)u(e[M+0],T),u(e[M+1],b),u(e[M+2],A),l(T,b,A,v)}function l(v,T,b,A){let M=A+1,_=[];for(let y=0;y<=M;y++){_[y]=[];let I=v.clone().lerp(b,y/M),E=T.clone().lerp(b,y/M),U=M-y;for(let B=0;B<=U;B++)B===0&&y===M?_[y][B]=I:_[y][B]=I.clone().lerp(E,B/U)}for(let y=0;y<M;y++)for(let I=0;I<2*(M-y)-1;I++){let E=Math.floor(I/2);I%2===0?(d(_[y][E+1]),d(_[y+1][E]),d(_[y][E])):(d(_[y][E+1]),d(_[y+1][E+1]),d(_[y+1][E]))}}function c(v){let T=new k;for(let b=0;b<r.length;b+=3)T.x=r[b+0],T.y=r[b+1],T.z=r[b+2],T.normalize().multiplyScalar(v),r[b+0]=T.x,r[b+1]=T.y,r[b+2]=T.z}function h(){let v=new k;for(let T=0;T<r.length;T+=3){v.x=r[T+0],v.y=r[T+1],v.z=r[T+2];let b=f(v)/2/Math.PI+.5,A=m(v)/Math.PI+.5;o.push(b,1-A)}g(),p()}function p(){for(let v=0;v<o.length;v+=6){let T=o[v+0],b=o[v+2],A=o[v+4],M=Math.max(T,b,A),_=Math.min(T,b,A);M>.9&&_<.1&&(T<.2&&(o[v+0]+=1),b<.2&&(o[v+2]+=1),A<.2&&(o[v+4]+=1))}}function d(v){r.push(v.x,v.y,v.z)}function u(v,T){let b=v*3;T.x=t[b+0],T.y=t[b+1],T.z=t[b+2]}function g(){let v=new k,T=new k,b=new k,A=new k,M=new fe,_=new fe,y=new fe;for(let I=0,E=0;I<r.length;I+=9,E+=6){v.set(r[I+0],r[I+1],r[I+2]),T.set(r[I+3],r[I+4],r[I+5]),b.set(r[I+6],r[I+7],r[I+8]),M.set(o[E+0],o[E+1]),_.set(o[E+2],o[E+3]),y.set(o[E+4],o[E+5]),A.copy(v).add(T).add(b).divideScalar(3);let U=f(A);x(M,E+0,v,U),x(_,E+2,T,U),x(y,E+4,b,U)}}function x(v,T,b,A){A<0&&v.x===1&&(o[T]=v.x-1),b.x===0&&b.z===0&&(o[T]=A/2/Math.PI+.5)}function f(v){return Math.atan2(v.z,-v.x)}function m(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.detail)}};var Qa=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ge("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,o;e?o=e:o=t*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=n[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===o)return s/(r-1);let h=n[s],d=n[s+1]-h,u=(o-h)/d;return(s+u)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=e||(o.isVector2?new fe:new k);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new k,s=[],r=[],o=[],a=new k,l=new je;for(let u=0;u<=t;u++){let g=u/t;s[u]=this.getTangentAt(g,new k)}r[0]=new k,o[0]=new k;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),p=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),p<=c&&(c=p,n.set(0,1,0)),d<=c&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let u=1;u<=t;u++){if(r[u]=r[u-1].clone(),o[u]=o[u-1].clone(),a.crossVectors(s[u-1],s[u]),a.length()>Number.EPSILON){a.normalize();let g=Math.acos(Ne(s[u-1].dot(s[u]),-1,1));r[u].applyMatrix4(l.makeRotationAxis(a,g))}o[u].crossVectors(s[u],r[u])}if(e===!0){let u=Math.acos(Ne(r[0].dot(r[t]),-1,1));u/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(u=-u);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],u*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}};function Bh(){let i=0,t=0,e=0,n=0;function s(r,o,a,l){i=r,t=a,e=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,p){let d=(o-r)/c-(a-r)/(c+h)+(a-o)/h,u=(a-o)/h-(l-o)/(h+p)+(l-a)/p;d*=h,u*=h,s(o,a,d,u)},calc:function(r){let o=r*r,a=o*r;return i+t*r+e*o+n*a}}}var Hu=new k,Wu=new k,jc=new Bh,th=new Bh,eh=new Bh,Eo=class extends Qa{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new k){let n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=s[(a-1)%r]:(Wu.subVectors(s[0],s[1]).add(s[0]),c=Wu);let p=s[a%r],d=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Hu.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Hu),this.curveType==="centripetal"||this.curveType==="chordal"){let u=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(p),u),x=Math.pow(p.distanceToSquared(d),u),f=Math.pow(d.distanceToSquared(h),u);x<1e-4&&(x=1),g<1e-4&&(g=x),f<1e-4&&(f=x),jc.initNonuniformCatmullRom(c.x,p.x,d.x,h.x,g,x,f),th.initNonuniformCatmullRom(c.y,p.y,d.y,h.y,g,x,f),eh.initNonuniformCatmullRom(c.z,p.z,d.z,h.z,g,x,f)}else this.curveType==="catmullrom"&&(jc.initCatmullRom(c.x,p.x,d.x,h.x,this.tension),th.initCatmullRom(c.y,p.y,d.y,h.y,this.tension),eh.initCatmullRom(c.z,p.z,d.z,h.z,this.tension));return n.set(jc.calc(l),th.calc(l),eh.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new k().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};var Ro=class i extends To{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}},Co=class i extends hn{constructor(t=[new fe(0,-.5),new fe(.5,0),new fe(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=Ne(s,0,Math.PI*2);let r=[],o=[],a=[],l=[],c=[],h=1/e,p=new k,d=new fe,u=new k,g=new k,x=new k,f=0,m=0;for(let v=0;v<=t.length-1;v++)switch(v){case 0:f=t[v+1].x-t[v].x,m=t[v+1].y-t[v].y,u.x=m*1,u.y=-f,u.z=m*0,x.copy(u),u.normalize(),l.push(u.x,u.y,u.z);break;case t.length-1:x.normalize(),l.push(x.x,x.y,x.z);break;default:f=t[v+1].x-t[v].x,m=t[v+1].y-t[v].y,u.x=m*1,u.y=-f,u.z=m*0,g.copy(u),u.x+=x.x,u.y+=x.y,u.z+=x.z,u.normalize(),l.push(u.x,u.y,u.z),x.copy(g)}for(let v=0;v<=e;v++){let T=n+v*h*s,b=Math.sin(T),A=Math.cos(T);for(let M=0;M<=t.length-1;M++){p.x=t[M].x*b,p.y=t[M].y,p.z=t[M].x*A,o.push(p.x,p.y,p.z),d.x=v/e,d.y=M/(t.length-1),a.push(d.x,d.y);let _=l[3*M+0]*b,y=l[3*M+1],I=l[3*M+0]*A;c.push(_,y,I)}}for(let v=0;v<e;v++)for(let T=0;T<t.length-1;T++){let b=T+v*t.length,A=b,M=b+t.length,_=b+t.length+1,y=b+1;r.push(A,M,y),r.push(_,y,M)}this.setIndex(r),this.setAttribute("position",new Kt(o,3)),this.setAttribute("uv",new Kt(a,2)),this.setAttribute("normal",new Kt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}},Io=class i extends To{constructor(t=1,e=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}},An=class i extends hn{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,p=t/a,d=e/l,u=[],g=[],x=[],f=[];for(let m=0;m<h;m++){let v=m*d-o;for(let T=0;T<c;T++){let b=T*p-r;g.push(b,-v,0),x.push(0,0,1),f.push(T/a),f.push(1-m/l)}}for(let m=0;m<l;m++)for(let v=0;v<a;v++){let T=v+c*m,b=v+c*(m+1),A=v+1+c*(m+1),M=v+1+c*m;u.push(T,b,M),u.push(b,A,M)}this.setIndex(u),this.setAttribute("position",new Kt(g,3)),this.setAttribute("normal",new Kt(x,3)),this.setAttribute("uv",new Kt(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}};var zi=class i extends hn{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,h=[],p=new k,d=new k,u=[],g=[],x=[],f=[];for(let m=0;m<=n;m++){let v=[],T=m/n,b=o+T*a,A=t*Math.cos(b),M=Math.sqrt(t*t-A*A),_=0;m===0&&o===0?_=.5/e:m===n&&l===Math.PI&&(_=-.5/e);for(let y=0;y<=e;y++){let I=y/e,E=s+I*r;p.x=-M*Math.cos(E),p.y=A,p.z=M*Math.sin(E),g.push(p.x,p.y,p.z),d.copy(p).normalize(),x.push(d.x,d.y,d.z),f.push(I+_,1-T),v.push(c++)}h.push(v)}for(let m=0;m<n;m++)for(let v=0;v<e;v++){let T=h[m][v+1],b=h[m][v],A=h[m+1][v],M=h[m+1][v+1];(m!==0||o>0)&&u.push(T,b,M),(m!==n-1||l<Math.PI)&&u.push(b,A,M)}this.setIndex(u),this.setAttribute("position",new Kt(g,3)),this.setAttribute("normal",new Kt(x,3)),this.setAttribute("uv",new Kt(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var ki=class i extends hn{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),s=Math.floor(s);let l=[],c=[],h=[],p=[],d=new k,u=new k,g=new k;for(let x=0;x<=n;x++){let f=o+x/n*a;for(let m=0;m<=s;m++){let v=m/s*r;u.x=(t+e*Math.cos(f))*Math.cos(v),u.y=(t+e*Math.cos(f))*Math.sin(v),u.z=e*Math.sin(f),c.push(u.x,u.y,u.z),d.x=t*Math.cos(v),d.y=t*Math.sin(v),g.subVectors(u,d).normalize(),h.push(g.x,g.y,g.z),p.push(m/s),p.push(x/n)}}for(let x=1;x<=n;x++)for(let f=1;f<=s;f++){let m=(s+1)*x+f-1,v=(s+1)*(x-1)+f-1,T=(s+1)*(x-1)+f,b=(s+1)*x+f;l.push(m,v,b),l.push(v,T,b)}this.setIndex(l),this.setAttribute("position",new Kt(c,3)),this.setAttribute("normal",new Kt(h,3)),this.setAttribute("uv",new Kt(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function cr(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(Xu(s))s.isRenderTargetTexture?(ge("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(Xu(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function jn(i){let t={};for(let e=0;e<i.length;e++){let n=cr(i[e]);for(let s in n)t[s]=n[s]}return t}function Xu(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Cp(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function zh(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Ge.workingColorSpace}var Bd={clone:cr,merge:jn},Ip=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Pp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,rs=class extends As{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ip,this.fragmentShader=Pp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=cr(t.uniforms),this.uniformsGroups=Cp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new oe().setHex(s.value);break;case"v2":this.uniforms[n].value=new fe().fromArray(s.value);break;case"v3":this.uniforms[n].value=new k().fromArray(s.value);break;case"v4":this.uniforms[n].value=new xn().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Se().fromArray(s.value);break;case"m4":this.uniforms[n].value=new je().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},ja=class extends rs{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Fn=class extends As{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new oe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new oe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ql,this.normalScale=new fe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Oi,this.combine=fl,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},tl=class extends As{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=wd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},el=class extends As{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Ir(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function La(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var ks=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},nl=class extends ks{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:sh,endingEnd:sh}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case rh:r=t,a=2*e-n;break;case oh:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case rh:o=t,l=2*n-e;break;case oh:o=1,l=n+s[1]-s[0];break;default:o=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this._offsetPrev,p=this._offsetNext,d=this._weightPrev,u=this._weightNext,g=(n-e)/(s-e),x=g*g,f=x*g,m=-d*f+2*d*x-d*g,v=(1+d)*f+(-1.5-2*d)*x+(-.5+d)*g+1,T=(-1-u)*f+(1.5+u)*x+.5*g,b=u*f-u*x;for(let A=0;A!==a;++A)r[A]=m*o[h+A]+v*o[c+A]+T*o[l+A]+b*o[p+A];return r}},il=class extends ks{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=(n-e)/(s-e),p=1-h;for(let d=0;d!==a;++d)r[d]=o[c+d]*p+o[l+d]*h;return r}},sl=class extends ks{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},rl=class extends ks{interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this.inTangents,p=this.outTangents;if(!h||!p){let g=(n-e)/(s-e),x=1-g;for(let f=0;f!==a;++f)r[f]=o[c+f]*x+o[l+f]*g;return r}let d=a*2,u=t-1;for(let g=0;g!==a;++g){let x=o[c+g],f=o[l+g],m=u*d+g*2,v=p[m],T=p[m+1],b=t*d+g*2,A=h[b],M=h[b+1],_=Dp(n,e,v,A,s);r[g]=zd(_,x,T,M,f)}return r}};function zd(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function Lp(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function Dp(i,t,e,n,s){let r=(i-t)/(s-t);for(let o=0;o<8;o++){let a=zd(r,t,e,n,s)-i;if(Math.abs(a)<1e-10)break;let l=Lp(r,t,e,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var bi=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Ir(e,this.TimeBufferType),this.values=Ir(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Ir(t.times,Array),values:Ir(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),La(t.settings)&&(n.settings={inTangents:Ir(t.settings.inTangents,Array),outTangents:Ir(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new sl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new il(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new nl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new rl(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case mo:e=this.InterpolantFactoryMethodDiscrete;break;case qa:e=this.InterpolantFactoryMethodLinear;break;case Fa:e=this.InterpolantFactoryMethodSmooth;break;case ih:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return ge("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return mo;case this.InterpolantFactoryMethodLinear:return qa;case this.InterpolantFactoryMethodSmooth:return Fa;case this.InterpolantFactoryMethodBezier:return ih}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;La(this.settings)&&(qu(this.settings.inTangents,t),qu(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;La(this.settings)&&(Yu(this.settings.inTangents,t),Yu(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(pe("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(pe("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){pe("KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){pe("KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(s!==void 0&&rp(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){pe("KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Fa,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],h=t[a+1];if(c!==h&&(a!==1||c!==t[0]))if(s)l=!0;else{let p=a*n,d=p-n,u=p+n;for(let g=0;g!==n;++g){let x=e[p+g];if(x!==e[d+g]||x!==e[u+g]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let p=a*n,d=o*n;for(let u=0;u!==n;++u)e[d+u]=e[p+u]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,La(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function qu(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function Yu(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}bi.prototype.ValueTypeName="";bi.prototype.TimeBufferType=Float32Array;bi.prototype.ValueBufferType=Float32Array;bi.prototype.DefaultInterpolation=qa;var Gs=class extends bi{constructor(t,e,n){super(t,e,n)}};Gs.prototype.ValueTypeName="bool";Gs.prototype.ValueBufferType=Array;Gs.prototype.DefaultInterpolation=mo;Gs.prototype.InterpolantFactoryMethodLinear=void 0;Gs.prototype.InterpolantFactoryMethodSmooth=void 0;var ol=class extends bi{constructor(t,e,n,s){super(t,e,n,s)}};ol.prototype.ValueTypeName="color";var al=class extends bi{constructor(t,e,n,s){super(t,e,n,s)}};al.prototype.ValueTypeName="number";var ll=class extends ks{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-e)/(s-e),c=t*a;for(let h=c+a;c!==h;c+=4)ii.slerpFlat(r,0,o,c-a,o,c,l);return r}},Po=class extends bi{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new ll(this.times,this.values,this.getValueSize(),t)}};Po.prototype.ValueTypeName="quaternion";Po.prototype.InterpolantFactoryMethodSmooth=void 0;var Vs=class extends bi{constructor(t,e,n){super(t,e,n)}};Vs.prototype.ValueTypeName="string";Vs.prototype.ValueBufferType=Array;Vs.prototype.DefaultInterpolation=mo;Vs.prototype.InterpolantFactoryMethodLinear=void 0;Vs.prototype.InterpolantFactoryMethodSmooth=void 0;var cl=class extends bi{constructor(t,e,n,s){super(t,e,n,s)}};cl.prototype.ValueTypeName="vector";var hl=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,p){return c.push(h,p),this},this.removeHandler=function(h){let p=c.indexOf(h);return p!==-1&&c.splice(p,2),this},this.getHandler=function(h){for(let p=0,d=c.length;p<d;p+=2){let u=c[p],g=c[p+1];if(u.global&&(u.lastIndex=0),u.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},kd=new hl,ul=class{constructor(t){this.manager=t!==void 0?t:kd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};ul.DEFAULT_MATERIAL_NAME="__DEFAULT";var Wr=class extends si{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new oe(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},Lo=class extends Wr{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(si.DEFAULT_UP),this.updateMatrix(),this.groundColor=new oe(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},nh=new je,Zu=new k,$u=new k,Do=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new fe(512,512),this.mapType=di,this.map=null,this.mapPass=null,this.matrix=new je,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Bs,this._frameExtents=new fe(1,1),this._viewportCount=1,this._viewports=[new xn(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;Zu.setFromMatrixPosition(t.matrixWorld),e.position.copy(Zu),$u.setFromMatrixPosition(t.target.matrixWorld),e.lookAt($u),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){nh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(nh,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;t.coordinateSystem===Ur||t.reversedDepth?e.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):e.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),e.multiply(nh)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Da=new k,Na=new ii,ji=new k,No=class extends si{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new je,this.projectionMatrix=new je,this.projectionMatrixInverse=new je,this.coordinateSystem=Ri,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Da,Na,ji),ji.x===1&&ji.y===1&&ji.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Da,Na,ji.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let s=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(Da,Na,ji),ji.x===1&&ji.y===1&&ji.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Da,Na,ji.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Fs=new k,Ku=new fe,Ju=new fe,Qn=class extends No{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Ya*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Ic*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ya*2*Math.atan(Math.tan(Ic*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Fs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Fs.x,Fs.y).multiplyScalar(-t/Fs.z),Fs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Fs.x,Fs.y).multiplyScalar(-t/Fs.z)}getViewSize(t,e){return this.getViewBounds(t,Ku,Ju),e.subVectors(Ju,Ku)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Ic*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var lh=class extends Do{constructor(){super(new Qn(90,1,.5,500)),this.isPointLightShadow=!0}},Uo=class extends Wr{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new lh}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},Fo=class extends No{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},ch=class extends Do{constructor(){super(new Fo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Oo=class extends Wr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(si.DEFAULT_UP),this.updateMatrix(),this.target=new si,this.shadow=new ch}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Pr=-90,Lr=1,Xr=class extends si{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Qn(Pr,Lr,t,e);s.layers=this.layers,this.add(s);let r=new Qn(Pr,Lr,t,e);r.layers=this.layers,this.add(r);let o=new Qn(Pr,Lr,t,e);o.layers=this.layers,this.add(o);let a=new Qn(Pr,Lr,t,e);a.layers=this.layers,this.add(a);let l=new Qn(Pr,Lr,t,e);l.layers=this.layers,this.add(l);let c=new Qn(Pr,Lr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,l]=e;for(let c of e)this.remove(c);if(t===Ri)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Ur)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,p=t.getRenderTarget(),d=t.getActiveCubeFace(),u=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let f=!1;t.isWebGLRenderer===!0?f=t.state.buffers.depth.getReversed():f=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,2,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=x,t.setRenderTarget(n,5,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(p,d,u),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},dl=class extends Qn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var kh="\\[\\]\\.:\\/",Np=new RegExp("["+kh+"]","g"),Gh="[^"+kh+"]",Up="[^"+kh.replace("\\.","")+"]",Fp=/((?:WC+[\/:])*)/.source.replace("WC",Gh),Op=/(WCOD+)?/.source.replace("WCOD",Up),Bp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Gh),zp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Gh),kp=new RegExp("^"+Fp+Op+Bp+zp+"$"),Gp=["material","materials","bones","map"],Ua=["__proto__","constructor","prototype"],hh=class{constructor(t,e,n){let s=n||Sn.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Sn=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Np,"")}static parseTrackName(t){let e=kp.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Gp.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=n(a.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){ge("PropertyBinding: No target node found for track: "+this.path+".");return}if(Ua.includes(n)||Ua.includes(e.objectIndex)||Ua.includes(s)||Ua.includes(r)){pe("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){pe("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){pe("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){pe("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){pe("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){pe("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){pe("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){pe("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[s];if(o===void 0){let c=e.nodeName;pe("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){pe("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){pe("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(o[r]===void 0){pe("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Sn.Composite=hh;Sn.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Sn.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Sn.prototype.GetterByBindingType=[Sn.prototype._getValue_direct,Sn.prototype._getValue_array,Sn.prototype._getValue_arrayElement,Sn.prototype._getValue_toArray];Sn.prototype.SetterByBindingTypeAndVersioning=[[Sn.prototype._setValue_direct,Sn.prototype._setValue_direct_setNeedsUpdate,Sn.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Sn.prototype._setValue_array,Sn.prototype._setValue_array_setNeedsUpdate,Sn.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Sn.prototype._setValue_arrayElement,Sn.prototype._setValue_arrayElement_setNeedsUpdate,Sn.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Sn.prototype._setValue_fromArray,Sn.prototype._setValue_fromArray_setNeedsUpdate,Sn.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var dv=new Float32Array(1);var Qu=new je,Bo=class{constructor(t,e,n=0,s=1/0){this.ray=new kr(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new Br,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):pe("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Qu.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Qu),this}intersectObject(t,e=!0,n=[]){return uh(t,this,n,e),n.sort(ju),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)uh(t[s],this,n,e);return n.sort(ju),n}};function ju(i,t){return i.distance-t.distance}function uh(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let o=0,a=r.length;o<a;o++)uh(r[o],t,e,!0)}}var dh=class{static{this.prototype.isMatrix2=!0}constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};function Vh(i,t,e,n){let s=Vp(n);switch(e){case Ih:return i*t;case xl:return i*t/s.components*s.byteLength;case vl:return i*t/s.components*s.byteLength;case Xs:return i*t*2/s.components*s.byteLength;case yl:return i*t*2/s.components*s.byteLength;case Ph:return i*t*3/s.components*s.byteLength;case wi:return i*t*4/s.components*s.byteLength;case Ml:return i*t*4/s.components*s.byteLength;case Vo:case Ho:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Wo:case Xo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case bl:case Al:return Math.max(i,16)*Math.max(t,8)/4;case Sl:case wl:return Math.max(i,8)*Math.max(t,8)/2;case Tl:case El:case Cl:case Il:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Rl:case qo:case Pl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ll:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Dl:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Nl:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Ul:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Fl:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Ol:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Bl:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case zl:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case kl:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Gl:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Vl:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Hl:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Wl:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Xl:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case ql:case Yl:case Zl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case $l:case Kl:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Yo:case Jl:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Vp(i){switch(i){case di:case Th:return{byteLength:1,components:1};case $r:case Eh:case Vi:return{byteLength:2,components:1};case gl:case _l:return{byteLength:2,components:4};case Gi:case ml:case oi:return{byteLength:4,components:1};case Rh:case Ch:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?ge("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function cf(){let i=null,t=!1,e=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),e(r,o)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Kp(i){let t=new WeakMap;function e(l,c){let h=l.array,p=l.usage,d=h.byteLength,u=i.createBuffer();i.bindBuffer(c,u),i.bufferData(c,h,p),l.onUploadCallback();let g;if(h instanceof Float32Array)g=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)g=i.HALF_FLOAT;else if(h instanceof Uint16Array)g=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)g=i.SHORT;else if(h instanceof Uint32Array)g=i.UNSIGNED_INT;else if(h instanceof Int32Array)g=i.INT;else if(h instanceof Int8Array)g=i.BYTE;else if(h instanceof Uint8Array)g=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)g=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:u,type:g,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function n(l,c,h){let p=c.array,d=c.updateRanges;if(i.bindBuffer(h,l),d.length===0)i.bufferSubData(h,0,p);else{d.sort(s);let u=0;for(let g=1;g<d.length;g++){let x=d[u],f=d[g];f.start<=x.start+x.count+1?x.count=Math.max(x.count,f.start+f.count-x.start):(++u,d[u]=f)}d.length=u+1;for(let g=0,x=d.length;g<x;g++){let f=d[g];i.bufferSubData(h,f.start*p.BYTES_PER_ELEMENT,p,f.start,f.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function o(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(i.deleteBuffer(c.buffer),t.delete(l))}function a(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let p=t.get(l);(!p||p.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:o,update:a}}var Jp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Qp=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,jp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,tm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,em=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,nm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,im=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,sm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,rm=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,om=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,am=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,lm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,cm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,hm=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,um=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,dm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,fm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,pm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,mm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,gm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,_m=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,xm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,vm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,ym=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Mm=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Sm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,bm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,wm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Am=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Tm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Em=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Rm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Cm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Im=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Pm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Lm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Dm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Nm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Um=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Fm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Om=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Bm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,zm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,km=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Gm=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,Vm=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Hm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Wm=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Xm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,qm=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ym=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Zm=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,$m=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Km=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Jm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Qm=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,jm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,t0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,e0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,n0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,i0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,s0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,r0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,o0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,a0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,l0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,c0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,h0=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,u0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,d0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,f0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,p0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,m0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,g0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,x0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,v0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,y0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,M0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,S0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,b0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,w0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,A0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,T0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,E0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,R0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,C0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,I0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,P0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,L0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,D0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,N0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,U0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,F0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,O0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,B0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,z0=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,k0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,G0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,V0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,H0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,W0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,X0=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,q0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Y0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Z0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,$0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,K0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,J0=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Q0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,j0=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,tg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,eg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ng=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,ig=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,sg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,rg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,og=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ag=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,lg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,cg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,hg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,ug=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,dg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,fg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,pg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,mg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,_g=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,xg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,vg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,yg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Mg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Sg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,bg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,wg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Ag=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Tg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Eg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Rg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Cg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Pe={alphahash_fragment:Jp,alphahash_pars_fragment:Qp,alphamap_fragment:jp,alphamap_pars_fragment:tm,alphatest_fragment:em,alphatest_pars_fragment:nm,aomap_fragment:im,aomap_pars_fragment:sm,batching_pars_vertex:rm,batching_vertex:om,begin_vertex:am,beginnormal_vertex:lm,bsdfs:cm,iridescence_fragment:hm,bumpmap_pars_fragment:um,clipping_planes_fragment:dm,clipping_planes_pars_fragment:fm,clipping_planes_pars_vertex:pm,clipping_planes_vertex:mm,color_fragment:gm,color_pars_fragment:_m,color_pars_vertex:xm,color_vertex:vm,common:ym,defaultnormal_vertex:Mm,displacementmap_pars_vertex:Sm,displacementmap_vertex:bm,emissivemap_fragment:wm,emissivemap_pars_fragment:Am,colorspace_fragment:Tm,colorspace_pars_fragment:Em,envmap_fragment:Rm,envmap_common_pars_fragment:Cm,envmap_pars_fragment:Im,envmap_pars_vertex:Pm,envmap_physical_pars_fragment:Vm,envmap_vertex:Lm,fog_vertex:Dm,fog_pars_vertex:Nm,fog_fragment:Um,fog_pars_fragment:Fm,gradientmap_pars_fragment:Om,lightmap_pars_fragment:Bm,lights_lambert_fragment:zm,lights_lambert_pars_fragment:km,lights_pars_begin:Gm,lights_toon_fragment:Hm,lights_toon_pars_fragment:Wm,lights_phong_fragment:Xm,lights_phong_pars_fragment:qm,lights_physical_fragment:Ym,lights_physical_pars_fragment:Zm,lights_fragment_begin:$m,lights_fragment_maps:Km,lights_fragment_end:Jm,lightprobes_pars_fragment:Qm,logdepthbuf_fragment:jm,logdepthbuf_pars_fragment:t0,logdepthbuf_pars_vertex:e0,logdepthbuf_vertex:n0,map_fragment:i0,map_pars_fragment:s0,map_particle_fragment:r0,map_particle_pars_fragment:o0,metalnessmap_fragment:a0,metalnessmap_pars_fragment:l0,morphinstance_vertex:c0,morphcolor_vertex:h0,morphnormal_vertex:u0,morphtarget_pars_vertex:d0,morphtarget_vertex:f0,normal_fragment_begin:p0,normal_fragment_maps:m0,normal_pars_fragment:g0,normal_pars_vertex:_0,normal_vertex:x0,normalmap_pars_fragment:v0,clearcoat_normal_fragment_begin:y0,clearcoat_normal_fragment_maps:M0,clearcoat_pars_fragment:S0,iridescence_pars_fragment:b0,opaque_fragment:w0,packing:A0,premultiplied_alpha_fragment:T0,project_vertex:E0,dithering_fragment:R0,dithering_pars_fragment:C0,roughnessmap_fragment:I0,roughnessmap_pars_fragment:P0,shadowmap_pars_fragment:L0,shadowmap_pars_vertex:D0,shadowmap_vertex:N0,shadowmask_pars_fragment:U0,skinbase_vertex:F0,skinning_pars_vertex:O0,skinning_vertex:B0,skinnormal_vertex:z0,specularmap_fragment:k0,specularmap_pars_fragment:G0,tonemapping_fragment:V0,tonemapping_pars_fragment:H0,transmission_fragment:W0,transmission_pars_fragment:X0,uv_pars_fragment:q0,uv_pars_vertex:Y0,uv_vertex:Z0,worldpos_vertex:$0,background_vert:K0,background_frag:J0,backgroundCube_vert:Q0,backgroundCube_frag:j0,cube_vert:tg,cube_frag:eg,depth_vert:ng,depth_frag:ig,distance_vert:sg,distance_frag:rg,equirect_vert:og,equirect_frag:ag,linedashed_vert:lg,linedashed_frag:cg,meshbasic_vert:hg,meshbasic_frag:ug,meshlambert_vert:dg,meshlambert_frag:fg,meshmatcap_vert:pg,meshmatcap_frag:mg,meshnormal_vert:gg,meshnormal_frag:_g,meshphong_vert:xg,meshphong_frag:vg,meshphysical_vert:yg,meshphysical_frag:Mg,meshtoon_vert:Sg,meshtoon_frag:bg,points_vert:wg,points_frag:Ag,shadow_vert:Tg,shadow_frag:Eg,sprite_vert:Rg,sprite_frag:Cg},Jo=class extends yi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new bo(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Si(5,5,5),r=new rs({name:"CubemapFromEquirect",uniforms:cr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:ri,blending:or});r.uniforms.tEquirect.value=e;let o=new _e(s,r),a=e.minFilter;return e.minFilter===as&&(e.minFilter=Wn),new Xr(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},nc=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new Xr(1,10,null),this._boxMesh=new _e(new Si(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===Es||t.mapping===Ws?(this._cubemapMaterial===null&&(this._cubemapMaterial=Vd(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Gd(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Vd(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Gd(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function ic(i,t,e){return new Jo(i,{minFilter:as,generateMipmaps:t,type:Vi,colorSpace:go,depthBuffer:e})}function Jr(i,t,e){return new rs({name:i,uniforms:t,vertexShader:Pe.cube_vert,fragmentShader:e,side:ri,blending:or,depthTest:!1,depthWrite:!1})}function Gd(i){return Jr(i+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Vd(i){return Jr(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var Ig=256,Hd=256,Pg=512,Xh=class{constructor(t){this._cubeMapGenerator=new nc(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,o=Math.min(Math.max(jl(6/r),16),Ig),a=Math.min(2*o,Hd),l=2/a,c=2/o,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==o&&(n.dispose(),n=null),n===null&&(n=ic(o,!1,!1),n.texture.minFilter=Wn);let p=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=Lg());let d=this._blurMaterial.uniforms;return d.envMap.value=p.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(p.width/a),d.sourceSize.value=a,d.radius.value=o>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===Es||t.mapping===Ws?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(jl(s),Hd),Pg);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=ic(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function Lg(){return Jr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var zt={common:{diffuse:{value:new oe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Se},alphaMap:{value:null},alphaMapTransform:{value:new Se},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Se}},envmap:{envMap:{value:null},envMapRotation:{value:new Se},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Se}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Se}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Se},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Se},normalScale:{value:new fe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Se},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Se}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Se}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Se}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new oe(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new oe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Se},alphaTest:{value:0},uvTransform:{value:new Se}},sprite:{diffuse:{value:new oe(16777215)},opacity:{value:1},center:{value:new fe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Se},alphaMap:{value:null},alphaMapTransform:{value:new Se},alphaTest:{value:0}}},hs={basic:{uniforms:jn([zt.common,zt.specularmap,zt.envmap,zt.aomap,zt.lightmap,zt.fog]),vertexShader:Pe.meshbasic_vert,fragmentShader:Pe.meshbasic_frag},lambert:{uniforms:jn([zt.common,zt.specularmap,zt.envmap,zt.aomap,zt.lightmap,zt.emissivemap,zt.bumpmap,zt.normalmap,zt.displacementmap,zt.fog,zt.lights,{emissive:{value:new oe(0)},envMapIntensity:{value:1}}]),vertexShader:Pe.meshlambert_vert,fragmentShader:Pe.meshlambert_frag},phong:{uniforms:jn([zt.common,zt.specularmap,zt.envmap,zt.aomap,zt.lightmap,zt.emissivemap,zt.bumpmap,zt.normalmap,zt.displacementmap,zt.fog,zt.lights,{emissive:{value:new oe(0)},specular:{value:new oe(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Pe.meshphong_vert,fragmentShader:Pe.meshphong_frag},standard:{uniforms:jn([zt.common,zt.envmap,zt.aomap,zt.lightmap,zt.emissivemap,zt.bumpmap,zt.normalmap,zt.displacementmap,zt.roughnessmap,zt.metalnessmap,zt.fog,zt.lights,{emissive:{value:new oe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Pe.meshphysical_vert,fragmentShader:Pe.meshphysical_frag},toon:{uniforms:jn([zt.common,zt.aomap,zt.lightmap,zt.emissivemap,zt.bumpmap,zt.normalmap,zt.displacementmap,zt.gradientmap,zt.fog,zt.lights,{emissive:{value:new oe(0)}}]),vertexShader:Pe.meshtoon_vert,fragmentShader:Pe.meshtoon_frag},matcap:{uniforms:jn([zt.common,zt.bumpmap,zt.normalmap,zt.displacementmap,zt.fog,{matcap:{value:null}}]),vertexShader:Pe.meshmatcap_vert,fragmentShader:Pe.meshmatcap_frag},points:{uniforms:jn([zt.points,zt.fog]),vertexShader:Pe.points_vert,fragmentShader:Pe.points_frag},dashed:{uniforms:jn([zt.common,zt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Pe.linedashed_vert,fragmentShader:Pe.linedashed_frag},depth:{uniforms:jn([zt.common,zt.displacementmap]),vertexShader:Pe.depth_vert,fragmentShader:Pe.depth_frag},normal:{uniforms:jn([zt.common,zt.bumpmap,zt.normalmap,zt.displacementmap,{opacity:{value:1}}]),vertexShader:Pe.meshnormal_vert,fragmentShader:Pe.meshnormal_frag},sprite:{uniforms:jn([zt.sprite,zt.fog]),vertexShader:Pe.sprite_vert,fragmentShader:Pe.sprite_frag},background:{uniforms:{uvTransform:{value:new Se},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Pe.background_vert,fragmentShader:Pe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Se}},vertexShader:Pe.backgroundCube_vert,fragmentShader:Pe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Pe.cube_vert,fragmentShader:Pe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Pe.equirect_vert,fragmentShader:Pe.equirect_frag},distance:{uniforms:jn([zt.common,zt.displacementmap,{referencePosition:{value:new k},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Pe.distance_vert,fragmentShader:Pe.distance_frag},shadow:{uniforms:jn([zt.lights,zt.fog,{color:{value:new oe(0)},opacity:{value:1}}]),vertexShader:Pe.shadow_vert,fragmentShader:Pe.shadow_frag}};hs.physical={uniforms:jn([hs.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Se},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Se},clearcoatNormalScale:{value:new fe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Se},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Se},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Se},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Se},sheen:{value:0},sheenColor:{value:new oe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Se},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Se},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Se},transmissionSamplerSize:{value:new fe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Se},attenuationDistance:{value:0},attenuationColor:{value:new oe(0)},specularColor:{value:new oe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Se},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Se},anisotropyVector:{value:new fe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Se}}]),vertexShader:Pe.meshphysical_vert,fragmentShader:Pe.meshphysical_frag};var tc={r:0,b:0,g:0},Dg=new je,hf=new Se;hf.set(-1,0,0,0,1,0,0,0,1);function Ng(i,t,e,n,s,r){let o=new oe(0),a=s===!0?0:1,l,c,h=null,p=0,d=null,u=new WeakMap,g=null;function x(A){let M=A.isScene===!0?A.background:null;if(M&&M.isTexture){let _=M.mapping;(_===Es||_===Ws||_===ko||_===Go)&&A.backgroundBlurriness>0&&M.isPMREMTexture===!1?M=f(A):M=t.get(M)}return M}function f(A){let M=A.background,_=u.get(A);_===void 0&&(_={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){_.texture.removeEventListener("dispose",_.onTextureDispose),_.texture=null,_.renderTarget.dispose(),_.renderTarget=null}},u.set(A,_));let y=A.backgroundBlurriness;if(_.texture!==M||_.version!==M.pmremVersion||_.blurriness!==y){let I=M.image;if(!(I&&(M.isCubeTexture===!0?I.length===6&&I.includes(void 0)===!1:I.height>0)))return null;g===null&&(g=new Xh(i)),_.renderTarget=g.fromTexture(M,y,_.renderTarget),_.texture!==M&&(_.texture!==null&&_.texture.removeEventListener("dispose",_.onTextureDispose),M.addEventListener("dispose",_.onTextureDispose),_.texture=M),_.version=M.pmremVersion,_.blurriness=y}return _.renderTarget.texture}function m(A){let M=!1,_=x(A);_===null?T(o,a):_&&_.isColor&&(T(_,1),M=!0);let y=i.xr.getEnvironmentBlendMode();y==="additive"?e.buffers.color.setClear(0,0,0,1,r):y==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||M)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function v(A,M){let _=x(M);_&&_.isCubeTexture?(c===void 0&&(c=new _e(new Si(1,1,1),new rs({name:"BackgroundCubeMaterial",uniforms:cr(hs.backgroundCube.uniforms),vertexShader:hs.backgroundCube.vertexShader,fragmentShader:hs.backgroundCube.fragmentShader,side:ri,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(y,I,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Dg.makeRotationFromEuler(M.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(hf),c.material.toneMapped=Ge.getTransfer(_.colorSpace)!==an,(h!==_||p!==_.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,h=_,p=_.version,d=i.toneMapping),c.layers.enableAll(),A.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new _e(new An(2,2),new rs({name:"BackgroundMaterial",uniforms:cr(hs.background.uniforms),vertexShader:hs.background.vertexShader,fragmentShader:hs.background.fragmentShader,side:Hs,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=Ge.getTransfer(_.colorSpace)!==an,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||p!==_.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=_,p=_.version,d=i.toneMapping),l.layers.enableAll(),A.unshift(l,l.geometry,l.material,0,0,null))}function T(A,M){A.getRGB(tc,zh(i)),e.buffers.color.setClear(tc.r,tc.g,tc.b,M,r)}function b(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),u=new WeakMap,g!==null&&(g.dispose(),g=null)}return{getClearColor:function(){return o},setClearColor:function(A,M=1){o.set(A),a=M,T(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(A){a=A,T(o,a)},render:m,addToRenderList:v,dispose:b}}function Ug(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,o=!1;function a(U,B,F,G,H){let Q=!1,V=p(U,G,F,B);r!==V&&(r=V,c(r.object)),Q=u(U,G,F,H),Q&&g(U,G,F,H),H!==null&&t.update(H,i.ELEMENT_ARRAY_BUFFER),(Q||o)&&(o=!1,b(U,B,F,G),H!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(H).buffer))}function l(){return i.createVertexArray()}function c(U){return i.bindVertexArray(U)}function h(U){return i.deleteVertexArray(U)}function p(U,B,F,G){let H=G.wireframe===!0,Q=n[B.id];Q===void 0&&(Q={},n[B.id]=Q);let V=U.isInstancedMesh===!0?U.id:0,j=Q[V];j===void 0&&(j={},Q[V]=j);let Y=j[F.id];Y===void 0&&(Y={},j[F.id]=Y);let lt=Y[H];return lt===void 0&&(lt=d(l()),Y[H]=lt),lt}function d(U){let B=[],F=[],G=[];for(let H=0;H<e;H++)B[H]=0,F[H]=0,G[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:F,attributeDivisors:G,object:U,attributes:{},index:null}}function u(U,B,F,G){let H=r.attributes,Q=B.attributes,V=0,j=F.getAttributes();for(let Y in j)if(j[Y].location>=0){let Pt=H[Y],Ht=Q[Y];if(Ht===void 0&&(Y==="instanceMatrix"&&U.instanceMatrix&&(Ht=U.instanceMatrix),Y==="instanceColor"&&U.instanceColor&&(Ht=U.instanceColor)),Pt===void 0||Pt.attribute!==Ht||Ht&&Pt.data!==Ht.data)return!0;V++}return r.attributesNum!==V||r.index!==G}function g(U,B,F,G){let H={},Q=B.attributes,V=0,j=F.getAttributes();for(let Y in j)if(j[Y].location>=0){let Pt=Q[Y];Pt===void 0&&(Y==="instanceMatrix"&&U.instanceMatrix&&(Pt=U.instanceMatrix),Y==="instanceColor"&&U.instanceColor&&(Pt=U.instanceColor));let Ht={};Ht.attribute=Pt,Pt&&Pt.data&&(Ht.data=Pt.data),H[Y]=Ht,V++}r.attributes=H,r.attributesNum=V,r.index=G}function x(){let U=r.newAttributes;for(let B=0,F=U.length;B<F;B++)U[B]=0}function f(U){m(U,0)}function m(U,B){let F=r.newAttributes,G=r.enabledAttributes,H=r.attributeDivisors;F[U]=1,G[U]===0&&(i.enableVertexAttribArray(U),G[U]=1),H[U]!==B&&(i.vertexAttribDivisor(U,B),H[U]=B)}function v(){let U=r.newAttributes,B=r.enabledAttributes;for(let F=0,G=B.length;F<G;F++)B[F]!==U[F]&&(i.disableVertexAttribArray(F),B[F]=0)}function T(U,B,F,G,H,Q,V){V===!0?i.vertexAttribIPointer(U,B,F,H,Q):i.vertexAttribPointer(U,B,F,G,H,Q)}function b(U,B,F,G){x();let H=G.attributes,Q=F.getAttributes(),V=B.defaultAttributeValues;for(let j in Q){let Y=Q[j];if(Y.location>=0){let lt=H[j];if(lt===void 0&&(j==="instanceMatrix"&&U.instanceMatrix&&(lt=U.instanceMatrix),j==="instanceColor"&&U.instanceColor&&(lt=U.instanceColor)),lt!==void 0){let Pt=lt.normalized,Ht=lt.itemSize,be=t.get(lt);if(be===void 0)continue;let rt=be.buffer,Ft=be.type,Zt=be.bytesPerElement,jt=Ft===i.INT||Ft===i.UNSIGNED_INT||lt.gpuType===ml;if(lt.isInterleavedBufferAttribute){let St=lt.data,ye=St.isInterleavedBuffer===!0?St.stride:St.itemSize,yn=lt.offset;if(St.isInstancedInterleavedBuffer||St.isInstancedBufferAttribute){for(let se=0;se<Y.locationSize;se++)m(Y.location+se,St.meshPerAttribute);U.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=St.meshPerAttribute*St.count)}else for(let se=0;se<Y.locationSize;se++)f(Y.location+se);i.bindBuffer(i.ARRAY_BUFFER,rt);for(let se=0;se<Y.locationSize;se++)T(Y.location+se,Ht/Y.locationSize,Ft,Pt,ye*Zt,(yn+Ht/Y.locationSize*se)*Zt,jt)}else{if(lt.isInstancedBufferAttribute){for(let St=0;St<Y.locationSize;St++)m(Y.location+St,lt.meshPerAttribute);U.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=lt.meshPerAttribute*lt.count)}else for(let St=0;St<Y.locationSize;St++)f(Y.location+St);i.bindBuffer(i.ARRAY_BUFFER,rt);for(let St=0;St<Y.locationSize;St++)T(Y.location+St,Ht/Y.locationSize,Ft,Pt,Ht*Zt,Ht/Y.locationSize*St*Zt,jt)}}else if(V!==void 0){let Pt=V[j];if(Pt!==void 0)switch(Pt.length){case 2:i.vertexAttrib2fv(Y.location,Pt);break;case 3:i.vertexAttrib3fv(Y.location,Pt);break;case 4:i.vertexAttrib4fv(Y.location,Pt);break;default:i.vertexAttrib1fv(Y.location,Pt)}}}}v()}function A(){I();for(let U in n){let B=n[U];for(let F in B){let G=B[F];for(let H in G){let Q=G[H];for(let V in Q)h(Q[V].object),delete Q[V];delete G[H]}}delete n[U]}}function M(U){if(n[U.id]===void 0)return;let B=n[U.id];for(let F in B){let G=B[F];for(let H in G){let Q=G[H];for(let V in Q)h(Q[V].object),delete Q[V];delete G[H]}}delete n[U.id]}function _(U){for(let B in n){let F=n[B];for(let G in F){let H=F[G];if(H[U.id]===void 0)continue;let Q=H[U.id];for(let V in Q)h(Q[V].object),delete Q[V];delete H[U.id]}}}function y(U){for(let B in n){let F=n[B],G=U.isInstancedMesh===!0?U.id:0,H=F[G];if(H!==void 0){for(let Q in H){let V=H[Q];for(let j in V)h(V[j].object),delete V[j];delete H[Q]}delete F[G],Object.keys(F).length===0&&delete n[B]}}}function I(){E(),o=!0,r!==s&&(r=s,c(r.object))}function E(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:I,resetDefaultState:E,dispose:A,releaseStatesOfGeometry:M,releaseStatesOfObject:y,releaseStatesOfProgram:_,initAttributes:x,enableAttribute:f,disableUnusedAttributes:v}}function Fg(i,t,e){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function o(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function a(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let d=0;for(let u=0;u<h;u++)d+=c[u];e.update(d,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function Og(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let _=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(_){return!(_!==wi&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(_){let y=_===Vi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(_!==di&&_!==oi&&!y&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(ge("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let p=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&p===!1;e.reversedDepthBuffer===!0&&p===!1&&ge("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&p===!0&&ge("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let u=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),f=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),T=i.getParameter(i.MAX_VARYING_VECTORS),b=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),A=i.getParameter(i.MAX_SAMPLES),M=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:p,maxTextures:u,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:f,maxAttributes:m,maxVertexUniforms:v,maxVaryings:T,maxFragmentUniforms:b,maxSamples:A,samples:M}}function Bg(i){let t=this,e=null,n=0,s=!1,r=!1,o=new Fi,a=new Se,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(p,d){let u=p.length!==0||d||n!==0||s;return s=d,n=p.length,u},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(p,d){e=h(p,d,0)},this.setState=function(p,d,u){let g=p.clippingPlanes,x=p.clipIntersection,f=p.clipShadows,m=i.get(p);if(!s||g===null||g.length===0||r&&!f)r?h(null):c();else{let v=r?0:n,T=v*4,b=m.clippingState||null;l.value=b,b=h(g,d,T,u);for(let A=0;A!==T;++A)b[A]=e[A];m.clippingState=b,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(p,d,u,g){let x=p!==null?p.length:0,f=null;if(x!==0){if(f=l.value,g!==!0||f===null){let m=u+x*4,v=d.matrixWorldInverse;a.getNormalMatrix(v),(f===null||f.length<m)&&(f=new Float32Array(m));for(let T=0,b=u;T!==x;++T,b+=4)o.copy(p[T]).applyMatrix4(v,a),o.normal.toArray(f,b),f[b+3]=o.constant}l.value=f,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,f}}var Wd=256,zg=3,kg=20,uf=256,df=16,Gg=3,Vg=new k,Hg=new oe,sc=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new nc(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:o=256,position:a=Vg}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let p=l.autoClear,d=l.autoClearColor,u=l.autoClearDepth,g=l.autoClearStencil,x=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(t.background=l.getClearColor(Hg));let f=new Xr(n,s,h);return f.position.copy(a),f.update(l,t),l.autoClear=p,l.autoClearColor=d,l.autoClearDepth=u,l.autoClearStencil=g,t.background=x,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Wd,jl(t))}_fromTexture(t,e){t.mapping===Es||t.mapping===Ws?this._setSize(t.image.length===0?Wd:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=ic(t,!1,!1),n=Math.log2(t)-zg;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=ic(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Wg(),this._integrationMaterial=Xg());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/df);for(let o=0;o<=n;o++){let a=i.lodToRoughness(o,n);if(o>n-Gg)r.roughness.value=a,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let l=a>0?Math.log2(e)+.5*Math.log2(6/(uf*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=l,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=qg());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function Wg(){return Jr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${uf}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Xg(){return Jr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:df}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function qg(){return Jr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${kg}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Yg(i){let t=new WeakMap,e=new WeakMap,n=null;function s(d,u=!1){return d==null?null:u?o(d):r(d)}function r(d){if(d&&d.isTexture){let u=d.mapping;if(u===ko||u===Go)if(t.has(d)){let g=t.get(d).texture;return a(g,d.mapping)}else{let g=d.image;if(g&&g.height>0){let x=new Jo(g.height);return x.fromEquirectangularTexture(i,d),t.set(d,x),d.addEventListener("dispose",c),a(x.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let u=d.mapping,g=u===ko||u===Go,x=u===Es||u===Ws;if(g||x){let f=e.get(d),m=f!==void 0?f.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==m)return n===null&&(n=new sc(i)),f=g?n.fromEquirectangular(d,f):n.fromCubemap(d,f),f.texture.pmremVersion=d.pmremVersion,e.set(d,f),f.texture;if(f!==void 0)return f.texture;{let v=d.image;return g&&v&&v.height>0||x&&v&&l(v)?(n===null&&(n=new sc(i)),f=g?n.fromEquirectangular(d):n.fromCubemap(d),f.texture.pmremVersion=d.pmremVersion,e.set(d,f),d.addEventListener("dispose",h),f.texture):null}}}return d}function a(d,u){return u===ko?d.mapping=Es:u===Go&&(d.mapping=Ws),d}function l(d){let u=0,g=6;for(let x=0;x<g;x++)d[x]!==void 0&&u++;return u===g}function c(d){let u=d.target;u.removeEventListener("dispose",c);let g=t.get(u);g!==void 0&&(t.delete(u),g.dispose())}function h(d){let u=d.target;u.removeEventListener("dispose",h);let g=e.get(u);g!==void 0&&(e.delete(u),g.dispose())}function p(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:p}}function Zg(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&es("WebGLRenderer: "+n+" extension not supported."),s}}}function $g(i,t,e,n){let s={},r=new WeakMap,o=new FinalizationRegistry(g=>delete s[g]);function a(g){l(g.target)}function l(g){g.index!==null&&t.remove(g.index);for(let f in g.attributes)t.remove(g.attributes[f]);g.removeEventListener("dispose",a),delete s[g.id],o.unregister(g);let x=r.get(g);x&&(t.remove(x),r.delete(g)),n.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,e.memory.geometries--}function c(g,x){return s[x.id]!==void 0||(x.addEventListener("dispose",a),s[x.id]=new WeakRef(x),o.register(x,x.id,x),e.memory.geometries++),x}function h(g){let x=g.attributes;for(let f in x)t.update(x[f],i.ARRAY_BUFFER)}function p(g){let x=g.index,f=g.attributes.position,m=0;if(f===void 0)return;let v=x!==null?x.count:f.count-1,T=f.count>=65535?nr:er,b=new T(Math.ceil(v/3)*6,1),A=b.array;if(x!==null){let _=x.array;m=x.version;for(let y=0,I=0;y<v;y+=3){let E=_[y+0],U=_[y+1],B=_[y+2];A[I++]=E,A[I++]=U,A[I++]=U,A[I++]=B,A[I++]=B,A[I++]=E}}else{m=f.version;for(let _=0,y=0;_<v;_+=3){let I=_+0,E=_+1,U=_+2;A[y++]=I,A[y++]=E,A[y++]=E,A[y++]=U,A[y++]=U,A[y++]=I}}b.version=m;let M=r.get(g);M&&t.remove(M),r.set(g,b)}function d(g){let x=r.get(g);if(x){let f=g.index;f!==null&&x.version<f.version&&p(g)}else p(g);return r.get(g)}function u(){for(let g in s){let x=s[g].deref();x!==void 0&&l(x)}}return{get:c,update:h,getWireframeAttribute:d,dispose:u}}function Kg(i,t,e){let n;function s(p){n=p}let r,o;function a(p){r=p.type,o=p.bytesPerElement}function l(p,d){i.drawElements(n,d,r,p*o),e.update(d,n,1)}function c(p,d,u){u!==0&&(i.drawElementsInstanced(n,d,r,p*o,u),e.update(d,n,u))}function h(p,d,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,p,0,u);let x=0;for(let f=0;f<u;f++)x+=d[f];e.update(x,n,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function Jg(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:pe("WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Qg(i,t,e){let n=new WeakMap,s=new xn;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,p=h!==void 0?h.length:0,d=n.get(a);if(d===void 0||d.count!==p){let I=function(){_.dispose(),n.delete(a),a.removeEventListener("dispose",I)};d!==void 0&&d.texture.dispose();let u=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,f=a.morphAttributes.position||[],m=a.morphAttributes.normal||[],v=a.morphAttributes.color||[],T=0;u===!0&&(T=1),g===!0&&(T=2),x===!0&&(T=3);let b=a.attributes.position.count*T,A=1;b>t.maxTextureSize&&(A=Math.ceil(b/t.maxTextureSize),b=t.maxTextureSize);let M=new Float32Array(b*A*4*p),_=new vo(M,b,A,p);_.type=oi,_.needsUpdate=!0;let y=T*4;for(let E=0;E<p;E++){let U=f[E],B=m[E],F=v[E],G=b*A*4*E;for(let H=0;H<U.count;H++){let Q=H*y;u===!0&&(s.fromBufferAttribute(U,H),M[G+Q+0]=s.x,M[G+Q+1]=s.y,M[G+Q+2]=s.z,M[G+Q+3]=0),g===!0&&(s.fromBufferAttribute(B,H),M[G+Q+4]=s.x,M[G+Q+5]=s.y,M[G+Q+6]=s.z,M[G+Q+7]=0),x===!0&&(s.fromBufferAttribute(F,H),M[G+Q+8]=s.x,M[G+Q+9]=s.y,M[G+Q+10]=s.z,M[G+Q+11]=F.itemSize===4?s.w:1)}}d={count:p,texture:_,size:new fe(b,A)},n.set(a,d),a.addEventListener("dispose",I)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let u=0;for(let x=0;x<c.length;x++)u+=c[x];let g=a.morphTargetsRelative?1:1-u;l.getUniforms().setValue(i,"morphTargetBaseInfluence",g),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function jg(i,t,e,n,s){let r=new WeakMap;function o(c){let h=s.render.frame,p=c.geometry,d=t.get(c,p);if(r.get(d)!==h&&(t.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let u=c.skeleton;r.get(u)!==h&&(u.update(),r.set(u,h))}return d}function a(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:o,dispose:a}}var t_={[xh]:"LINEAR_TONE_MAPPING",[vh]:"REINHARD_TONE_MAPPING",[yh]:"CINEON_TONE_MAPPING",[zo]:"ACES_FILMIC_TONE_MAPPING",[Sh]:"AGX_TONE_MAPPING",[bh]:"NEUTRAL_TONE_MAPPING",[Mh]:"CUSTOM_TONE_MAPPING"};function e_(i,t,e,n,s,r){let o=new yi(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new hn;h.setAttribute("position",new Kt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Kt([0,2,0,0,2,0],2));let p=new ja({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new _e(h,p),u=new Fo(-1,1,1,-1,0,1),g=null,x=null,f=!1,m,v=null,T=[],b=!1,A=performance.now();this.setSize=function(M,_){o.setSize(M,_),a!==null&&a.setSize(M,_),l!==null&&l.setSize(M,_);for(let y=0;y<T.length;y++){let I=T[y];I.setSize&&I.setSize(M,_)}},this.setEffects=function(M){T=M,b=T.length>0&&T[0].isRenderPass===!0;let _=o.width,y=o.height;T.length>0&&a===null&&(a=new yi(_,y,{type:Vi,depthBuffer:!1,stencilBuffer:!1}),l=new yi(_,y,{type:Vi,depthBuffer:!1,stencilBuffer:!1}));let I=s===!0&&T.some(E=>E.needsDepthTexture===!0);I!==(o.depthTexture!==null)&&(I===!0&&c===null&&(c=new Ts(_,y),r===!0&&(c.format=ls,c.type=lr)),o.dispose(),o.depthTexture=I?c:null,o.resolveDepthBuffer=I,o.storeMultisampledDepthBuffer=I);for(let E=0;E<T.length;E++){let U=T[E];U.setSize&&U.setSize(_,y),I&&U.needsDepthTexture===!0&&U.setDepthTexture&&U.setDepthTexture(c)}},this.begin=function(M,_){if(f||M.toneMapping===os&&T.length===0)return!1;if(v=_,_!==null){let y=_.width,I=_.height;(o.width!==y||o.height!==I)&&this.setSize(y,I)}return b===!1&&M.setRenderTarget(o),m=M.toneMapping,M.toneMapping=os,!0},this.hasRenderPass=function(){return b},this.end=function(M){M.toneMapping=m,f=!0;let _=performance.now(),y=(_-A)/1e3;A=_;let I=o,E=a;for(let U=0;U<T.length;U++){let B=T[U];B.enabled!==!1&&(B.render(M,E,I,y),B.needsSwap!==!1&&(I=E,E=E===a?l:a))}if(g!==M.outputColorSpace||x!==M.toneMapping){g=M.outputColorSpace,x=M.toneMapping,p.defines={},Ge.getTransfer(g)===an&&(p.defines.SRGB_TRANSFER="");let U=t_[x];U&&(p.defines[U]=""),p.needsUpdate=!0}p.uniforms.tDiffuse.value=I.texture,M.setRenderTarget(v),M.render(d,u),v=null,f=!1},this.isCompositing=function(){return f},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),p.dispose()}}var ff=new Xn,pf=new Ts(1,1),mf=new wo(1),gf=new vo,_f=new Ka,xf=new bo,Xd=[],qd=[],Yd=new Float32Array(16),Zd=new Float32Array(9),$d=new Float32Array(4);function Qr(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Xd[s];if(r===void 0&&(r=new Float32Array(s),Xd[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function kn(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Gn(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function oc(i,t){let e=qd[t];e===void 0&&(e=new Int32Array(t),qd[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function n_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function i_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(kn(e,t))return;i.uniform2fv(this.addr,t),Gn(e,t)}}function s_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(kn(e,t))return;i.uniform3fv(this.addr,t),Gn(e,t)}}function r_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(kn(e,t))return;i.uniform4fv(this.addr,t),Gn(e,t)}}function o_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(kn(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Gn(e,t)}else{if(kn(e,n))return;$d.set(n),i.uniformMatrix2fv(this.addr,!1,$d),Gn(e,n)}}function a_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(kn(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Gn(e,t)}else{if(kn(e,n))return;Zd.set(n),i.uniformMatrix3fv(this.addr,!1,Zd),Gn(e,n)}}function l_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(kn(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Gn(e,t)}else{if(kn(e,n))return;Yd.set(n),i.uniformMatrix4fv(this.addr,!1,Yd),Gn(e,n)}}function c_(i,t){let e=this.cache;t=Number(t),e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function h_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(kn(e,t))return;i.uniform2iv(this.addr,t),Gn(e,t)}}function u_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(kn(e,t))return;i.uniform3iv(this.addr,t),Gn(e,t)}}function d_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(kn(e,t))return;i.uniform4iv(this.addr,t),Gn(e,t)}}function f_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function p_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(kn(e,t))return;i.uniform2uiv(this.addr,t),Gn(e,t)}}function m_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(kn(e,t))return;i.uniform3uiv(this.addr,t),Gn(e,t)}}function g_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(kn(e,t))return;i.uniform4uiv(this.addr,t),Gn(e,t)}}function ac(i){return i.version===0&&(i.compareFunction=Nh,i.needsUpdate=!0),i}function __(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=ac(pf):r=ff,e.setTexture2D(t||r,s)}function x_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||_f,s)}function v_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=ac(mf):r=xf,e.setTextureCube(t||r,s)}function y_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||gf,s)}function M_(i){switch(i){case 5126:return n_;case 35664:return i_;case 35665:return s_;case 35666:return r_;case 35674:return o_;case 35675:return a_;case 35676:return l_;case 5124:case 35670:return c_;case 35667:case 35671:return h_;case 35668:case 35672:return u_;case 35669:case 35673:return d_;case 5125:return f_;case 36294:return p_;case 36295:return m_;case 36296:return g_;case 35678:case 36198:case 36298:case 36306:case 35682:return __;case 35679:case 36299:case 36307:return x_;case 35680:case 36300:case 36308:case 36293:return v_;case 36289:case 36303:case 36311:case 36292:return y_}}function S_(i,t){i.uniform1fv(this.addr,t)}function b_(i,t){let e=Qr(t,this.size,2);i.uniform2fv(this.addr,e)}function w_(i,t){let e=Qr(t,this.size,3);i.uniform3fv(this.addr,e)}function A_(i,t){let e=Qr(t,this.size,4);i.uniform4fv(this.addr,e)}function T_(i,t){let e=Qr(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function E_(i,t){let e=Qr(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function R_(i,t){let e=Qr(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function C_(i,t){i.uniform1iv(this.addr,t)}function I_(i,t){i.uniform2iv(this.addr,t)}function P_(i,t){i.uniform3iv(this.addr,t)}function L_(i,t){i.uniform4iv(this.addr,t)}function D_(i,t){i.uniform1uiv(this.addr,t)}function N_(i,t){i.uniform2uiv(this.addr,t)}function U_(i,t){i.uniform3uiv(this.addr,t)}function F_(i,t){i.uniform4uiv(this.addr,t)}function O_(i,t,e){let n=this.cache,s=t.length,r=oc(e,s);kn(n,r)||(i.uniform1iv(this.addr,r),Gn(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=ac(pf):o=ff;for(let a=0;a!==s;++a)e.setTexture2D(t[a]||o,r[a])}function B_(i,t,e){let n=this.cache,s=t.length,r=oc(e,s);kn(n,r)||(i.uniform1iv(this.addr,r),Gn(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||_f,r[o])}function z_(i,t,e){let n=this.cache,s=t.length,r=oc(e,s);kn(n,r)||(i.uniform1iv(this.addr,r),Gn(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=ac(mf):o=xf;for(let a=0;a!==s;++a)e.setTextureCube(t[a]||o,r[a])}function k_(i,t,e){let n=this.cache,s=t.length,r=oc(e,s);kn(n,r)||(i.uniform1iv(this.addr,r),Gn(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||gf,r[o])}function G_(i){switch(i){case 5126:return S_;case 35664:return b_;case 35665:return w_;case 35666:return A_;case 35674:return T_;case 35675:return E_;case 35676:return R_;case 5124:case 35670:return C_;case 35667:case 35671:return I_;case 35668:case 35672:return P_;case 35669:case 35673:return L_;case 5125:return D_;case 36294:return N_;case 36295:return U_;case 36296:return F_;case 35678:case 36198:case 36298:case 36306:case 35682:return O_;case 35679:case 36299:case 36307:return B_;case 35680:case 36300:case 36308:case 36293:return z_;case 36289:case 36303:case 36311:case 36292:return k_}}var qh=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=M_(e.type)}},Yh=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=G_(e.type)}},Zh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},Hh=/(\w+)(\])?(\[|\.)?/g;function Kd(i,t){i.seq.push(t),i.map[t.id]=t}function V_(i,t,e){let n=i.name,s=n.length;for(Hh.lastIndex=0;;){let r=Hh.exec(n),o=Hh.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Kd(e,c===void 0?new qh(a,i,t):new Yh(a,i,t));break}else{let p=e.map[a];p===void 0&&(p=new Zh(a),Kd(e,p)),e=p}}}var Kr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=t.getActiveUniform(e,o),l=t.getUniformLocation(e,a.name);V_(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function Jd(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var H_=37297,W_=0;function X_(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var Qd=new Se;function q_(i){Ge._getMatrix(Qd,Ge.workingColorSpace,i);let t=`mat3( ${Qd.elements.map(e=>e.toFixed(4))} )`;switch(Ge.getTransfer(i)){case _o:return[t,"LinearTransferOETF"];case an:return[t,"sRGBTransferOETF"];default:return ge("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function jd(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+X_(i.getShaderSource(t),a)}else return r}function Y_(i,t){let e=q_(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Z_={[xh]:"Linear",[vh]:"Reinhard",[yh]:"Cineon",[zo]:"ACESFilmic",[Sh]:"AgX",[bh]:"Neutral",[Mh]:"Custom"};function $_(i,t){let e=Z_[t];return e===void 0?(ge("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var ec=new k;function K_(){Ge.getLuminanceCoefficients(ec);let i=ec.x.toFixed(4),t=ec.y.toFixed(4),e=ec.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function J_(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ko).join(`
`)}function Q_(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function j_(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function Ko(i){return i!==""}function tf(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function ef(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var tx=/^[ \t]*#include +<([\w\d./]+)>/gm;function $h(i){return i.replace(tx,ex)}function ex(i,t){let e=Pe[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return $h(e)}var nx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function nf(i){return i.replace(nx,ix)}function ix(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function sf(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var sx={[rr]:"SHADOWMAP_TYPE_PCF",[qr]:"SHADOWMAP_TYPE_VSM"};function rx(i){return sx[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var ox={[Ws]:"ENVMAP_MODE_REFRACTION"};function ax(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":ox[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var lx={[fl]:"ENVMAP_BLENDING_MULTIPLY",[Md]:"ENVMAP_BLENDING_MIX",[Sd]:"ENVMAP_BLENDING_ADD"};function cx(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":lx[i.combine]||"ENVMAP_BLENDING_NONE"}function hx(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=rx(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=ax(e),p=cx(e),d=J_(e),u=Q_(r),g=s.createProgram(),x,f,m=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,u].filter(Ko).join(`
`),x.length>0&&(x+=`
`),f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,u].filter(Ko).join(`
`),f.length>0&&(f+=`
`)):(x=[sf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,u,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ko).join(`
`),f=[sf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,u,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+p:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==os?"#define TONE_MAPPING":"",e.toneMapping!==os?Pe.tonemapping_pars_fragment:"",e.toneMapping!==os?$_("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Pe.colorspace_pars_fragment,Y_("linearToOutputTexel",e.outputColorSpace),K_(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ko).join(`
`)),o=$h(o),o=tf(o,e),o=ef(o,e),a=$h(a),a=tf(a,e),a=ef(a,e),o=nf(o),a=nf(a),e.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,f=["#define varying in",e.glslVersion===Uh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Uh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let v=m+x+o,T=m+f+a,b=Jd(s,s.VERTEX_SHADER,v),A=Jd(s,s.FRAGMENT_SHADER,T);s.attachShader(g,b),s.attachShader(g,A),e.index0AttributeName!==void 0?s.bindAttribLocation(g,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function M(E){if(i.debug.checkShaderErrors){let U=s.getProgramInfoLog(g)||"",B=s.getShaderInfoLog(b)||"",F=s.getShaderInfoLog(A)||"",G=U.trim(),H=B.trim(),Q=F.trim(),V=!0,j=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(V=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,g,b,A);else{let Y=jd(s,b,"vertex"),lt=jd(s,A,"fragment");pe("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+E.name+`
Material Type: `+E.type+`

Program Info Log: `+G+`
`+Y+`
`+lt)}else G!==""?ge("WebGLProgram: Program Info Log:",G):(H===""||Q==="")&&(j=!1);j&&(E.diagnostics={runnable:V,programLog:G,vertexShader:{log:H,prefix:x},fragmentShader:{log:Q,prefix:f}})}s.deleteShader(b),s.deleteShader(A),_=new Kr(s,g),y=j_(s,g)}let _;this.getUniforms=function(){return _===void 0&&M(this),_};let y;this.getAttributes=function(){return y===void 0&&M(this),y};let I=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=s.getProgramParameter(g,H_)),I},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=W_++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=b,this.fragmentShader=A,this}var ux=0,Kh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Jh(t),e.set(t,n)),n}},Jh=class{constructor(t){this.id=ux++,this.code=t,this.usedTimes=0}};function dx(i){return i===Xs||i===qo||i===Yo}function fx(i,t,e,n,s,r){let o=new Br,a=new Kh,l=new Set,c=[],h=new Map,p=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function u(_){return l.add(_),_===0?"uv":`uv${_}`}function g(_,y,I,E,U,B){let F=E.fog,G=U.geometry,H=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?E.environment:null,Q=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,V=t.get(_.envMap||H,Q),j=d[_.type],Y=n.precision;_.precision!==null&&(Y=n.getMaxPrecision(_.precision),Y!==_.precision&&ge("WebGLProgram.getParameters:",_.precision,"not supported, using",Y,"instead."));let lt=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,Pt=lt!==void 0?lt.length:0,Ht=0;G.morphAttributes.position!==void 0&&(Ht=1),G.morphAttributes.normal!==void 0&&(Ht=2),G.morphAttributes.color!==void 0&&(Ht=3);let be,rt,Ft,Zt;if(j){let Dt=hs[j];be=Dt.vertexShader,rt=Dt.fragmentShader}else{be=_.vertexShader,rt=_.fragmentShader;let Dt=a.getVertexShaderStage(_),we=a.getFragmentShaderStage(_);a.update(_,Dt,we),Ft=Dt.id,Zt=we.id}let jt=i.getRenderTarget(),St=i.state.buffers.depth.getReversed(),ye=U.isInstancedMesh===!0,yn=U.isBatchedMesh===!0,se=!!_.map,He=!!_.matcap,ln=!!V,Fe=ln&&V.isPMREMTexture===!0,Nn=!!_.aoMap,wn=!!_.lightMap,li=!!_.bumpMap&&_.wireframe===!1,pn=!!_.normalMap,ti=!!_.displacementMap,Mn=!!_.emissiveMap,mn=!!_.metalnessMap,Yn=!!_.roughnessMap,ci=_.anisotropy>0,z=_.clearcoat>0,hi=_.diffuseRoughness>0,ie=_.dispersion>0,Le=_.retroreflectivity>0,Rt=_.iridescence>0,Cn=_.sheen>0,le=_.transmission>0,Me=ci&&!!_.anisotropyMap,R=z&&!!_.clearcoatMap,S=z&&!!_.clearcoatNormalMap,W=z&&!!_.clearcoatRoughnessMap,dt=hi&&!!_.diffuseRoughnessMap,ot=Rt&&!!_.iridescenceMap,wt=Rt&&!!_.iridescenceThicknessMap,Ct=Cn&&!!_.sheenColorMap,it=Cn&&!!_.sheenRoughnessMap,st=!!_.specularMap,At=!!_.specularColorMap,Wt=!!_.specularIntensityMap,N=le&&!!_.transmissionMap,nt=le&&!!_.thicknessMap,ft=!!_.gradientMap,Mt=!!_.alphaMap,Lt=_.alphaTest>0,Ut=!!_.alphaHash,he=!!_.extensions,mt=os;_.toneMapped&&(jt===null||jt.isXRRenderTarget===!0)&&(mt=i.toneMapping);let ve=Fe?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,te={shaderID:j,shaderType:_.type,shaderName:_.name,vertexShader:be,fragmentShader:rt,defines:_.defines,customVertexShaderID:Ft,customFragmentShaderID:Zt,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:Y,batching:yn,batchingColor:yn&&U._colorsTexture!==null,instancing:ye,instancingColor:ye&&U.instanceColor!==null,instancingMorph:ye&&U.morphTexture!==null,outputColorSpace:jt===null?i.outputColorSpace:jt.isXRRenderTarget===!0?jt.texture.colorSpace:Ge.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:se,matcap:He,envMap:ln,envMapMode:ln&&V.mapping,envMapPMREM:Fe,envMapMaxLod:Fe?ve.length-1:null,envMapSize:Fe?ve[0].width:null,aoMap:Nn,lightMap:wn,bumpMap:li,normalMap:pn,displacementMap:ti,emissiveMap:Mn,normalMapObjectSpace:pn&&_.normalMapType===Ad,normalMapTangentSpace:pn&&_.normalMapType===Ql,packedNormalMap:pn&&_.normalMapType===Ql&&dx(_.normalMap.format),metalnessMap:mn,roughnessMap:Yn,anisotropy:ci,anisotropyMap:Me,clearcoat:z,clearcoatMap:R,clearcoatNormalMap:S,clearcoatRoughnessMap:W,diffuseRoughness:hi,diffuseRoughnessMap:dt,dispersion:ie,retroreflection:Le,iridescence:Rt,iridescenceMap:ot,iridescenceThicknessMap:wt,sheen:Cn,sheenColorMap:Ct,sheenRoughnessMap:it,specularMap:st,specularColorMap:At,specularIntensityMap:Wt,transmission:le,transmissionMap:N,thicknessMap:nt,gradientMap:ft,opaque:_.transparent===!1&&_.blending===Yr&&_.alphaToCoverage===!1,alphaMap:Mt,alphaTest:Lt,alphaHash:Ut,combine:_.combine,mapUv:se&&u(_.map.channel),aoMapUv:Nn&&u(_.aoMap.channel),lightMapUv:wn&&u(_.lightMap.channel),bumpMapUv:li&&u(_.bumpMap.channel),normalMapUv:pn&&u(_.normalMap.channel),displacementMapUv:ti&&u(_.displacementMap.channel),emissiveMapUv:Mn&&u(_.emissiveMap.channel),metalnessMapUv:mn&&u(_.metalnessMap.channel),roughnessMapUv:Yn&&u(_.roughnessMap.channel),anisotropyMapUv:Me&&u(_.anisotropyMap.channel),clearcoatMapUv:R&&u(_.clearcoatMap.channel),clearcoatNormalMapUv:S&&u(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:W&&u(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:dt&&u(_.diffuseRoughnessMap.channel),iridescenceMapUv:ot&&u(_.iridescenceMap.channel),iridescenceThicknessMapUv:wt&&u(_.iridescenceThicknessMap.channel),sheenColorMapUv:Ct&&u(_.sheenColorMap.channel),sheenRoughnessMapUv:it&&u(_.sheenRoughnessMap.channel),specularMapUv:st&&u(_.specularMap.channel),specularColorMapUv:At&&u(_.specularColorMap.channel),specularIntensityMapUv:Wt&&u(_.specularIntensityMap.channel),transmissionMapUv:N&&u(_.transmissionMap.channel),thicknessMapUv:nt&&u(_.thicknessMap.channel),alphaMapUv:Mt&&u(_.alphaMap.channel),vertexTangents:!!G.attributes.tangent&&(pn||ci),vertexNormals:!!G.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!G.attributes.uv&&(se||Mt),fog:!!F,useFog:_.fog===!0,fogExp2:!!F&&F.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||G.attributes.normal===void 0&&pn===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:p,reversedDepthBuffer:St,skinning:U.isSkinnedMesh===!0,hasPositionAttribute:G.attributes.position!==void 0,morphTargets:G.morphAttributes.position!==void 0,morphNormals:G.morphAttributes.normal!==void 0,morphColors:G.morphAttributes.color!==void 0,morphTargetsCount:Pt,morphTextureStride:Ht,numSunLights:y.sun.length,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numSunLightShadows:y.sunShadowMap.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbeGrids:B.filter(Dt=>Dt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&I.length>0,shadowMapType:i.shadowMap.type,toneMapping:mt,decodeVideoTexture:se&&_.map.isVideoTexture===!0&&Ge.getTransfer(_.map.colorSpace)===an,decodeVideoTextureEmissive:Mn&&_.emissiveMap.isVideoTexture===!0&&Ge.getTransfer(_.emissiveMap.colorSpace)===an,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===On,flipSided:_.side===ri,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:he&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(he&&_.extensions.multiDraw===!0||yn)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return te.vertexUv1s=l.has(1),te.vertexUv2s=l.has(2),te.vertexUv3s=l.has(3),l.clear(),te}function x(_){let y=[];if(_.shaderID?y.push(_.shaderID):(y.push(_.customVertexShaderID),y.push(_.customFragmentShaderID)),_.defines!==void 0)for(let I in _.defines)y.push(I),y.push(_.defines[I]);return _.isRawShaderMaterial===!1&&(f(y,_),m(y,_)),y.push(_.customProgramCacheKey),y.join()}function f(_,y){_.push(y.precision),_.push(y.outputColorSpace),_.push(y.envMapMode),_.push(y.envMapPMREM),_.push(y.envMapMaxLod),_.push(y.envMapSize),_.push(y.mapUv),_.push(y.alphaMapUv),_.push(y.lightMapUv),_.push(y.aoMapUv),_.push(y.bumpMapUv),_.push(y.normalMapUv),_.push(y.displacementMapUv),_.push(y.emissiveMapUv),_.push(y.metalnessMapUv),_.push(y.roughnessMapUv),_.push(y.anisotropyMapUv),_.push(y.clearcoatMapUv),_.push(y.clearcoatNormalMapUv),_.push(y.clearcoatRoughnessMapUv),_.push(y.diffuseRoughnessMapUv),_.push(y.iridescenceMapUv),_.push(y.iridescenceThicknessMapUv),_.push(y.sheenColorMapUv),_.push(y.sheenRoughnessMapUv),_.push(y.specularMapUv),_.push(y.specularColorMapUv),_.push(y.specularIntensityMapUv),_.push(y.transmissionMapUv),_.push(y.thicknessMapUv),_.push(y.combine),_.push(y.fogExp2),_.push(y.sizeAttenuation),_.push(y.morphTargetsCount),_.push(y.numSunLights),_.push(y.numDirLights),_.push(y.numPointLights),_.push(y.numSpotLights),_.push(y.numSpotLightMaps),_.push(y.numHemiLights),_.push(y.numRectAreaLights),_.push(y.numSunLightShadows),_.push(y.numDirLightShadows),_.push(y.numPointLightShadows),_.push(y.numSpotLightShadows),_.push(y.numSpotLightShadowsWithMaps),_.push(y.numLightProbeGrids),_.push(y.shadowMapType),_.push(y.toneMapping),_.push(y.numClippingPlanes),_.push(y.numClipIntersection),_.push(y.depthPacking)}function m(_,y){o.disableAll(),y.instancing&&o.enable(0),y.instancingColor&&o.enable(1),y.instancingMorph&&o.enable(2),y.matcap&&o.enable(3),y.envMap&&o.enable(4),y.normalMapObjectSpace&&o.enable(5),y.normalMapTangentSpace&&o.enable(6),y.clearcoat&&o.enable(7),y.iridescence&&o.enable(8),y.alphaTest&&o.enable(9),y.vertexColors&&o.enable(10),y.vertexAlphas&&o.enable(11),y.vertexUv1s&&o.enable(12),y.vertexUv2s&&o.enable(13),y.vertexUv3s&&o.enable(14),y.vertexTangents&&o.enable(15),y.anisotropy&&o.enable(16),y.alphaHash&&o.enable(17),y.batching&&o.enable(18),y.dispersion&&o.enable(19),y.retroreflection&&o.enable(24),y.diffuseRoughness&&o.enable(25),y.batchingColor&&o.enable(20),y.gradientMap&&o.enable(21),y.packedNormalMap&&o.enable(22),y.vertexNormals&&o.enable(23),_.push(o.mask),o.disableAll(),y.fog&&o.enable(0),y.useFog&&o.enable(1),y.flatShading&&o.enable(2),y.logarithmicDepthBuffer&&o.enable(3),y.reversedDepthBuffer&&o.enable(4),y.skinning&&o.enable(5),y.morphTargets&&o.enable(6),y.morphNormals&&o.enable(7),y.morphColors&&o.enable(8),y.premultipliedAlpha&&o.enable(9),y.shadowMapEnabled&&o.enable(10),y.doubleSided&&o.enable(11),y.flipSided&&o.enable(12),y.useDepthPacking&&o.enable(13),y.dithering&&o.enable(14),y.transmission&&o.enable(15),y.sheen&&o.enable(16),y.opaque&&o.enable(17),y.pointsUvs&&o.enable(18),y.decodeVideoTexture&&o.enable(19),y.decodeVideoTextureEmissive&&o.enable(20),y.alphaToCoverage&&o.enable(21),y.numLightProbeGrids>0&&o.enable(22),y.hasPositionAttribute&&o.enable(23),_.push(o.mask)}function v(_){let y=d[_.type],I;if(y){let E=hs[y];I=Bd.clone(E.uniforms)}else I=_.uniforms;return I}function T(_,y){let I=h.get(y);return I!==void 0?++I.usedTimes:(I=new hx(i,y,_,s),c.push(I),h.set(y,I)),I}function b(_){if(--_.usedTimes===0){let y=c.indexOf(_);c[y]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function A(_){a.remove(_)}function M(){a.dispose()}return{getParameters:g,getProgramCacheKey:x,getUniforms:v,acquireProgram:T,releaseProgram:b,releaseShaderCache:A,programs:c,dispose:M}}function px(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function mx(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function rf(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function of(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(d){let u=0;return d.isInstancedMesh&&(u+=2),d.isSkinnedMesh&&(u+=1),u}function a(d,u,g,x,f,m){let v=i[t];return v===void 0?(v={id:d.id,object:d,geometry:u,material:g,materialVariant:o(d),groupOrder:x,renderOrder:d.renderOrder,z:f,group:m},i[t]=v):(v.id=d.id,v.object=d,v.geometry=u,v.material=g,v.materialVariant=o(d),v.groupOrder=x,v.renderOrder=d.renderOrder,v.z=f,v.group=m),t++,v}function l(d,u,g,x,f,m,v){v.reversedDepth===!0&&(f=-f);let T=a(d,u,g,x,f,m);g.transmission>0?n.push(T):g.transparent===!0?s.push(T):e.push(T)}function c(d,u,g,x,f,m){let v=a(d,u,g,x,f,m);g.transmission>0?n.unshift(v):g.transparent===!0?s.unshift(v):e.unshift(v)}function h(d,u){e.length>1&&e.sort(d||mx),n.length>1&&n.sort(u||rf),s.length>1&&s.sort(u||rf)}function p(){for(let d=t,u=i.length;d<u;d++){let g=i[d];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:p,sort:h}}function gx(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new of,i.set(n,[o])):s>=r.length?(o=new of,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function _x(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new k,color:new oe};break;case"SpotLight":e={position:new k,direction:new k,color:new oe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new k,color:new oe,distance:0,decay:0};break;case"HemisphereLight":e={direction:new k,skyColor:new oe,groundColor:new oe};break;case"RectAreaLight":e={color:new oe,position:new k,halfWidth:new k,halfHeight:new k};break}return i[t.id]=e,e}}}function xx(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new fe};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new fe};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new fe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var vx=0;function yx(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Mx(i){let t=new _x,e=xx(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new k,r=new je,o=new je;function a(c){let h=0,p=0,d=0,u=0,g=0,x=0,f=0,m=0,v=0,T=0,b=0,A=0,M=0,_=0,y=0,I=0;c.sort(yx);for(let U=0,B=c.length;U<B;U++){let F=c[U],G=F.color,H=F.intensity,Q=F.distance,V=null;if(F.shadow&&F.shadow.map&&(F.shadow.map.texture.format===Xs?V=F.shadow.map.texture:V=F.shadow.map.depthTexture||F.shadow.map.texture),F.isAmbientLight)h+=G.r*H,p+=G.g*H,d+=G.b*H;else if(F.isSunLight){let j=t.get(F);if(j.color.copy(F.color).multiplyScalar(F.intensity),F.castShadow){let Y=F.shadow,lt=e.get(F);lt.shadowIntensity=Y.intensity,lt.shadowBias=Y.bias,lt.shadowNormalBias=Y.normalBias,lt.shadowRadius=Y.radius,lt.shadowMapSize.copy(Y.mapSize).multiply(Y.getFrameExtents()),n.sunShadow[g]=lt,n.sunShadowMap[g]=V;let Pt=Y.getViewportCount();for(let Ht=0;Ht<Pt;Ht++)n.sunShadowMatrix[x+Ht]=Y.getMatrix(Ht),n.sunShadowCascade[x+Ht]=Y._cascadeData[Ht];x+=Pt,g++}n.sun[u]=j,u++}else if(F.isDirectionalLight){let j=t.get(F);if(j.color.copy(F.color).multiplyScalar(F.intensity),F.castShadow){let Y=F.shadow,lt=e.get(F);lt.shadowIntensity=Y.intensity,lt.shadowBias=Y.bias,lt.shadowNormalBias=Y.normalBias,lt.shadowRadius=Y.radius,lt.shadowMapSize=Y.mapSize,n.directionalShadow[f]=lt,n.directionalShadowMap[f]=V,n.directionalShadowMatrix[f]=F.shadow.matrix,A++}n.directional[f]=j,f++}else if(F.isSpotLight){let j=t.get(F);j.position.setFromMatrixPosition(F.matrixWorld),j.color.copy(G).multiplyScalar(H),j.distance=Q,j.coneCos=Math.cos(F.angle),j.penumbraCos=Math.cos(F.angle*(1-F.penumbra)),j.decay=F.decay,n.spot[v]=j;let Y=F.shadow;if(F.map&&(n.spotLightMap[y]=F.map,y++,Y.updateMatrices(F),F.castShadow&&I++),n.spotLightMatrix[v]=Y.matrix,F.castShadow){let lt=e.get(F);lt.shadowIntensity=Y.intensity,lt.shadowBias=Y.bias,lt.shadowNormalBias=Y.normalBias,lt.shadowRadius=Y.radius,lt.shadowMapSize=Y.mapSize,n.spotShadow[v]=lt,n.spotShadowMap[v]=V,_++}v++}else if(F.isRectAreaLight){let j=t.get(F);j.color.copy(G).multiplyScalar(H),j.halfWidth.set(F.width*.5,0,0),j.halfHeight.set(0,F.height*.5,0),n.rectArea[T]=j,T++}else if(F.isPointLight){let j=t.get(F);if(j.color.copy(F.color).multiplyScalar(F.intensity),j.distance=F.distance,j.decay=F.decay,F.castShadow){let Y=F.shadow,lt=e.get(F);lt.shadowIntensity=Y.intensity,lt.shadowBias=Y.bias,lt.shadowNormalBias=Y.normalBias,lt.shadowRadius=Y.radius,lt.shadowMapSize=Y.mapSize,lt.shadowCameraNear=Y.camera.near,lt.shadowCameraFar=Y.camera.far,n.pointShadow[m]=lt,n.pointShadowMap[m]=V,n.pointShadowMatrix[m]=F.shadow.matrix,M++}n.point[m]=j,m++}else if(F.isHemisphereLight){let j=t.get(F);j.skyColor.copy(F.color).multiplyScalar(H),j.groundColor.copy(F.groundColor).multiplyScalar(H),n.hemi[b]=j,b++}}T>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=zt.LTC_FLOAT_1,n.rectAreaLTC2=zt.LTC_FLOAT_2):(n.rectAreaLTC1=zt.LTC_HALF_1,n.rectAreaLTC2=zt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=p,n.ambient[2]=d;let E=n.hash;(E.sunLength!==u||E.directionalLength!==f||E.pointLength!==m||E.spotLength!==v||E.rectAreaLength!==T||E.hemiLength!==b||E.numSunShadows!==g||E.numDirectionalShadows!==A||E.numPointShadows!==M||E.numSpotShadows!==_||E.numSpotMaps!==y)&&(n.sun.length=u,n.directional.length=f,n.spot.length=v,n.rectArea.length=T,n.point.length=m,n.hemi.length=b,n.sunShadow.length=g,n.sunShadowMap.length=g,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=A,n.directionalShadowMap.length=A,n.directionalShadowMatrix.length=A,n.pointShadow.length=M,n.pointShadowMap.length=M,n.pointShadowMatrix.length=M,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+y-I,n.spotLightMap.length=y,n.numSpotLightShadowsWithMaps=I,E.sunLength=u,E.directionalLength=f,E.pointLength=m,E.spotLength=v,E.rectAreaLength=T,E.hemiLength=b,E.numSunShadows=g,E.numDirectionalShadows=A,E.numPointShadows=M,E.numSpotShadows=_,E.numSpotMaps=y,n.version=vx++)}function l(c,h){let p=0,d=0,u=0,g=0,x=0,f=0,m=h.matrixWorldInverse;for(let v=0,T=c.length;v<T;v++){let b=c[v];if(b.isSunLight){let A=n.sun[p];A.direction.setFromMatrixPosition(b.matrixWorld),A.direction.transformDirection(m),p++}else if(b.isDirectionalLight){let A=n.directional[d];A.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(m),d++}else if(b.isSpotLight){let A=n.spot[g];A.position.setFromMatrixPosition(b.matrixWorld),A.position.applyMatrix4(m),A.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(m),g++}else if(b.isRectAreaLight){let A=n.rectArea[x];A.position.setFromMatrixPosition(b.matrixWorld),A.position.applyMatrix4(m),o.identity(),r.copy(b.matrixWorld),r.premultiply(m),o.extractRotation(r),A.halfWidth.set(b.width*.5,0,0),A.halfHeight.set(0,b.height*.5,0),A.halfWidth.applyMatrix4(o),A.halfHeight.applyMatrix4(o),x++}else if(b.isPointLight){let A=n.point[u];A.position.setFromMatrixPosition(b.matrixWorld),A.position.applyMatrix4(m),u++}else if(b.isHemisphereLight){let A=n.hemi[f];A.direction.setFromMatrixPosition(b.matrixWorld),A.direction.transformDirection(m),f++}}}return{setup:a,setupView:l,state:n}}function af(i){let t=new Mx(i),e=[],n=[],s=[];function r(p){h.camera=p,e.length=0,n.length=0,s.length=0}function o(p){p.isLightProbeGrid?s.push(p):e.push(p)}function a(p){n.push(p)}function l(){t.setup(e),s.sort((p,d)=>p.priority-d.priority||p.id-d.id)}function c(p){t.setupView(e,p)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function Sx(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new af(i),t.set(s,[a])):r>=o.length?(a=new af(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var bx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,wx=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Ax=[new k(1,0,0),new k(-1,0,0),new k(0,1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1)],Tx=[new k(0,-1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1),new k(0,-1,0),new k(0,-1,0)],lf=new je,$o=new k,Wh=new k;function Ex(i,t,e){let n=new Bs,s=new fe,r=new fe,o=new xn,a=new tl,l=new el,c={},h=e.maxTextureSize,p={[Hs]:ri,[ri]:Hs,[On]:On},d=new rs({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new fe},radius:{value:4}},vertexShader:bx,fragmentShader:wx}),u=d.clone();u.defines.HORIZONTAL_PASS=1;let g=new hn;g.setAttribute("position",new vi(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new _e(g,d),f=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=rr;let m=this.type;this.render=function(M,_,y){if(f.enabled===!1||f.autoUpdate===!1&&f.needsUpdate===!1||M.length===0)return;this.type===nd&&(ge("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=rr);let I=i.getRenderTarget(),E=i.getActiveCubeFace(),U=i.getActiveMipmapLevel(),B=i.state;B.setBlending(or),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);let F=m!==this.type;F&&_.traverse(function(G){G.material&&(Array.isArray(G.material)?G.material.forEach(H=>H.needsUpdate=!0):G.material.needsUpdate=!0)});for(let G=0,H=M.length;G<H;G++){let Q=M[G],V=Q.shadow;if(V===void 0){ge("WebGLShadowMap:",Q,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let j=V.getFrameExtents();s.multiply(j),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/j.x),s.x=r.x*j.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/j.y),s.y=r.y*j.y,V.mapSize.y=r.y));let Y=i.state.buffers.depth.getReversed();if(V.camera._reversedDepth=Y,V.map===null||F===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===qr){if(Q.isPointLight){ge("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new yi(s.x,s.y,{format:Xs,type:Vi,minFilter:Wn,magFilter:Wn,generateMipmaps:!1}),V.map.texture.name=Q.name+".shadowMap",V.map.depthTexture=new Ts(s.x,s.y,oi),V.map.depthTexture.name=Q.name+".shadowMapDepth",V.map.depthTexture.format=ns,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Tn,V.map.depthTexture.magFilter=Tn}else Q.isPointLight?(V.map=new Jo(s.x),V.map.depthTexture=new wo(s.x,Gi)):(V.map=new yi(s.x,s.y),V.map.depthTexture=new Ts(s.x,s.y,Gi)),V.map.depthTexture.name=Q.name+".shadowMap",V.map.depthTexture.format=ns,this.type===rr?(V.map.depthTexture.compareFunction=Y?Dh:Lh,V.map.depthTexture.minFilter=Wn,V.map.depthTexture.magFilter=Wn):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Tn,V.map.depthTexture.magFilter=Tn);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==s.x||V.map.height!==s.y)&&V.map.setSize(s.x,s.y);let lt=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();Q.isPointLight!==!0&&V.updateMatrices(Q,y);let Pt=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:y.layers;for(let Ht=0;Ht<lt;Ht++){let be=V.getCamera(Ht);if(Q.isPointLight){let rt=V.camera,Ft=V.matrix,Zt=Q.distance||rt.far;Zt!==rt.far&&(rt.far=Zt,rt.updateProjectionMatrix()),$o.setFromMatrixPosition(Q.matrixWorld),rt.position.copy($o),Wh.copy(rt.position),Wh.add(Ax[Ht]),rt.up.copy(Tx[Ht]),rt.lookAt(Wh),rt.updateMatrixWorld(),Ft.makeTranslation(-$o.x,-$o.y,-$o.z),lf.multiplyMatrices(rt.projectionMatrix,rt.matrixWorldInverse),V._frustum.setFromProjectionMatrix(lf,rt.coordinateSystem,rt.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)i.setRenderTarget(V.map,Ht),i.clear();else{Ht===0&&(i.setRenderTarget(V.map),i.clear());let rt=V.getViewport(Ht);o.set(r.x*rt.x,r.y*rt.y,r.x*rt.z,r.y*rt.w),B.viewport(o)}n=V.getFrustum(Ht),b(_,y,be,Q,Pt,this.type)}V.isPointLightShadow!==!0&&this.type===qr&&v(V,y),V.needsUpdate=!1}m=this.type,f.needsUpdate=!1,i.setRenderTarget(I,E,U)};function v(M,_){let y=t.update(x);d.defines.VSM_SAMPLES!==M.blurSamples&&(d.defines.VSM_SAMPLES=M.blurSamples,u.defines.VSM_SAMPLES=M.blurSamples,d.needsUpdate=!0,u.needsUpdate=!0),M.mapPass===null?M.mapPass=new yi(s.x,s.y,{format:Xs,type:Vi}):(M.mapPass.width!==M.map.width||M.mapPass.height!==M.map.height)&&M.mapPass.setSize(M.map.width,M.map.height),d.uniforms.shadow_pass.value=M.map.depthTexture,d.uniforms.resolution.value.set(M.map.width,M.map.height),d.uniforms.radius.value=M.radius,i.setRenderTarget(M.mapPass),i.clear(),i.renderBufferDirect(_,null,y,d,x,null),u.uniforms.shadow_pass.value=M.mapPass.texture,u.uniforms.resolution.value.set(M.map.width,M.map.height),u.uniforms.radius.value=M.radius,i.setRenderTarget(M.map),i.clear(),i.renderBufferDirect(_,null,y,u,x,null)}function T(M,_,y,I){let E=null,U=y.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(U!==void 0)E=U;else if(E=y.isPointLight===!0?l:a,i.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let B=E.uuid,F=_.uuid,G=c[B];G===void 0&&(G={},c[B]=G);let H=G[F];H===void 0&&(H=E.clone(),G[F]=H,_.addEventListener("dispose",A)),E=H}if(E.visible=_.visible,E.wireframe=_.wireframe,I===qr?E.side=_.shadowSide!==null?_.shadowSide:_.side:E.side=_.shadowSide!==null?_.shadowSide:p[_.side],E.alphaMap=_.alphaMap,E.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,E.map=_.map,E.clipShadows=_.clipShadows,E.clippingPlanes=_.clippingPlanes,E.clipIntersection=_.clipIntersection,E.displacementMap=_.displacementMap,E.displacementScale=_.displacementScale,E.displacementBias=_.displacementBias,E.wireframeLinewidth=_.wireframeLinewidth,E.linewidth=_.linewidth,y.isPointLight===!0&&E.isMeshDistanceMaterial===!0){let B=i.properties.get(E);B.light=y}return E}function b(M,_,y,I,E,U){if(M.visible===!1)return;if(M.layers.test(E)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&U===qr)&&(!M.frustumCulled||M.intersectsFrustum(n))){M.modelViewMatrix.multiplyMatrices(y.matrixWorldInverse,M.matrixWorld);let G=t.update(M),H=M.material;if(Array.isArray(H)){let Q=G.groups;for(let V=0,j=Q.length;V<j;V++){let Y=Q[V],lt=H[Y.materialIndex];if(lt&&lt.visible){let Pt=T(M,lt,I,U);M.onBeforeShadow(i,M,_,y,G,Pt,Y),i.renderBufferDirect(y,null,G,Pt,M,Y),M.onAfterShadow(i,M,_,y,G,Pt,Y)}}}else if(H.visible){let Q=T(M,H,I,U);M.onBeforeShadow(i,M,_,y,G,Q,null),i.renderBufferDirect(y,null,G,Q,M,null),M.onAfterShadow(i,M,_,y,G,Q,null)}}let F=M.children;for(let G=0,H=F.length;G<H;G++)b(F[G],_,y,I,E,U)}function A(M){M.target.removeEventListener("dispose",A);for(let y in c){let I=c[y],E=M.target.uuid;E in I&&(I[E].dispose(),delete I[E])}}}function Rx(i,t){function e(){let N=!1,nt=new xn,ft=null,Mt=new xn(0,0,0,0);return{setMask:function(Lt){ft!==Lt&&!N&&(i.colorMask(Lt,Lt,Lt,Lt),ft=Lt)},setLocked:function(Lt){N=Lt},setClear:function(Lt,Ut,he,mt,ve){ve===!0&&(Lt*=mt,Ut*=mt,he*=mt),nt.set(Lt,Ut,he,mt),Mt.equals(nt)===!1&&(i.clearColor(Lt,Ut,he,mt),Mt.copy(nt))},reset:function(){N=!1,ft=null,Mt.set(-1,0,0,0)}}}function n(){let N=!1,nt=!1,ft=null,Mt=null,Lt=null;return{setReversed:function(Ut){if(nt!==Ut){let he=t.get("EXT_clip_control");Ut?he.clipControlEXT(he.LOWER_LEFT_EXT,he.ZERO_TO_ONE_EXT):he.clipControlEXT(he.LOWER_LEFT_EXT,he.NEGATIVE_ONE_TO_ONE_EXT),nt=Ut;let mt=Lt;Lt=null,this.setClear(mt)}},getReversed:function(){return nt},setTest:function(Ut){Ut?St(i.DEPTH_TEST):ye(i.DEPTH_TEST)},setMask:function(Ut){ft!==Ut&&!N&&(i.depthMask(Ut),ft=Ut)},setFunc:function(Ut){if(nt&&(Ut=Fd[Ut]),Mt!==Ut){switch(Ut){case Ba:i.depthFunc(i.NEVER);break;case za:i.depthFunc(i.ALWAYS);break;case ka:i.depthFunc(i.LESS);break;case Nr:i.depthFunc(i.LEQUAL);break;case Ga:i.depthFunc(i.EQUAL);break;case Va:i.depthFunc(i.GEQUAL);break;case Ha:i.depthFunc(i.GREATER);break;case Wa:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Mt=Ut}},setLocked:function(Ut){N=Ut},setClear:function(Ut){Lt!==Ut&&(Lt=Ut,nt&&(Ut=1-Ut),i.clearDepth(Ut))},reset:function(){N=!1,ft=null,Mt=null,Lt=null,nt=!1}}}function s(){let N=!1,nt=null,ft=null,Mt=null,Lt=null,Ut=null,he=null,mt=null,ve=null;return{setTest:function(te){N||(te?St(i.STENCIL_TEST):ye(i.STENCIL_TEST))},setMask:function(te){nt!==te&&!N&&(i.stencilMask(te),nt=te)},setFunc:function(te,Dt,we){(ft!==te||Mt!==Dt||Lt!==we)&&(i.stencilFunc(te,Dt,we),ft=te,Mt=Dt,Lt=we)},setOp:function(te,Dt,we){(Ut!==te||he!==Dt||mt!==we)&&(i.stencilOp(te,Dt,we),Ut=te,he=Dt,mt=we)},setLocked:function(te){N=te},setClear:function(te){ve!==te&&(i.clearStencil(te),ve=te)},reset:function(){N=!1,nt=null,ft=null,Mt=null,Lt=null,Ut=null,he=null,mt=null,ve=null}}}let r=new e,o=new n,a=new s,l={},c=new WeakMap,h={},p={},d={},u=new WeakMap,g=[],x=null,f=!1,m=null,v=null,T=null,b=null,A=null,M=null,_=null,y=new oe(0,0,0),I=0,E=!1,U=null,B=null,F=null,G=null,H=null,Q=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,j=0,Y=i.getParameter(i.VERSION);Y.indexOf("WebGL")!==-1?(j=parseFloat(/^WebGL (\d)/.exec(Y)[1]),V=j>=1):Y.indexOf("OpenGL ES")!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(Y)[1]),V=j>=2);let lt=null,Pt={},Ht=i.getParameter(i.SCISSOR_BOX),be=i.getParameter(i.VIEWPORT),rt=new xn().fromArray(Ht),Ft=new xn().fromArray(be);function Zt(N,nt,ft,Mt){let Lt=new Uint8Array(4),Ut=i.createTexture();i.bindTexture(N,Ut),i.texParameteri(N,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(N,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let he=0;he<ft;he++)N===i.TEXTURE_3D||N===i.TEXTURE_2D_ARRAY?i.texImage3D(nt,0,i.RGBA,1,1,Mt,0,i.RGBA,i.UNSIGNED_BYTE,Lt):i.texImage2D(nt+he,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Lt);return Ut}let jt={};jt[i.TEXTURE_2D]=Zt(i.TEXTURE_2D,i.TEXTURE_2D,1),jt[i.TEXTURE_CUBE_MAP]=Zt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),jt[i.TEXTURE_2D_ARRAY]=Zt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),jt[i.TEXTURE_3D]=Zt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),St(i.DEPTH_TEST),o.setFunc(Nr),pn(!1),ti(fh),St(i.CULL_FACE),wn(or);function St(N){h[N]!==!0&&(i.enable(N),h[N]=!0)}function ye(N){h[N]!==!1&&(i.disable(N),h[N]=!1)}function yn(N,nt){return N===i.FRAMEBUFFER?d[i.DRAW_FRAMEBUFFER]===nt&&d[i.READ_FRAMEBUFFER]===nt?!1:(i.bindFramebuffer(i.FRAMEBUFFER,nt),d[i.DRAW_FRAMEBUFFER]=nt,d[i.READ_FRAMEBUFFER]=nt,!0):d[N]===nt?!1:(i.bindFramebuffer(N,nt),d[N]=nt,!0)}function se(N){return N===i.FRAMEBUFFER&&(N=i.DRAW_FRAMEBUFFER),d[N]||null}function He(N,nt){let ft=g,Mt=!1;if(N){ft=u.get(nt),ft===void 0&&(ft=[],u.set(nt,ft));let Lt=N.textures;if(ft.length!==Lt.length||ft[0]!==i.COLOR_ATTACHMENT0){for(let Ut=0,he=Lt.length;Ut<he;Ut++)ft[Ut]=i.COLOR_ATTACHMENT0+Ut;ft.length=Lt.length,Mt=!0}}else ft[0]!==i.BACK&&(ft[0]=i.BACK,Mt=!0);Mt&&i.drawBuffers(ft)}function ln(N){return x!==N?(i.useProgram(N),x=N,!0):!1}let Fe={[ar]:i.FUNC_ADD,[sd]:i.FUNC_SUBTRACT,[rd]:i.FUNC_REVERSE_SUBTRACT};Fe[od]=i.MIN,Fe[ad]=i.MAX;let Nn={[ld]:i.ZERO,[cd]:i.ONE,[hd]:i.SRC_COLOR,[gh]:i.SRC_ALPHA,[gd]:i.SRC_ALPHA_SATURATE,[pd]:i.DST_COLOR,[dd]:i.DST_ALPHA,[ud]:i.ONE_MINUS_SRC_COLOR,[_h]:i.ONE_MINUS_SRC_ALPHA,[md]:i.ONE_MINUS_DST_COLOR,[fd]:i.ONE_MINUS_DST_ALPHA,[_d]:i.CONSTANT_COLOR,[xd]:i.ONE_MINUS_CONSTANT_COLOR,[vd]:i.CONSTANT_ALPHA,[yd]:i.ONE_MINUS_CONSTANT_ALPHA};function wn(N,nt,ft,Mt,Lt,Ut,he,mt,ve,te){if(N===or){f===!0&&(ye(i.BLEND),f=!1);return}if(f===!1&&(St(i.BLEND),f=!0),N!==id){if(N!==m||te!==E){if((v!==ar||A!==ar)&&(i.blendEquation(i.FUNC_ADD),v=ar,A=ar),te)switch(N){case Yr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Zr:i.blendFunc(i.ONE,i.ONE);break;case ph:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case mh:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:pe("WebGLState: Invalid blending: ",N);break}else switch(N){case Yr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Zr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case ph:pe("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case mh:pe("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:pe("WebGLState: Invalid blending: ",N);break}T=null,b=null,M=null,_=null,y.set(0,0,0),I=0,m=N,E=te}return}Lt=Lt||nt,Ut=Ut||ft,he=he||Mt,(nt!==v||Lt!==A)&&(i.blendEquationSeparate(Fe[nt],Fe[Lt]),v=nt,A=Lt),(ft!==T||Mt!==b||Ut!==M||he!==_)&&(i.blendFuncSeparate(Nn[ft],Nn[Mt],Nn[Ut],Nn[he]),T=ft,b=Mt,M=Ut,_=he),(mt.equals(y)===!1||ve!==I)&&(i.blendColor(mt.r,mt.g,mt.b,ve),y.copy(mt),I=ve),m=N,E=!1}function li(N,nt){N.side===On?ye(i.CULL_FACE):St(i.CULL_FACE);let ft=N.side===ri;nt&&(ft=!ft),pn(ft),N.blending===Yr&&N.transparent===!1?wn(or):wn(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),o.setFunc(N.depthFunc),o.setTest(N.depthTest),o.setMask(N.depthWrite),r.setMask(N.colorWrite);let Mt=N.stencilWrite;a.setTest(Mt),Mt&&(a.setMask(N.stencilWriteMask),a.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),a.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),mn(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?St(i.SAMPLE_ALPHA_TO_COVERAGE):ye(i.SAMPLE_ALPHA_TO_COVERAGE)}function pn(N){U!==N&&(N?i.frontFace(i.CW):i.frontFace(i.CCW),U=N)}function ti(N){N!==td?(St(i.CULL_FACE),N!==B&&(N===fh?i.cullFace(i.BACK):N===ed?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ye(i.CULL_FACE),B=N}function Mn(N){N!==F&&(V&&i.lineWidth(N),F=N)}function mn(N,nt,ft){N?(St(i.POLYGON_OFFSET_FILL),(G!==nt||H!==ft)&&(G=nt,H=ft,o.getReversed()&&(nt=-nt,ft=-ft),i.polygonOffset(nt,ft))):ye(i.POLYGON_OFFSET_FILL)}function Yn(N){N?St(i.SCISSOR_TEST):ye(i.SCISSOR_TEST)}function ci(N){N===void 0&&(N=i.TEXTURE0+Q-1),lt!==N&&(i.activeTexture(N),lt=N)}function z(N,nt,ft){ft===void 0&&(lt===null?ft=i.TEXTURE0+Q-1:ft=lt);let Mt=Pt[ft];Mt===void 0&&(Mt={type:void 0,texture:void 0},Pt[ft]=Mt),(Mt.type!==N||Mt.texture!==nt)&&(lt!==ft&&(i.activeTexture(ft),lt=ft),i.bindTexture(N,nt||jt[N]),Mt.type=N,Mt.texture=nt)}function hi(){let N=Pt[lt];N!==void 0&&N.type!==void 0&&(i.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function ie(){try{i.compressedTexImage2D(...arguments)}catch(N){pe("WebGLState:",N)}}function Le(){try{i.compressedTexImage3D(...arguments)}catch(N){pe("WebGLState:",N)}}function Rt(){try{i.texSubImage2D(...arguments)}catch(N){pe("WebGLState:",N)}}function Cn(){try{i.texSubImage3D(...arguments)}catch(N){pe("WebGLState:",N)}}function le(){try{i.compressedTexSubImage2D(...arguments)}catch(N){pe("WebGLState:",N)}}function Me(){try{i.compressedTexSubImage3D(...arguments)}catch(N){pe("WebGLState:",N)}}function R(){try{i.texStorage2D(...arguments)}catch(N){pe("WebGLState:",N)}}function S(){try{i.texStorage3D(...arguments)}catch(N){pe("WebGLState:",N)}}function W(){try{i.texImage2D(...arguments)}catch(N){pe("WebGLState:",N)}}function dt(){try{i.texImage3D(...arguments)}catch(N){pe("WebGLState:",N)}}function ot(N){return p[N]!==void 0?p[N]:i.getParameter(N)}function wt(N,nt){p[N]!==nt&&(i.pixelStorei(N,nt),p[N]=nt)}function Ct(N){rt.equals(N)===!1&&(i.scissor(N.x,N.y,N.z,N.w),rt.copy(N))}function it(N){Ft.equals(N)===!1&&(i.viewport(N.x,N.y,N.z,N.w),Ft.copy(N))}function st(N,nt){let ft=c.get(nt);ft===void 0&&(ft=new WeakMap,c.set(nt,ft));let Mt=ft.get(N);Mt===void 0&&(Mt=i.getUniformBlockIndex(nt,N.name),i.uniformBlockBinding(nt,Mt,Mt),ft.set(N,Mt))}function At(N,nt,ft){let Lt=c.get(nt).get(N);l[Lt]!==ft&&(i.bindBufferBase(i.UNIFORM_BUFFER,Lt,ft),l[Lt]=ft)}function Wt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},p={},lt=null,Pt={},d={},l={},u=new WeakMap,g=[],x=null,f=!1,m=null,v=null,T=null,b=null,A=null,M=null,_=null,y=new oe(0,0,0),I=0,E=!1,U=null,B=null,F=null,G=null,H=null,rt.set(0,0,i.canvas.width,i.canvas.height),Ft.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:St,disable:ye,bindFramebuffer:yn,getBoundFramebuffer:se,drawBuffers:He,useProgram:ln,setBlending:wn,setMaterial:li,setFlipSided:pn,setCullFace:ti,setLineWidth:Mn,setPolygonOffset:mn,setScissorTest:Yn,activeTexture:ci,bindTexture:z,unbindTexture:hi,compressedTexImage2D:ie,compressedTexImage3D:Le,texImage2D:W,texImage3D:dt,pixelStorei:wt,getParameter:ot,updateUBOMapping:st,uniformBlockBinding:At,texStorage2D:R,texStorage3D:S,texSubImage2D:Rt,texSubImage3D:Cn,compressedTexSubImage2D:le,compressedTexSubImage3D:Me,scissor:Ct,viewport:it,reset:Wt}}function Cx(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new fe,h=new WeakMap,p=new Set,d,u=new WeakMap,g=new Set,x=new FinalizationRegistry(R=>g.delete(R)),f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(R,S){return f?new OffscreenCanvas(R,S):xo("canvas")}function v(R,S,W){let dt=1,ot=Me(R);if((ot.width>W||ot.height>W)&&(dt=W/Math.max(ot.width,ot.height)),dt<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let wt=Math.floor(dt*ot.width),Ct=Math.floor(dt*ot.height);d===void 0&&(d=m(wt,Ct));let it=S?m(wt,Ct):d;return it.width=wt,it.height=Ct,it.getContext("2d").drawImage(R,0,0,wt,Ct),ge("WebGLRenderer: Texture has been resized from ("+ot.width+"x"+ot.height+") to ("+wt+"x"+Ct+")."),it}else return"data"in R&&ge("WebGLRenderer: Image in DataTexture is too big ("+ot.width+"x"+ot.height+")."),R;return R}function T(R){return R.type===oi&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:R.generateMipmaps}function b(R){i.generateMipmap(R)}function A(R){return R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?i.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(R,S,W,dt,ot,wt=!1){if(R!==null){if(i[R]!==void 0)return i[R];ge("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let Ct;dt&&(Ct=t.get("EXT_texture_norm16"),Ct||ge("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let it=S;if(S===i.RED&&(W===i.FLOAT&&(it=i.R32F),W===i.HALF_FLOAT&&(it=i.R16F),W===i.UNSIGNED_BYTE&&(it=i.R8),W===i.UNSIGNED_SHORT&&Ct&&(it=Ct.R16_EXT),W===i.SHORT&&Ct&&(it=Ct.R16_SNORM_EXT)),S===i.RED_INTEGER&&(W===i.UNSIGNED_BYTE&&(it=i.R8UI),W===i.UNSIGNED_SHORT&&(it=i.R16UI),W===i.UNSIGNED_INT&&(it=i.R32UI),W===i.BYTE&&(it=i.R8I),W===i.SHORT&&(it=i.R16I),W===i.INT&&(it=i.R32I)),S===i.RG&&(W===i.FLOAT&&(it=i.RG32F),W===i.HALF_FLOAT&&(it=i.RG16F),W===i.UNSIGNED_BYTE&&(it=i.RG8),W===i.UNSIGNED_SHORT&&Ct&&(it=Ct.RG16_EXT),W===i.SHORT&&Ct&&(it=Ct.RG16_SNORM_EXT)),S===i.RG_INTEGER&&(W===i.UNSIGNED_BYTE&&(it=i.RG8UI),W===i.UNSIGNED_SHORT&&(it=i.RG16UI),W===i.UNSIGNED_INT&&(it=i.RG32UI),W===i.BYTE&&(it=i.RG8I),W===i.SHORT&&(it=i.RG16I),W===i.INT&&(it=i.RG32I)),S===i.RGB_INTEGER&&(W===i.UNSIGNED_BYTE&&(it=i.RGB8UI),W===i.UNSIGNED_SHORT&&(it=i.RGB16UI),W===i.UNSIGNED_INT&&(it=i.RGB32UI),W===i.BYTE&&(it=i.RGB8I),W===i.SHORT&&(it=i.RGB16I),W===i.INT&&(it=i.RGB32I)),S===i.RGBA_INTEGER&&(W===i.UNSIGNED_BYTE&&(it=i.RGBA8UI),W===i.UNSIGNED_SHORT&&(it=i.RGBA16UI),W===i.UNSIGNED_INT&&(it=i.RGBA32UI),W===i.BYTE&&(it=i.RGBA8I),W===i.SHORT&&(it=i.RGBA16I),W===i.INT&&(it=i.RGBA32I)),S===i.RGB&&(W===i.UNSIGNED_SHORT&&Ct&&(it=Ct.RGB16_EXT),W===i.SHORT&&Ct&&(it=Ct.RGB16_SNORM_EXT),W===i.UNSIGNED_INT_5_9_9_9_REV&&(it=i.RGB9_E5),W===i.UNSIGNED_INT_10F_11F_11F_REV&&(it=i.R11F_G11F_B10F)),S===i.RGBA){let st=wt?_o:Ge.getTransfer(ot);W===i.FLOAT&&(it=i.RGBA32F),W===i.HALF_FLOAT&&(it=i.RGBA16F),W===i.UNSIGNED_BYTE&&(it=st===an?i.SRGB8_ALPHA8:i.RGBA8),W===i.UNSIGNED_SHORT&&Ct&&(it=Ct.RGBA16_EXT),W===i.SHORT&&Ct&&(it=Ct.RGBA16_SNORM_EXT),W===i.UNSIGNED_SHORT_4_4_4_4&&(it=i.RGBA4),W===i.UNSIGNED_SHORT_5_5_5_1&&(it=i.RGB5_A1)}return(it===i.R16F||it===i.R32F||it===i.RG16F||it===i.RG32F||it===i.RGBA16F||it===i.RGBA32F)&&t.get("EXT_color_buffer_float"),it}function _(R,S){let W;return R?S===null||S===Gi||S===lr?W=i.DEPTH24_STENCIL8:S===oi?W=i.DEPTH32F_STENCIL8:S===$r&&(W=i.DEPTH24_STENCIL8,ge("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Gi||S===lr?W=i.DEPTH_COMPONENT24:S===oi?W=i.DEPTH_COMPONENT32F:S===$r&&(W=i.DEPTH_COMPONENT16),W}function y(R,S){return T(R)===!0||R.isFramebufferTexture&&R.minFilter!==Tn&&R.minFilter!==Wn?Math.log2(Math.max(S.width,S.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?S.mipmaps.length:1}function I(R){let S=new WeakRef(R);n.get(R).__ref=S,g.add(S),x.register(R,S,S)}function E(R){let S=n.get(R).__ref;S!==void 0&&(g.delete(S),x.unregister(S))}function U(R){F(R.target)}function B(R){G(R.target)}function F(R){R.removeEventListener("dispose",U),E(R),Q(R),R.isVideoTexture&&h.delete(R),R.isHTMLTexture&&p.delete(R)}function G(R){R.removeEventListener("dispose",B),E(R),j(R)}function H(){for(let R of g){let S=R.deref();S!==void 0&&(S.isRenderTarget===!0?G(S):F(S))}g.clear(),p.clear()}function Q(R){let S=n.get(R);if(S.__webglInit===void 0)return;let W=R.source,dt=u.get(W);if(dt){let ot=dt[S.__cacheKey];ot.usedTimes--,ot.usedTimes===0&&V(R),Object.keys(dt).length===0&&u.delete(W)}n.remove(R)}function V(R){let S=n.get(R);i.deleteTexture(S.__webglTexture);let W=R.source,dt=u.get(W);delete dt[S.__cacheKey],o.memory.textures--}function j(R){let S=n.get(R);S.__depthDisposeCallback&&S.__depthDisposeCallback();let W=R.depthTexture;if(W&&W.renderTarget===R&&F(W),R.isWebGLCubeRenderTarget)for(let ot=0;ot<6;ot++){if(Array.isArray(S.__webglFramebuffer[ot]))for(let wt=0;wt<S.__webglFramebuffer[ot].length;wt++)i.deleteFramebuffer(S.__webglFramebuffer[ot][wt]);else i.deleteFramebuffer(S.__webglFramebuffer[ot]);S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer[ot])}else{if(Array.isArray(S.__webglFramebuffer))for(let ot=0;ot<S.__webglFramebuffer.length;ot++)i.deleteFramebuffer(S.__webglFramebuffer[ot]);else i.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&i.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let ot=0;ot<S.__webglColorRenderbuffer.length;ot++)S.__webglColorRenderbuffer[ot]&&i.deleteRenderbuffer(S.__webglColorRenderbuffer[ot]);S.__webglDepthRenderbuffer&&i.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let dt=R.textures;for(let ot=0,wt=dt.length;ot<wt;ot++){let Ct=n.get(dt[ot]);Ct.__webglTexture&&(i.deleteTexture(Ct.__webglTexture),o.memory.textures--),n.remove(dt[ot])}n.remove(R)}let Y=0;function lt(){Y=0}function Pt(){return Y}function Ht(R){Y=R}function be(){let R=Y;return R>=s.maxTextures&&ge("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+s.maxTextures),Y+=1,R}function rt(R){let S=[];return S.push(R.wrapS),S.push(R.wrapT),S.push(R.wrapR||0),S.push(R.magFilter),S.push(R.minFilter),S.push(R.anisotropy),S.push(R.internalFormat),S.push(R.format),S.push(R.type),S.push(R.generateMipmaps),S.push(R.mipmapsAutoUpdate),S.push(R.premultiplyAlpha),S.push(R.flipY),S.push(R.unpackAlignment),S.push(R.colorSpace),S.join()}function Ft(R,S){let W=n.get(R);if(R.isVideoTexture&&Cn(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&W.__version!==R.version){let dt=R.image;if(dt===null)ge("WebGLRenderer: Texture marked for update but no image data found.");else if(dt.complete===!1)ge("WebGLRenderer: Texture marked for update but image is incomplete");else{wn(W,R,S);return}}else R.isExternalTexture&&(W.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,W.__webglTexture,i.TEXTURE0+S)}function Zt(R,S){let W=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&W.__version!==R.version){wn(W,R,S);return}else R.isExternalTexture&&(W.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,W.__webglTexture,i.TEXTURE0+S)}function jt(R,S){let W=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&W.__version!==R.version){wn(W,R,S);return}e.bindTexture(i.TEXTURE_3D,W.__webglTexture,i.TEXTURE0+S)}function St(R,S){let W=n.get(R);if(R.version>0&&W.__version!==R.version){li(W,R,S);return}e.bindTexture(i.TEXTURE_CUBE_MAP,W.__webglTexture,i.TEXTURE0+S)}let ye={[Os]:i.REPEAT,[ts]:i.CLAMP_TO_EDGE,[Xa]:i.MIRRORED_REPEAT},yn={[Tn]:i.NEAREST,[pl]:i.NEAREST_MIPMAP_NEAREST,[Ah]:i.NEAREST_MIPMAP_LINEAR,[Wn]:i.LINEAR,[bd]:i.LINEAR_MIPMAP_NEAREST,[as]:i.LINEAR_MIPMAP_LINEAR},se={[Ed]:i.NEVER,[Nh]:i.ALWAYS,[Rd]:i.LESS,[Lh]:i.LEQUAL,[Cd]:i.EQUAL,[Dh]:i.GEQUAL,[Id]:i.GREATER,[Pd]:i.NOTEQUAL};function He(R,S){let W=S.magFilter,dt=S.minFilter;if(S.type===oi&&S.format!==ns&&S.format!==ls&&t.has("OES_texture_float_linear")===!1&&((W!==Tn||dt!==Tn&&dt!==pl)&&es("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),W=Tn,dt=dt!==Tn&&dt!==Wn&&S.mipmaps.length>0?pl:Tn),i.texParameteri(R,i.TEXTURE_WRAP_S,ye[S.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,ye[S.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,ye[S.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,yn[W]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,yn[dt]),S.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,se[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===Tn||S.minFilter!==Ah&&S.minFilter!==as||S.type===oi&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){let ot=t.get("EXT_texture_filter_anisotropic");i.texParameterf(R,ot.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function ln(R,S){let W=!1;R.__webglInit===void 0&&(R.__webglInit=!0,S.addEventListener("dispose",U),I(S));let dt=S.source,ot=u.get(dt);ot===void 0&&(ot={},u.set(dt,ot));let wt=rt(S);if(wt!==R.__cacheKey){ot[wt]===void 0&&(ot[wt]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,W=!0),ot[wt].usedTimes++;let Ct=ot[R.__cacheKey];Ct!==void 0&&(ot[R.__cacheKey].usedTimes--,Ct.usedTimes===0&&V(S)),R.__cacheKey=wt,R.__webglTexture=ot[wt].texture}return W}function Fe(R,S,W){return Math.floor(Math.floor(R/W)/S)}function Nn(R,S,W,dt){let wt=R.updateRanges;if(wt.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,S.width,S.height,W,dt,S.data);else{wt.sort((Wt,N)=>Wt.start-N.start);let Ct=0;for(let Wt=1;Wt<wt.length;Wt++){let N=wt[Ct],nt=wt[Wt],ft=N.start+N.count,Mt=Fe(nt.start,S.width,4),Lt=Fe(N.start,S.width,4);nt.start<=ft+1&&Mt===Lt&&Fe(nt.start+nt.count-1,S.width,4)===Mt?N.count=Math.max(N.count,nt.start+nt.count-N.start):(++Ct,wt[Ct]=nt)}wt.length=Ct+1;let it=e.getParameter(i.UNPACK_ROW_LENGTH),st=e.getParameter(i.UNPACK_SKIP_PIXELS),At=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,S.width);for(let Wt=0,N=wt.length;Wt<N;Wt++){let nt=wt[Wt],ft=Math.floor(nt.start/4),Mt=Math.ceil(nt.count/4),Lt=ft%S.width,Ut=Math.floor(ft/S.width),he=Mt,mt=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,Lt),e.pixelStorei(i.UNPACK_SKIP_ROWS,Ut),e.texSubImage2D(i.TEXTURE_2D,0,Lt,Ut,he,mt,W,dt,S.data)}R.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,it),e.pixelStorei(i.UNPACK_SKIP_PIXELS,st),e.pixelStorei(i.UNPACK_SKIP_ROWS,At)}}function wn(R,S,W){let dt=i.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(dt=i.TEXTURE_2D_ARRAY),S.isData3DTexture&&(dt=i.TEXTURE_3D);let ot=ln(R,S),wt=S.source;e.bindTexture(dt,R.__webglTexture,i.TEXTURE0+W);let Ct=n.get(wt);if(wt.version!==Ct.__version||ot===!0){if(e.activeTexture(i.TEXTURE0+W),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){let mt=Ge.getPrimaries(Ge.workingColorSpace),ve=S.colorSpace===Rs?null:Ge.getPrimaries(S.colorSpace),te=S.colorSpace===Rs||mt===ve?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,te)}e.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment);let st=v(S.image,!1,s.maxTextureSize);st=le(S,st);let At=r.convert(S.format,S.colorSpace),Wt=r.convert(S.type),N=M(S.internalFormat,At,Wt,S.normalized,S.colorSpace,S.isVideoTexture);He(dt,S);let nt,ft=S.mipmaps,Mt=S.isVideoTexture!==!0,Lt=Ct.__version===void 0||ot===!0,Ut=wt.dataReady,he=y(S,st);if(S.isDepthTexture)N=_(S.format===ls,S.type),Lt&&(Mt?e.texStorage2D(i.TEXTURE_2D,1,N,st.width,st.height):e.texImage2D(i.TEXTURE_2D,0,N,st.width,st.height,0,At,Wt,null));else if(S.isDataTexture)if(ft.length>0){Mt&&Lt&&e.texStorage2D(i.TEXTURE_2D,he,N,ft[0].width,ft[0].height);for(let mt=0,ve=ft.length;mt<ve;mt++)nt=ft[mt],Mt?Ut&&e.texSubImage2D(i.TEXTURE_2D,mt,0,0,nt.width,nt.height,At,Wt,nt.data):e.texImage2D(i.TEXTURE_2D,mt,N,nt.width,nt.height,0,At,Wt,nt.data);S.generateMipmaps=!1}else Mt?(Lt&&e.texStorage2D(i.TEXTURE_2D,he,N,st.width,st.height),Ut&&Nn(S,st,At,Wt)):e.texImage2D(i.TEXTURE_2D,0,N,st.width,st.height,0,At,Wt,st.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){Mt&&Lt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,he,N,ft[0].width,ft[0].height,st.depth);for(let mt=0,ve=ft.length;mt<ve;mt++)if(nt=ft[mt],S.format!==wi)if(At!==null)if(Mt){if(Ut)if(S.layerUpdates.size>0){let te=Vh(nt.width,nt.height,S.format,S.type);for(let Dt of S.layerUpdates){let we=nt.data.subarray(Dt*te/nt.data.BYTES_PER_ELEMENT,(Dt+1)*te/nt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,mt,0,0,Dt,nt.width,nt.height,1,At,we)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,mt,0,0,0,nt.width,nt.height,st.depth,At,nt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,mt,N,nt.width,nt.height,st.depth,0,nt.data,0,0);else ge("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Mt?Ut&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,mt,0,0,0,nt.width,nt.height,st.depth,At,Wt,nt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,mt,N,nt.width,nt.height,st.depth,0,At,Wt,nt.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{Mt&&Lt&&e.texStorage2D(i.TEXTURE_2D,he,N,ft[0].width,ft[0].height);for(let mt=0,ve=ft.length;mt<ve;mt++)nt=ft[mt],S.format!==wi?At!==null?Mt?Ut&&e.compressedTexSubImage2D(i.TEXTURE_2D,mt,0,0,nt.width,nt.height,At,nt.data):e.compressedTexImage2D(i.TEXTURE_2D,mt,N,nt.width,nt.height,0,nt.data):ge("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Mt?Ut&&e.texSubImage2D(i.TEXTURE_2D,mt,0,0,nt.width,nt.height,At,Wt,nt.data):e.texImage2D(i.TEXTURE_2D,mt,N,nt.width,nt.height,0,At,Wt,nt.data)}else if(S.isDataArrayTexture)if(Mt){if(Lt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,he,N,st.width,st.height,st.depth),Ut)if(S.layerUpdates.size>0){let mt=Vh(st.width,st.height,S.format,S.type);for(let ve of S.layerUpdates){let te=st.data.subarray(ve*mt/st.data.BYTES_PER_ELEMENT,(ve+1)*mt/st.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ve,st.width,st.height,1,At,Wt,te)}S.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,st.width,st.height,st.depth,At,Wt,st.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,N,st.width,st.height,st.depth,0,At,Wt,st.data);else if(S.isData3DTexture)Mt?(Lt&&e.texStorage3D(i.TEXTURE_3D,he,N,st.width,st.height,st.depth),Ut&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,st.width,st.height,st.depth,At,Wt,st.data)):e.texImage3D(i.TEXTURE_3D,0,N,st.width,st.height,st.depth,0,At,Wt,st.data);else if(S.isFramebufferTexture){if(Lt)if(Mt)e.texStorage2D(i.TEXTURE_2D,he,N,st.width,st.height);else{let mt=st.width,ve=st.height;for(let te=0;te<he;te++)e.texImage2D(i.TEXTURE_2D,te,N,mt,ve,0,At,Wt,null),mt>>=1,ve>>=1}}else if(S.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let mt=i.canvas;if(mt.getAttribute("content")!=="drawable"&&mt.setAttribute("content","drawable"),st.hasAttribute("drawable")||st.setAttribute("drawable",""),st.parentNode!==mt){mt.appendChild(st),p.add(S),mt.onpaint=we=>{let En=we.changedElements;for(let Ti of p)En.includes(Ti.image)&&(Ti.needsUpdate=!0)},mt.requestPaint();return}let ve;try{ve=mt.getElementImageDefaultSize(st)}catch(we){if(we.name!=="InvalidStateError")throw we;mt.requestPaint();return}let te=Math.ceil(ve.width),Dt=Math.ceil(ve.height);if(te===0||Dt===0)return;(Lt||R.__width!==te||R.__height!==Dt)&&(e.texImage2D(i.TEXTURE_2D,0,i.RGBA8,te,Dt,0,i.RGBA,i.UNSIGNED_BYTE,null),R.__width=te,R.__height=Dt),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,st,{width:te,height:Dt}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ft.length>0){if(Mt&&Lt){let mt=Me(ft[0]);e.texStorage2D(i.TEXTURE_2D,he,N,mt.width,mt.height)}for(let mt=0,ve=ft.length;mt<ve;mt++)nt=ft[mt],Mt?Ut&&e.texSubImage2D(i.TEXTURE_2D,mt,0,0,At,Wt,nt):e.texImage2D(i.TEXTURE_2D,mt,N,At,Wt,nt);S.generateMipmaps=!1}else if(Mt){if(Lt){let mt=Me(st);e.texStorage2D(i.TEXTURE_2D,he,N,mt.width,mt.height)}Ut&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,At,Wt,st)}else e.texImage2D(i.TEXTURE_2D,0,N,At,Wt,st);T(S)&&S.mipmapsAutoUpdate===!0&&b(dt),Ct.__version=wt.version,S.onUpdate&&S.onUpdate(S)}R.__version=S.version}function li(R,S,W){if(S.image.length!==6)return;let dt=ln(R,S),ot=S.source;e.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+W);let wt=n.get(ot);if(ot.version!==wt.__version||dt===!0){e.activeTexture(i.TEXTURE0+W);let Ct=Ge.getPrimaries(Ge.workingColorSpace),it=S.colorSpace===Rs?null:Ge.getPrimaries(S.colorSpace),st=S.colorSpace===Rs||Ct===it?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,st);let At=S.isCompressedTexture||S.image[0].isCompressedTexture,Wt=S.image[0]&&S.image[0].isDataTexture,N=[];for(let Dt=0;Dt<6;Dt++)!At&&!Wt?N[Dt]=v(S.image[Dt],!0,s.maxCubemapSize):N[Dt]=Wt?S.image[Dt].image:S.image[Dt],N[Dt]=le(S,N[Dt]);let nt=N[0],ft=r.convert(S.format,S.colorSpace),Mt=r.convert(S.type),Lt=M(S.internalFormat,ft,Mt,S.normalized,S.colorSpace),Ut=S.isVideoTexture!==!0,he=wt.__version===void 0||dt===!0,mt=ot.dataReady,ve=y(S,nt);He(i.TEXTURE_CUBE_MAP,S);let te;if(S.isDepthTexture){if(Lt=_(S.format===ls,S.type),he)if(Ut)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,Lt,nt.width,nt.height);else for(let Dt=0;Dt<6;Dt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Dt,0,Lt,nt.width,nt.height,0,ft,Mt,null)}else if(At){Ut&&he&&e.texStorage2D(i.TEXTURE_CUBE_MAP,ve,Lt,nt.width,nt.height);for(let Dt=0;Dt<6;Dt++){te=N[Dt].mipmaps;for(let we=0;we<te.length;we++){let En=te[we];S.format!==wi?ft!==null?Ut?mt&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Dt,we,0,0,En.width,En.height,ft,En.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Dt,we,Lt,En.width,En.height,0,En.data):ge("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ut?mt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Dt,we,0,0,En.width,En.height,ft,Mt,En.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Dt,we,Lt,En.width,En.height,0,ft,Mt,En.data)}}}else{if(te=S.mipmaps,Ut&&he){te.length>0&&ve++;let Dt=Me(N[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,ve,Lt,Dt.width,Dt.height)}for(let Dt=0;Dt<6;Dt++)if(Wt){Ut?mt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Dt,0,0,0,N[Dt].width,N[Dt].height,ft,Mt,N[Dt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Dt,0,Lt,N[Dt].width,N[Dt].height,0,ft,Mt,N[Dt].data);for(let we=0;we<te.length;we++){let Ti=te[we].image[Dt].image;Ut?mt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Dt,we+1,0,0,Ti.width,Ti.height,ft,Mt,Ti.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Dt,we+1,Lt,Ti.width,Ti.height,0,ft,Mt,Ti.data)}}else{Ut?mt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Dt,0,0,0,ft,Mt,N[Dt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Dt,0,Lt,ft,Mt,N[Dt]);for(let we=0;we<te.length;we++){let En=te[we];Ut?mt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Dt,we+1,0,0,ft,Mt,En.image[Dt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Dt,we+1,Lt,ft,Mt,En.image[Dt])}}}T(S)&&S.mipmapsAutoUpdate===!0&&b(i.TEXTURE_CUBE_MAP),wt.__version=ot.version,S.onUpdate&&S.onUpdate(S)}R.__version=S.version}function pn(R,S,W,dt,ot,wt){let Ct=r.convert(W.format,W.colorSpace),it=r.convert(W.type),st=M(W.internalFormat,Ct,it,W.normalized,W.colorSpace),At=n.get(S),Wt=n.get(W);if(Wt.__renderTarget=S,!At.__hasExternalTextures){let N=Math.max(1,S.width>>wt),nt=Math.max(1,S.height>>wt);ot===i.TEXTURE_3D||ot===i.TEXTURE_2D_ARRAY?e.texImage3D(ot,wt,st,N,nt,S.depth,0,Ct,it,null):e.texImage2D(ot,wt,st,N,nt,0,Ct,it,null)}e.bindFramebuffer(i.FRAMEBUFFER,R),Rt(S)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,dt,ot,Wt.__webglTexture,0,Le(S)):(ot===i.TEXTURE_2D||ot>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ot<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,dt,ot,Wt.__webglTexture,wt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function ti(R,S,W){if(i.bindRenderbuffer(i.RENDERBUFFER,R),S.depthBuffer){let dt=S.depthTexture,ot=dt&&dt.isDepthTexture?dt.type:null,wt=_(S.stencilBuffer,ot),Ct=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;Rt(S)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Le(S),wt,S.width,S.height):W?i.renderbufferStorageMultisample(i.RENDERBUFFER,Le(S),wt,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,wt,S.width,S.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Ct,i.RENDERBUFFER,R)}else{let dt=S.textures;for(let ot=0;ot<dt.length;ot++){let wt=dt[ot],Ct=r.convert(wt.format,wt.colorSpace),it=r.convert(wt.type),st=M(wt.internalFormat,Ct,it,wt.normalized,wt.colorSpace);Rt(S)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Le(S),st,S.width,S.height):W?i.renderbufferStorageMultisample(i.RENDERBUFFER,Le(S),st,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,st,S.width,S.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Mn(R,S,W){let dt=S.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,R),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ot=n.get(S.depthTexture);ot.__renderTarget=S;let wt=dt?S.depthTexture.image[0]:S.depthTexture.image;(!ot.__webglTexture||wt.width!==S.width||wt.height!==S.height)&&(wt.width=S.width,wt.height=S.height,S.depthTexture.needsUpdate=!0),dt?St(S.depthTexture,0):Ft(S.depthTexture,0);let Ct=ot.__webglTexture,it=Le(S),st=dt?i.TEXTURE_CUBE_MAP_POSITIVE_X+W:i.TEXTURE_2D,At=S.depthTexture.format===ls?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(S.depthTexture.format===ns)Rt(S)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,At,st,Ct,0,it):i.framebufferTexture2D(i.FRAMEBUFFER,At,st,Ct,0);else if(S.depthTexture.format===ls)Rt(S)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,At,st,Ct,0,it):i.framebufferTexture2D(i.FRAMEBUFFER,At,st,Ct,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function mn(R){let S=n.get(R),W=R.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==R.depthTexture){let dt=R.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),dt){let ot=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,dt.removeEventListener("dispose",ot)};dt.addEventListener("dispose",ot),S.__depthDisposeCallback=ot}S.__boundDepthTexture=dt}if(R.depthTexture&&!S.__autoAllocateDepthBuffer)if(W)for(let dt=0;dt<6;dt++)Mn(S.__webglFramebuffer[dt],R,dt);else R.texture.mipmaps.length>0?Mn(S.__webglFramebuffer[0],R,0):Mn(S.__webglFramebuffer,R,0);else if(W){S.__webglDepthbuffer=[];for(let dt=0;dt<6;dt++)if(e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[dt]),S.__webglDepthbuffer[dt]===void 0)S.__webglDepthbuffer[dt]=i.createRenderbuffer(),ti(S.__webglDepthbuffer[dt],R,!1);else{let ot=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,wt=S.__webglDepthbuffer[dt];i.bindRenderbuffer(i.RENDERBUFFER,wt),i.framebufferRenderbuffer(i.FRAMEBUFFER,ot,i.RENDERBUFFER,wt)}}else if(R.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=i.createRenderbuffer(),ti(S.__webglDepthbuffer,R,!1);else{let ot=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,wt=S.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,wt),i.framebufferRenderbuffer(i.FRAMEBUFFER,ot,i.RENDERBUFFER,wt)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Yn(R,S,W){let dt=n.get(R);S!==void 0&&pn(dt.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),W!==void 0&&mn(R)}function ci(R){let S=R.texture,W=n.get(R),dt=n.get(S);R.addEventListener("dispose",B),I(R);let ot=R.textures,wt=R.isWebGLCubeRenderTarget===!0,Ct=ot.length>1;if(Ct||(dt.__webglTexture===void 0&&(dt.__webglTexture=i.createTexture()),dt.__version=S.version,o.memory.textures++),wt){W.__webglFramebuffer=[];for(let it=0;it<6;it++)if(S.mipmaps.length>0){W.__webglFramebuffer[it]=[];for(let st=0;st<S.mipmaps.length;st++)W.__webglFramebuffer[it][st]=i.createFramebuffer()}else W.__webglFramebuffer[it]=i.createFramebuffer()}else{if(S.mipmaps.length>0){W.__webglFramebuffer=[];for(let it=0;it<S.mipmaps.length;it++)W.__webglFramebuffer[it]=i.createFramebuffer()}else W.__webglFramebuffer=i.createFramebuffer();if(Ct)for(let it=0,st=ot.length;it<st;it++){let At=n.get(ot[it]);At.__webglTexture===void 0&&(At.__webglTexture=i.createTexture(),o.memory.textures++)}if(R.samples>0&&Rt(R)===!1){W.__webglMultisampledFramebuffer=i.createFramebuffer(),W.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let it=0;it<ot.length;it++){let st=ot[it];W.__webglColorRenderbuffer[it]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,W.__webglColorRenderbuffer[it]);let At=r.convert(st.format,st.colorSpace),Wt=r.convert(st.type),N=M(st.internalFormat,At,Wt,st.normalized,st.colorSpace,R.isXRRenderTarget===!0),nt=Le(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,nt,N,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+it,i.RENDERBUFFER,W.__webglColorRenderbuffer[it])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(W.__webglDepthRenderbuffer=i.createRenderbuffer(),ti(W.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(wt){e.bindTexture(i.TEXTURE_CUBE_MAP,dt.__webglTexture),He(i.TEXTURE_CUBE_MAP,S);for(let it=0;it<6;it++)if(S.mipmaps.length>0)for(let st=0;st<S.mipmaps.length;st++)pn(W.__webglFramebuffer[it][st],R,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+it,st);else pn(W.__webglFramebuffer[it],R,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+it,0);T(S)?b(i.TEXTURE_CUBE_MAP):S.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}else if(Ct){for(let it=0,st=ot.length;it<st;it++){let At=ot[it],Wt=n.get(At),N=i.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(N=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(N,Wt.__webglTexture),He(N,At),pn(W.__webglFramebuffer,R,At,i.COLOR_ATTACHMENT0+it,N,0),T(At)&&b(N)}e.unbindTexture()}else{let it=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(it=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(it,dt.__webglTexture),He(it,S),S.mipmaps.length>0)for(let st=0;st<S.mipmaps.length;st++)pn(W.__webglFramebuffer[st],R,S,i.COLOR_ATTACHMENT0,it,st);else pn(W.__webglFramebuffer,R,S,i.COLOR_ATTACHMENT0,it,0);T(S)?b(it):S.mipmaps.length>0&&i.texParameteri(it,i.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}R.depthBuffer&&mn(R)}function z(R){let S=R.textures;for(let W=0,dt=S.length;W<dt;W++){let ot=S[W];if(T(ot)&&ot.mipmapsAutoUpdate===!0){let wt=A(R),Ct=n.get(ot).__webglTexture;e.bindTexture(wt,Ct),b(wt),e.unbindTexture()}}}let hi=[];function ie(R){if(R.samples>0){if(Rt(R)===!1){let S=R.textures,W=R.width,dt=R.height,ot=i.COLOR_BUFFER_BIT,wt=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ct=n.get(R),it=S.length>1;if(it)for(let At=0;At<S.length;At++)e.bindFramebuffer(i.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+At,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,Ct.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+At,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ct.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ct.__webglFramebuffer);for(let At=0;At<S.length;At++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(ot|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(ot|=i.STENCIL_BUFFER_BIT)),it){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Ct.__webglColorRenderbuffer[At]);let Wt=n.get(S[At]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Wt,0)}i.blitFramebuffer(0,0,W,dt,0,0,W,dt,ot,i.NEAREST),l===!0&&(hi.length=0,hi.push(i.COLOR_ATTACHMENT0+At),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&hi.push(wt),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,hi))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),it)for(let At=0;At<S.length;At++){e.bindFramebuffer(i.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+At,i.RENDERBUFFER,Ct.__webglColorRenderbuffer[At]);let Wt=n.get(S[At]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,Ct.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+At,i.TEXTURE_2D,Wt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){let S=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[S])}}}function Le(R){return Math.min(s.maxSamples,R.samples)}function Rt(R){let S=n.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Cn(R){let S=o.render.frame;h.get(R)!==S&&(h.set(R,S),R.update())}function le(R,S){let W=R.colorSpace,dt=R.format,ot=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||W!==go&&W!==Rs&&(Ge.getTransfer(W)===an?(dt!==wi||ot!==di)&&ge("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):pe("WebGLTextures: Unsupported texture color space:",W)),S}function Me(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=be,this.resetTextureUnits=lt,this.getTextureUnits=Pt,this.setTextureUnits=Ht,this.setTexture2D=Ft,this.setTexture2DArray=Zt,this.setTexture3D=jt,this.setTextureCube=St,this.rebindTextures=Yn,this.setupRenderTarget=ci,this.updateRenderTargetMipmap=z,this.updateMultisampleRenderTarget=ie,this.setupDepthRenderbuffer=mn,this.setupFrameBufferTexture=pn,this.useMultisampledRTT=Rt,this.dispose=H}function Ix(i,t){function e(n,s=Rs){let r,o=Ge.getTransfer(s);if(n===di)return i.UNSIGNED_BYTE;if(n===gl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===_l)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Rh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Ch)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Th)return i.BYTE;if(n===Eh)return i.SHORT;if(n===$r)return i.UNSIGNED_SHORT;if(n===ml)return i.INT;if(n===Gi)return i.UNSIGNED_INT;if(n===oi)return i.FLOAT;if(n===Vi)return i.HALF_FLOAT;if(n===Ih)return i.ALPHA;if(n===Ph)return i.RGB;if(n===wi)return i.RGBA;if(n===ns)return i.DEPTH_COMPONENT;if(n===ls)return i.DEPTH_STENCIL;if(n===xl)return i.RED;if(n===vl)return i.RED_INTEGER;if(n===Xs)return i.RG;if(n===yl)return i.RG_INTEGER;if(n===Ml)return i.RGBA_INTEGER;if(n===Vo||n===Ho||n===Wo||n===Xo)if(o===an)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Vo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ho)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Wo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Xo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Vo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ho)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Wo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Xo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Sl||n===bl||n===wl||n===Al)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Sl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===bl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===wl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Al)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Tl||n===El||n===Rl||n===Cl||n===Il||n===qo||n===Pl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Tl||n===El)return o===an?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Rl)return o===an?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Cl)return r.COMPRESSED_R11_EAC;if(n===Il)return r.COMPRESSED_SIGNED_R11_EAC;if(n===qo)return r.COMPRESSED_RG11_EAC;if(n===Pl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Ll||n===Dl||n===Nl||n===Ul||n===Fl||n===Ol||n===Bl||n===zl||n===kl||n===Gl||n===Vl||n===Hl||n===Wl||n===Xl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Ll)return o===an?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Dl)return o===an?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Nl)return o===an?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Ul)return o===an?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Fl)return o===an?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ol)return o===an?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Bl)return o===an?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===zl)return o===an?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===kl)return o===an?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Gl)return o===an?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Vl)return o===an?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Hl)return o===an?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Wl)return o===an?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Xl)return o===an?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ql||n===Yl||n===Zl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===ql)return o===an?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Yl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Zl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===$l||n===Kl||n===Yo||n===Jl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===$l)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Kl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Yo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Jl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===lr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var Px=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Lx=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Qh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Ao(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new rs({vertexShader:Px,fragmentShader:Lx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new _e(new An(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},jh=class extends is{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,p=null,d=null,u=null,g=null,x=typeof XRWebGLBinding<"u",f=new Qh,m={},v=e.getContextAttributes(),T=null,b=null,A=[],M=[],_=new fe,y=null,I=null,E=new Qn;E.viewport=new xn;let U=new Qn;U.viewport=new xn;let B=[E,U],F=new dl,G=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(rt){let Ft=A[rt];return Ft===void 0&&(Ft=new zr,A[rt]=Ft),Ft.getTargetRaySpace()},this.getControllerGrip=function(rt){let Ft=A[rt];return Ft===void 0&&(Ft=new zr,A[rt]=Ft),Ft.getGripSpace()},this.getHand=function(rt){let Ft=A[rt];return Ft===void 0&&(Ft=new zr,A[rt]=Ft),Ft.getHandSpace()};function Q(rt){let Ft=M.indexOf(rt.inputSource);if(Ft===-1)return;let Zt=A[Ft];Zt!==void 0&&(Zt.update(rt.inputSource,rt.frame,c||o),Zt.dispatchEvent({type:rt.type,data:rt.inputSource}))}function V(){s.removeEventListener("select",Q),s.removeEventListener("selectstart",Q),s.removeEventListener("selectend",Q),s.removeEventListener("squeeze",Q),s.removeEventListener("squeezestart",Q),s.removeEventListener("squeezeend",Q),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",j);for(let rt=0;rt<A.length;rt++){let Ft=M[rt];Ft!==null&&(M[rt]=null,A[rt].disconnect(Ft))}G=null,H=null,f.reset();for(let rt in m)delete m[rt];if(t.setRenderTarget(T),u=null,d=null,p=null,s=null,b=null,be.stop(),n.isPresenting=!1,t.setPixelRatio(y),t.setSize(_.width,_.height,!1),I!==null){let rt=I.camera;rt.fov=I.fov,rt.zoom=I.zoom,rt.updateProjectionMatrix(),I=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(rt){r=rt,n.isPresenting===!0&&ge("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(rt){a=rt,n.isPresenting===!0&&ge("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(rt){c=rt},this.getBaseLayer=function(){return d!==null?d:u},this.getBinding=function(){return p===null&&x&&(p=new XRWebGLBinding(s,e)),p},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(rt){if(s=rt,s!==null){if(T=t.getRenderTarget(),s.addEventListener("select",Q),s.addEventListener("selectstart",Q),s.addEventListener("selectend",Q),s.addEventListener("squeeze",Q),s.addEventListener("squeezestart",Q),s.addEventListener("squeezeend",Q),s.addEventListener("end",V),s.addEventListener("inputsourceschange",j),v.xrCompatible!==!0&&await e.makeXRCompatible(),y=t.getPixelRatio(),t.getSize(_),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let Zt=null,jt=null,St=null;v.depth&&(St=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Zt=v.stencil?ls:ns,jt=v.stencil?lr:Gi);let ye={colorFormat:e.RGBA8,depthFormat:St,scaleFactor:r};p=this.getBinding(),d=p.createProjectionLayer(ye),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),b=new yi(d.textureWidth,d.textureHeight,{format:wi,type:di,depthTexture:new Ts(d.textureWidth,d.textureHeight,jt,void 0,void 0,void 0,void 0,void 0,void 0,Zt),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let Zt={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};u=new XRWebGLLayer(s,e,Zt),s.updateRenderState({baseLayer:u}),t.setPixelRatio(1),t.setSize(u.framebufferWidth,u.framebufferHeight,!1),b=new yi(u.framebufferWidth,u.framebufferHeight,{format:wi,type:di,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),be.setContext(s),be.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return f.getDepthTexture()};function j(rt){for(let Ft=0;Ft<rt.removed.length;Ft++){let Zt=rt.removed[Ft],jt=M.indexOf(Zt);jt>=0&&(M[jt]=null,A[jt].disconnect(Zt))}for(let Ft=0;Ft<rt.added.length;Ft++){let Zt=rt.added[Ft],jt=M.indexOf(Zt);if(jt===-1){for(let ye=0;ye<A.length;ye++)if(ye>=M.length){M.push(Zt),jt=ye;break}else if(M[ye]===null){M[ye]=Zt,jt=ye;break}if(jt===-1)break}let St=A[jt];St&&St.connect(Zt)}}function Y(rt,Ft){Ft===null?rt.matrixWorld.copy(rt.matrix):rt.matrixWorld.multiplyMatrices(Ft.matrixWorld,rt.matrix),rt.matrixWorldInverse.copy(rt.matrixWorld).invert()}this.updateCamera=function(rt){if(s===null)return;let Ft=rt.near,Zt=rt.far;f.texture!==null&&(f.depthNear>0&&(Ft=f.depthNear),f.depthFar>0&&(Zt=f.depthFar)),F.near=U.near=E.near=Ft,F.far=U.far=E.far=Zt,(G!==F.near||H!==F.far)&&(s.updateRenderState({depthNear:F.near,depthFar:F.far}),G=F.near,H=F.far),F.layers.mask=rt.layers.mask|6,E.layers.mask=F.layers.mask&-5,U.layers.mask=F.layers.mask&-3;let jt=rt.parent,St=F.cameras;Y(F,jt);for(let ye=0;ye<St.length;ye++)Y(St[ye],jt);F.projectionMatrix.copy(E.projectionMatrix),F.projectionMatrixInverse.copy(E.projectionMatrixInverse),I===null&&rt.isPerspectiveCamera&&(I={camera:rt,fov:rt.fov,zoom:rt.zoom}),lt(rt,F,jt)};function lt(rt,Ft,Zt){Zt===null?rt.matrix.copy(Ft.matrixWorld):(rt.matrix.copy(Zt.matrixWorld),rt.matrix.invert(),rt.matrix.multiply(Ft.matrixWorld)),rt.matrix.decompose(rt.position,rt.quaternion,rt.scale),rt.updateMatrixWorld(!0),rt.projectionMatrix.copy(Ft.projectionMatrix),rt.projectionMatrixInverse.copy(Ft.projectionMatrixInverse),rt.isPerspectiveCamera&&(rt.fov=Ya*2*Math.atan(1/rt.projectionMatrix.elements[5]),rt.zoom=1)}this.getCamera=function(){return F},this.getFoveation=function(){if(!(d===null&&u===null))return l},this.setFoveation=function(rt){l=rt,d!==null&&(d.fixedFoveation=rt),u!==null&&u.fixedFoveation!==void 0&&(u.fixedFoveation=rt)},this.hasDepthSensing=function(){return f.texture!==null},this.getDepthSensingMesh=function(){return f.getMesh(F)},this.getCameraTexture=function(rt){return m[rt]};let Pt=null;function Ht(rt,Ft){if(h=Ft.getViewerPose(c||o),g=Ft,h!==null){let Zt=h.views;u!==null&&(t.setRenderTargetFramebuffer(b,u.framebuffer),t.setRenderTarget(b));let jt=!1;Zt.length!==F.cameras.length&&(F.cameras.length=0,jt=!0);for(let se=0;se<Zt.length;se++){let He=Zt[se],ln=null;if(u!==null)ln=u.getViewport(He);else{let Nn=p.getViewSubImage(d,He);ln=Nn.viewport,se===0&&(t.setRenderTargetTextures(b,Nn.colorTexture,Nn.depthStencilTexture),t.setRenderTarget(b))}let Fe=B[se];Fe===void 0&&(Fe=new Qn,Fe.layers.enable(se),Fe.viewport=new xn,B[se]=Fe),Fe.matrix.fromArray(He.transform.matrix),Fe.matrix.decompose(Fe.position,Fe.quaternion,Fe.scale),Fe.projectionMatrix.fromArray(He.projectionMatrix),Fe.projectionMatrixInverse.copy(Fe.projectionMatrix).invert(),Fe.viewport.set(ln.x,ln.y,ln.width,ln.height),se===0&&(F.matrix.copy(Fe.matrix),F.matrix.decompose(F.position,F.quaternion,F.scale)),jt===!0&&F.cameras.push(Fe)}let St=s.enabledFeatures;if(St&&St.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){p=n.getBinding();let se=p.getDepthInformation(Zt[0]);se&&se.isValid&&se.texture&&f.init(se,s.renderState)}if(St&&St.includes("camera-access")&&x){t.state.unbindTexture(),p=n.getBinding();for(let se=0;se<Zt.length;se++){let He=Zt[se].camera;if(He){let ln=m[He];ln||(ln=new Ao,m[He]=ln);let Fe=p.getCameraImage(He);ln.sourceTexture=Fe}}}}for(let Zt=0;Zt<A.length;Zt++){let jt=M[Zt],St=A[Zt];jt!==null&&St!==void 0&&St.update(jt,Ft,c||o)}Pt&&Pt(rt,Ft),Ft.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Ft}),g=null}let be=new cf;be.setAnimationLoop(Ht),this.setAnimationLoop=function(rt){Pt=rt},this.dispose=function(){}}},Dx=new je,vf=new Se;vf.set(-1,0,0,0,1,0,0,0,1);function Nx(i,t){function e(f,m){f.matrixAutoUpdate===!0&&f.updateMatrix(),m.value.copy(f.matrix)}function n(f,m){m.color.getRGB(f.fogColor.value,zh(i)),m.isFog?(f.fogNear.value=m.near,f.fogFar.value=m.far):m.isFogExp2&&(f.fogDensity.value=m.density)}function s(f,m,v,T,b){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(f,m):m.isMeshLambertMaterial?(r(f,m),m.envMap&&(f.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(f,m),p(f,m)):m.isMeshPhongMaterial?(r(f,m),h(f,m),m.envMap&&(f.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(f,m),d(f,m),m.isMeshPhysicalMaterial&&u(f,m,b)):m.isMeshMatcapMaterial?(r(f,m),g(f,m)):m.isMeshDepthMaterial?r(f,m):m.isMeshDistanceMaterial?(r(f,m),x(f,m)):m.isMeshNormalMaterial?r(f,m):m.isLineBasicMaterial?(o(f,m),m.isLineDashedMaterial&&a(f,m)):m.isPointsMaterial?l(f,m,v,T):m.isSpriteMaterial?c(f,m):m.isShadowMaterial?(f.color.value.copy(m.color),f.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(f,m){f.opacity.value=m.opacity,m.color&&f.diffuse.value.copy(m.color),m.emissive&&f.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(f.map.value=m.map,e(m.map,f.mapTransform)),m.alphaMap&&(f.alphaMap.value=m.alphaMap,e(m.alphaMap,f.alphaMapTransform)),m.bumpMap&&(f.bumpMap.value=m.bumpMap,e(m.bumpMap,f.bumpMapTransform),f.bumpScale.value=m.bumpScale,m.side===ri&&(f.bumpScale.value*=-1)),m.normalMap&&(f.normalMap.value=m.normalMap,e(m.normalMap,f.normalMapTransform),f.normalScale.value.copy(m.normalScale),m.side===ri&&f.normalScale.value.negate()),m.displacementMap&&(f.displacementMap.value=m.displacementMap,e(m.displacementMap,f.displacementMapTransform),f.displacementScale.value=m.displacementScale,f.displacementBias.value=m.displacementBias),m.emissiveMap&&(f.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,f.emissiveMapTransform)),m.specularMap&&(f.specularMap.value=m.specularMap,e(m.specularMap,f.specularMapTransform)),m.alphaTest>0&&(f.alphaTest.value=m.alphaTest);let v=t.get(m),T=v.envMap,b=v.envMapRotation;T&&(f.envMap.value=T,f.envMapRotation.value.setFromMatrix4(Dx.makeRotationFromEuler(b)).transpose(),T.isCubeTexture&&T.isRenderTargetTexture===!1&&f.envMapRotation.value.premultiply(vf),f.reflectivity.value=m.reflectivity,f.ior.value=m.ior,f.refractionRatio.value=m.refractionRatio),m.lightMap&&(f.lightMap.value=m.lightMap,f.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,f.lightMapTransform)),m.aoMap&&(f.aoMap.value=m.aoMap,f.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,f.aoMapTransform))}function o(f,m){f.diffuse.value.copy(m.color),f.opacity.value=m.opacity,m.map&&(f.map.value=m.map,e(m.map,f.mapTransform))}function a(f,m){f.dashSize.value=m.dashSize,f.totalSize.value=m.dashSize+m.gapSize,f.scale.value=m.scale}function l(f,m,v,T){f.diffuse.value.copy(m.color),f.opacity.value=m.opacity,f.size.value=m.size*v,f.scale.value=T*.5,m.map&&(f.map.value=m.map,e(m.map,f.uvTransform)),m.alphaMap&&(f.alphaMap.value=m.alphaMap,e(m.alphaMap,f.alphaMapTransform)),m.alphaTest>0&&(f.alphaTest.value=m.alphaTest)}function c(f,m){f.diffuse.value.copy(m.color),f.opacity.value=m.opacity,f.rotation.value=m.rotation,m.map&&(f.map.value=m.map,e(m.map,f.mapTransform)),m.alphaMap&&(f.alphaMap.value=m.alphaMap,e(m.alphaMap,f.alphaMapTransform)),m.alphaTest>0&&(f.alphaTest.value=m.alphaTest)}function h(f,m){f.specular.value.copy(m.specular),f.shininess.value=Math.max(m.shininess,1e-4)}function p(f,m){m.gradientMap&&(f.gradientMap.value=m.gradientMap)}function d(f,m){f.metalness.value=m.metalness,m.metalnessMap&&(f.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,f.metalnessMapTransform)),f.roughness.value=m.roughness,m.roughnessMap&&(f.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,f.roughnessMapTransform)),m.envMap&&(f.envMapIntensity.value=m.envMapIntensity)}function u(f,m,v){f.ior.value=m.ior,m.diffuseRoughness>0&&(f.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(f.diffuseRoughnessMap.value=m.diffuseRoughnessMap,e(m.diffuseRoughnessMap,f.diffuseRoughnessMapTransform))),m.sheen>0&&(f.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),f.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(f.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,f.sheenColorMapTransform)),m.sheenRoughnessMap&&(f.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,f.sheenRoughnessMapTransform))),m.clearcoat>0&&(f.clearcoat.value=m.clearcoat,f.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(f.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,f.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(f.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,f.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(f.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,f.clearcoatNormalMapTransform),f.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===ri&&f.clearcoatNormalScale.value.negate())),m.dispersion>0&&(f.dispersion.value=m.dispersion),m.retroreflectivity>0&&(f.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(f.iridescence.value=m.iridescence,f.iridescenceIOR.value=m.iridescenceIOR,f.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,f.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(f.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,f.iridescenceMapTransform)),m.iridescenceThicknessMap&&(f.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,f.iridescenceThicknessMapTransform))),m.transmission>0&&(f.transmission.value=m.transmission,f.transmissionSamplerMap.value=v.texture,f.transmissionSamplerSize.value.set(v.width,v.height),m.transmissionMap&&(f.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,f.transmissionMapTransform)),f.thickness.value=m.thickness,m.thicknessMap&&(f.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,f.thicknessMapTransform)),f.attenuationDistance.value=m.attenuationDistance,f.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(f.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(f.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,f.anisotropyMapTransform))),f.specularIntensity.value=m.specularIntensity,f.specularColor.value.copy(m.specularColor),m.specularColorMap&&(f.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,f.specularColorMapTransform)),m.specularIntensityMap&&(f.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,f.specularIntensityMapTransform))}function g(f,m){m.matcap&&(f.matcap.value=m.matcap)}function x(f,m){let v=t.get(m).light;f.referencePosition.value.setFromMatrixPosition(v.matrixWorld),f.nearDistance.value=v.shadow.camera.near,f.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Ux(i,t,e,n){let s={},r={};function o(v,T){let b=T.program;n.uniformBlockBinding(v,b,s[v.id])}function a(v,T){let b=s[v.id];b===void 0&&(g(v),b=l(v),s[v.id]=b,v.addEventListener("dispose",f));let A=T.program;n.updateUBOMapping(v,A);let M=t.render.frame;r[v.id]!==M&&(c(v),r[v.id]=M)}function l(v){let T=i.createBuffer(),b=v.__size,A=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,T),i.bufferData(i.UNIFORM_BUFFER,b,A),i.bindBuffer(i.UNIFORM_BUFFER,null),T}function c(v){let T=s[v.id],b=v.uniforms,A=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,T);for(let M=0,_=b.length;M<_;M++){let y=b[M];if(Array.isArray(y))for(let I=0,E=y.length;I<E;I++)h(y[I],M,I,A);else h(y,M,0,A)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(v,T,b,A){if(d(v,T,b,A)===!0){let M=v.__offset,_=v.value;if(Array.isArray(_)){let y=0;for(let I=0;I<_.length;I++){let E=_[I],U=x(E,!0);p(E,v.__data,y),y+=U.storage/Float32Array.BYTES_PER_ELEMENT}}else p(_,v.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,M,v.__data)}}function p(v,T,b){typeof v=="number"||typeof v=="boolean"?T[b]=v:v.isMatrix3?(T[b]=v.elements[0],T[b+1]=v.elements[1],T[b+2]=v.elements[2],T[b+3]=0,T[b+4]=v.elements[3],T[b+5]=v.elements[4],T[b+6]=v.elements[5],T[b+7]=0,T[b+8]=v.elements[6],T[b+9]=v.elements[7],T[b+10]=v.elements[8],T[b+11]=0):ArrayBuffer.isView(v)?T.set(v.subarray(0,T.length-b),b):v.toArray(T,b)}function d(v,T,b,A){let M=v.value,_=T+"_"+b;if(Array.isArray(M)){A[_]===void 0&&(A[_]=[]);let y=A[_],I=!1;for(let E=0;E<M.length;E++)u(M[E],y,E)===!0&&(I=!0);return I}return u(M,A,_)}function u(v,T,b){if(T[b]===void 0)return typeof v=="number"||typeof v=="boolean"?T[b]=v:ArrayBuffer.isView(v)?T[b]=v.slice():T[b]=v.clone(),!0;{let A=T[b];if(typeof v=="number"||typeof v=="boolean"){if(A!==v)return T[b]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(A.equals(v)===!1)return A.copy(v),!0}}return!1}function g(v){let T=v.uniforms,b=0,A=16;for(let _=0,y=T.length;_<y;_++){let I=Array.isArray(T[_])?T[_]:[T[_]];for(let E=0,U=I.length;E<U;E++){let B=I[E],F=Array.isArray(B.value)?B.value:[B.value],G=Array.isArray(T[_])||Array.isArray(B.value),H=b;for(let V=0,j=F.length;V<j;V++){let Y=F[V],lt=x(Y,G),Pt=b%A,Ht=Pt%lt.boundary,be=Pt+Ht;b+=Ht,be!==0&&A-be<lt.storage&&(b+=A-be),V===0&&(H=b),b+=lt.storage}let Q=B.type==="int"?Int32Array:B.type==="uint"?Uint32Array:Float32Array;B.__data=new Q((b-H)/Float32Array.BYTES_PER_ELEMENT),B.__offset=H}}let M=b%A;return M>0&&(b+=A-M),v.__size=b,v.__cache={},this}function x(v,T){let b={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(b.boundary=4,b.storage=4):v.isVector2?(b.boundary=8,b.storage=8):v.isVector3||v.isColor?(b.boundary=16,b.storage=12):v.isVector4?(b.boundary=16,b.storage=16):v.isMatrix3?(b.boundary=16,b.storage=48):v.isMatrix4?(b.boundary=16,b.storage=64):v.isTexture?ge("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(b.boundary=16,b.storage=v.byteLength):ge("WebGLRenderer: Unsupported uniform value type.",v),T===!0&&(b.boundary=16,b.storage=Math.ceil(b.storage/16)*16),b}function f(v){let T=v.target;T.removeEventListener("dispose",f),i.deleteBuffer(s[T.id]),delete s[T.id],delete r[T.id]}function m(){for(let v in s)i.deleteBuffer(s[v]);s={},r={}}return{bind:o,update:a,dispose:m}}var Fx=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),cs=null;function Ox(){return cs===null&&(cs=new ir(Fx,16,16,Xs,Vi),cs.name="DFG_LUT",cs.minFilter=Wn,cs.magFilter=Wn,cs.wrapS=ts,cs.wrapT=ts,cs.generateMipmaps=!1,cs.needsUpdate=!0),cs}var rc=class{constructor(t={}){let{canvas:e=Dd(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:p=!1,reversedDepthBuffer:d=!1,outputBufferType:u=di}=t;this.isWebGLRenderer=!0;let g;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=n.getContextAttributes().alpha}else g=o;let x=u,f=new Set([Ml,yl,vl]),m=new Set([di,Gi,$r,lr,gl,_l]),v=new Uint32Array(4),T=new Int32Array(4),b={textures:[],min:[],max:[],resolution:[],intensity:[]},A=null,M=null,_=[],y=[],I=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=os,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let E=this,U=!1,B=null,F=null,G=null,H=null;this._outputColorSpace=zn;let Q=0,V=0,j=null,Y=-1,lt=null,Pt=new xn,Ht=new xn,be=null,rt=new oe(0),Ft=0,Zt=e.width,jt=e.height,St=1,ye=null,yn=null,se=new xn(0,0,Zt,jt),He=new xn(0,0,Zt,jt),ln=!1,Fe=new Bs,Nn=new Ja,wn=!1,li=!1,pn=new je,ti=new k,Mn=new xn,mn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Yn=!1;function ci(){return j===null?St:1}let z=n;function hi(w,O){return e.getContext(w,O)}let ie,Le,Rt,Cn,le,Me,R,S,W,dt,ot,wt,Ct,it,st,At,Wt,N,nt,ft,Mt,Lt,Ut;try{let w={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:p};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",ve,!1),e.addEventListener("webglcontextrestored",te,!1),e.addEventListener("webglcontextcreationerror",Dt,!1),z===null){let O="webgl2";if(z=hi(O,w),z===null)throw hi(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}he()}catch(w){throw e.removeEventListener("webglcontextlost",ve,!1),e.removeEventListener("webglcontextrestored",te,!1),e.removeEventListener("webglcontextcreationerror",Dt,!1),pe("WebGLRenderer: "+w.message),w}function he(){ie=new Zg(z),ie.init(),Mt=new Ix(z,ie),Le=new Og(z,ie,t,Mt),Rt=new Rx(z,ie),Le.reversedDepthBuffer&&d&&Rt.buffers.depth.setReversed(!0),F=z.createFramebuffer(),G=z.createFramebuffer(),H=z.createFramebuffer(),Cn=new Jg(z),le=new px,Me=new Cx(z,ie,Rt,le,Le,Mt,Cn),R=new Yg(E),S=new Kp(z),Lt=new Ug(z,S),W=new $g(z,S,Cn,Lt),dt=new jg(z,W,S,Lt,Cn),N=new Qg(z,Le,Me),st=new Bg(le),ot=new fx(E,R,ie,Le,Lt,st),wt=new Nx(E,le),Ct=new gx,it=new Sx(ie),Wt=new Ng(E,R,Rt,dt,g,l),At=new Ex(E,dt,Le),Ut=new Ux(z,Cn,Le,Rt),nt=new Fg(z,ie,Cn),ft=new Kg(z,ie,Cn),Cn.programs=ot.programs,E.capabilities=Le,E.extensions=ie,E.properties=le,E.renderLists=Ct,E.shadowMap=At,E.state=Rt,E.info=Cn}x!==di&&(I=new e_(x,e.width,e.height,a,s,r));let mt=new jh(E,z);this.xr=mt,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let w=ie.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=ie.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return St},this.setPixelRatio=function(w){w===void 0||w===St||(St=w,this.setSize(Zt,jt,!1))},this.getSize=function(w){return w.set(Zt,jt)},this.setSize=function(w,O,J=!0){if(mt.isPresenting){ge("WebGLRenderer: Can't change size while VR device is presenting.");return}Zt=w,jt=O,e.width=Math.floor(w*St),e.height=Math.floor(O*St),J===!0&&(e.style.width=w+"px",e.style.height=O+"px"),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,w,O)},this.getDrawingBufferSize=function(w){return w.set(Zt*St,jt*St).floor()},this.setDrawingBufferSize=function(w,O,J){Zt=w,jt=O,St=J,e.width=Math.floor(w*J),e.height=Math.floor(O*J),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,w,O)},this.setEffects=function(w){if(x===di){pe("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(w){for(let O=0;O<w.length;O++)if(w[O].isOutputPass===!0){ge("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(w||[])},this.getCurrentViewport=function(w){return w.copy(Pt)},this.getViewport=function(w){return w.copy(se)},this.setViewport=function(w,O,J,X){w.isVector4?se.set(w.x,w.y,w.z,w.w):se.set(w,O,J,X),Rt.viewport(Pt.copy(se).multiplyScalar(ci()).round())},this.getScissor=function(w){return w.copy(He)},this.setScissor=function(w,O,J,X){w.isVector4?He.set(w.x,w.y,w.z,w.w):He.set(w,O,J,X),Rt.scissor(Ht.copy(He).multiplyScalar(ci()).round())},this.getScissorTest=function(){return ln},this.setScissorTest=function(w){Rt.setScissorTest(ln=w)},this.setOpaqueSort=function(w){ye=w},this.setTransparentSort=function(w){yn=w},this.getClearColor=function(w){return w.copy(Wt.getClearColor())},this.setClearColor=function(){Wt.setClearColor(...arguments)},this.getClearAlpha=function(){return Wt.getClearAlpha()},this.setClearAlpha=function(){Wt.setClearAlpha(...arguments)},this.clear=function(w=!0,O=!0,J=!0){let X=0;if(w){let q=!1;if(j!==null){let Et=j.texture.format;q=f.has(Et)}if(q){let Et=j.texture.type,$t=m.has(Et),It=Wt.getClearColor(),kt=Wt.getClearAlpha(),ee=It.r,ue=It.g,De=It.b;$t?(v[0]=ee,v[1]=ue,v[2]=De,v[3]=kt,z.clearBufferuiv(z.COLOR,0,v)):(T[0]=ee,T[1]=ue,T[2]=De,T[3]=kt,z.clearBufferiv(z.COLOR,0,T))}else X|=z.COLOR_BUFFER_BIT}O&&(X|=z.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),J&&(X|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),X!==0&&z.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(w){w.setRenderer(this),B=w},this.dispose=function(){e.removeEventListener("webglcontextlost",ve,!1),e.removeEventListener("webglcontextrestored",te,!1),e.removeEventListener("webglcontextcreationerror",Dt,!1),I!==null&&I.dispose(),Wt.dispose(),Ct.dispose(),it.dispose(),Me.dispose(),le.dispose(),R.dispose(),dt.dispose(),W.dispose(),Lt.dispose(),Ut.dispose(),ot.dispose(),mt.dispose(),mt.removeEventListener("sessionstart",_c),mt.removeEventListener("sessionend",xc),ds.stop()};function ve(w){w.preventDefault(),Fh("WebGLRenderer: Context Lost."),U=!0}function te(){Fh("WebGLRenderer: Context Restored."),U=!1;let w=Cn.autoReset,O=At.enabled,J=At.autoUpdate,X=At.needsUpdate,q=At.type;he(),Cn.autoReset=w,At.enabled=O,At.autoUpdate=J,At.needsUpdate=X,At.type=q}function Dt(w){pe("WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function we(w){let O=w.target;O.removeEventListener("dispose",we),En(O)}function En(w){Ti(w),le.remove(w)}function Ti(w){let O=le.get(w).programs;O!==void 0&&(O.forEach(function(J){ot.releaseProgram(J)}),(w.isShaderMaterial||w.isNodeMaterial)&&ot.releaseShaderCache(w))}this.renderBufferDirect=function(w,O,J,X,q,Et){O===null&&(O=mn);let $t=q.isMesh&&q.matrixWorld.determinantAffine()<0,It=Mc(w,O,J,X,q);Rt.setMaterial(X,$t);let kt=J.index,ee=1;if(X.wireframe===!0){if(kt=W.getWireframeAttribute(J),kt===void 0)return;ee=2}let ue=J.drawRange,De=J.attributes.position,Jt=ue.start*ee,Re=(ue.start+ue.count)*ee;Et!==null&&(Jt=Math.max(Jt,Et.start*ee),Re=Math.min(Re,(Et.start+Et.count)*ee)),kt!==null?(Jt=Math.max(Jt,0),Re=Math.min(Re,kt.count)):De!=null&&(Jt=Math.max(Jt,0),Re=Math.min(Re,De.count));let cn=Re-Jt;if(cn<0||cn===1/0)return;Lt.setup(q,X,It,J,kt);let dn,sn=nt;if(kt!==null&&(dn=S.get(kt),sn=ft,sn.setIndex(dn)),q.isMesh)X.wireframe===!0?(Rt.setLineWidth(X.wireframeLinewidth*ci()),sn.setMode(z.LINES)):sn.setMode(z.TRIANGLES);else if(q.isLine){let Bn=X.linewidth;Bn===void 0&&(Bn=1),Rt.setLineWidth(Bn*ci()),q.isLineSegments?sn.setMode(z.LINES):q.isLineLoop?sn.setMode(z.LINE_LOOP):sn.setMode(z.LINE_STRIP)}else q.isPoints?sn.setMode(z.POINTS):q.isSprite&&sn.setMode(z.TRIANGLES);if(q.isBatchedMesh)if(ie.get("WEBGL_multi_draw"))sn.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{let Bn=q._multiDrawStarts,Xt=q._multiDrawCounts,Vn=q._multiDrawCount,qe=kt?S.get(kt).bytesPerElement:1,Is=le.get(X).currentProgram.getUniforms();for(let Hn=0;Hn<Vn;Hn++)Is.setValue(z,"_gl_DrawID",Hn),sn.render(Bn[Hn]/qe,Xt[Hn])}else if(q.isInstancedMesh)sn.renderInstances(Jt,cn,q.count);else if(J.isInstancedBufferGeometry){let Bn=J._maxInstanceCount!==void 0?J._maxInstanceCount:1/0,Xt=Math.min(J.instanceCount,Bn);sn.renderInstances(Jt,cn,Xt)}else sn.render(Jt,cn)};function Yi(w,O,J,X){B!==null&&w.isNodeMaterial&&B.setObject(X,w),wn===!0&&st.setState(w,J,!1),w.transparent===!0&&w.side===On&&w.forceSinglePass===!1?(w.side=ri,w.needsUpdate=!0,Ys(w,O,X),w.side=Hs,w.needsUpdate=!0,Ys(w,O,X),w.side=On):Ys(w,O,X)}this.compile=function(w,O,J=null){J===null&&(J=w),B!==null&&B.renderStart(w,O,J),M=it.get(J),M.init(O),y.push(M),J.traverseVisible(function(q){q.isLight&&q.layers.test(O.layers)&&(M.pushLight(q),q.castShadow&&M.pushShadow(q))}),w!==J&&w.traverseVisible(function(q){q.isLight&&q.layers.test(O.layers)&&(M.pushLight(q),q.castShadow&&M.pushShadow(q))}),M.setupLights(),B!==null&&B.updateLights(M.state.lightsArray),li=this.localClippingEnabled,wn=st.init(this.clippingPlanes,li),wn===!0&&st.setGlobalState(this.clippingPlanes,O),B!==null&&At.render(M.state.shadowsArray,J,O);let X=new Set;return w.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;let Et=q.material;if(Et)if(Array.isArray(Et))for(let $t=0;$t<Et.length;$t++){let It=Et[$t];Yi(It,J,O,q),X.add(It)}else Yi(Et,J,O,q),X.add(Et)}),M=y.pop(),B!==null&&B.renderEnd(),X},this.compileAsync=function(w,O,J=null){let X=this.compile(w,O,J);return new Promise(q=>{function Et(){if(X.forEach(function($t){let kt=le.get($t).currentProgram;(kt===void 0||kt.isReady())&&X.delete($t)}),X.size===0){q(w);return}setTimeout(Et,10)}ie.get("KHR_parallel_shader_compile")!==null?Et():setTimeout(Et,10)})};let pi=null;function gc(w){pi&&pi(w)}function _c(){ds.stop()}function xc(){ds.start()}let ds=new cf;ds.setAnimationLoop(gc),typeof self<"u"&&ds.setContext(self),this.setAnimationLoop=function(w){pi=w,mt.setAnimationLoop(w),w===null?ds.stop():ds.start()},mt.addEventListener("sessionstart",_c),mt.addEventListener("sessionend",xc),this.render=function(w,O){if(O!==void 0&&O.isCamera!==!0){pe("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(U===!0)return;B!==null&&B.renderStart(w,O);let J=mt.enabled===!0&&mt.isPresenting===!0,X=I!==null&&(j===null||J)&&I.begin(E,j);if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),mt.enabled===!0&&mt.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(mt.cameraAutoUpdate===!0&&mt.updateCamera(O),O=mt.getCamera()),w.isScene===!0&&w.onBeforeRender(E,w,O,j),M=it.get(w,y.length),M.init(O),M.state.textureUnits=Me.getTextureUnits(),y.push(M),pn.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),O.isArrayCamera?Nn.setFromArrayCamera(O):Fe.setFromProjectionMatrix(pn,Ri,O.reversedDepth),li=this.localClippingEnabled,wn=st.init(this.clippingPlanes,li),A=Ct.get(w,_.length),A.init(),_.push(A),this.info.render.frame++,mt.enabled===!0&&mt.isPresenting===!0){let $t=E.xr.getDepthSensingMesh();$t!==null&&jr($t,O,-1/0,E.sortObjects)}jr(w,O,0,E.sortObjects),A.finish(),B!==null&&B.updateLights(M.state.lightsArray),E.sortObjects===!0&&A.sort(ye,yn),Yn=mt.enabled===!1||mt.isPresenting===!1||mt.hasDepthSensing()===!1,Yn&&Wt.addToRenderList(A,w),this.info.autoReset===!0&&this.info.reset(),wn===!0&&st.beginShadows();let q=M.state.shadowsArray;if(At.render(q,w,O),wn===!0&&st.endShadows(),(X&&I.hasRenderPass())===!1){let $t=A.opaque,It=A.transmissive;if(M.setupLights(),O.isArrayCamera){let kt=O.cameras;if(It.length>0)for(let ee=0,ue=kt.length;ee<ue;ee++){let De=kt[ee];ta($t,It,w,De)}Yn&&Wt.render(w);for(let ee=0,ue=kt.length;ee<ue;ee++){let De=kt[ee];to(A,w,De,De.viewport)}}else It.length>0&&ta($t,It,w,O),Yn&&Wt.render(w),to(A,w,O)}j!==null&&V===0&&(Me.updateMultisampleRenderTarget(j),Me.updateRenderTargetMipmap(j)),X&&I.end(E),w.isScene===!0&&w.onAfterRender(E,w,O),Lt.resetDefaultState(),Y=-1,lt=null,y.pop(),y.length>0?(M=y[y.length-1],Me.setTextureUnits(M.state.textureUnits),wn===!0&&st.setGlobalState(E.clippingPlanes,M.state.camera)):M=null,_.pop(),_.length>0?A=_[_.length-1]:A=null,B!==null&&B.renderEnd()};function jr(w,O,J,X){if(w.visible===!1)return;if(w.layers.test(O.layers)){if(w.isGroup)J=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(O);else if(w.isLight)M.pushLight(w),w.castShadow&&M.pushShadow(w);else if(w.isSprite){let $t=O.isArrayCamera?Nn:Fe;if(!w.frustumCulled||w.intersectsFrustum($t)){X&&Mn.setFromMatrixPosition(w.matrixWorld).applyMatrix4(pn);let It=dt.update(w),kt=w.material;kt.visible&&A.push(w,It,kt,J,Mn.z,null,O)}}else if(w.isMesh||w.isLine||w.isPoints){let $t=O.isArrayCamera?Nn:Fe;if(!w.frustumCulled||w.intersectsFrustum($t)){let It=dt.update(w),kt=w.material;if(X&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Mn.copy(w.boundingSphere.center)):(It.boundingSphere===null&&It.computeBoundingSphere(),Mn.copy(It.boundingSphere.center)),Mn.applyMatrix4(w.matrixWorld).applyMatrix4(pn)),Array.isArray(kt)){let ee=It.groups;for(let ue=0,De=ee.length;ue<De;ue++){let Jt=ee[ue],Re=kt[Jt.materialIndex];Re&&Re.visible&&A.push(w,It,Re,J,Mn.z,Jt,O)}}else kt.visible&&A.push(w,It,kt,J,Mn.z,null,O)}}}let Et=w.children;for(let $t=0,It=Et.length;$t<It;$t++)jr(Et[$t],O,J,X)}function to(w,O,J,X){let{opaque:q,transmissive:Et,transparent:$t}=w;M.setupLightsView(J),wn===!0&&st.setGlobalState(E.clippingPlanes,J),X&&Rt.viewport(Pt.copy(X)),q.length>0&&fr(q,O,J),Et.length>0&&fr(Et,O,J),$t.length>0&&fr($t,O,J),Rt.buffers.depth.setTest(!0),Rt.buffers.depth.setMask(!0),Rt.buffers.color.setMask(!0),Rt.setPolygonOffset(!1)}function ta(w,O,J,X){if((J.isScene===!0?J.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[X.id]===void 0){let Jt=ie.has("EXT_color_buffer_half_float")||ie.has("EXT_color_buffer_float");M.state.transmissionRenderTarget[X.id]=new yi(1,1,{generateMipmaps:!0,type:Jt?Vi:di,minFilter:as,samples:Math.max(4,Le.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ge.workingColorSpace})}let Et=M.state.transmissionRenderTarget[X.id],$t=X.viewport||Pt;Et.setSize($t.z*E.transmissionResolutionScale,$t.w*E.transmissionResolutionScale);let It=E.getRenderTarget(),kt=E.getActiveCubeFace(),ee=E.getActiveMipmapLevel();E.setRenderTarget(Et),E.getClearColor(rt),Ft=E.getClearAlpha(),Ft<1&&E.setClearColor(16777215,.5),E.clear(),Yn&&Wt.render(J);let ue=E.toneMapping;E.toneMapping=os;let De=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),M.setupLightsView(X),wn===!0&&st.setGlobalState(E.clippingPlanes,X),fr(w,J,X),Me.updateMultisampleRenderTarget(Et),Me.updateRenderTargetMipmap(Et),ie.has("WEBGL_multisampled_render_to_texture")===!1){let Jt=!1;for(let Re=0,cn=O.length;Re<cn;Re++){let dn=O[Re],{object:sn,geometry:Bn,material:Xt,group:Vn}=dn;if(Xt.side===On&&sn.layers.test(X.layers)){let qe=Xt.side;Xt.side=ri,Xt.needsUpdate=!0,ea(sn,J,X,Bn,Xt,Vn),Xt.side=qe,Xt.needsUpdate=!0,Jt=!0}}Jt===!0&&(Me.updateMultisampleRenderTarget(Et),Me.updateRenderTargetMipmap(Et))}E.setRenderTarget(It,kt,ee),E.setClearColor(rt,Ft),De!==void 0&&(X.viewport=De),E.toneMapping=ue}function fr(w,O,J){let X=O.isScene===!0?O.overrideMaterial:null;for(let q=0,Et=w.length;q<Et;q++){let $t=w[q],{object:It,geometry:kt,group:ee}=$t,ue=$t.material;ue.allowOverride===!0&&X!==null&&(ue=X),It.layers.test(J.layers)&&ea(It,O,J,kt,ue,ee)}}function ea(w,O,J,X,q,Et){B!==null&&q.isNodeMaterial&&B.setObject(w,q),w.onBeforeRender(E,O,J,X,q,Et),w.modelViewMatrix.multiplyMatrices(J.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),q.onBeforeRender(E,O,J,X,w,Et),q.transparent===!0&&q.side===On&&q.forceSinglePass===!1?(q.side=ri,q.needsUpdate=!0,E.renderBufferDirect(J,O,X,q,w,Et),q.side=Hs,q.needsUpdate=!0,E.renderBufferDirect(J,O,X,q,w,Et),q.side=On):E.renderBufferDirect(J,O,X,q,w,Et),w.onAfterRender(E,O,J,X,q,Et)}function na(w){let O=0;for(let J of w)J.texture!==null&&O++;return O}function Ys(w,O,J){O.isScene!==!0&&(O=mn);let X=le.get(w),q=M.state.lights,Et=M.state.shadowsArray,$t=q.state.version,It=ot.getParameters(w,q.state,Et,O,J,M.state.lightProbeGridArray),kt=ot.getProgramCacheKey(It),ee=X.programs;X.environment=w.isMeshStandardMaterial||w.isMeshLambertMaterial||w.isMeshPhongMaterial?O.environment:null,X.fog=O.fog;let ue=w.isMeshStandardMaterial||w.isMeshLambertMaterial&&!w.envMap||w.isMeshPhongMaterial&&!w.envMap;X.envMap=R.get(w.envMap||X.environment,ue),X.envMapRotation=X.environment!==null&&w.envMap===null?O.environmentRotation:w.envMapRotation,ee===void 0&&(w.addEventListener("dispose",we),ee=new Map,X.programs=ee,X.programVariants=new Map);let De=ee.get(kt);if(De!==void 0){if(X.currentProgram===De&&X.lightsStateVersion===$t)return yc(w,It),De}else It.uniforms=ot.getUniforms(w),B!==null&&w.isNodeMaterial&&B.build(w,J,It),w.onBeforeCompile(It,E),De=ot.acquireProgram(It,kt),ee.set(kt,De),X.uniforms=It.uniforms;let Jt=X.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Jt.clippingPlanes=st.uniform),yc(w,It),X.needsLights=eo(w),X.lightsStateVersion=$t,X.needsLights&&(Jt.ambientLightColor.value=q.state.ambient,Jt.sunLights.value=q.state.sun,Jt.sunLightShadows.value=q.state.sunShadow,Jt.directionalLights.value=q.state.directional,Jt.directionalLightShadows.value=q.state.directionalShadow,Jt.spotLights.value=q.state.spot,Jt.spotLightShadows.value=q.state.spotShadow,Jt.rectAreaLights.value=q.state.rectArea,Jt.ltc_1.value=q.state.rectAreaLTC1,Jt.ltc_2.value=q.state.rectAreaLTC2,Jt.pointLights.value=q.state.point,Jt.pointLightShadows.value=q.state.pointShadow,Jt.hemisphereLights.value=q.state.hemi,Jt.sunShadowMatrix.value=q.state.sunShadowMatrix,Jt.sunShadowCascade.value=q.state.sunShadowCascade,Jt.directionalShadowMatrix.value=q.state.directionalShadowMatrix,Jt.spotLightMatrix.value=q.state.spotLightMatrix,Jt.spotLightMap.value=q.state.spotLightMap,Jt.pointShadowMatrix.value=q.state.pointShadowMatrix),X.numLightProbeGrids=na(M.state.lightProbeGridArray),X.currentProgram=De,X.uniformsList=null,De}function vc(w,O,J,X,q){let Et=le.get(w),$t=Et.currentProgram.id+","+X+","+q,It=Et.programVariants.get($t);return It===void 0?(It=Ys(w,O,J),Et.programVariants.set($t,It)):(Et.currentProgram=It,Et.uniformsList=null,Et.outputColorSpace=X,Et.toneMapping=q),It}function Zs(w){if(w.uniformsList===null){let O=w.currentProgram.getUniforms();w.uniformsList=Kr.seqWithValue(O.seq,w.uniforms)}return w.uniformsList}function yc(w,O){let J=le.get(w);J.outputColorSpace=O.outputColorSpace,J.batching=O.batching,J.batchingColor=O.batchingColor,J.instancing=O.instancing,J.instancingColor=O.instancingColor,J.instancingMorph=O.instancingMorph,J.skinning=O.skinning,J.morphTargets=O.morphTargets,J.morphNormals=O.morphNormals,J.morphColors=O.morphColors,J.morphTargetsCount=O.morphTargetsCount,J.numClippingPlanes=O.numClippingPlanes,J.numIntersection=O.numClipIntersection,J.vertexAlphas=O.vertexAlphas,J.vertexTangents=O.vertexTangents,J.toneMapping=O.toneMapping}function Mc(w,O,J,X,q){O.isScene!==!0&&(O=mn),Me.resetTextureUnits();let Et=O.fog,$t=X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial?O.environment:null,It=j===null?E.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:Ge.workingColorSpace,kt=X.isMeshStandardMaterial||X.isMeshLambertMaterial&&!X.envMap||X.isMeshPhongMaterial&&!X.envMap,ee=R.get(X.envMap||$t,kt),ue=X.vertexColors===!0&&!!J.attributes.color&&J.attributes.color.itemSize===4,De=!!J.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Jt=!!J.morphAttributes.position,Re=!!J.morphAttributes.normal,cn=!!J.morphAttributes.color,dn=os;X.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(dn=E.toneMapping);let sn=J.morphAttributes.position||J.morphAttributes.normal||J.morphAttributes.color,Bn=sn!==void 0?sn.length:0,Xt=le.get(X),Vn=M.state.lights;if(wn===!0&&(li===!0||w!==lt)){let Qe=w===lt&&X.id===Y;st.setState(X,w,Qe)}let qe=!1,Is=!1;X.version===Xt.__version?Xt.needsLights&&Xt.lightsStateVersion!==Vn.state.version||q.isBatchedMesh&&Xt.batching===!1||!q.isBatchedMesh&&Xt.batching===!0||q.isBatchedMesh&&Xt.batchingColor===!0&&q._colorsTexture===null||q.isBatchedMesh&&Xt.batchingColor===!1&&q._colorsTexture!==null||q.isInstancedMesh&&Xt.instancing===!1||!q.isInstancedMesh&&Xt.instancing===!0||q.isSkinnedMesh&&Xt.skinning===!1||!q.isSkinnedMesh&&Xt.skinning===!0||q.isInstancedMesh&&Xt.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&Xt.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&Xt.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&Xt.instancingMorph===!1&&q.morphTexture!==null||Xt.envMap!==ee||X.fog===!0&&Xt.fog!==Et||Xt.numClippingPlanes!==void 0&&(Xt.numClippingPlanes!==st.numPlanes||Xt.numIntersection!==st.numIntersection)||Xt.vertexAlphas!==ue||Xt.vertexTangents!==De||Xt.morphTargets!==Jt||Xt.morphNormals!==Re||Xt.morphColors!==cn||Xt.morphTargetsCount!==Bn||Xt.numLightProbeGrids!==na(M.state.lightProbeGridArray)?qe=!0:(Xt.outputColorSpace!==It||Xt.toneMapping!==dn)&&(Is=!0):(qe=!0,Xt.__version=X.version);let Hn=Xt.currentProgram;(qe===!0||Is===!0)&&(Hn=Is===!0?vc(X,O,q,It,dn):Ys(X,O,q),B&&X.isNodeMaterial&&B.onUpdateProgram(X,Hn,Xt));let ps=!1,mi=!1,$i=!1,Oe=Hn.getUniforms(),rn=Xt.uniforms;if(Rt.useProgram(Hn.program)&&(ps=!0,mi=!0,$i=!0),X.id!==Y&&(Y=X.id,mi=!0),ps||lt!==w){Rt.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),Oe.setValue(z,"projectionMatrix",w.projectionMatrix),Oe.setValue(z,"viewMatrix",w.matrixWorldInverse);let Rn=Oe.map.cameraPosition;Rn!==void 0&&Rn.setValue(z,ti.setFromMatrixPosition(w.matrixWorld)),Le.logarithmicDepthBuffer&&Oe.setValue(z,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&Oe.setValue(z,"isOrthographic",w.isOrthographicCamera===!0),lt!==w&&(lt=w,mi=!0,$i=!0)}if(Xt.needsLights&&(Vn.state.sunShadowMap.length>0&&Oe.setValue(z,"sunShadowMap",Vn.state.sunShadowMap,Me),Vn.state.directionalShadowMap.length>0&&Oe.setValue(z,"directionalShadowMap",Vn.state.directionalShadowMap,Me),Vn.state.spotShadowMap.length>0&&Oe.setValue(z,"spotShadowMap",Vn.state.spotShadowMap,Me),Vn.state.pointShadowMap.length>0&&Oe.setValue(z,"pointShadowMap",Vn.state.pointShadowMap,Me)),q.isSkinnedMesh){Oe.setOptional(z,q,"bindMatrix"),Oe.setOptional(z,q,"bindMatrixInverse");let Qe=q.skeleton;Qe&&(Qe.boneTexture===null&&Qe.computeBoneTexture(),Oe.setValue(z,"boneTexture",Qe.boneTexture,Me))}q.isBatchedMesh&&(Oe.setOptional(z,q,"batchingTexture"),Oe.setValue(z,"batchingTexture",q._matricesTexture,Me),Oe.setOptional(z,q,"batchingIdTexture"),Oe.setValue(z,"batchingIdTexture",q._indirectTexture,Me),Oe.setOptional(z,q,"batchingColorTexture"),q._colorsTexture!==null&&Oe.setValue(z,"batchingColorTexture",q._colorsTexture,Me));let Zn=J.morphAttributes;if((Zn.position!==void 0||Zn.normal!==void 0||Zn.color!==void 0)&&N.update(q,J,Hn),(mi||Xt.receiveShadow!==q.receiveShadow)&&(Xt.receiveShadow=q.receiveShadow,Oe.setValue(z,"receiveShadow",q.receiveShadow)),(X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial)&&X.envMap===null&&O.environment!==null&&(rn.envMapIntensity.value=O.environmentIntensity),rn.dfgLUT!==void 0&&(rn.dfgLUT.value=Ox()),mi){if(Oe.setValue(z,"toneMappingExposure",E.toneMappingExposure),Xt.needsLights&&fs(rn,$i),Et&&X.fog===!0&&wt.refreshFogUniforms(rn,Et),wt.refreshMaterialUniforms(rn,X,St,jt,M.state.transmissionRenderTarget[w.id]),Xt.needsLights&&Xt.numLightProbeGrids>0){let Qe=b,Rn=0;for(let $n of M.state.lightProbeGridArray)$n.texture!==null&&(Qe.textures[Rn]=$n.texture,Qe.min[Rn]=$n.boundingBox.min,Qe.max[Rn]=$n.boundingBox.max,Qe.resolution[Rn]=$n.resolution,Qe.intensity[Rn]=$n.intensity,Rn++);for(let $n in Qe)Qe[$n].length=Rn;rn.probesSH.value=Qe.textures,rn.probesMin.value=Qe.min,rn.probesMax.value=Qe.max,rn.probesResolution.value=Qe.resolution,rn.probesIntensity.value=Qe.intensity}Kr.upload(z,Zs(Xt),rn,Me)}if(X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(Kr.upload(z,Zs(Xt),rn,Me),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&Oe.setValue(z,"center",q.center),Oe.setValue(z,"modelViewMatrix",q.modelViewMatrix),Oe.setValue(z,"normalMatrix",q.normalMatrix),Oe.setValue(z,"modelMatrix",q.matrixWorld),X.uniformsGroups!==void 0){let Qe=X.uniformsGroups;for(let Rn=0,$n=Qe.length;Rn<$n;Rn++){let pr=Qe[Rn];Ut.update(pr,Hn),Ut.bind(pr,Hn)}}return Hn}function fs(w,O){w.ambientLightColor.needsUpdate=O,w.sunLights.needsUpdate=O,w.sunLightShadows.needsUpdate=O,w.directionalLights.needsUpdate=O,w.directionalLightShadows.needsUpdate=O,w.pointLights.needsUpdate=O,w.pointLightShadows.needsUpdate=O,w.spotLights.needsUpdate=O,w.spotLightShadows.needsUpdate=O,w.rectAreaLights.needsUpdate=O,w.hemisphereLights.needsUpdate=O}function eo(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return Q},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return j},this.setRenderTargetTextures=function(w,O,J){let X=le.get(w);X.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,X.__autoAllocateDepthBuffer===!1&&(X.__useRenderToTexture=!1),le.get(w.texture).__webglTexture=O,le.get(w.depthTexture).__webglTexture=X.__autoAllocateDepthBuffer?void 0:J,X.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,O){let J=le.get(w);J.__webglFramebuffer=O,J.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(w,O=0,J=0){j=w,Q=O,V=J;let X=null,q=!1,Et=!1;if(w){let It=le.get(w);if(It.__useDefaultFramebuffer!==void 0){Rt.bindFramebuffer(z.FRAMEBUFFER,It.__webglFramebuffer),Pt.copy(w.viewport),Ht.copy(w.scissor),be=w.scissorTest,Rt.viewport(Pt),Rt.scissor(Ht),Rt.setScissorTest(be),Y=-1;return}else if(It.__webglFramebuffer===void 0)Me.setupRenderTarget(w);else if(It.__hasExternalTextures)Me.rebindTextures(w,le.get(w.texture).__webglTexture,le.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let ue=w.depthTexture;if(It.__boundDepthTexture!==ue){if(ue!==null&&le.has(ue)&&(w.width!==ue.image.width||w.height!==ue.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Me.setupDepthRenderbuffer(w)}}let kt=w.texture;(kt.isData3DTexture||kt.isDataArrayTexture||kt.isCompressedArrayTexture)&&(Et=!0);let ee=le.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(ee[O])?X=ee[O][J]:X=ee[O],q=!0):w.samples>0&&Me.useMultisampledRTT(w)===!1?X=le.get(w).__webglMultisampledFramebuffer:Array.isArray(ee)?X=ee[J]:X=ee,Pt.copy(w.viewport),Ht.copy(w.scissor),be=w.scissorTest}else Pt.copy(se).multiplyScalar(St).round(),Ht.copy(He).multiplyScalar(St).round(),be=ln;if(J!==0&&(X=F),Rt.bindFramebuffer(z.FRAMEBUFFER,X)&&Rt.drawBuffers(w,X),Rt.viewport(Pt),Rt.scissor(Ht),Rt.setScissorTest(be),q){let It=le.get(w.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+O,It.__webglTexture,J)}else if(Et){let It=O;for(let kt=0;kt<w.textures.length;kt++){let ee=le.get(w.textures[kt]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+kt,ee.__webglTexture,J,It)}}else if(w!==null&&J!==0){let It=le.get(w.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,It.__webglTexture,J)}Y=-1};function Zi(w){let O=le.get(w);return(O.__readFormat!==w.format||O.__readType!==w.type)&&(O.__readFormat=w.format,O.__readType=w.type,O.__formatReadable=Le.textureFormatReadable(w.format),O.__typeReadable=Le.textureTypeReadable(w.type)),O}this.readRenderTargetPixels=function(w,O,J,X,q,Et,$t,It=0){if(!(w&&w.isWebGLRenderTarget)){pe("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let kt=le.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&$t!==void 0&&(kt=kt[$t]),Array.isArray(kt)&&(kt=kt[0]),kt){let ee=Rt.getBoundFramebuffer(z.READ_FRAMEBUFFER);Rt.bindFramebuffer(z.READ_FRAMEBUFFER,kt);try{let ue=w.textures[It],De=ue.format,Jt=ue.type;w.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+It);let Re=Zi(ue);if(Re.__formatReadable===!1){pe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Re.__typeReadable===!1){pe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=w.width-X&&J>=0&&J<=w.height-q&&z.readPixels(O,J,X,q,Mt.convert(De),Mt.convert(Jt),Et)}finally{Rt.bindFramebuffer(z.READ_FRAMEBUFFER,ee)}}},this.readRenderTargetPixelsAsync=async function(w,O,J,X,q,Et,$t,It=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let kt=le.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&$t!==void 0&&(kt=kt[$t]),Array.isArray(kt)&&(kt=kt[0]),kt)if(O>=0&&O<=w.width-X&&J>=0&&J<=w.height-q){let ee=Rt.getBoundFramebuffer(z.READ_FRAMEBUFFER);Rt.bindFramebuffer(z.READ_FRAMEBUFFER,kt);let ue=w.textures[It],De=ue.format,Jt=ue.type;w.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+It);let Re=Zi(ue);if(Re.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Re.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let cn=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,cn),z.bufferData(z.PIXEL_PACK_BUFFER,Et.byteLength,z.STREAM_READ),z.readPixels(O,J,X,q,Mt.convert(De),Mt.convert(Jt),0),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),Rt.bindFramebuffer(z.READ_FRAMEBUFFER,ee);let dn=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await Ud(z,dn,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,cn),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,Et),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),z.deleteBuffer(cn),z.deleteSync(dn),Et}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,O=null,J=0){let X=Math.pow(2,-J),q=Math.floor(w.image.width*X),Et=Math.floor(w.image.height*X),$t=O!==null?O.x:0,It=O!==null?O.y:0;Me.setTexture2D(w,0),Rt.activeTexture(z.TEXTURE0),z.copyTexSubImage2D(z.TEXTURE_2D,J,0,0,$t,It,q,Et),Rt.unbindTexture()},this.copyTextureToTexture=function(w,O,J=null,X=null,q=0,Et=0){let $t,It,kt,ee,ue,De,Jt,Re,cn,dn=w.isCompressedTexture?w.mipmaps[Et]:w.image;if(J!==null)$t=J.max.x-J.min.x,It=J.max.y-J.min.y,kt=J.isBox3?J.max.z-J.min.z:1,ee=J.min.x,ue=J.min.y,De=J.isBox3?J.min.z:0;else{let Oe=Math.pow(2,-q);$t=Math.floor(w.width*Oe),It=Math.floor(w.height*Oe),w.isDataArrayTexture?kt=dn.depth:w.isData3DTexture?kt=Math.floor(dn.depth*Oe):kt=1,ee=0,ue=0,De=0}X!==null?(Jt=X.x,Re=X.y,cn=X.z):(Jt=0,Re=0,cn=0);let sn=Mt.convert(O.format),Bn=Mt.convert(O.type),Xt;O.isData3DTexture?(Me.setTexture3D(O,0),Xt=z.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(Me.setTexture2DArray(O,0),Xt=z.TEXTURE_2D_ARRAY):(Me.setTexture2D(O,0),Xt=z.TEXTURE_2D),Rt.activeTexture(z.TEXTURE0),Rt.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,O.flipY),Rt.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),Rt.pixelStorei(z.UNPACK_ALIGNMENT,O.unpackAlignment);let Vn=Rt.getParameter(z.UNPACK_ROW_LENGTH),qe=Rt.getParameter(z.UNPACK_IMAGE_HEIGHT),Is=Rt.getParameter(z.UNPACK_SKIP_PIXELS),Hn=Rt.getParameter(z.UNPACK_SKIP_ROWS),ps=Rt.getParameter(z.UNPACK_SKIP_IMAGES);Rt.pixelStorei(z.UNPACK_ROW_LENGTH,dn.width),Rt.pixelStorei(z.UNPACK_IMAGE_HEIGHT,dn.height),Rt.pixelStorei(z.UNPACK_SKIP_PIXELS,ee),Rt.pixelStorei(z.UNPACK_SKIP_ROWS,ue),Rt.pixelStorei(z.UNPACK_SKIP_IMAGES,De);let mi=w.isDataArrayTexture||w.isData3DTexture,$i=O.isDataArrayTexture||O.isData3DTexture;if(w.isDepthTexture){let Oe=le.get(w),rn=le.get(O),Zn=le.get(Oe.__renderTarget),Qe=le.get(rn.__renderTarget);Rt.bindFramebuffer(z.READ_FRAMEBUFFER,Zn.__webglFramebuffer),Rt.bindFramebuffer(z.DRAW_FRAMEBUFFER,Qe.__webglFramebuffer);for(let Rn=0;Rn<kt;Rn++)mi&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,le.get(w).__webglTexture,q,De+Rn),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,le.get(O).__webglTexture,Et,cn+Rn)),z.blitFramebuffer(ee,ue,ee+$t,ue+It,Jt,Re,Jt+$t,Re+It,z.DEPTH_BUFFER_BIT,z.NEAREST);Rt.bindFramebuffer(z.READ_FRAMEBUFFER,null),Rt.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(q!==0||w.isRenderTargetTexture||le.has(w)){let Oe=le.get(w),rn=le.get(O);Rt.bindFramebuffer(z.READ_FRAMEBUFFER,G),Rt.bindFramebuffer(z.DRAW_FRAMEBUFFER,H);for(let Zn=0;Zn<kt;Zn++)mi?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Oe.__webglTexture,q,De+Zn):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Oe.__webglTexture,q),$i?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,rn.__webglTexture,Et,cn+Zn):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,rn.__webglTexture,Et),q!==0?z.blitFramebuffer(ee,ue,ee+$t,ue+It,Jt,Re,Jt+$t,Re+It,z.COLOR_BUFFER_BIT,z.NEAREST):$i?z.copyTexSubImage3D(Xt,Et,Jt,Re,cn+Zn,ee,ue,$t,It):z.copyTexSubImage2D(Xt,Et,Jt,Re,ee,ue,$t,It);Rt.bindFramebuffer(z.READ_FRAMEBUFFER,null),Rt.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else $i?w.isDataTexture||w.isData3DTexture?z.texSubImage3D(Xt,Et,Jt,Re,cn,$t,It,kt,sn,Bn,dn.data):O.isCompressedArrayTexture?z.compressedTexSubImage3D(Xt,Et,Jt,Re,cn,dn.width,dn.height,kt,sn,dn.data):z.texSubImage3D(Xt,Et,Jt,Re,cn,$t,It,kt,sn,Bn,dn):w.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,Et,Jt,Re,$t,It,sn,Bn,dn.data):w.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,Et,Jt,Re,dn.width,dn.height,sn,dn.data):z.texSubImage2D(z.TEXTURE_2D,Et,Jt,Re,$t,It,sn,Bn,dn);Rt.pixelStorei(z.UNPACK_ROW_LENGTH,Vn),Rt.pixelStorei(z.UNPACK_IMAGE_HEIGHT,qe),Rt.pixelStorei(z.UNPACK_SKIP_PIXELS,Is),Rt.pixelStorei(z.UNPACK_SKIP_ROWS,Hn),Rt.pixelStorei(z.UNPACK_SKIP_IMAGES,ps),Et===0&&O.generateMipmaps===!0&&O.mipmapsAutoUpdate===!0&&z.generateMipmap(Xt),Rt.unbindTexture()},this.initRenderTarget=function(w){le.get(w).__webglFramebuffer===void 0&&Me.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?Me.setTextureCube(w,0):w.isData3DTexture?Me.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?Me.setTexture2DArray(w,0):Me.setTexture2D(w,0),Rt.unbindTexture()},this.resetState=function(){Q=0,V=0,j=null,Rt.reset(),Lt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ri}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Ge._getDrawingBufferColorSpace(t),e.unpackColorSpace=Ge._getUnpackColorSpace()}};function lc(i,t=!1){let e=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},o={},a=i[0].morphTargetsRelative,l=new hn;l.morphTargetsRelative=a;let c=0;for(let h=0;h<i.length;++h){let p=i[h],d=0,u=0;if(e!==(p.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let g in p.attributes){if(!n.has(g))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+g+'" attribute exists among all geometries, or in none of them.'),null;r[g]===void 0&&(r[g]=[]),r[g].push(p.attributes[g]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==p.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let g in p.morphAttributes){if(!s.has(g))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(p.morphAttributes[g].length!==i[0].morphAttributes[g].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+g+'" morph attribute.'),null;o[g]===void 0&&(o[g]=[]),o[g].push(p.morphAttributes[g]),u++}if(u!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(t){let g;if(e)g=p.index.count;else if(p.attributes.position!==void 0)g=p.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,g,h),c+=g}}if(e){let h=0,p=[];for(let d=0;d<i.length;++d){let u=i[d].index;for(let g=0;g<u.count;++g)p.push(u.getX(g)+h);h+=i[d].attributes.position.count}l.setIndex(p)}for(let h in r){let p=yf(r[h]);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,p)}for(let h in o){let p=o[h][0].length;if(p!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<p;++d){let u=[];for(let x=0;x<o[h].length;++x)u.push(o[h][x][d]);let g=yf(u);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(g)}}}return l}function yf(i){let t,e,n,s=-1,r=0;for(let c=0;c<i.length;++c){let h=i[c];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;let p=h.isInterleavedBufferAttribute?oi:h.gpuType;if(s===-1&&(s=p),s!==p)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*e}let o=new t(r),a=new vi(o,e,n),l=0;for(let c=0;c<i.length;++c){let h=i[c];if(h.isInterleavedBufferAttribute){let p=l/e;for(let d=0,u=h.count;d<u;d++)for(let g=0;g<e;g++){let x=h.getComponent(d,g);a.setComponent(d+p,g,x)}}else o.set(h.array,l);l+=h.count*e}return s!==void 0&&(a.gpuType=s),a}var bf=new Float64Array(1),Mf=new Int32Array(bf.buffer);function wf(i,t=1e-4){t=Math.max(t,Number.EPSILON);let e=i.getIndex(),n=Object.values(i.attributes),s=0;for(let M of n)s+=M.itemSize;let r=n.length>0?n[0].count:0,o=e?e.count:r,a=t*.5,l=Math.pow(10,Math.log10(1/t)),c=a*l,h=new Float64Array(r*s),p=0;for(let M of n){let _=M.itemSize;for(let y=0;y<r;y++)for(let I=0;I<_;I++){let E=Math.trunc(M.getComponent(y,I)*l+c)+0;h[y*s+p+I]=E===E?E:.5}p+=_}let d=1;for(;d<r*2;)d<<=1;let u=d-1,g=new Uint32Array(d).fill(4294967295),x=new Uint32Array(r).fill(4294967295),f=new Uint32Array(r),m=new Uint32Array(o),v=0;for(let M=0;M<o;M++){let _=e?e.getX(M):M,y=x[_];if(y===4294967295){let I=_*s,E=-2128831035;for(let B=0;B<s;B++)bf[0]=h[I+B],E^=Mf[0]^Mf[1],E=Math.imul(E,2654435761),E^=E>>>16;E=Math.imul(E,2246822507),E^=E>>>13,E=Math.imul(E,3266489909),E^=E>>>16;let U=E&u;for(;;){let B=g[U];if(B===4294967295){f[v]=_,y=v++,g[U]=_;break}let F=B*s,G=!0;for(let H=0;H<s;H++)if(h[F+H]!==h[I+H]){G=!1;break}if(G){y=x[B];break}U=U+1&u}x[_]=y}m[M]=y}let T=f.subarray(0,v),b=new Map,A=i.clone();for(let M in i.attributes)A.setAttribute(M,Sf(i.attributes[M],T,b));for(let M in i.morphAttributes)A.morphAttributes[M]=i.morphAttributes[M].map(_=>Sf(_,T,b));return A.setIndex(v>65535?new nr(m.buffer,1):new er(m,1)),A}function Sf(i,t,e=new Map){let n=i.isInterleavedBufferAttribute,s=n?i.data:i,r=n?s.stride:i.itemSize,o=n?e.get(s):void 0;if(o===void 0){let l=new s.array.constructor(t.length*r);for(let c=0;c<t.length;c++)for(let h=0;h<r;h++)l[c*r+h]=s.array[t[c]*r+h];o=n?new s.constructor(l,r,s.meshPerAttribute):new i.constructor(l,i.itemSize,i.normalized,i.meshPerAttribute),o.setUsage(s.usage),n&&e.set(s,o)}let a=n?new i.constructor(o,i.itemSize,i.offset,i.normalized):o;return a.name=i.name,n||(a.gpuType=i.gpuType),a}var bn={bg:"#14111F",sf:"#251F38",sh:"#3A3156",ln:"#463C66",mu:"#B3AACB",tx:"#F8F6FF",ac:"#F2EE3C",vi:"#74CBFF",de:"#FF9180",al:"#FF6CC4",su:"#66E3A4"},en=21,Ai=42,Ue=i=>8*Math.sin(i*.047)+5*Math.sin(i*.021+1)-4.2,tu=i=>(Ue(i+.1)-Ue(i-.1))/.2,Ln=i=>()=>{i|=0,i=i+1831565813|0;let t=Math.imul(i^i>>>15,1|i);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296},qs=(i,t)=>{let e=Math.sin(i*127.1+t*311.7)*43758.5453;return e-Math.floor(e)},ai=(i,t)=>{let e=Math.floor(i),n=Math.floor(t),s=i-e,r=t-n,o=s*s*(3-2*s),a=r*r*(3-2*r);return(qs(e,n)*(1-o)+qs(e+1,n)*o)*(1-a)+(qs(e,n+1)*(1-o)+qs(e+1,n+1)*o)*a},Yt=(i,t,e)=>{let n=Math.max(0,Math.min(1,(e-i)/(t-i)));return n*n*(3-2*n)},uc=en*4,dc=en*3.5+6,us=-.34,Hi=(i,t)=>{let e=t+2.5*Math.sin(i*.12)+1.2*Math.sin(i*.31)+1.5*(ai(i*.19+40,t*.19)-.5)*Yt(3,9,Math.abs(i-Ue(t))),n=Math.round((e-dc)/uc);return n<0?99:Math.abs(e-dc-n*uc)},ur=(i,t)=>ai(i*.1+3,t*.1),eu=(i,t)=>Math.abs(ai(i*.045+20,-t*.045)-.5),Ci=(i,t)=>{let e=Math.abs(i-Ue(t)),n=Yt(5.5,16,e)*(.3+2.6*ai(i*.11+50,t*.11))+Yt(18,50,e)*6*ai(i*.05,t*.05+9)+Yt(7,11,e)*Yt(.42,.62,ur(i,t))*1.5,s=Hi(i,t),r=Math.max(0,Math.round((t-6)/en))*en+6;return n*=Yt(11,17,Math.hypot(i-Ue(r),t-r)),n*Yt(7.2,17,s)+.12*(ai(i*.5,t*.5)-.5)*Yt(4,7,e)-2.2*(.27+.73*Yt(4.4,12,e))*(1-Yt(1.4,8.2,s))},Ve=(i,t)=>{let e=new oe(t),n=i.attributes.position.count,s=new Float32Array(n*3);for(let r=0;r<n;r++)s[r*3]=e.r,s[r*3+1]=e.g,s[r*3+2]=e.b;return i.setAttribute("color",new Kt(s,3)),i},tn=(i,t,e,n)=>(i.translate(t,e,n),i),vn=i=>lc(i.map(t=>{let e=t.index?t.toNonIndexed():t;for(let n of Object.keys(e.attributes))["position","normal","color"].includes(n)||e.deleteAttribute(n);return e})),Je=(i,t,e)=>new k(i,t,e),mc=i=>{let t=[],e=[],n=[],s=[];for(let o of i){let a=o.n.clone().normalize(),c=(o.up?o.up.clone():Je(0,1,0)).clone().cross(a);c.lengthSq()<1e-4&&c.set(1,0,0),c.normalize();let h=a.clone().cross(c).normalize();if(o.r){let m=c.clone(),v=h.clone();c.copy(m).multiplyScalar(Math.cos(o.r)).addScaledVector(v,Math.sin(o.r)),h.copy(v).multiplyScalar(Math.cos(o.r)).addScaledVector(m,-Math.sin(o.r))}let p=o.w/2,d=(o.h||o.w)/2,u=(o.l||a).clone().normalize(),g=o.a[0]*.5,x=o.a[1]*.5,f=(m,v)=>o.p.clone().addScaledVector(c,m*p).addScaledVector(h,v*d);for(let[m,v]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){let T=f(m,v);t.push(T.x,T.y,T.z),e.push(u.x,u.y,u.z),n.push(g+(m+1)*.25*.98+.005,x+(1-(v+1)/2)*.49+.005);let b=o.c*(o.g?v>0?1:o.g:1);s.push(b,b,b)}}let r=new hn;return r.setAttribute("position",new Kt(t,3)),r.setAttribute("normal",new Kt(e,3)),r.setAttribute("uv",new Kt(n,2)),r.setAttribute("color",new Kt(s,3)),r};function nu(i,t,e,n,s=3.1){let r=Ln(i),o=[],a=Je(0,s,0);for(let[l,c,h,p]of t)for(let d=0;d<e;d++){let u=1-(d+.5)/e*1.55,g=d*2.4+r()*.6,x=Math.sqrt(Math.max(0,1-u*u)),f=Je(Math.cos(g)*x,u,Math.sin(g)*x),m=Je(l,c,h).addScaledVector(f,p*.78),v=m.clone().sub(a).normalize().addScaledVector(f,.38);v.y+=.3,o.push({p:m,n:f.clone().add(Je(r()-.5,r()*.5,r()-.5).multiplyScalar(.45)),w:p*n*(.85+r()*.35),a:[0,0],r:r()*6.3,l:v,c:s<1?.6+.4*Yt(0,1.6,m.y+f.y*.4):.46+.46*Yt(1.3,5.4,m.y+f.y*.7)})}return mc(o)}function Xx(i){let t=Ln(i),e=[];for(let n=0;n<7;n++){let s=1.25+n*.72,r=2.05*(1-n/7.6),o=n<5?8:5;for(let a=0;a<o;a++){let l=a/o*6.283+n*.5+t()*.3,c=Je(Math.cos(l),0,Math.sin(l)),h=-.42-.12*t(),p=c.clone().multiplyScalar(1).add(Je(0,h,0)).normalize(),d=Je(c.x*.42,1,c.z*.42).normalize();e.push({p:c.clone().multiplyScalar(r*.5).add(Je(0,s+.35,0)),n:d,up:p.clone().negate(),w:r*1.15,h:r*1.25,a:[1,0],l:c.clone().multiplyScalar(.8).add(Je(0,.75,0)),c:(.45+.55*n/6)*(.9+t()*.2),g:1.25})}}return e.push({p:Je(0,6.3,0),n:Je(1,.2,0),w:.7,h:1.7,a:[1,0],c:1,l:Je(0,1,0)},{p:Je(0,6.3,0),n:Je(0,.2,1),w:.7,h:1.7,a:[1,0],c:1,l:Je(0,1,0)}),mc(e)}var Lf=(i,t,e,n,s,r,o=.55)=>{let a=Ln(r),l=[];for(let c=0;c<i;c++){let h=c*Math.PI/i*1+a()*.5;l.push({p:Je((a()-.5)*s,e*.47,(a()-.5)*s),n:Je(Math.cos(h),.25,Math.sin(h)),w:t*(.85+a()*.3),h:e*(.85+a()*.3),a:n,l:Je(0,1,.15),c:1,g:o})}return mc(l)};function cc(i,t,e,n,s){let r=new qn(e,t,i,9,7,!0);tn(r,0,i/2,0);let o=r.attributes.position,a=[];for(let l=0;l<o.count;l++){let c=o.getY(l)/i,h=Math.atan2(o.getZ(l),o.getX(l)),p=1+Math.pow(1-c,5)*1.5*(.55+.45*Math.sin(h*5+s))+.1*Math.sin(h*7+c*9);o.setX(l,o.getX(l)*p+n*Math.sin(c*2.4)),o.setZ(l,o.getZ(l)*p);let d=.55+.45*c;a.push(.42*d,.33*d,.27*d)}return r.setAttribute("color",new Kt(a,3)),r.computeVertexNormals(),r}function hc(i,t,e=3){let n=wf((()=>{let l=new Ro(1,e);return l.deleteAttribute("uv"),l.deleteAttribute("normal"),l})()),s=n.attributes.position,r=Ln(i),o=[];for(let l=0;l<9;l++){let c=r()*2-1,h=r()*6.3,p=Math.sqrt(1-c*c);o.push([Je(Math.cos(h)*p,c,Math.sin(h)*p),.62+r()*.25])}let a=Je();for(let l=0;l<s.count;l++){a.fromBufferAttribute(s,l);for(let[c,h]of o){let p=a.dot(c);p>h&&a.addScaledVector(c,(h-p)*.86)}a.multiplyScalar(1+.1*(ai(a.x*3+i,a.y*3+a.z*2)-.5)),a.y*=t,s.setXYZ(l,a.x,a.y,a.z)}return n.computeVertexNormals(),Ve(n,"#ffffff")}var Qo=(i,t=28)=>new Co(i.map(([e,n])=>new fe(e,n)),t),qx=[[0,4.3,0,1.55],[1.35,3.5,.35,1.2],[-1.2,3.6,-.55,1.25],[.15,3.4,1.25,1.15],[.25,3.5,-1.3,1.1]],Yx=[[0,3.5,0,1.5],[1.1,2.8,.6,1.05],[-1.1,2.9,.3,1.1],[.1,2.9,-1.1,1.05]],Zx=()=>({t1:nu(3,qx,23,1.18),t2:nu(8,Yx,23,1.22),pin:Xx(4),k1:vn([cc(3.6,.34,.2,.25,1),tn(cc(1.7,.14,.07,0,3).rotateZ(-.75),.2,2.2,.1),tn(cc(1.7,.13,.07,0,5).rotateZ(.8),.25,2.3,-.1)]),kp:cc(5.6,.3,.05,.05,2),r1:hc(3,.72),r2:hc(11,.85),r3:hc(23,.6),gal:hc(41,.6,1),her:Lf(3,1.05,.7,[0,1],.5,2,.86),bru:Lf(9,1.9,2.1,[1,1],1.7,6),bui:nu(12,[[0,.75,0,.95],[.7,.5,.3,.7],[-.6,.55,-.3,.75]],10,1.5,.1),fle:vn([Ve(tn(new qn(.02,.03,.5,4),0,.25,0),"#5d8a45"),...[0,1,2,3,4].map(i=>{let t=new zs(.13,5);return t.scale(1.25,.8,1),t.translate(.13,0,0),t.rotateX(-1.2),t.rotateY(i*1.257),Ve(tn(t,0,.52,0),"#ffffff")}),Ve(tn(new zi(.06,6,4),0,.54,0),"#FFF3A0")]),cha:vn([Ve(tn(new qn(.07,.1,.42,7),0,.2,0),"#E9DFF5"),Ve(tn(new zi(.28,12,6,0,6.3,0,1.5).scale(1,.8,1),0,.38,0),"#ffffff")]),lum:tn(new qn(.175,.145,.29,6),.62,1.585,0),flaq:new An(9,9).rotateX(-Math.PI/2),col:vn([Ve(Qo([[0,0],[.75,0],[.75,.3],[.55,.38],[.48,.5],[.44,2.2],[.3,2.35],[0,2.3]],12),"#cfd0d6")]),tour:rv(),tourL:Nf(31,7,2,1.35,4.6,.85),lanL:Nf(12,3,.2,.08,.75,.24),petit:pc(.62,.13),gros:pc(2.5,.52),lan:ov()}),nn=(i,t,e,n,s,r,o,a=0,l=0,c=14)=>{let h=new zi(1,c,Math.round(c*.7));return h.scale(s,r,o),a&&h.rotateX(a),l&&h.rotateZ(l),Ve(tn(h,t,e,n),i)},qi=(i,t,e,n,s,r=7)=>{let o=Je(...t),a=Je(...e),l=a.clone().sub(o),c=new qn(s,n,l.length(),r);c.applyQuaternion(new ii().setFromUnitVectors(Je(0,1,0),l.clone().normalize()));let h=o.add(a).multiplyScalar(.5);return Ve(tn(c,h.x,h.y,h.z),i)},Dn=(i,t,e,n=.09)=>({c:i,r:t,col:e,k:n}),fi=(i,t,e,n,s,r=.09)=>({a:i,b:t,r0:e,r1:n,col:s,k:r}),dr=i=>[i(1),i(-1)];function Xi(i,{h:t=.055,peint:e,poil:n=0}={}){let s=i.flat(9).map(y=>{let I={...y,C:new oe(y.col)};return y.c||(I.m=[0,1,2].map(E=>(y.a[E]+y.b[E])/2),I.R=Math.hypot(...I.m.map((E,U)=>E-y.a[U]))+Math.max(y.r0,y.r1)+y.k),I}),r=[1e9,1e9,1e9],o=[-1e9,-1e9,-1e9];for(let y of s)for(let I=0;I<3;I++){let E=y.c?y.c[I]-y.r[I]:Math.min(y.a[I]-y.r0,y.b[I]-y.r1),U=y.c?y.c[I]+y.r[I]:Math.max(y.a[I]+y.r0,y.b[I]+y.r1);r[I]=Math.min(r[I],E-.12),o[I]=Math.max(o[I],U+.12)}let a=(y,I,E,U)=>{if(y.c){let Y=(I-y.c[0])/y.r[0],lt=(E-y.c[1])/y.r[1],Pt=(U-y.c[2])/y.r[2],Ht=Math.sqrt(Y*Y+lt*lt+Pt*Pt),be=Math.sqrt((Y/y.r[0])**2+(lt/y.r[1])**2+(Pt/y.r[2])**2);return be<1e-6?-Math.min(...y.r):Ht*(Ht-1)/be}let B=y.b[0]-y.a[0],F=y.b[1]-y.a[1],G=y.b[2]-y.a[2],H=I-y.a[0],Q=E-y.a[1],V=U-y.a[2],j=Math.max(0,Math.min(1,(H*B+Q*F+V*G)/(B*B+F*F+G*G)));let J=H-B*j,X=Q-F*j,q=V-G*j;return Math.sqrt(J*J+X*X+q*q)-(y.r0+(y.r1-y.r0)*j)},l=(y,I,E)=>{let U=1e9;for(let B of s){if(B.m){let H=U+B.R,Q=y-B.m[0],V=I-B.m[1],j=E-B.m[2];if(H>0&&Q*Q+V*V+j*j>H*H)continue}let F=a(B,y,I,E);if(U>1e8)U=F;else{let G=Math.max(0,B.k-Math.abs(U-F))/B.k;U=Math.min(U,F)-G*G*B.k*.25}}return n?U-n*(ai(y*13+E*5+40,I*9+E*3+40)-.5):U},c=[0,1,2].map(y=>Math.ceil((o[y]-r[y])/t)+1),[h,p,d]=c,u=new Float32Array(h*p*d),g=(y,I,E)=>y+h*(I+p*E);for(let y=0;y<d;y+=5)for(let I=0;I<p;I+=5)for(let E=0;E<h;E+=5){let U=l(r[0]+(E+2)*t,r[1]+(I+2)*t,r[2]+(y+2)*t),B=U>t*6;for(let F=y;F<Math.min(d,y+5);F++)for(let G=I;G<Math.min(p,I+5);G++)for(let H=E;H<Math.min(h,E+5);H++)u[g(H,G,F)]=B?U:l(r[0]+H*t,r[1]+G*t,r[2]+F*t)}let x=new Int32Array(h*p*d).fill(-1),f=[],m=[],v=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];for(let y=0;y<d-1;y++)for(let I=0;I<p-1;I++)for(let E=0;E<h-1;E++){let P=g(E,I,y),Z=u[P]<0,K=h*p;if(Z===u[P+1]<0&&Z===u[P+h]<0&&Z===u[P+h+1]<0&&Z===u[P+K]<0&&Z===u[P+K+1]<0&&Z===u[P+K+h]<0&&Z===u[P+K+h+1]<0)continue;let U=[],B=0;for(let V=0;V<8;V++){let j=u[g(E+(V&1),I+(V>>1&1),y+(V>>2))];U.push(j),j<0&&B++}if(!B||B===8)continue;let F=0,G=0,H=0,Q=0;for(let[V,j]of v)if(U[V]<0!=U[j]<0){let Y=U[V]/(U[V]-U[j]);F+=(V&1)+((j&1)-(V&1))*Y,G+=(V>>1&1)+((j>>1&1)-(V>>1&1))*Y,H+=(V>>2)+((j>>2)-(V>>2))*Y,Q++}x[g(E,I,y)]=f.length/3,f.push(r[0]+(E+F/Q)*t,r[1]+(I+G/Q)*t,r[2]+(y+H/Q)*t)}for(let y=1;y<d-1;y++)for(let I=1;I<p-1;I++)for(let E=1;E<h-1;E++){let U=u[g(E,I,y)]<0;for(let[B,F,G,H,Q]of[[1,0,0,[0,1,0],[0,0,1]],[0,1,0,[0,0,1],[1,0,0]],[0,0,1,[1,0,0],[0,1,0]]]){let V=u[g(E+B,I+F,y+G)]<0;if(U===V)continue;let j=x[g(E-H[0]-Q[0],I-H[1]-Q[1],y-H[2]-Q[2])],Y=x[g(E-Q[0],I-Q[1],y-Q[2])],lt=x[g(E,I,y)],Pt=x[g(E-H[0],I-H[1],y-H[2])];Math.min(j,Y,lt,Pt)<0||(U?m.push(j,Y,lt,j,lt,Pt):m.push(j,lt,Y,j,Pt,lt))}}let T=[],b=[],A=.012,M=new oe;for(let y=0;y<f.length;y+=3){let I=f[y],E=f[y+1],U=f[y+2],B,F,G;for(let V=0;V<2;V++){let j=l(I,E,U);B=l(I+A,E,U)-l(I-A,E,U),F=l(I,E+A,U)-l(I,E-A,U),G=l(I,E,U+A)-l(I,E,U-A);let Y=Math.hypot(B,F,G)||1;B/=Y,F/=Y,G/=Y,I-=B*j*.8,E-=F*j*.8,U-=G*j*.8}f[y]=I,f[y+1]=E,f[y+2]=U,T.push(B,F,G);let H=0;M.setRGB(0,0,0);for(let V of s){if(V.m){let j=V.R+1,Y=I-V.m[0],lt=E-V.m[1],Pt=U-V.m[2];if(Y*Y+lt*lt+Pt*Pt>j*j)continue}let j=Math.exp(-Math.max(0,a(V,I,E,U)+.02)*26);H+=j,M.r+=V.C.r*j,M.g+=V.C.g*j,M.b+=V.C.b*j}M.multiplyScalar(1/(H||1)),e&&e(I,E,U,M,F);let Q=.78+.22*Math.max(0,F*.5+.5);b.push(M.r*Q,M.g*Q,M.b*Q)}let _=new hn;return _.setAttribute("position",new Kt(f,3)),_.setAttribute("normal",new Kt(T,3)),_.setAttribute("color",new Kt(b,3)),_.setIndex(m),_}var Xp=async(...i)=>(await pause(),Xi(...i)),un=(i,t,e)=>i.lerp(un[t]||(un[t]=new oe(t)),Math.max(0,Math.min(1,e))),Df=(i,t,e,n,s=.7)=>[nn("#15101a",i,t,e,n,n*1.12,n,0,0,12),nn("#ffffff",i+Math.sign(i)*n*s*.55,t+n*.55,e+n*.62,n*.3,n*.3,n*.3,0,0,8)],fc=(i,t)=>{let e=i.attributes.position,n=i.attributes.normal,s=1e9,r=0;for(let o=0;o<e.count;o++){let a=t(e.getX(o),e.getY(o),e.getZ(o),n.getY(o));a<s&&(s=a,r=o)}return[e.getX(r),e.getY(r),e.getZ(r)]},$x=()=>{let i="#56cf9d",t="#2f9c94",e="#fbf3dc",n="#8b6cf0",s="#ff9ad2",r="#a6fff0",o=Xi([Dn([0,.37,-.07],[.43,.34,.46],i),Dn([0,.23,.05],[.41,.2,.42],e,.12),...dr(u=>Dn([u*.29,.23,-.24],[.18,.18,.23],i,.12))],{h:.042,peint:(u,g,x,f)=>{un(f,n,Yt(-.12,-.5,x)*.85),un(f,t,Yt(.5,.72,ai(u*5+3,x*5))*Yt(.4,.55,g)*.5),un(f,"#c9ffe6",Yt(.3,.2,g)*Yt(.1,.4,x)*.4)}}),a=vn([Xi([Dn([0,0,.06],[.39,.22,.3],i),Dn([0,-.09,.08],[.36,.15,.28],e,.08),...dr(u=>Dn([u*.235,.17,.07],[.155,.15,.15],i,.05))],{h:.036,peint:(u,g,x,f)=>{un(f,"#25665a",Yt(.018,.004,Math.abs(g+.075-.1*u*u*3))*Yt(.05,.16,x)),un(f,s,Yt(.13,.04,Math.hypot(Math.abs(u)-.29,g+.02))*Yt(.05,.15,x)*.75),un(f,t,Yt(.06,.16,g)*Yt(.12,.03,Math.abs(u))*.5)}}),...[-1,1].flatMap(u=>[nn("#ffd766",u*.275,.195,.145,.112,.116,.112,0,0,18),nn("#15101a",u*.318,.2,.205,.06,.078,.064,0,0,14),nn("#ffffff",u*.335,.24,.252,.026,.026,.026,0,0,8),nn("#1f5a4c",u*.045,.045,.348,.012,.012,.01,0,0,6)])]),l=(u,g,x=.05)=>[-.5,0,.5].flatMap(f=>[qi(i,[0,0,g],[Math.sin(f)*u,0,g+Math.cos(f)*u],.034,.026,6),nn(s,Math.sin(f)*u,0,g+Math.cos(f)*u,x,.032,x,0,0,10)]),c=(u,g,x,f)=>Xi([fi([0,0,0],[0,0,u],g,x,i),...f?[Dn([0,0,u*.4],[g*1.12,g*1.02,u*.42],i,.06)]:[]],{h:.034,peint:(m,v,T,b)=>{un(b,t,Yt(.3,.8,Math.sin(T*30))*.45*Yt(-.02,.03,v))}}),h=[],p=new oe(r),d=new oe("#ffb3ea");for(let u=0;u<13;u++){let g=u*.62+.4,x=.035+u*.0235,[f,m,v]=fc(o,(b,A,M)=>Math.hypot(b-Math.cos(g)*x,M+.17-Math.sin(g)*x)-(A>.4?.5:0)),T=.017+.0016*u;h.push(nn("#"+p.clone().lerp(d,u/12).getHexString(),f,m+.004,v,T,T*.7,T,0,0,10))}for(let[u,g,x]of[[.36,-.05,.03],[.4,.12,.022],[.34,-.36,.026],[.27,.22,.018]])for(let f of[-1,1]){let[m,v,T]=fc(o,(b,A,M)=>Math.hypot(b-f*u,M-g)-(A>.33?.5:0));h.push(nn(r,m,v,T,x,x*.75,x,0,0,10))}return{gnC:o,gnT:a,gnL:vn(h),gnA:c(.32,.145,.1,1),gnB:c(.32,.092,.062,1),gnF:vn([qi(i,[0,0,0],[0,0,.13],.055,.042,8),...l(.14,.11)]),gnM:vn([qi(i,[0,0,0],[.07,-.13,.04],.075,.058,8),qi(i,[.07,-.13,.04],[.05,-.235,.11],.058,.044,8),...l(.1,0,.042).map(u=>tn(u,.05,-.235,.11))])}},Kx=()=>{let i=(e,n)=>{let s=Ln(e),r=40,o=7,a=[0,0,0],l=[],c=[],h=(u,g)=>{let x=.5+.5*Math.sin(g*11),f=new oe("#3f8f56").lerp(new oe("#79bd5c"),u*.8);x>.93&&f.lerp(new oe("#b5e08a"),.6),u>.93&&f.lerp(new oe("#c06fa8"),.65),l.push(f.r,f.g,f.b)};h(0,0);let p=.16;for(let u=1;u<=o;u++)for(let g=0;g<=r;g++){let x=u/o,f=p+g/r*(6.2832-2*p),m=1+.035*Math.sin(f*5+e)+.02*Math.sin(f*9);a.push(Math.sin(f)*x*m,0+.075*Math.pow(x,6)+.012*Math.sin(f*11)*x,Math.cos(f)*x*m),h(x,f)}for(let u=0;u<r;u++)c.push(0,1+u,2+u);for(let u=0;u<o-1;u++)for(let g=0;g<r;g++){let x=1+u*(r+1)+g,f=x+r+1;c.push(x,f,x+1,f,f+1,x+1)}let d=new hn;return d.setAttribute("position",new Kt(a,3)),d.setAttribute("color",new Kt(l,3)),d.setIndex(c),d.computeVertexNormals(),d},t=[];for(let[e,n,s,r,o]of[[9,.36,.36,.95,"#f7b9e2"],[8,.27,.4,.62,"#fbd3ee"],[6,.17,.38,.3,"#fff0fa"]])for(let a=0;a<e;a++){let l=new zi(1,8,6);l.scale(.09,.024,n*.55),l.translate(0,0,n*.55),l.rotateX(-(1.35-r)),l.rotateY((a+e%2*.5)/e*6.2832),t.push(Ve(tn(l,0,.05,0),o))}return t.push(nn("#ffe27a",0,.12,0,.07,.07,.07)),{nen:i(1),lot:vn(t)}},Jx=()=>{let e=[],n=[],s=[],r=[],o=u=>1.16-1.35*Math.pow(u,1.35)+.12*Math.exp(-Math.pow((u-.2)*9,2))-.1*Math.exp(-Math.pow(u*14,2)),a=u=>-.98+1.06*Math.pow(u,.75)-.7*Math.pow(u,2.6)+.05*Math.sin(u*16)*u,l=(u,g)=>(.34*Math.pow(1-u,1.9)+.05*(1-u))*Math.pow(Math.sin(Math.PI*Math.min(1,g*.94+.04)),.6);for(let u of[1,-1]){let g=e.length/3;for(let x=0;x<=64;x++)for(let f=0;f<=34;f++){let m=x/64*2-1,v=Math.abs(m),T=f/34,b=a(v)+(o(v)-a(v))*T,A=u*l(v,T)*(u>0?1:.5);u>0&&(A+=.05*Math.exp(-Math.pow(m*22,2))*Math.sin(Math.PI*T)+.012*Math.sin(v*34-T*5)*(1-v)*Math.sin(Math.PI*T)),e.push(m*2.6,A,b),n.push(0,u,0),s.push(x/64,1-(b+1.35)/2.75)}for(let x=0;x<64;x++)for(let f=0;f<34;f++){let m=g+x*35+f,v=m+34+1;u>0?r.push(m,m+1,v,v,m+1,v+1):r.push(m,v,m+1,v,v+1,m+1)}}let c=new hn;c.setAttribute("position",new Kt(e,3)),c.setAttribute("normal",new Kt(n,3)),c.setAttribute("uv",new Kt(s,2)),c.setIndex(r),c.computeVertexNormals();let h=[c],p=(u,g,x,f=1)=>{let m=[],v=[],T=[],b=[];u.forEach((_,y)=>{let I=g(y/(u.length-1));for(let E=0;E<8;E++){let U=E/8*6.2832;if(m.push(_[0]+Math.cos(U)*I,_[1]+Math.sin(U)*I*f,_[2]),v.push(Math.cos(U),Math.sin(U),0),T.push(...x(y/(u.length-1))),y<u.length-1){let B=y*8+E,F=y*8+(E+1)%8;b.push(B,F,B+8,F,F+8,B+8)}}});let M=new hn;M.setAttribute("position",new Kt(m,3)),M.setAttribute("normal",new Kt(v,3)),M.setAttribute("uv",new Kt(T,2)),M.setIndex(b),h.push(M)},d=[];for(let u=0;u<34;u++){let g=u/33;d.push([0,.04,-.82-g*4.2])}p(d,u=>.1*Math.pow(1-u,.8)+.006,u=>[.5,.66+.2*u]);for(let u of[-1,1]){let g=[];for(let f=0;f<=9;f++){let m=f/9;g.push([u*(.3-.1*m*m),-.02-.1*m,1+.52*m-.1*m*m])}p(g,f=>.1*Math.sin(.5+f*2.4)+.012,()=>[.5+u*.09,.12],.55);let x=[];for(let f=0;f<=8;f++){let m=f/8;x.push([u*(.16+.2*m),.03,-.82-.46*m])}p(x,f=>.12*(1-f)*(.35+f*1.8)+.01,()=>[.5+u*.2,.9],.22)}return lc(h)},jo=(i,t,e,n,s=.25)=>{let a=[],l=[],c=[],h=e.map(u=>new oe(u)),p=new oe;for(let u=0;u<=18;u++)for(let g=0;g<=6;g++){let x=u/18,f=g/6*2-1,m=t*Math.pow(Math.sin(Math.PI*Math.min(1,.06+x*.93)),.7)*(.55+.75*x)*(1-0*x);a.push(x*i,-Math.abs(f)*m*s+s*.35*i*x*x*.25,f*m);let v=x*(h.length-1),T=Math.min(h.length-2,Math.floor(v));if(p.copy(h[T]).lerp(h[T+1],v-T),p.multiplyScalar(.86+.22*Math.sin(x*44+Math.abs(f)*7)),Math.abs(f)<.1&&p.lerp(new oe("#f4efff"),.45),n){let b=Math.hypot((x-.8)*i/t/1.05,f);b<.3?p.set("#2a1450"):b<.52?p.set("#7ff2ff"):b<.72&&p.set("#ff7ecb")}l.push(p.r,p.g,p.b)}for(let u=0;u<18;u++)for(let g=0;g<6;g++){let x=u*7+g,f=x+6+1;c.push(x,x+1,f,f,x+1,f+1)}let d=new hn;return d.setAttribute("position",new Kt(a,3)),d.setAttribute("color",new Kt(l,3)),d.setIndex(c),d.computeVertexNormals(),d},Qx=()=>{let i="#2c3a86",t="#1d2158",e="#bfeaf0",n=(c,h,p)=>.5+.5*Math.sin(h*32+Math.abs(Math.sin(Math.atan2(c,p)*7))*2.8),s=Xi([Dn([0,.5,0],[.36,.48,.34],i),Dn([0,.46,.15],[.28,.38,.23],"#3f7fb0",.08),fi([0,.24,-.24],[0,-.1,-.42],.17,.09,t,.08)],{h:.042,poil:.022,peint:(c,h,p,d)=>{let u=n(c,h,p);p>.17&&Math.abs(c)<.25&&h<.84?(un(d,"#8df0ee",Yt(.62,.98,u)*.85),un(d,"#c98bf0",Yt(.35,.1,h)*.6)):(un(d,"#4f55b8",u*.5),un(d,"#2f8f9e",Yt(.55,.85,h)*.4))}}),r=vn([Xi([Dn([0,.02,.02],[.385,.32,.34],i),...dr(c=>Dn([c*.155,0,.23],[.205,.215,.13],e,.05))],{h:.04,poil:.018,peint:(c,h,p,d)=>{let u=Math.abs(c);if(p>.17){let g=Math.hypot(u-.155,h);un(d,"#4f74c4",(.5+.5*Math.sin(g*92))*.6*Yt(.1,.13,g)),un(d,"#e58ae0",Yt(.15,.21,g)*Yt(.27,.22,g)*.9),un(d,t,Yt(.225,.25,g)*.9)}else un(d,"#4f55b8",n(c,h,p)*.45)}}),nn("#e9d9a0",0,-.075,.385,.045,.078,.06,.35),nn("#a98f55",0,-.125,.4,.026,.035,.035)]),o=vn([...[-1,1].flatMap(c=>[nn("#59f0ff",c*.155,.015,.325,.108,.108,.04,0,0,18),nn("#c6ffff",c*.155,.015,.338,.085,.085,.036,0,0,16),nn("#150d2a",c*.155,.015,.362,.046,.062,.022,0,0,12),nn("#ffffff",c*.155+.032,.055,.384,.022,.022,.012,0,0,6)])]),a=vn([-1,1].map(c=>nn(t,c*.155,.015,.33,.118,.118,.064,0,0,12))),l=vn([-1,1].flatMap(c=>[-.06,0,.06].map(h=>nn("#c9b57a",c*.14+h,.01,.2,.026,.03,.085,0,0,7))));return{hiB:s,hiT:r,hiO:o,hiP:a,hiG:l,hiW:jo(1,.13,["#232a6e","#3554b0","#38b7c9","#a8fff0"]),hiQ:jo(1.9,.15,["#2b2f80","#5a49c0","#c95fd0","#45d6e0"],1,.12),hiS:jo(.85,.085,["#2c3a86","#7a5ad8","#ff8ad4","#ffe3f6"],0,.2)}},jx=async()=>{let i="#cdbdf4",t="#fbf7ff",e="#5a47a8",n="#a9ecff",s=await Xp([Dn([0,2.06,-.1],[.32,.35,.88],i),Dn([0,1.99,.58],[.38,.55,.44],i,.24),Dn([0,2.06,-.72],[.35,.4,.42],i,.2),fi([0,2.16,.78],[0,2.78,1.08],.34,.215,i,.25),fi([0,2.78,1.08],[0,3.28,1.2],.215,.165,i,.16),Dn([0,1.7,.8],[.25,.42,.26],t,.14),...dr(m=>Dn([m*.2,1.82,.6],[.23,.42,.3],i,.15)),...dr(m=>Dn([m*.21,1.86,-.76],[.23,.44,.36],i,.15))],{h:.058,peint:(m,v,T,b)=>{un(b,t,Yt(1.75,1.52,v)*.9),un(b,t,Yt(.95,1.25,T)*.5),un(b,e,Yt(2.18,2.42,v)*Yt(.75,.2,T)*.75),un(b,"#8f7be0",Yt(.45,.7,ai(m*3+5,T*3+v*2))*.35),un(b,n,Yt(-.7,-1.2,T)*.45)}}),r=[];for(let m of[-1,1]){let v=(b,A)=>{let M=fc(s,(_,y,I)=>_*m>.08?Math.hypot(y-b,I-A):1e6);return[M[0]+m*.012,M[1],M[2]]},T=[[2.22,.58],[2.02,.34],[2.16,.06],[1.96,-.2],[2.14,-.48],[2.28,-.72],[2.06,-.96],[1.84,-.8],[1.92,-.58],[2.06,-.68]].map(([b,A])=>v(b,A));T.forEach((b,A)=>{let M=[.055,.034,.046,.032,.05,.038,.044,.034,.03,.026][A];if(r.push(nn(A%3?"#d8f6ff":"#fff3a0",...b,M*.6,M,M,0,0,10)),A){let _=T[A-1];for(let y=1;y<5;y++){let I=y/5,E=v(_[1]+(b[1]-_[1])*I,_[2]+(b[2]-_[2])*I);r.push(nn("#a9dcff",...E,.01,.013,.013,0,0,6))}}});for(let[b,A]of[[1.75,.45],[1.95,.72],[2.4,.82],[2.62,.98],[1.72,-.3],[2.3,-.2]])r.push(nn("#ffffff",...v(b,A),.014,.02,.02,0,0,8))}let o=vn([await Xp([Dn([0,.02,.06],[.2,.21,.27],i),fi([0,-.03,.18],[0,-.17,.52],.15,.085,i,.1),Dn([0,-.14,.5],[.1,.085,.1],t,.05),...dr(m=>fi([m*.15,.1,-.06],[m*.36,.2,-.18],.06,.085,i,.05)),...dr(m=>fi([m*.36,.2,-.18],[m*.58,.24,-.3],.085,.015,i,.04))],{h:.038,peint:(m,v,T,b)=>{un(b,t,Yt(.4,.58,T)*.9),un(b,e,Yt(.07,.02,Math.abs(m))*Yt(-.02,.1,v+.05)*.8),un(b,n,Yt(.42,.6,Math.abs(m))*.8)}}),...[-1,1].flatMap(m=>[nn("#241a4a",m*.165,.045,.21,.05,.062,.066,0,0,14),nn("#8ff0ff",m*.186,.045,.222,.035,.042,.045,0,0,12),nn("#ffffff",m*.206,.068,.246,.016,.016,.016,0,0,8)]),nn("#3a2f5e",0,-.125,.592,.056,.042,.03)]),a=[],l=[],c="#8a74d8",h=(m,v,T)=>{let b=Je(...m),A=Je(...v),M=A.clone().sub(b).normalize(),_=pc(.36+T*2.6,T*1.75);_.applyQuaternion(new ii().setFromUnitVectors(Je(0,1,0),M)),A.addScaledVector(M,.1),a.push(tn(_,A.x,A.y,A.z))},p=(m,v,T)=>{let b=new Eo(m.map(_=>Je(..._))),A=m.length*3,M=b.getPoint(0);for(let _=1;_<=A;_++){let y=b.getPoint(_/A);l.push(fi(M.toArray(),y.toArray(),v+(T-v)*(_-1)/A,v+(T-v)*_/A,c,.05)),M=y}h(b.getPoint(.9).toArray(),m[m.length-1],T)};for(let m of[-1,1]){let v=T=>T.map(([b,A,M])=>[m*b,A,M]);p(v([[.1,.14,-.02],[.36,.46,-.26],[.78,.84,-.44],[1.08,1.36,-.42],[1.12,1.92,-.22],[.9,2.44,.02]]),.088,.042);for(let[T,b]of[[[[.2,.28,-.1],[.3,.4,.18],[.3,.7,.4]],.05],[[[.5,.6,-.34],[.52,.88,-.08],[.46,1.24,.08]],.052],[[[.92,1.04,-.44],[1.28,1.18,-.62],[1.5,1.52,-.62]],.05],[[[1.1,1.44,-.4],[1.42,1.72,-.44],[1.52,2.12,-.34]],.046],[[[1.13,1.8,-.26],[.86,1.96,-.02],[.7,2.02,.22]],.04]])p(v(T),b,.03)}let d=await Xp(l,{h:.05,peint:(m,v,T,b)=>{un(b,"#c8b8ff",Yt(.2,1.1,v)),un(b,"#fff3b0",Yt(1.1,2.3,v)*.9)}}),u=[];for(let[m,v,T,b]of[[0,.2,.46,-.45],[.1,-.02,.3,-.35],[-.1,-.16,.36,-.25],[.06,-.42,.28,0],[-.06,-.62,.24,.2]]){let A=pc(T,.065),M=fc(s,(_,y,I)=>Math.hypot(_-m,I-v)-(y>2?1:0))[1];A.rotateX(b),A.rotateZ(-m*3),u.push(tn(A,m,M+T*.28,v))}let g=(m,v,T,b)=>{un(b,e,Yt(-.35,-.8,v)*.55)},x=(m,v,T,b)=>{un(b,n,Yt(-.25,-.85,v)*.95)},f=()=>Dn([0,-.9,.045],[.095,.085,.125],"#fff3a0",.03);return{ceC:s,ceE:vn(r),ceB:d,ceT:o,ceA:vn(a),ceD:vn(u),ceP:await Xp([fi([0,.05,0],[0,-.42,.03],.2,.125,i),fi([0,-.42,.03],[0,-.86,0],.125,.078,i,.05)],{h:.046,peint:g}),ceR:await Xp([fi([0,.05,0],[0,-.38,.13],.25,.155,i),fi([0,-.38,.13],[0,-.88,-.17],.15,.078,i,.06)],{h:.046,peint:g}),ceQ:await Xp([Dn([0,0,0],[.085,.1,.09],e),fi([0,0,0],[0,-.74,0],.072,.054,e,.04),fi([0,-.74,0],[0,-.86,.05],.06,.06,n,.04),f()],{h:.036,peint:x}),ceM:jo(1,.12,["#8f79dc","#d9ccfb","#fbf8ff","#d6f5ff"],0,.3),ceN:jo(1,.12,["#5a47a8","#9a80ee","#f0a6ea","#ffe9fb"],0,.3)}},tv=()=>({omb:new An(1,1).rotateX(-Math.PI/2),...$x(),...Kx(),raie:Jx(),...Qx(),raieY:vn([...Df(.3,.1,.98,.05),...Df(-.3,.1,.98,.05)]),ail:(()=>{let i=new An(1,1.3).rotateX(-Math.PI/2);i.scale(1,1,-1);let t=i.index.array;for(let e=0;e<t.length;e+=3){let n=t[e];t[e]=t[e+1],t[e+1]=n}return i.computeVertexNormals(),i.translate(.5,0,0),i})(),papC:vn([nn("#2b2028",0,0,.12,.045,.045,.09),nn("#4a3a48",0,.005,-.02,.055,.055,.1),nn("#2b2028",0,-.005,-.2,.035,.035,.15),nn("#2b2028",0,.01,.23,.045,.045,.045),qi("#2b2028",[.02,.03,.25],[.13,.13,.42],.008,.005,4),qi("#2b2028",[-.02,.03,.25],[-.13,.13,.42],.008,.005,4),nn("#2b2028",.13,.13,.42,.016,.016,.016,0,0,6),nn("#2b2028",-.13,.13,.42,.016,.016,.016,0,0,6)])}),iu=i=>lc(i.map(t=>{let e=t.index?t.toNonIndexed():t;for(let n of Object.keys(e.attributes))["position","normal","color","uv"].includes(n)||e.deleteAttribute(n);return e})),Cs=(i,t,e,n,s,r=.045)=>{let o=new Si(i,t,e,i>t?6:2,i>t?2:6,2),a=o.attributes.position,l=i>=t&&i>=e?0:t>=e?1:2,c=(x,f)=>Math.abs(Math.abs(f)-x/2)<1e-4;for(let x=0;x<a.count;x++){let f=a.getX(x),m=a.getY(x),v=a.getZ(x),T=c(i,f),b=c(t,m),A=c(e,v);T+b+A>1&&(T&&(f-=Math.sign(f)*r),b&&(m-=Math.sign(m)*r),A&&(v-=Math.sign(v)*r));let M=l===0?f:m,_=(ai(M*2.3+s*7,s*3)-.5)*.07;l===0?m+=_:f+=_,a.setXYZ(x,f,m,v)}let h=o.toNonIndexed();h.computeVertexNormals();let p=h.attributes.position,d=h.attributes.normal,u=[];for(let x=0;x<p.count;x++){let f=p.getX(x),m=p.getY(x),v=p.getZ(x),T=l===0?f:l===1?m:v,b=l===0?Math.abs(d.getY(x))>.7?v:m:l===1&&Math.abs(d.getX(x))>.7?v:f;u.push(T*.26+s*.37,b*.55+s*.61)}h.setAttribute("uv",new Kt(u,2));let g=n*(.92+.16*qs(s,5));return Ve(h,"#"+new oe(g,g,g).getHexString())},ev=()=>{let i=[];i.push(Cs(.36,7.9,.4,1,1).translate(-1.78,-1.55,0),Cs(.36,7.9,.4,.96,2).translate(1.78,-1.55,0),Cs(4.5,.36,.46,1.05,3).translate(0,2.12,.02),Cs(3.4,.26,.3,.9,4).translate(0,-1.42,0),Cs(3.3,3.6,.1,.62,5).translate(0,.38,-.12));for(let t of[-1.78,1.78])i.push(Cs(.24,.9,.24,.85,t+9).rotateZ(t>0?-.62:.62).translate(t*.78,-1.85,-.05));return i.push(Cs(5.1,.17,.2,1.05,31).translate(0,2.86,-.32)),iu(i)},nv=()=>{let i=[],t=["#9087c4","#8077b4","#a198d2","#8a80bd","#776da8"];{let e=Wi(4.9,.08,1.05,.5,"#4a4272");e.rotateX(.5),e.translate(0,2.58,.06),i.push(e)}for(let e=0;e<3;e++)for(let n=0;n<9;n++){let s=Wi(.575,.1,.46,qs(n+3,e),t[Math.floor(qs(n,e*7+1)*5)]);s.rotateX(.42),s.rotateZ((qs(e,n)-.5)*.06),s.translate((n-4)*.555+(e%2?.14:-.1),2.78-e*.15,-.18+e*.27),i.push(s)}return vn(i)},iv=()=>{let i=[],t="#6b6678",e=(n,s,r)=>i.push(Ve(tn(new zi(.055,8,6),n,s,r),"#a9a4b8"));for(let n of[-1,1]){i.push(Ve(new Si(.72,.17,.05).translate(n*1.6,2.1,.27),t),Ve(new Si(.19,.78,.05).translate(n*1.78,1.72,.225),t));for(let[s,r,o]of[[1.36,2.1,.3],[1.82,2.1,.3],[1.78,1.48,.255]])e(n*s,r,o)}return vn(i)},sv=()=>iu([Cs(4.45,.92,.17,1.12,41,.05)]),pc=(i,t)=>{let e=new qn(t*.8,t,i*.42,6,1),n=tn(new Hr(t*.8,i*.36,6),0,i*.39,0),s=tn(new Hr(t,i*.24,6).rotateX(Math.PI),0,-i*.33,0);return vn([e,n,s].map(r=>{let o=r.toNonIndexed();return o.computeVertexNormals(),Ve(o,"#ffffff")}))},Wi=(i,t,e,n,s)=>{let r=new Si(i,t,e,2,2,2),o=r.attributes.position,a=.045;for(let h=0;h<o.count;h++){let p=o.getX(h),d=o.getY(h),u=o.getZ(h),g=Math.abs(Math.abs(p)-i/2)<1e-4,x=Math.abs(Math.abs(d)-t/2)<1e-4,f=Math.abs(Math.abs(u)-e/2)<1e-4,m=g+x+f,v=(ai(p*9+n*50,d*9+u*7)-.5)*.05;m>1?o.setXYZ(h,p-(g?Math.sign(p)*a:0),d-(x?Math.sign(d)*a:0),u-(f?Math.sign(u)*a:0)):o.setXYZ(h,p+(g?v:0),d+(x?v:0),u+(f?v:0))}let l=r.toNonIndexed();l.computeVertexNormals();let c=.82+n*.36;return Ve(l,"#"+new oe(s).multiplyScalar(c).getHexString())};function rv(){let i=Ln(414),t=[],e=(o,a,l,c,h,p,d=0,u=0)=>{for(let g=0;g<l;g++){if(i()<u)continue;let x=(g+d)/l*6.2832,f=2*a*Math.tan(Math.PI/l)*.97,m=Wi(f,c*.97,h,i(),p);m.translate(0,0,a-h/2+(i()-.5)*.05),m.rotateY(x),t.push(tn(m,0,o+c/2,0))}},n="#8c8a9a",s="#9a98a6",r="#74728a";e(0,2.75,12,.42,1.2,r),e(.42,2.35,12,.36,1,n,.5),e(.78,1.95,10,.34,.9,s),t.push(Ve(tn(new qn(1.05,1.5,4.6,20),0,3.1,0),"#6f6d80"));for(let o=0;o<9;o++)e(1.12+o*.46,1.62-o*.052,10,.46,.5,o%4===3?r:o%2?n:s,o%2*.5,.03);e(5.26,1.5,12,.2,.8,r);for(let o=0;o<10;o++){let a=Wi(.26,.5,.7,i(),n);a.rotateX(-.35),a.translate(0,5.15,1.42),a.rotateY(o*.6283),t.push(a)}e(5.46,1.95,14,.34,1,s,.5),e(5.8,1.98,14,.2,.42,r);for(let o=0;o<9;o++){let a=Wi(.62,.62+i()*.1,.42,i(),n);a.translate(0,6.28,1.76),a.rotateY(o*.698),t.push(a);let l=Wi(.7,.12,.5,i(),r);l.translate(0,6.64,1.76),l.rotateY(o*.698),t.push(l)}t.push(Ve(tn(new qn(1.6,1.6,.1,24),0,5.78,0),"#5d5570"),Ve(tn(new ki(1.05,.07,8,28).rotateX(Math.PI/2),0,5.88,0),"#a08a5a"),Ve(tn(new qn(.55,.75,.4,8),0,6,0),r),Ve(tn(new ki(.6,.06,8,20).rotateX(Math.PI/2),0,6.2,0),"#a08a5a"));for(let o=0;o<4;o++){let a=o*1.5708+.785,l=[],c=h=>Je(0,6.1+h*1.9,.62+Math.sin(h*2.6)*.62);for(let h=0;h<6;h++){let p=c(h/6),d=c((h+1)/6);l.push(qi("#4a4358",[p.x,p.y,p.z],[d.x,d.y,d.z],.13-.016*h,.114-.016*h,7))}for(let h of l)h.rotateY(a),t.push(h)}for(let o=0;o<4;o++){let a=o*1.5708,l=Wi(.75,2.1,.8,i(),s);l.rotateX(-.16),l.translate(0,1.7,1.75),l.rotateY(a+.785),t.push(l);let c=Wi(.9,.22,.95,i(),r);c.rotateX(-.16),c.translate(0,2.8,1.6),c.rotateY(a+.785),t.push(c)}for(let o=0;o<11;o++){let a=i()*6.3,l=2.9+i()*1.3,c=Wi(.3+i()*.5,.25+i()*.3,.3+i()*.4,i(),n);c.rotateY(i()*3),c.rotateZ((i()-.5)*.6),t.push(tn(c,Math.cos(a)*l,.12,Math.sin(a)*l))}return vn(t)}var Nf=(i,t,e,n,s,r)=>{let o=Ln(i),a=[];for(let l=0;l<t;l++){let c=o()*6.3,h=s*(.45+o()*.55);for(let p=0;p<9;p++){let d=p/9,u=.2+d*h,g=c+Math.sin(d*5+l)*.22,x=e+(n-e)*u/s+.1,f=Je(Math.cos(g),0,Math.sin(g));a.push({p:Je(f.x*x,u,f.z*x),n:Je(f.x,.55,f.z),w:r*(1.15-d*.5),a:[0,0],r:o()*6.3,l:Je(f.x,.7,f.z),c:.6+.4*o()})}}return mc(a)};function ov(){let i="#4c4658",t="#6a6378",e="#a08a5a",n=[],s=Ln(9);n.push(Wi(.62,.14,.62,.3,"#8c8a9a").translate(0,.07,0),Wi(.5,.14,.5,.6,"#9a98a6").translate(0,.2,0),Ve(Qo([[.21,.27],[.2,.33],[.13,.38],[.11,.5],[.15,.54],[.15,.58],[.09,.64],[.075,1],[.11,1.03],[.11,1.09],[.07,1.12],[.062,1.72],[.1,1.75],[.1,1.8],[.06,1.84],[.05,2],[.08,2.03],[.02,2.16],[0,2.17]],14),i));for(let a=0;a<4;a++)n.push(qi(t,[Math.cos(a*1.57)*.1,.62,Math.sin(a*1.57)*.1],[Math.cos(a*1.57+.9)*.075,1.02,Math.sin(a*1.57+.9)*.075],.018,.014,5));for(let a of[.56,1.06,1.775])n.push(Ve(tn(new ki(a<.6?.15:.105,.016,6,16).rotateX(Math.PI/2),0,a,0),e));let r=[];for(let a=0;a<=12;a++){let l=a/12;r.push([.05+.57*l,1.82+.26*Math.sin(l*Math.PI*.92),0])}for(let a=0;a<12;a++)n.push(qi(i,r[a],r[a+1],.034-.001*a,.033-.001*a,7));let o=(a,l,c,h,p,d)=>{let u=null;for(let g=0;g<=16;g++){let x=h+p*g*.42,f=c*(1-g/19),m=[a+Math.cos(x)*f,l+Math.sin(x)*f,0];u&&n.push(qi(d,u,m,.017,.016,5)),u=m}};o(.2,1.68,.14,2.2,-1,t),o(.43,1.95,.1,-.6,1,t),o(-.13,1.98,.09,.6,1,t);for(let a=0;a<3;a++)n.push(Ve(tn(new ki(.028,.009,5,10).rotateY(a%2*1.57),.62,1.95-a*.042,0),t));n.push(...[Ve(new zi(.03,8,6).translate(0,1.86,0),e),Ve(Qo([[0,1.72],[.22,1.725],[.25,1.74],[.21,1.765],[.11,1.8],[.08,1.845],[.04,1.86],[0,1.87]],6),i),Ve(Qo([[0,1.29],[.05,1.31],[.09,1.36],[.17,1.39],[.19,1.42],[.17,1.44],[0,1.445]],6),i),Ve(new ki(.2,.014,5,6).rotateX(Math.PI/2).translate(0,1.735,0),e),Ve(new ki(.165,.012,5,6).rotateX(Math.PI/2).translate(0,1.59,0),t)].map(a=>tn(a,.62,0,0)));for(let a=0;a<6;a++){let l=a*1.0472;n.push(qi(i,[.62+Math.cos(l)*.16,1.43,Math.sin(l)*.16],[.62+Math.cos(l)*.2,1.74,Math.sin(l)*.2],.014,.014,5))}return vn(n)}var octets=i=>octets[i]||(octets[i]=fetch(i).then(t=>{if(!t.ok)throw Error(i);return t.blob()}).catch(t=>{throw delete octets[i],t})),tranche=0,pause=async()=>{performance.now()-tranche<8||(await(globalThis.scheduler?.yield?scheduler.yield():new Promise(i=>setTimeout(i))),tranche=performance.now())},formes,prepare=()=>formes||(formes=(async()=>{for(let n of[Af,Tf,Ef,Rf,Cf,If,Pf])octets(n).catch(()=>{});let i={};for(let n of[()=>{i.bruit=av()},()=>{i.St=Sts()},()=>{i.ie=tv()}]){await pause();n()}await pause();Object.assign(i.ie,await jx());return i.fixes=new Set([...Object.values(i.St),...Object.values(i.ie)]),formes.pret=i})().catch(i=>{throw formes=null,i})),hr=async(i,t,e=!0)=>{let n=await createImageBitmap(await octets(i),{colorSpaceConversion:"none",premultiplyAlpha:"none"}),s=new Xn(n);return s.flipY=!1,e&&(s.wrapS=s.wrapT=Os),t&&(s.colorSpace=zn),s.anisotropy=8,s.minFilter=as,s.magFilter=Wn,s.needsUpdate=!0,s},av=()=>{let t=new Uint8Array(262144),e=Ln(99);for(let s=0;s<4;s++){let r=new Float32Array(65536),o=1;for(let c=[4,8,16,6][s];c<=128;c*=2){let h=Array.from({length:c*c},e);for(let p=0;p<256;p++)for(let d=0;d<256;d++){let u=d/256*c,g=p/256*c,x=Math.floor(u),f=Math.floor(g),m=u-x,v=g-f,T=m*m*(3-2*m),b=v*v*(3-2*v),A=(M,_)=>h[_%c*c+M%c];r[p*256+d]+=o*((A(x,f)*(1-T)+A(x+1,f)*T)*(1-b)+(A(x,f+1)*(1-T)+A(x+1,f+1)*T)*b)}o*=.52}let a=1e9,l=-1e9;for(let c of r)a=Math.min(a,c),l=Math.max(l,c);for(let c=0;c<256*256;c++)t[c*4+s]=255*(r[c]-a)/(l-a)}let n=new ir(t,256,256,wi);return n.wrapS=n.wrapT=Os,n.minFilter=as,n.magFilter=Wn,n.generateMipmaps=!0,n.needsUpdate=!0,n};var ombres=(i,t,e)=>{let n=i.compileAsync(t,e),s=new Map;t.traverse(p=>{let d=p.material;p.isMesh&&p.castShadow&&!Array.isArray(d)&&s.set(`${!!p.isInstancedMesh} ${!!p.instanceColor} ${d.alphaTest>0&&d.uuid} ${d.side}`,p)});let r={},o=new yi(1,1),a=[...s.values()].map(p=>{let{side:d,alphaMap:u,alphaTest:g,map:x}=p.material;return Object.create(p,{material:{value:new tl({side:d===Hs?ri:d===ri?Hs:On,alphaMap:u,alphaTest:g,map:x})}})});Object.assign(r,{traverse:p=>a.forEach(p),traverseVisible:p=>t.traverseVisible(p)}),i.setRenderTarget(o);let l=i.compileAsync(r,e);return i.setRenderTarget(null),Promise.all([n,l]).then(()=>o.dispose())},doux=async(i,t,e,n)=>{let s=[],r=new Set,o=[],a=[];t.traverseVisible(c=>{if(!c.isMesh&&!c.isPoints)return;let h=c.material.uuid+!!c.isInstancedMesh+c.receiveShadow;s.push(c),r.has(h)?a.push(c):(r.add(h),o.push(c)),c.layers.mask=0});let l=[];for(;o.length;)l.push(o.splice(0,3));for(;a.length;)l.push(a.splice(0,60));for(let c of l){if(await pause(),n())return;for(let h of c)h.layers.mask=1;i.shadowMap.needsUpdate=!0,i.render(t,e);for(let h of c)h.layers.mask=0}for(let c of s)c.layers.mask=1},Sts=()=>({...Zx(),alg:iu([Cs(.42,.34,.46,.5,71,.03)].map(C=>Ve(C,"#5f7a4a"))),butte:(()=>{let C=new zi(.62,18,8,0,6.2832,0,1.5708);C.scale(1,.32,.9);let L=C.attributes.position,D=[];for(let P=0;P<L.count;P++)L.setY(P,L.getY(P)*(.8+.5*ai(L.getX(P)*4+9,L.getZ(P)*4))),D.push(4.6,1,.9,99);return C.setAttribute("aR",new Kt(D,4)),C.computeVertexNormals(),C})(),med:vn([Ve(new qn(.5,.56,.2,28).rotateX(Math.PI/2),"#8f8a9e"),Ve(new ki(.5,.055,8,32).translate(0,0,.08),"#c9c4d8")]),pan:ev(),toit:nv(),fer:iv(),plq:sv()});function lv(i,t){let e=t.yaw??.62,n=t.pitch??.98,s=t.dist||58,r=n*.72,o=t.games.length,a=t.dens||1,l=Math.sin(e)*Math.cos(n),c=Math.sin(n),h=Math.cos(e)*Math.cos(n),p=matchMedia("(prefers-reduced-motion: reduce)"),d=new rc({canvas:i,antialias:!0,powerPreference:"high-performance",preserveDrawingBuffer:!!t.keep}),u=Math.min(1.75,window.devicePixelRatio||1);d.setPixelRatio(u),d.shadowMap.enabled=!0,d.shadowMap.type=rr,d.shadowMap.autoUpdate=!1,d.toneMapping=zo,d.toneMappingExposure=1.12;let g=new yo;g.background=new oe("#0c0a14");let x=new Qn(t.fov||36,1,4,190);g.add(new Lo("#B9CCFF","#6a7350",2.25));let f=new Oo("#FFE2B4",3.7);f.castShadow=!0,f.shadow.mapSize.set(t.sm||2048,t.sm||2048),Object.assign(f.shadow.camera,{left:-44,right:44,top:44,bottom:-44,near:1,far:150}),f.shadow.bias=-8e-4,f.shadow.normalBias=.06,f.shadow.radius=2.5,g.add(f,f.target);let m=new Uo("#FFF08A",30,15,1.7);g.add(m);let v={uF:{value:0},uT:{value:0},uN:{value:formes.pret.bruit}},T=`#include <common>
varying vec3 vW;varying vec3 vNw;uniform float uT;`,b=`#include <common>
varying vec3 vW;varying vec3 vNw;uniform float uT,uF;uniform sampler2D uN;
vec3 brume(vec3 c){float n=texture2D(uN,vW.xz*.021+vec2(uT*.005,uT*.003)).r,m=texture2D(uN,vW.xz*.07-uT*.009).g;
 float e=-vW.z-uF+(n-.5)*10.+(m-.5)*3.5;float f=smoothstep(0.,6.5,e);if(f<=0.)return c;
 vec3 d=vW-cameraPosition;vec2 g=cameraPosition.xz-d.xz*cameraPosition.y/d.y;
 float a=texture2D(uN,g*.013+vec2(uT*.006,-uT*.004)).r,b=texture2D(uN,g*.034-vec2(uT*.01,uT*.004)).g;float q=smoothstep(.25,.8,a*.62+b*.38);
 vec3 k=mix(vec3(.034,.028,.06),vec3(.105,.09,.175),q);k+=vec3(.16,.13,.28)*(1.-smoothstep(4.,15.,e))*(.35+.65*q);
 return mix(c*(1.-.35*f),k,f);}`,A=(C,L={})=>(C.onBeforeCompile=D=>{Object.assign(D.uniforms,v,L.u||{}),D.vertexShader=D.vertexShader.replace("#include <common>",T+(L.vh||"")).replace("#include <begin_vertex>",`#include <begin_vertex>
`+(L.v||"")).replace("#include <project_vertex>",`#include <project_vertex>
vec4 wq=vec4(transformed,1.);vec3 nq=normal;
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;nq=mat3(instanceMatrix)*nq;
#endif
vW=(modelMatrix*wq).xyz;vNw=normalize(mat3(modelMatrix)*nq);`);let P=D.fragmentShader.replace("#include <common>",b+(L.fh||"")).replace("#include <fog_fragment>","gl_FragColor.rgb=brume(gl_FragColor.rgb);");L.map&&(P=P.replace("#include <map_fragment>",L.map)),L.plat||(P=P.replace("#include <opaque_fragment>",(L.end||"")+`
{float cl=smoothstep(.36,.68,texture2D(uN,vW.xz*.0085+uT*.0035).r);outgoingLight*=mix(.70,1.06,cl);}
#include <opaque_fragment>`)),D.fragmentShader=P},C.customProgramCacheKey=()=>L.k||"x",C),M=C=>A(new Mi({toneMapped:!1,...C}),{k:"b",plat:1}),_={},y,I,E,U,B,F,G,H,Q=async()=>{let[C,L,D,P,Z,et,_t]=await Promise.all([hr(Af,1),hr(Tf,1),hr(Ef,1),hr(Rf,0),hr(Cf,1),hr(If,1,!1),hr(Pf,0,!1)]);if(io)return;let $={tG:{value:C},tD:{value:L},tS:{value:D},tH:{value:P},tR:{value:Z}};E=A(new Fn,{k:"sol",u:$,vh:"attribute vec4 aR;varying vec4 vR;",v:"vR=aR;",fh:"varying vec4 vR;uniform sampler2D tG,tD,tS,tH,tR;",map:`
vec2 p=vW.xz;vec4 a=texture2D(uN,p*.028),b=texture2D(uN,p*.13);
vec3 g=mix(texture2D(tG,p*.082).rgb,texture2D(tG,p.yx*.037+.37).rgb,.38);
g*=mix(vec3(.62,.86,.80),vec3(1.32,1.10,.62),smoothstep(.2,.8,a.r))*mix(.72,1.18,b.g);
vec3 di=texture2D(tD,p*.10).rgb;
g=mix(g,mix(di*.62,g*.55,.45),vR.z*smoothstep(.25,.6,b.r));
float sente=(1.-smoothstep(.025,.06,vR.y+(b.g-.5)*.05))*smoothstep(8.,11.,vR.x);g=mix(g,di*.95,sente*.8);
float sl=1.-smoothstep(.62,.84,vNw.y+(b.r-.5)*.22);vec3 ro=texture2D(tR,p*.15).rgb;g=mix(g,mix(ro*vec3(1.05,.96,.9),di*.8,.3),sl*.85);
float e=vR.x+(a.g-.5)*1.5+(b.r-.5)*1.5;
float hs=texture2D(tH,p*.105).g;vec3 st=texture2D(tS,p*.105).rgb*vec3(1.22,1.14,1.12);
float usure=smoothstep(.15,.6,hs+(a.b-.5)*1.3+.25-smoothstep(2.,3.9,e)*.55);
vec3 ch=mix(di*1.12,st,usure);ch=mix(ch,ch*vec3(.8,.95,.7),smoothstep(2.4,3.6,e)*.6);
float bo=1.-smoothstep(3.9,5.1,e);g=mix(g,di*.78,bo*.75);g=mix(g,ch,1.-smoothstep(3.0,3.75,e+(hs-.5)*.9));
float hy=vW.y+(b.g-.5)*.14+(a.b-.5)*.16;
vec3 sab=mix(vec3(.50,.40,.27),vec3(.62,.52,.36),b.r)*mix(.9,1.08,texture2D(tD,p*.16).g*2.2);
vec3 ga=mix(di*.95,texture2D(tS,p*.33).rgb*vec3(.95,1.,1.),smoothstep(.4,.75,texture2D(tH,p*.33).g));
sab=mix(sab,ga,smoothstep(.55,.85,a.g+b.b*.35)*.5);
float pl=(1.-smoothstep(-.16,-.03,hy))*(1.-smoothstep(7.,9.,vR.w+(b.r-.5)*2.));
g=mix(g,sab,pl);
float mo=1.-smoothstep(-.40,-.20,hy);g=mix(g,g*vec3(.50,.47,.45),mo);
float gue=1.-smoothstep(4.5,8.5,vR.x+(a.g-.5)*3.);g=mix(g,mix(sab*.4,ga*.62,gue),1.-smoothstep(-.62,-.38,hy));
diffuseColor.rgb=g;`}),U=((at,Nt)=>A(new Fn({vertexColors:!0}),{k:at,u:$,fh:"uniform sampler2D tG,tR;",map:`
vec3 w=pow(abs(vNw),vec3(4.));w/=w.x+w.y+w.z;vec3 q=vW*.34;vec3 r=texture2D(tR,q.zy).rgb*w.x+texture2D(tR,q.xz).rgb*w.y+texture2D(tR,q.xy).rgb*w.z;
float n=texture2D(uN,vW.xz*.15+vW.y*.1).g;r*=vec3(1.18,1.13,1.16);float mz=smoothstep(.62,.95,vNw.y+(n-.5)*.75)*MO;r=mix(r,texture2D(tG,vW.xz*.16).rgb*vec3(1.05,1.,.7),mz*.85);diffuseColor.rgb*=r;DAL`.replace("MO",Nt).replace("DAL",at==="dal"?"diffuseColor.rgb*=vec3(1.75,1.6,1.45)*mix(.45,1.,smoothstep(-.32,-.2,vW.y));":"")}))("roc",".9"),H=A(new Fn({vertexColors:!0}),{k:"uni",u:$,fh:"uniform sampler2D tR;",map:`
vec3 w=pow(abs(vNw),vec3(4.));w/=w.x+w.y+w.z;vec3 q=vW*.4;vec3 r=texture2D(tR,q.zy).rgb*w.x+texture2D(tR,q.xz).rgb*w.y+texture2D(tR,q.xy).rgb*w.z;diffuseColor.rgb*=mix(vec3(1.),r*3.1,.72);`});let gt=at=>`{vec4 iw=vec4(0.);
#ifdef USE_INSTANCING
iw=instanceMatrix[3];
#endif
float a=uT*1.5+iw.x*.35+iw.z*.22;float k=${at};transformed.x+=sin(a+position.y*.6)*k;transformed.z+=cos(a*.83+position.x)*k*.7;}`;B=A(new Fn({map:et,alphaMap:_t,alphaTest:.38,vertexColors:!0,side:On}),{k:"feu",v:gt(".028*max(0.,position.y-1.)"),end:"outgoingLight*=mix(1.06,1.17,texture2D(uN,vW.xz*.12).g);"}),F=A(new Fn({map:et,alphaMap:_t,alphaTest:.36,vertexColors:!0,side:On}),{k:"her",v:gt(".09*position.y*position.y")}),y=A(new Fn({map:et,alphaMap:_t,alphaTest:.38,vertexColors:!0,color:"#8fc064",side:On}),{k:"feuU"}),I=y.clone(),I.color.set("#ffffff").setRGB(1.5,.62,1.55),I.onBeforeCompile=y.onBeforeCompile,I.customProgramCacheKey=()=>"feuU";for(let at of[B,F,y,I]){let Nt=at.onBeforeCompile;at.onBeforeCompile=(ut,vt)=>{Nt(ut,vt),ut.fragmentShader=ut.fragmentShader.replace("#include <normal_fragment_begin>","vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;")}}G=A(new Fn({transparent:!0,depthWrite:!1}),{k:"eau",vh:"attribute float aD;varying float vD;",v:"vD=aD;",fh:"varying float vD;float ec;",map:`
vec2 p=vW.xz;float t=uT;vec2 f=vec2(t*.016,t*.004);
float a=texture2D(uN,p*.026+f).r,b=texture2D(uN,p*.06+f*1.7+a*.05).g,c=texture2D(uN,p*vec2(.03,.085)+f*2.3).r;
float d=max(0.,vD+(a-.5)*.07);float pr=1.-exp(-d*1.45);
vec3 k=mix(vec3(.075,.33,.31),vec3(.018,.165,.215),smoothstep(0.,.55,pr));k=mix(k,vec3(.007,.062,.115),smoothstep(.5,.97,pr));
k*=mix(.86,1.16,smoothstep(.25,.75,b));k+=vec3(.02,.06,.065)*smoothstep(.52,.8,c)*smoothstep(.2,.9,d);
float w1=texture2D(uN,p*.085+vec2(t*.013,-t*.009)).g,w2=texture2D(uN,p*.085-vec2(t*.011,t*.012)+.37).g;
float ca=smoothstep(.86,1.,1.-abs(w1-w2));k+=vec3(.05,.10,.085)*ca*(1.-smoothstep(.12,.75,d))*smoothstep(.02,.12,d);
float br=texture2D(uN,p*.17+vec2(t*.01,0.)).g;
float ph=d*7.5+t*.16+a*1.8;float on=pow(.5+.5*cos(6.2832*ph),7.)*(1.-smoothstep(.06,.34,d))*smoothstep(.34,.62,br);
float li=(1.-smoothstep(.0,.05+.03*sin(t*.7+a*9.),d))*smoothstep(.22,.5,br+.12);
ec=clamp(on*.55+li*.75,0.,1.);
diffuseColor.rgb=mix(k,vec3(.70,.82,.80),ec);
diffuseColor.a=max(smoothstep(0.,.10,d)*mix(.34,.96,1.-exp(-d*2.1)),ec*.75*smoothstep(0.,.02,vD+.01));if(vD<-.01)discard;`,end:`{vec2 p=vW.xz;vec2 q1=p*.05+uT*.010,q2=p*.115-vec2(uT*.016,-uT*.007);float e=.8;
#define HH(o) (texture2D(uN,q1+o*.05).r*1.4+texture2D(uN,q2+o*.115).g*.55)
float h0=HH(vec2(0.)),h1=h0-HH(vec2(e,0.)),h3=h0-HH(vec2(0.,e));vec3 nn=normalize(vec3(h1*.75,1.,h3*.75));vec3 vv=normalize(cameraPosition-vW);vec3 hh=normalize(vv+normalize(vec3(-34.,52.,18.)));
float pf=smoothstep(.04,.5,vD);float nh=max(dot(nn,hh),0.);
outgoingLight+=vec3(.55,.62,.60)*pow(nh,26.)*.10*pf;outgoingLight+=vec3(1.,.95,.82)*pow(nh,190.)*.06*pf;
outgoingLight+=vec3(.16,.27,.36)*pow(1.-max(dot(nn,vv),0.),2.5)*.9*pf;}`})},V=(()=>{let C=document.createElement("canvas");C.width=C.height=128;let L=C.getContext("2d"),D=L.createRadialGradient(64,64,0,64,64,64);return D.addColorStop(0,"rgba(255,255,255,1)"),D.addColorStop(.25,"rgba(255,255,255,.42)"),D.addColorStop(1,"rgba(255,255,255,0)"),L.fillStyle=D,L.fillRect(0,0,128,128),new Bi(C)})(),j=(()=>{let C=document.createElement("canvas");C.width=C.height=64;let L=C.getContext("2d");return L.translate(32,32),L.rotate(.7),L.fillStyle="#F2B4EC",L.beginPath(),L.ellipse(0,0,24,12,0,0,7),L.fill(),L.fillStyle="rgba(255,255,255,.45)",L.beginPath(),L.ellipse(-4,-3,15,5,0,0,7),L.fill(),new Bi(C)})(),Y=(C,L)=>M({map:V,color:C,transparent:!0,opacity:L,blending:Zr,depthWrite:!1}),lt=Y("#FFB95A",.36),Pt=Y("#FFC76A",.6),Ht=Y("#F6EE7A",.5),be=M({color:"#FFE3A0"}),rt=A(new Mi({color:bn.ac,toneMapped:!1}),{k:"gem",plat:1,map:"diffuseColor.rgb*=mix(vec3(.40,.34,.10),vec3(1.06,1.06,1.),smoothstep(-.75,.8,dot(normalize(vNw),normalize(vec3(-.5,.75,.42)))));{float ri=pow(1.-abs(dot(normalize(vNw),normalize(cameraPosition-vW))),2.);diffuseColor.rgb+=vec3(.45,.42,.25)*ri;}"}),Ft=(()=>{let C=new An(1.15,2.5,6,12),L=C.attributes.position;for(let D=0;D<L.count;D++){let P=L.getX(D),Z=L.getY(D);L.setZ(D,Math.sin(P*6)*.05+(1.25-Z)*.05)}return C.computeVertexNormals(),tn(C,0,3.75,1.72)})(),Zt=A(new Fn({side:On,alphaTest:.5,map:(()=>{let C=document.createElement("canvas");C.width=184,C.height=400;let L=C.getContext("2d");L.beginPath(),L.moveTo(6,0),L.lineTo(178,0),L.lineTo(178,340),L.lineTo(92,394),L.lineTo(6,340),L.closePath(),L.fillStyle="#6b3fa8",L.fill(),L.save(),L.clip();for(let Z=0;Z<46;Z++)L.fillStyle=Z%2?"rgba(0,0,0,.09)":"rgba(255,255,255,.05)",L.fillRect(Z*4,0,2,400);let D=L.createLinearGradient(0,0,0,400);D.addColorStop(0,"rgba(10,4,24,.55)"),D.addColorStop(.25,"rgba(10,4,24,0)"),L.fillStyle=D,L.fillRect(0,0,184,400),L.restore(),L.strokeStyle="#FF6CC4",L.lineWidth=9,L.beginPath(),L.moveTo(18,0),L.lineTo(18,333),L.lineTo(92,380),L.lineTo(166,333),L.lineTo(166,0),L.stroke(),L.fillStyle="#F8F6FF",L.beginPath(),L.arc(92,160,46,0,7),L.fill(),L.fillRect(66,188,52,38),L.fillStyle="#3d1f6b",L.beginPath(),L.arc(74,164,13,0,7),L.arc(110,164,13,0,7),L.fill(),L.fillRect(80,208,6,20),L.fillRect(98,208,6,20),L.beginPath(),L.moveTo(92,178),L.lineTo(84,194),L.lineTo(100,194),L.fill();let P=new Bi(C);return P.colorSpace=zn,P.anisotropy=4,P})()}),{k:"ban",v:"transformed.z+=sin(uT*1.6+position.y*2.)*.05*(5.-position.y);"}),jt=C=>(C.rotation.order="YXZ",C.rotation.set(-n,e,0),C),{St,ie}=formes.pret,ye=new Io(.62,0),yn=new An(3.4,3.4);yn.rotateX(-n),yn.rotateY(e);let se=new Map,He=[],ln=new je,Fe=new ii,Nn=new Oi,wn=new k,li=new k,pn=new oe,ti=(C,L,D,P,Z=!0,et=!1,_t=!0)=>{if(!D.length)return;let $=new So(C,L,D.length);D.forEach((tt,gt)=>{let[at,Nt,ut,vt,Ot,Tt,ce,Te]=tt;Nn.set(0,et?0:Ot,Tt||0),ln.compose(wn.set(at,Nt,ut),Fe.setFromEuler(Nn),li.set(vt,vt*(Te||1),vt)),$.setMatrixAt(gt,ln),ce&&$.setColorAt(gt,Array.isArray(ce)?pn.setRGB(...ce):pn.set(ce))}),$.castShadow=Z,$.receiveShadow=_t,$.computeBoundingSphere(),$.boundingSphere.radius+=1,P.add($)},Mn=(C,L,D)=>{let P=Math.round((L-6)/en);for(let Z of[P-1,P,P+1]){if(Z<0)continue;let et=Z*en+6,_t=C-Ue(et),$=L-et;if(Math.hypot(_t,$)<D||Math.hypot(_t-5*Math.sin(e),$+5*Math.cos(e))<D*.92)return!0}return!1},mn=(C,L)=>L[Math.floor(C()*L.length)],Yn=["#5f9a4a","#6fae4e","#87b952","#4f8f55","#a3c05a"],ci=["#3f8a72","#4b9a78","#58a383","#36806f"],z=[[.86,.46,1.9],[1.12,.5,1.8],[.66,.46,1.8],[1.35,.5,1.5]],hi=["#4d8f6e","#5a9e74","#3f8068","#6aa877"],Le=A(new Fn({vertexColors:!0}),{k:"ani",vh:"varying vec3 vO;",v:"vO=position;",fh:"varying vec3 vO;",end:"{float n=texture2D(uN,vec2(vO.x*1.1+vO.y*.8,vO.z*.32+vO.y*.2)*1.5).g,m=texture2D(uN,vec2(vO.y*1.3-vO.x*.4,vO.z*.5+vO.x*.3)*2.1).b;outgoingLight*=mix(.80,1.22,n*.6+m*.4);float ri=pow(1.-max(dot(normalize(vNw),normalize(cameraPosition-vW)),0.),2.6);outgoingLight+=diffuseColor.rgb*ri*.75+vec3(.05,.06,.09)*ri;}"}),Rt=[["#FF7EC4","#7a1f5c","#ffd9ef"],["#F4DD62","#5c3d12","#ffffff"],["#A98BFF","#2c1f66","#ffe27a"],["#74CBFF","#153a66","#ffffff"]].map(([C,L,D])=>{let P=document.createElement("canvas");P.width=192,P.height=256;let Z=P.getContext("2d"),et=(tt,gt)=>{Z.save(),tt(),Z.closePath();let at=Z.createRadialGradient(6,120,6,6,120,gt);at.addColorStop(0,L),at.addColorStop(.22,C),at.addColorStop(.72,C),at.addColorStop(1,L),Z.fillStyle=at,Z.fill(),Z.clip(),Z.strokeStyle=L,Z.globalAlpha=.75,Z.lineWidth=3;for(let Nt=0;Nt<11;Nt++){let ut=-1.45+Nt*.29;Z.beginPath(),Z.moveTo(4,122),Z.quadraticCurveTo(Math.cos(ut-.1)*90,122+Math.sin(ut-.1)*90,Math.cos(ut)*200,122+Math.sin(ut)*200),Z.stroke()}Z.globalAlpha=1,Z.lineWidth=17,tt(),Z.closePath(),Z.stroke(),Z.restore()},_t=(tt,gt,at,Nt)=>{Z.fillStyle=Nt,Z.beginPath(),Z.arc(tt,gt,at,0,7),Z.fill()};et(()=>{Z.beginPath(),Z.moveTo(2,124),Z.bezierCurveTo(6,150,60,142,104,150),Z.bezierCurveTo(150,160,140,214,104,222),Z.bezierCurveTo(92,224,94,250,78,252),Z.bezierCurveTo(66,250,72,226,56,214),Z.bezierCurveTo(22,192,6,160,2,124)},150),et(()=>{Z.beginPath(),Z.moveTo(2,124),Z.bezierCurveTo(16,60,84,2,164,6),Z.bezierCurveTo(194,10,188,60,170,96),Z.bezierCurveTo(154,136,60,150,2,130)},205);for(let[tt,gt,at]of[[168,24,5],[176,44,5],[174,64,5],[166,84,4.5],[154,102,4]])_t(tt,gt,at,D);for(let[tt,gt]of[[124,172],[126,190],[116,206]])_t(tt,gt,4.5,D);_t(118,52,15,L),_t(118,52,9,D),_t(118,52,4,L),_t(84,186,13,L),_t(84,186,8,D),_t(84,186,3.5,L);let $=new Bi(P);return $.colorSpace=zn,$.anisotropy=4,$}),Cn=Rt.map(C=>A(new Fn({map:C,alphaTest:.5,side:On,emissive:"#3a3a3a",emissiveMap:C}),{k:"pw"})),le=M({map:V,color:"#05080a",transparent:!0,opacity:.62,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-3}),Me=M({map:En(),color:"#dff3f2",transparent:!0,opacity:.5,depthWrite:!1}),R=[],S={uDi:{value:0}},W=A(new Mi({vertexColors:!0,toneMapped:!1}),{k:"lumv",plat:1}),dt=(()=>{let D=document.createElement("canvas");D.width=1024,D.height=576;let P=D.getContext("2d"),Z=Ln(61),et=1024/2,_t=P.createLinearGradient(0,0,0,576);_t.addColorStop(0,"#7fd0e6"),_t.addColorStop(.3,"#5386d6"),_t.addColorStop(.7,"#6a58c8"),_t.addColorStop(1,"#a98af0"),P.fillStyle=_t,P.fillRect(0,0,1024,576);for(let gt=0;gt<420;gt++){let at=Z()*1024,Nt=Z()*576,ut=8+Z()*46;P.fillStyle=Z()<.5?`rgba(16,14,58,${.03+Z()*.07})`:`rgba(120,214,232,${.02+Z()*.05})`,P.beginPath(),P.ellipse(at,Nt,ut,ut*.45,(at<et?-1:1)*.5,0,7),P.fill()}let $=P.createRadialGradient(et,270,20,et,270,430);$.addColorStop(0,"rgba(22,16,72,.62)"),$.addColorStop(.35,"rgba(30,24,96,.28)"),$.addColorStop(1,"rgba(20,16,66,0)"),P.fillStyle=$,P.fillRect(0,0,1024,576);for(let gt of[-1,1]){let at=ut=>et+gt*ut;for(let ut=0;ut<15;ut++){P.strokeStyle=`rgba(150,232,246,${.34-.014*ut})`,P.lineWidth=2.6-.1*ut,P.beginPath(),P.moveTo(at(36),165+ut*17),P.bezierCurveTo(at(150+ut*4),110+ut*21,at(300),130+ut*20,at(500-ut*16),205+ut*17),P.stroke();for(let vt=1;vt<4;vt++){let Ot=vt/4,Tt=36+Ot*420,ce=165+ut*17-28*Math.sin(Ot*3)+Ot*30;P.lineWidth=1.1,P.beginPath(),P.moveTo(at(Tt),ce),P.quadraticCurveTo(at(Tt+26),ce+7,at(Tt+44),ce+19),P.stroke()}}P.fillStyle="rgba(214,246,255,.34)",P.beginPath(),P.moveTo(at(46),150),P.bezierCurveTo(at(120),96,at(210),112,at(262),168),P.bezierCurveTo(at(190),176,at(110),196,at(46),150),P.fill();for(let ut=0;ut<5;ut++)P.strokeStyle="rgba(12,8,38,.75)",P.lineWidth=5,P.beginPath(),P.moveTo(at(52),205+ut*17),P.quadraticCurveTo(at(82),200+ut*17,at(104),210+ut*17),P.stroke();let Nt=(ut,vt,Ot)=>{let Tt=P.createRadialGradient(at(ut),vt,0,at(ut),vt,Ot*2.4);Tt.addColorStop(0,"rgba(240,255,255,1)"),Tt.addColorStop(.26,"rgba(150,250,255,.95)"),Tt.addColorStop(.42,"rgba(20,14,60,.55)"),Tt.addColorStop(.6,"rgba(120,235,255,.5)"),Tt.addColorStop(1,"rgba(120,230,255,0)"),P.fillStyle=Tt,P.fillRect(at(ut)-Ot*3,vt-Ot*3,Ot*6,Ot*6)};for(let ut=0;ut<11;ut++){let vt=ut/10;Nt(84+vt*392,150+Math.pow(vt,1.5)*118,15-vt*8)}for(let ut=0;ut<8;ut++){let vt=ut/7;Nt(120+vt*270,300-vt*6+Math.sin(vt*3.1)*18,12-vt*6)}for(let ut=0;ut<6;ut++){let vt=ut/5;Nt(110+vt*150,372+vt*4,8-vt*3.5)}for(let ut=0;ut<70;ut++){let vt=60+Z()*400,Ot=150+Z()*240;P.fillStyle=`rgba(190,250,255,${.25+Z()*.5})`,P.beginPath(),P.arc(at(vt),Ot,1+Z()*2.2,0,7),P.fill()}}for(let gt=0;gt<13;gt++){let at=130+gt*27;P.fillStyle="rgba(255,150,220,.85)",P.beginPath(),P.ellipse(et,at,7-gt*.3,11-gt*.4,0,0,7),P.fill(),P.fillStyle="rgba(255,236,250,.95)",P.beginPath(),P.arc(et,at,2.6,0,7),P.fill()}let tt=new Bi(D);return tt.flipY=!1,tt.colorSpace=zn,tt.anisotropy=8,tt})(),ot="{float a=abs(position.x),en=.62+.38*sin(uT*.41+modelMatrix[3].y*.0),b=uT*2.05;transformed.y+=(sin(b-a*.95)*.155+.045)*a*a*en;transformed.z-=cos(b-a*.95)*.035*a*a*en;float q=max(0.,-position.z-.85);transformed.x+=sin(uT*1.35+position.z*1.05)*q*.12;transformed.y+=sin(uT*.95+position.z*.8)*q*.075;}",wt=A(new Fn({map:dt,emissiveMap:dt,emissive:"#d6d6d6",transparent:!0,opacity:.95}),{k:"raie",v:ot,end:"{float ri=pow(1.-abs(dot(normalize(vNw),normalize(cameraPosition-vW))),2.2);outgoingLight+=vec3(.35,.75,.95)*ri*.55;diffuseColor.a*=mix(1.,.72,ri);}"}),Ct=A(new Mi({color:"#04101c",transparent:!0,opacity:.34,depthWrite:!1}),{k:"raieo",plat:1,v:ot+"transformed.y*=.02;"}),it=A(new Mi({vertexColors:!0,transparent:!0,depthWrite:!1,side:On,toneMapped:!1}),{k:"trai",plat:1}),st=A(new Fn({vertexColors:!0,side:On}),{k:"plum",end:"outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.35,.55);"}),At=A(new Fn({vertexColors:!0,side:On}),{k:"plumq",v:"{float q=position.x*position.x;transformed.y+=sin(uT*1.15+position.x*1.6+modelMatrix[3].x)*.085*q;transformed.z+=sin(uT*.83+position.x*1.2+modelMatrix[3].z)*.10*q;}",end:"outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.4,.62);"}),Wt=Y("#6FE6F2",.26),N=Y("#E48BE6",.5),nt=Y("#7FE3FF",.22),ft=(()=>{let C=Y("#CDB6FF",.2);return C.depthTest=!1,C})(),Mt=Y("#7DF5CF",.3),Lt=Y("#B9FFE9",.55),Ut=Y("#C8FFF0",.95),he=Y("#F6EE7A",.55),mt=Y("#A9E9FF",.9),ve=A(new Fn({vertexColors:!0}),{k:"cerf",u:S,fh:"uniform float uDi;",end:"{float di=fract(sin(dot(floor(vW*9.),vec3(12.99,78.23,37.72)))*43758.5);if(di<uDi)discard;outgoingLight+=vec3(.5,.9,1.)*smoothstep(.16,.0,di-uDi)*step(.001,uDi)*1.6;}{float ri=pow(1.-abs(dot(normalize(vNw),normalize(cameraPosition-vW))),2.4);outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.08,.34);outgoingLight+=mix(vec3(.55,.42,1.),vec3(.45,.95,1.),.5+.5*sin(vW.y*1.4+uT*.8))*ri*.75;}"}),te=A(new Fn({vertexColors:!0,side:On}),{k:"mane",u:S,fh:"uniform float uDi;",v:"{float q=position.x*position.x;transformed.y+=sin(uT*1.3+position.x*2.2+modelMatrix[3].y*2.)*.07*q;transformed.z+=sin(uT*.95+position.x*1.7+modelMatrix[3].y*3.)*.10*q;}",end:"{float di=fract(sin(dot(floor(vW*9.),vec3(12.99,78.23,37.72)))*43758.5);if(di<uDi)discard;outgoingLight+=vec3(.5,.9,1.)*smoothstep(.16,.0,di-uDi)*step(.001,uDi)*1.6;}outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.15,.62);"}),Dt=A(new Mi({color:bn.ac,toneMapped:!1}),{k:"cerg",plat:1,u:S,fh:"uniform float uDi;",map:"diffuseColor.rgb*=mix(vec3(.40,.34,.10),vec3(1.06,1.06,1.),smoothstep(-.75,.8,dot(normalize(vNw),normalize(vec3(-.5,.75,.42)))));",end:"{float di=fract(sin(dot(floor(vW*9.),vec3(12.99,78.23,37.72)))*43758.5);if(di<uDi)discard;outgoingLight+=vec3(.5,.9,1.)*smoothstep(.16,.0,di-uDi)*step(.001,uDi)*1.6;}"}),we=A(new Mi({vertexColors:!0,toneMapped:!1}),{k:"cerl",plat:1,u:S,fh:"uniform float uDi;",end:"{float di=fract(sin(dot(floor(vW*9.),vec3(12.99,78.23,37.72)))*43758.5);if(di<uDi)discard;outgoingLight+=vec3(.5,.9,1.)*smoothstep(.16,.0,di-uDi)*step(.001,uDi)*1.6;}"});function En(){let C=document.createElement("canvas");C.width=C.height=128;let L=C.getContext("2d");for(let[D,P]of[[56,.35],[42,.6],[27,.9]])L.strokeStyle=`rgba(255,255,255,${P})`,L.lineWidth=4,L.beginPath(),L.arc(64,64,D,0,7),L.stroke();return new Bi(C)}let Ti=(C,L,D,P,Z)=>{C.position.set(L,P,D),C.rotation.y=Z},Yi=(C,L,D,P)=>Math.atan2(D-C,P-L),pi=(C,L,D)=>{let P=((L-C+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return C+P*D},gc=(C,L)=>Math.max(us,Ci(C,-L)),_c=(C,L,D,P)=>{let Z=2*(D+P),et=Yi(C[0],C[1],L[0],L[1]);return _t=>{let $=(_t%Z+Z)%Z,tt=$<P?[0,0,0]:$<P+D?[($-P)/D,1,0]:$<2*P+D?[1,0,1]:[1-($-2*P-D)/D,1,1],gt=tt[0]*tt[0]*(3-2*tt[0]),at=$<P?$:$<P+D?9:$-P-D,Nt=$<P?pi(et+Math.PI,et,Yt(P-1,P,$)):tt[2]&&!tt[1]?pi(et,et+Math.PI,Yt(P-1,P,at)):et+(tt[2]?Math.PI:0);return{x:C[0]+(L[0]-C[0])*gt,z:C[1]+(L[1]-C[1])*gt,h:Nt,go:tt[1]?Math.sin(Math.PI*tt[0])**.5:0}}},xc=(C,L)=>{let D=new _e(ie.omb,le);return D.scale.set(C,1,L),D.position.y=.06,D},ds=A(new Mi({color:"#dff6f4",transparent:!0,depthWrite:!1,toneMapped:!1}),{k:"rond",plat:1,vh:"varying vec2 vQ;",v:"vQ=uv*2.-1.;",fh:"varying vec2 vQ;",map:`{float d=length(vQ),n=texture2D(uN,vW.xz*.055+vec2(uT*.006,-uT*.004)).r,m=texture2D(uN,vW.xz*.16-uT*.011).g;d+=(m-.5)*.10;
float w=d*13.-uT*1.25+n*7.,x=d*7.3-uT*.83-n*5.+1.7;float a=pow(.5+.5*sin(w),4.)*.6+pow(.5+.5*sin(x),5.)*.55;
float en=smoothstep(.07,.20,d)*pow(max(0.,1.-smoothstep(.12,.98,d)),1.7);float ir=smoothstep(.28,.66,m*.6+n*.4);float re=.45+.55*(.5+.5*sin(uT*.47+n*15.));diffuseColor.a=a*en*ir*re*.42;}`}),jr=()=>ee||(ee=F.clone(),ee.onBeforeCompile=F.onBeforeCompile,ee.customProgramCacheKey=()=>"her",ee.color.set("#8fc45e"),ee),to=0,ta=(C,L=480)=>{let D=[],P=[0];for(let et=0;et<=L;et++)D.push(C(et/L*6.283185));for(let et=1;et<=L;et++)P.push(P[et-1]+Math.hypot(D[et][0]-D[et-1][0],D[et][1]-D[et-1][1]));let Z=P[L];return{L:Z,at(et){et=(et%Z+Z)%Z;let _t=0,$=L;for(;$-_t>1;){let gt=_t+$>>1;P[gt]<=et?_t=gt:$=gt}let tt=(et-P[_t])/(P[$]-P[_t]||1);return[D[_t][0]+(D[$][0]-D[_t][0])*tt,D[_t][1]+(D[$][1]-D[_t][1])*tt]}}};function fr(C,L,D,P,Z,et){let _t=(gt,at)=>{C.add(gt),R.push({k:L,f:at})};Z.filter((gt,at)=>at%3===0).slice(0,2).forEach((gt,at)=>{let Nt=new Ke,ut=Cn[(at+L+8)%4],vt=new _e(ie.ail,ut),Ot=new _e(ie.ail,ut),Tt=D()*50,ce=.34+D()*.16,Te=.95+D()*.25,de=[D()*6,D()*6,D()*6];Ot.scale.x=-1,Nt.add(vt,Ot,new _e(ie.papC,Le)),Nt.scale.setScalar(Te),Nt.rotation.order="YXZ";let ae=Xe=>{let Ae=Xe*ce+Tt;return[gt[0]+Math.sin(Ae+de[0])*1.7+Math.sin(Ae*1.63+de[1])*.9,gt[1]+1.75+Math.sin(Ae*1.31+de[2])*.5,gt[2]+Math.cos(Ae*.83+de[1])*1.6+Math.sin(Ae*1.47+de[0])*.8]},ne=null,We=0,re=Tt*9;_t(Nt,(Xe,Ae)=>{let ht=ae(Xe),K=ae(Xe-.22),ct=ae(Xe+.22),yt=(ct[0]-K[0])/.44,bt=(ct[1]-K[1])/.44,pt=(ct[2]-K[2])/.44,xt=Math.hypot(yt,pt),Qt=Math.atan2(yt,pt);ne===null&&(ne=Qt);let Vt=pi(0,Qt-ne,1),qt=1-Math.exp(-Ae*5*Math.min(1,xt*2.2));ne+=Vt*qt,We+=(Math.max(-.55,Math.min(.55,-Vt*1.1))-We)*(1-Math.exp(-Ae*4));let xe=Yt(.55,.95,Math.sin(Xe*.55+Tt)),Ye=11*(1-xe*.75);re+=Ae*Ye;let ke=Math.sin(re);Nt.position.set(ht[0],ht[1]-ke*.075*(1-xe),ht[2]),Nt.rotation.set(-.22-Math.max(-.35,Math.min(.35,bt*.5)),ne,We);let Ee=(1-xe)*(ke*.85+.28)+xe*(.26+.08*ke);vt.rotation.z=Ee,Ot.rotation.z=-Ee})});let $=(gt,at,Nt)=>{let ut=new _e(gt,at);return Nt&&Nt.add(ut),ut},tt=et.lan||[];if(tt.length){let gt=tt[Math.floor(D()*tt.length)],at=new Ke,Nt=new Ke,ut=new Ke,vt=D()*20;$(ie.hiB,Le,Nt),$(ie.hiG,Le,at),$(ie.hiT,Le,ut),$(ie.hiO,W,ut);let Ot=$(ie.hiP,Le,ut),Tt=jt($(new An(4.4,4.4),Wt)),ce=1.6;ut.position.y=1.03;let Te=[-1,1].map(ct=>{let yt=new Ke,bt=[];yt.position.set(ct*.27,.8,-.03),yt.scale.x=ct;for(let pt=0;pt<9;pt++){let xt=$(ie.hiW,st,yt);xt.scale.setScalar((pt<6?1.02-.035*pt:.66)*(pt<6?1:.95)),xt.position.z=-.012*pt+(pt>5?.05:0),bt.push(xt)}return Nt.add(yt),{g:yt,F:bt,q:ct}}),de=[-2,-1,0,1,2].map(ct=>{let yt=$(ie.hiQ,At,Nt);return yt.position.set(ct*.055,.02,-.34),yt.rotation.order="YZX",yt.scale.setScalar(1-.08*Math.abs(ct)),{f:yt,i:ct}}),ae=[-1,1].flatMap(ct=>[0,1,2].map(yt=>{let bt=$(ie.hiS,At,ut);return bt.position.set(ct*(.17+.05*yt),.22-.05*yt,.1-.05*yt),bt.scale.setScalar(1-.17*yt),bt.rotation.order="YZX",{f:bt,q:ct,i:yt}})),ne=[0,1,2,3].map(ct=>jt($(new An(.34,.34),N)));at.add(Nt,ut),at.scale.setScalar(ce);let We=new Ke;We.add(at,Tt,...ne);let re=gt[1]+2.13*gt[3],Xe=e+(D()-.5)*.5;Tt.position.set(gt[0],re+1.5,gt[2]);let Ae=0,ht=0,K=.1;D(),_t(We,(ct,yt)=>{at.position.set(gt[0],re,gt[2]),at.rotation.y=Xe;let bt=rn.position.x-gt[0],pt=rn.position.z-gt[2],xt=Math.hypot(bt,pt),Qt=pi(0,Math.atan2(bt,pt)-Xe,1);Qt=Math.max(-2.2,Math.min(2.2,Qt))+Math.sin(ct*.31+vt)*.12,ht+=((Qt-Ae)*16-ht*7.2)*yt,Ae+=ht*yt;let Vt=.12+Math.min(.45,2.4/Math.max(3,xt));K+=(Vt-K)*(1-Math.exp(-yt*3)),ut.rotation.set(K,Ae,Math.sin(ct*.43+vt)*.13);let qt=(ct+vt)%5.1,xe=qt<.18?Math.sin(qt/.18*Math.PI):qt>.34&&qt<.48?Math.sin((qt-.34)/.14*Math.PI):0;Ot.visible=xe>.25;let Ye=1+.018*Math.sin(ct*1.7+vt);Nt.scale.set(Ye,1,Ye);for(let{g:ke,F:Ee}of Te)Ee.forEach((Ce,Be)=>{let Gt=Be<6?Be/5:(Be-6)/2*.8+.1,Ie=-1.5+Gt*.1;Ce.rotation.z=Ie+.012*Math.sin(ct*1.7+vt),Ce.rotation.y=.42-.1*Gt});for(let{f:ke,i:Ee}of de)ke.rotation.set(0,1.5708-Ee*.1,-1.18+.08*Math.sin(ct*.7+Ee+vt));for(let{f:ke,q:Ee,i:Ce}of ae)ke.rotation.set(0,Ee*-1.05+(Ee>0?0:3.1416*0)+(Ee>0?1.05+1.05:1.05*-1+3.1416)*0+(Ee>0?.95:Math.PI-.95),.95-.28*Ce+.05*Math.sin(ct*.9+Ce*1.3+vt));ne.forEach((ke,Ee)=>{let Ce=ct*(.42+.05*Ee)+Ee*1.571+vt;ke.position.set(gt[0]+Math.cos(Ce)*(1.5+.25*Math.sin(ct*.5+Ee)),re+1.5+Math.sin(ct*.63+Ee*2.1)*.85,gt[2]+Math.sin(Ce)*1.5)})})}for(let gt=0;gt<60;gt++){let at=dc+gt*uc;if(at<P||at>=P+Ai)continue;let Nt=(vt,Ot)=>{let Tt=Ot;for(let ce=0;ce<3;ce++)Tt=Ot-2.5*Math.sin(vt*.12)-1.2*Math.sin(vt*.31)-1.5*(ai(vt*.19+40,Tt*.19)-.5)*Yt(3,9,Math.abs(vt-Ue(Tt)));return Tt},ut=Ue(at);{let vt=gt%2?-1:1,Ot=ta(K=>{let ct=ut+vt*(4+23*Math.sin(K));return[ct,-(at-2.5*Math.sin(ct*.12)-1.2*Math.sin(ct*.31)+3.7*Math.sin(2*K))]}),Tt=new Ke,ce=$(ie.raie,wt,Tt),Te=$(ie.raie,Ct),de=jt($(new An(9,6),nt)),ae=$(ie.raieY,Le,Tt),ne=new Ke,We=D()*Ot.L;ce.renderOrder=3,Te.renderOrder=2,Tt.rotation.order="YXZ",Te.rotation.order="YXZ",ne.add(Tt,Te,de);let re=26,Xe=[-1,1].map(()=>{let K=new hn,ct=new Float32Array(re*6),yt=new Float32Array(re*8),bt=[];for(let xt=0;xt<re;xt++){let Qt=Math.pow(1-xt/(re-1),1.5)*.3*Math.min(1,xt/4);for(let Vt=0;Vt<2;Vt++)yt.set([.62,.92,1,Qt],(xt*2+Vt)*4);xt<re-1&&bt.push(xt*2,xt*2+1,xt*2+2,xt*2+1,xt*2+3,xt*2+2)}K.setAttribute("position",new Kt(ct,3)),K.setAttribute("color",new Kt(yt,4)),K.setAttribute("normal",new Kt(new Float32Array(re*6).fill(1),3)),K.setIndex(bt);let pt=new _e(K,it);return pt.frustumCulled=!1,pt.renderOrder=4,ne.add(pt),K}),Ae=(K,ct)=>(Math.sin(K*2.05-ct*.95)*.155+.045)*ct*ct*(.62+.38*Math.sin(K*.41)),ht=K=>{let ct=K*2.5+We,yt=Ot.at(ct),bt=Ot.at(ct+1.1),pt=Ot.at(ct-1.1),xt=Ot.at(ct+2.6),Qt=Ot.at(ct-2.6),Vt=Yi(pt[0],pt[1],bt[0],bt[1]),qt=pi(0,Yi(yt[0],yt[1],xt[0],xt[1])-Yi(Qt[0],Qt[1],yt[0],yt[1]),1)/2.6,xe=Math.sin(K*.23+We),Ye=4.9+xe*.85-Math.sin(K*2.05-.5)*.17;return{x:yt[0],z:yt[1],y:Ye,h:Vt,ro:Math.max(-.62,Math.min(.62,-qt*3)),pi:-Math.cos(K*.23+We)*.09+Math.cos(K*2.05-.5)*.035}};_t(ne,K=>{let ct=ht(K);Tt.position.set(ct.x,ct.y,ct.z),Tt.rotation.set(ct.pi,ct.h,ct.ro);let yt=Ci(ct.x+.6*ct.y,-(ct.z-.32*ct.y)),bt=Math.max(us,yt)+.09;Te.position.set(ct.x+.6*(ct.y-bt),bt,ct.z-.32*(ct.y-bt)),Te.rotation.set(0,ct.h,0),de.position.set(ct.x,ct.y-.2,ct.z),Xe.forEach((pt,xt)=>{let Qt=pt.attributes.position.array,Vt=xt?1:-1;for(let qt=0;qt<re;qt++){let xe=K-qt*.075,Ye=ht(xe),ke=2.42,Ee=Vt*ke,Ce=Ae(xe,ke),Be=Math.cos(Ye.ro),Gt=Math.sin(Ye.ro),Ie=Ee*Be-Ce*Gt,ze=Ee*Gt+Ce*Be,Bt=-.22,me=Math.cos(Ye.h),Ze=Math.sin(Ye.h),$e=Ye.x+Ie*me+Bt*Ze,Pn=Ye.z-Ie*Ze+Bt*me,fn=Ye.y+ze+Math.sin(xe*3+qt*.4)*.012*qt,ni=.07*(1-qt/re)+.012*Math.sqrt(qt);Qt.set([$e-me*ni,fn,Pn+Ze*ni,$e+me*ni,fn,Pn-Ze*ni],qt*6)}pt.attributes.position.needsUpdate=!0})})}{let vt=gt%2?1:-1,Ot=(Bt,me)=>{let Ze=at+Bt;return[Ue(Ze)+vt*me,-Ze]},Tt=new Ke,ce=[],Te=(Bt,me,Ze,$e)=>{let Pn=Ot(Bt,me),fn=$(ie.nen,Le,Tt),ni={x:Pn[0],z:Pn[1],e:Ze,m:fn,ph:D()*9,en:0,ve:0};if(fn.rotation.y=D()*6.3,fn.scale.setScalar(Ze),$e){let ro=$(ie.lot,Le,Tt);ro.scale.setScalar(1.15),ni.f=ro}return ni},de=[[-6.9,4.9,0],[-4.3,5.3,.98],[-2,4.6,1.05],[.35,5.5,1],[2.55,4.8,1.08],[4.6,5.3,.95],[7,4.9,0]];for(let[Bt,me,Ze]of de)if(Ze)ce.push(Te(Bt,me,Ze));else{let $e=Ot(Bt,me);ce.push({x:$e[0],z:$e[1],e:0,ph:0,en:0,ve:0,sol:1})}let ae=[Te(-3.2,6.7,.72,1),Te(1.3,7,.82),Te(3.4,6.6,.6),Te(-.7,6.5,.55),Te(-1.1,3.5,.5),Te(3.7,3.6,.55,1)],ne=new Ke,We=new Ke,re=$(ie.gnT,Le,We),Xe=$(ie.gnL,W,We);$(ie.gnC,Le,We),re.position.set(0,.5,.2);let Ae=1.22,ht=jt($(new An(3.2,3.2),Mt)),K=$(new An(1,1).rotateX(-Math.PI/2),Lt),ct=[...Array(8)].map((Bt,me)=>jt($(new An(1,1),me%3===1?N:Ut))),yt=[],bt=0,pt=[1,-1].map(Bt=>{let me=new Ke,Ze=new Ke,$e=new Ke,Pn=new Ke;return me.scale.x=Bt,me.position.set(Bt*.29,.17,-.2),$(ie.gnA,Le,Ze),$(ie.gnB,Le,$e),$(ie.gnF,Le,Pn),$e.position.z=.3,Pn.position.z=.31,$e.add(Pn),Ze.add($e),me.add(Ze),We.add(me),{a:Ze,b:$e,f:Pn}}),xt=[1,-1].map(Bt=>{let me=$(ie.gnM,Le,We);return me.scale.x=Bt,me.position.set(Bt*.29,.27,.2),me});ne.add(We),ne.rotation.order="YXZ",ne.scale.setScalar(Ae);let Qt=$(ie.omb,le,Tt);Tt.add(ne,ht,K,...ct);let Vt=ce.length,qt=[];for(let Bt=0;Bt<Vt;Bt++)qt.push(Bt);for(let Bt=Vt-2;Bt>0;Bt--)qt.push(Bt);let xe=[],Ye=0;qt.forEach((Bt,me)=>{let Ze=(ce[Bt].sol?4.5:1.7)+D()*2.8,$e=qt[(me+1)%qt.length],Pn=Math.hypot(ce[$e].x-ce[Bt].x,ce[$e].z-ce[Bt].z),fn=.36+.1*Pn;xe.push({a:Bt,b:$e,t0:Ye,re:Ze,du:fn,D:Pn}),Ye+=Ze+fn});let ke=D()*Ye,Ee=null,Ce=0,Be=0,Gt=-1,Ie=0,ze=(Bt,me)=>Bt.sol?Ci(Bt.x,-Bt.z):us+.095+Math.sin(me*.9+Bt.ph)*.018+Bt.en*.7;_t(Tt,(Bt,me)=>{let Ze=((Bt+ke)%Ye+Ye)%Ye,$e=xe[0];for(let on of xe)Ze>=on.t0&&($e=on);let Pn=Ze-$e.t0,fn=ce[$e.a],ni=ce[$e.b],ro=Yi(fn.x,fn.z,ni.x,ni.z);Ee===null&&(Ee=ro);let Ji=Pn>$e.re?(Pn-$e.re)/$e.du:0,_r=Yt($e.re-.4,$e.re-.04,Pn)*(1-Yt(0,.16,Ji)),Gf=Pn>Math.min(.8,$e.re*.35)?1:0,Vf=Gf?pi(0,ro-Ee,1):0,Hf=Math.max(-3.2,Math.min(3.2,Vf*5));Ce+=(Hf-Ce)*(1-Math.exp(-me*9)),Ee+=Ce*me;for(let on of[...ce,...ae]){if(on.sol)continue;on.ve+=(-on.en*46-on.ve*4.6)*me,on.en+=on.ve*me;let ui=ze(on,Bt);on.m.position.set(on.x,ui,on.z),on.m.rotation.x=Math.sin(Bt*.7+on.ph)*.014+on.ve*.035,on.m.rotation.z=Math.cos(Bt*.6+on.ph)*.014,on.f&&on.f.position.set(on.x+.1,ui+.03,on.z)}Ji>0&&Be===0&&!fn.sol&&(fn.ve-=.5),Be=Ji,$e!==Gt&&(Gt!==-1&&!fn.sol&&(fn.ve-=.7),Gt=$e,Ie=0),Ie+=me;let Rc=1.5*Math.exp(-Ie*6.5)*Math.sin(Ie*12),Wf=$e.D,oa=ze(fn,Bt)+(fn.sol?0:.02),_u=ze(ni,Bt)+(ni.sol?0:.02),Pi=Ji,oo=fn.x+(ni.x-fn.x)*Pi,ao=fn.z+(ni.z-fn.z)*Pi,xr=oa+(_u-oa)*Pi+4*Pi*(1-Pi)*(.18+Wf*.33),gs=Ji?Yt(0,.1,Pi)*Yt(.72,.34,Pi):0,Xf=Ji?Yt(.5,.88,Pi):0;ne.position.set(oo,xr,ao);let qf=Ji?1-2*Pi:0;ne.rotation.set(-qf*.62*Yt(0,.2,Pi)*Yt(1,.8,Pi)+_r*.16,Ee,Ce*-.04);let Yf=Math.abs(Ce)>.35&&!Ji?Math.abs(Math.sin(Bt*11))*.05:0;We.position.y=Yf,We.scale.set(1+.1*_r+.09*Rc-.05*gs,1-.17*_r-.16*Rc+.02*gs,1+.05*_r+.05*Rc+.13*gs);let Zf=1+.055*Math.max(0,Math.sin(Bt*6.5))*(Ji?0:1);re.scale.set(1,Zf,1),re.rotation.set(-.1+Math.sin(Bt*.5+ke)*.05+gs*.25,(1-gs)*Math.sin(Bt*.37+ke)*.22,0);for(let{a:on,b:ui,f:$s}of pt){let _s=(vu,Kf)=>vu+(Kf-vu)*gs;on.rotation.set(_s(-.1+.1*_r,.05),_s(.88,2.8),0),ui.rotation.set(_s(.16,0),_s(2.62,.16),0),$s.rotation.set(_s(.02,.12),_s(-2.45,-.1),0)}xt.forEach((on,ui)=>{on.rotation.set(gs*1.15-Xf*.75-_r*.12,0,(ui?1:-1)*gs*.25)});let aa=Math.max(us+.03,Math.min(oa,_u))+.04;Qt.position.set(oo+.25*(xr-aa),aa+.02,ao-.15*(xr-aa)),Qt.scale.setScalar(1.5-Math.min(.6,(xr-aa)*.35));let $f=.5+.5*Math.sin(Bt*1.6+ke);ht.position.set(oo,xr+.45,ao),ht.scale.setScalar(.82+.16*$f+.35*gs);let xu=ni?Math.exp(-Ie*1.5)*Yt(0,.12,Ie)*(fn.sol||Ji?0:1):0;K.visible=xu>.02,K.position.set(fn.x,oa+.06,fn.z),K.scale.setScalar(.6+3.4*xu),bt+=me,(bt>.034||!yt.length)&&(bt=0,yt.unshift([oo,xr+.32,ao]),yt.length>18&&yt.pop()),ct.forEach((on,ui)=>{let $s=yt[Math.min(yt.length-1,2+ui*2)],_s=Math.min(1,Math.hypot($s[0]-oo,$s[2]-ao)/.55);on.visible=_s>.05,on.position.set($s[0]+Math.sin(ui*4.1+ke)*.16,$s[1]+Math.cos(ui*2.7)*.14-ui*.035,$s[2]+Math.cos(ui*5.3)*.16),on.scale.setScalar(_s*(.52-.045*ui)*(.8+.2*Math.sin(Bt*9+ui*2)))})})}}}let ea=(()=>{let C=new Ke,L=new Ke,D=new Ke,P=new Ke,Z=1.5,et=(pt,xt,Qt)=>{let Vt=new _e(ie[pt],xt);return Qt.add(Vt),Vt};et("ceC",ve,L).castShadow=!0,et("ceD",Dt,L),et("ceE",we,L),et("ceT",ve,D),et("ceA",Dt,D),et("ceB",ve,D),D.position.set(0,3.3,1.3),L.add(D);let _t=(pt,xt,Qt,Vt,qt,xe,Ye,ke,Ee=1)=>{let Ce=et(pt,te,xt);return Ce.rotation.order="YZX",Ce.position.set(Qt,Vt,qt),Ce.rotation.set(0,xe,Ye),Ce.scale.set(ke*Ee,ke,ke*1.15),Ce};for(let pt=0;pt<7;pt++)for(let xt of pt%2?[-.75,-.25,.25,.75]:[-1.05,-.5,0,.5,1.05]){let Qt=pt/6;_t("ceM",L,Math.sin(xt)*(.15+.19*Qt),3.02-1*Qt,1.26-.3*Qt*Qt-(1-Math.cos(xt))*.26,-1.5708+xt*1,-1.22-.06*Qt,(.4+.2*Qt)*(1-.18*Math.abs(xt)))}for(let pt=0;pt<9;pt++)for(let xt of[-.42,.42]){let Qt=pt/8;_t("ceN",L,xt*.12,3.36-1.06*Qt,1.07-.52*Qt,1.5708-xt,-.98+.22*Qt,.36+.12*Math.sin(Qt*3.1))}let $=[-2,-1,0,1,2].map(pt=>({i:pt,f:_t(pt%2?"ceM":"ceN",L,pt*.045,2.24,-1.08,1.5708-pt*.26,-.75,.78-.08*Math.abs(pt),1)})),tt=[[.24,.62,0],[-.24,.62,0],[.25,-.76,1],[-.25,-.76,1]].map(([pt,xt,Qt])=>{let Vt=et(Qt?"ceR":"ceP",ve,C),qt=et("ceQ",ve,Vt);return qt.position.set(0,-.86,Qt?-.17:0),Vt.position.set(pt,2.02,xt),Vt.scale.set(.88,1,.88),qt.scale.y=1.21,{m:Vt,g:qt,q:Qt}}),gt=[0,1,2,3,4,5,6].map(pt=>{let xt=new _e(St.petit,Dt);return xt.scale.setScalar(pt?.42:.95),D.add(xt),xt}),at=jt(new _e(new An(9,9),ft)),Nt=jt(new _e(new An(5.5,5.5),he)),ut=new _e(new An(11,11).rotateX(-Math.PI/2),ft),vt=new _e(ie.omb,le);vt.scale.set(2.1,1,3.6),vt.position.y=.06,C.add(L,vt),C.scale.setScalar(Z);let Ot=Ln(404),Tt=[...Array(16)].map((pt,xt)=>({m:jt(new _e(new An(1,1),xt%3?mt:he)),a:xt/16*2.8,d:2.2+Ot()*1.4,x:0,y:-99,z:0,e:.34+Ot()*.34}));P.add(C,at,Nt,ut,...Tt.map(pt=>pt.m)),P.visible=!1,g.add(P);let ce=Je(),Te=[3,9,o],de=0,ae=0,ne=null,We=0,re=0,Xe=0,Ae=0,ht=0,K=0,ct=-1,yt=0,bt=()=>{let pt=gr(In),xt=Ln(In*31+7),Qt=[];for(let Ce=Math.max(0,In-1);Ce<=In+1;Ce++){let Be=Ce*en+6,Gt=Math.atan(tu(Be)),Ie=e+Gt,ze=1+Math.cos(Ie),Bt=-Math.sin(Ie),me=Math.hypot(ze,Bt),Ze=Ce%2?1:-1;for(let $e of[Ze*8,-Ze*7.3]){let Pn=$e*ze/me,fn=$e*Bt/me;Qt.push([Ue(Be)+Pn*Math.cos(Gt)-fn*Math.sin(Gt),-Be+Pn*Math.sin(Gt)+fn*Math.cos(Gt)])}}let Vt=Math.hypot(l,h),qt=l/Vt,xe=h/Vt,Ye=(Ce,Be)=>Qt.some(([Gt,Ie])=>{let ze=Ce-Gt,Bt=Be-Ie,me=ze*qt+Bt*xe,Ze=Math.abs(ze*xe-Bt*qt);return Math.hypot(ze,Bt)<6||Ze<4.6&&Math.abs(me)<14}),ke=null,Ee=1e9;for(let Ce=0;Ce<1400;Ce++){let Be=pt-25+xt()*19,Gt=xt()<.8?-1:1,Ie=7.2+xt()*5.5,ze=Ue(Be)+Gt*Ie;if(Hi(ze,Be)<8||Mn(ze,Be,5.2)||Ye(ze,-Be))continue;let Bt=ur(ze,Be)*12+Math.abs(Be-(pt-17))*.3+Math.abs(Ie-8.6)*.5+(Gt>0?3:0);Bt<Ee&&(Ee=Bt,ke=[ze,-Be,Gt])}return ke};return{f(pt){let xt=Math.min(.1,Math.max(0,pt-yt));if(yt=pt,ct!==In&&(ae===1?(ae=2,K=0):ae!==2&&(ae=0),ct=In,ae===0&&Te.includes(In)&&(ne=bt(),ne&&(ae=1,We=Math.atan2(l,h)-ne[2]*1,re=0,P.visible=!0,de=0,S.uDi.value=0))),ae===0){P.visible=!1;return}let Qt=Math.hypot(rn.position.x-ne[0],rn.position.z-ne[1]);if(ae===1&&!de&&Math.abs(gi-gr(In))<.5&&(de=Qt),ae===1&&de&&Qt<Math.min(13,de-2.5)&&(ae=2,K=0),ae===2){K+=xt;let Gt=Yi(0,0,ne[2]*.25,-1),Ie=Gt,ze=1e9;for(let Bt=-4;Bt<=4;Bt++){let me=Gt+Bt*.24,Ze=ur(ne[0]+Math.sin(me)*7,-(ne[1]+Math.cos(me)*7))*3+ur(ne[0]+Math.sin(me)*13,-(ne[1]+Math.cos(me)*13))*2+Math.abs(Bt)*.1;Ze<ze&&(ze=Ze,Ie=me)}S.uDi.value=Yt(.85,1.7,K);{let Bt=pi(0,Ie-We,1),me=Math.max(-4.2,Math.min(4.2,Bt*4.5));Xe+=(me-Xe)*(1-Math.exp(-xt*8)),We+=Xe*xt,re=Math.min(12.5,re+xt*(6+re*2.2)*Math.max(.25,1-Math.abs(Bt)*.45))}if(ne[0]+=Math.sin(We)*re*xt,ne[1]+=Math.cos(We)*re*xt,K>1.75||p.matches){ae=0,P.visible=!1,Te.includes(In)&&In!==o&&(ct=In);return}}let Vt=gc(ne[0],ne[1]),qt=ae===2?Math.min(1,re/6):0;ht+=xt*(3.2+re*.62);let xe=ht*.5;C.position.set(ne[0],Vt+Math.max(0,Math.sin(xe*2-.4))*.55*qt,ne[1]),C.rotation.set(0,We,-Xe*.06*qt);let Ye=(1-qt)*Yt(.86,.97,Math.sin(pt*.23+2.2)),ke=Ye*Math.max(0,Math.sin(pt*2.1));tt.forEach(({m:Gt,g:Ie,q:ze},Bt)=>{let me=xe*2+(ze?2.7:0)+Bt%2*.5,Ze=Math.sin(me);Gt.rotation.x=qt*(-Ze*.78+(ze?.05:-.08))-(Bt===0?ke*.75:0),Ie.rotation.x=qt*(.18+1.05*Math.max(0,Math.cos(me)))*1+(Bt===0?ke*1.15:0)}),L.rotation.x=Math.sin(xe*2+.6)*.085*qt,L.position.y=.22+(1-qt)*.02*Math.sin(pt*1.15);let Ee=(1-qt)*Yt(.45,.9,Math.sin(pt*.33+1)),Ce=Math.max(-.8,Math.min(.8,pi(0,Yi(ne[0],ne[1],rn.position.x,rn.position.z)-We,1)));Ae+=((1-qt)*(1-Ee)*Ce-Ae)*(1-Math.exp(-xt*2.2)),D.rotation.set(-.06+.16*qt+(1-qt)*(Ee*.3+Math.sin(pt*.8)*.025),Ae,0);for(let{f:Gt,i:Ie}of $)Gt.rotation.z=-.8+.07*Math.sin(pt*.8+Ie)+qt*1.35;gt.forEach((Gt,Ie)=>{if(!Ie)Gt.position.set(0,1.42+.06*Math.sin(pt*1.1),-.08),Gt.rotation.y=pt*.6;else{let ze=pt*.45+Ie*1.0472;Gt.position.set(Math.cos(ze)*.5,1.42+.12*Math.sin(pt*.9+Ie*1.7),-.08+Math.sin(ze)*.4),Gt.rotation.set(.3,-ze,.2)}});for(let Gt of Tt){if(Gt.a+=xt,Gt.a>Gt.d||Gt.y<-50){Gt.a=Gt.y<-50?Gt.a%Gt.d:0;let ze=Ot()*6.283,Bt=.8+Ot()*2.2;Gt.x=ne[0]+Math.cos(ze)*Bt,Gt.z=ne[1]+Math.sin(ze)*Bt,Gt.y=Vt+.2+Ot()*1.8}if(ae===2&&K>1&&Gt.a>.5&&Gt.a<Gt.d-.4&&!Gt.b){Gt.b=1;let ze=Ot()*6.283;Gt.x=ne[0]+Math.cos(ze)*1.6,Gt.z=ne[1]+Math.sin(ze)*1.6,Gt.y=Vt+1+Ot()*4,Gt.a=.3}ae===1&&(Gt.b=0);let Ie=Gt.a/Gt.d;Gt.m.position.set(Gt.x+Math.sin(pt*.9+Gt.d*9)*.25,Gt.y+Ie*3.2,Gt.z+Math.cos(pt*.7+Gt.d*7)*.25),Gt.m.scale.setScalar(Gt.e*Yt(0,.2,Ie)*Yt(1,.55,Ie)+.001)}let Be=1-S.uDi.value;at.scale.setScalar((.95+.08*Math.sin(pt*.9))*Be+.001),Nt.scale.setScalar(Be+.001),ut.visible=!1,vt.scale.set(2.1*Be,1,3.6*Be),D.updateWorldMatrix(!0,!1),ce.set(0,1.42,-.08).applyMatrix4(D.matrixWorld),Nt.position.copy(ce),ut.position.set(ne[0],Vt+.16,ne[1]),at.position.set(ne[0]-l*2.6,Vt+4.8-c*2.6,ne[1]-h*2.6)}}})();R.push({k:NaN,f:C=>ea.f(C)});function na(C){let L=new Ke,D=Ln(C*7919+13),P=C*Ai,Z=t.sm?64:84,et=[],_t=t.sm?52:66;for(let ht=-_t;ht<=_t;ht++){let K=ht/_t;et.push(Math.sign(K)*(Math.abs(K)*22+Math.pow(Math.abs(K),3)*40))}let $=et.length,tt=[],gt=[],at=[],Nt=[],ut=[],vt=[],Ot=Ai/Z,Tt=[];for(let ht=-1;ht<=Z+1;ht++){let K=P+ht*Ot,ct=Ue(K),yt=[];for(let bt=0;bt<$;bt++)yt.push(Ci(ct+et[bt],K));Tt.push(yt)}for(let ht=0;ht<=Z;ht++){let K=P+ht*Ot,ct=Ue(K),yt=tu(K),bt=Math.hypot(1,yt),pt=Tt[ht],xt=Tt[ht+1],Qt=Tt[ht+2];for(let Vt=0;Vt<$;Vt++){let qt=ct+et[Vt],xe=xt[Vt],Ye=Math.max(0,Vt-1),ke=Math.min($-1,Vt+1),Ee=(xt[ke]-xt[Ye])/(et[ke]-et[Ye]),Ce=(Qt[Vt]-pt[Vt])/(2*Ot)-Ee*yt,Be=Math.hypot(Ee,1,Ce);if(tt.push(qt,xe,-K),gt.push(-Ee/Be,1/Be,Ce/Be),at.push(Math.abs(et[Vt])/bt,eu(qt,K),Yt(.34,.5,ur(qt,K))*Yt(7,10,Math.abs(et[Vt]))*(Mn(qt,K,10)?0:1)*Yt(8,12,Hi(qt,K)),Hi(qt,K)),ut.push(us-xe),Vt<$-1&&ht<Z){let Gt=ht*$+Vt,Ie=Gt+1,ze=Gt+$,Bt=ze+1;Nt.push(Gt,Ie,ze,Ie,Bt,ze)}}}let ce=new hn;ce.setAttribute("position",new Kt(tt,3)),ce.setAttribute("normal",new Kt(gt,3)),ce.setAttribute("aR",new Kt(at,4)),ce.setIndex(Nt);let Te=new _e(ce,E);Te.receiveShadow=!0,L.add(Te);for(let ht=0;ht<Nt.length;ht+=3)Math.max(ut[Nt[ht]],ut[Nt[ht+1]],ut[Nt[ht+2]])>-.12&&vt.push(Nt[ht],Nt[ht+1],Nt[ht+2]);if(vt.length){let ht=new hn,K=tt.slice(),ct=gt.map((bt,pt)=>pt%3===1?1:0);for(let bt=1;bt<K.length;bt+=3)K[bt]=us;ht.setAttribute("position",new Kt(K,3)),ht.setAttribute("normal",new Kt(ct,3)),ht.setAttribute("aD",new Kt(ut,1)),ht.setIndex(vt);let yt=new _e(ht,G);yt.receiveShadow=!0,yt.renderOrder=1,L.add(yt)}let de={},ae=(ht,K,ct,yt,bt,pt,xt,Qt=0,Vt)=>(de[ht]||(de[ht]=[])).push([K,Ci(K,ct)+Qt,-ct,yt,bt,pt,xt,Vt]),ne=P+en*.5+8,We=Ue(ne)+(C%2?-11.5:21),re=(ht,K)=>Math.hypot(ht-We,K-ne)>4.9&&Math.hypot(ht-We-3.4*Math.sin(e),K-ne+3.4*Math.cos(e))>4.6&&Math.hypot(ht-We-7*Math.sin(e),K-ne+7*Math.cos(e))>3.6;for(let ht=0;ht<620*a;ht++){let K=P+D()*Ai,ct=D()<.5?-1:1,yt=7+Math.pow(D(),1.2)*46,bt=Ue(K)+ct*yt,pt=ur(bt,K);if(!re(bt,K)||Hi(bt,K)<8.4||Mn(bt,K,11.3)||eu(bt,K)<.055)continue;let xt=ai(bt*.055+7,K*.055),Qt=D();if(pt>.4&&yt>8.2)if(Qt<.62){let Vt=(.72+D()*.5)*(yt>18?1.25:1);if(xt>.64)ae("t2",bt,K,Vt,D()*6.3,0,mn(D,z)),ae("k1",bt,K,Vt*.82,D()*6.3);else if(xt>.4){let qt=D()<.6;ae(qt?"t1":"t2",bt,K,Vt,D()*6.3,0,mn(D,D()<.7?Yn:ci)),ae("k1",bt,K,Vt*(qt?1:.82),D()*6.3)}else ae("pin",bt,K,Vt,D()*6.3,0,mn(D,hi)),ae("kp",bt,K,Vt,0)}else Qt<.8&&ae("bui",bt,K,.7+D()*.7,D()*6.3,0,mn(D,xt>.62?z:Yn));else pt>.3&&Qt<.3?ae(mn(D,["r1","r2","r3"]),bt,K,.7+D()*1.5,D()*6.3,(D()-.5)*.5,null,.1):Qt>.86?ae("bui",bt,K,.5+D()*.5,D()*6.3,0,mn(D,Yn)):Qt<.02&&ae("col",bt,K,.7+D()*.5,D()*6.3,(D()-.5)*.3)}for(let ht=0;ht<120;ht++){let K=P+D()*Ai,ct=D()<.5?-1:1,yt=Ue(K)+ct*(8+D()*14),bt=ur(yt,K);!re(yt,K)||bt<.4||bt>.47||Hi(yt,K)<6||Mn(yt,K,10.5)||ae(mn(D,["r1","r2"]),yt,K,1+D()*1.3,D()*6.3,(D()-.5)*.4,null,.15,1.25)}for(let ht=0;ht<5;ht++){let K=P+D()*Ai,ct=D()<.5?-1:1,yt=Ue(K)+ct*(6.8+D()*1.6);if(!(Hi(yt,K)<7.5||Mn(yt,K,9.5)))for(let bt=0;bt<11;bt++){let pt=D()*6.3,xt=Math.sqrt(D());ae("bru",yt+Math.cos(pt)*xt*1.5,K+Math.sin(pt)*xt*2.6,.75+D()*.35,D()*6.3,0,mn(D,["#7fb85a","#93c763","#6aa653"]))}}for(let ht=0;ht<1050*a;ht++){let K=P+D()*Ai,ct=D()<.5?-1:1,yt=3.6+Math.pow(D(),1.3)*24,bt=Ue(K)+ct*yt;if(Hi(bt,K)<7.4||Math.hypot(bt-Ue(Math.round((K-6)/en)*en+6),K-Math.round((K-6)/en)*en-6)<4.3||yt<4.6&&D()<.55||eu(bt,K)<.04&&yt>9)continue;let xt=D();xt<.9?ae("her",bt,K,.55+D()*.65,D()*6.3,0,mn(D,["#6fae55","#86bb58","#5b9b52","#a0c862"]),-.04):xt<.955?ae("fle",bt,K,.8+D()*.5,D()*6.3,0,mn(D,["#ffffff","#FF9AD5","#C7A4FF","#FFD9F0"])):xt<.985?ae("gal",bt,K,.14+D()*.3,D()*6.3):ae("cha",bt,K,.8+D()*.8,D()*6.3,0,mn(D,["#FF6CC4","#d98cf0"]))}for(let ht=0;ht<46;ht++){let K=P+D()*Ai,ct=D()<.5?-1:1,yt=Ue(K)+ct*(3.5+D()*1.2);Hi(yt,K)<8.5||Mn(yt,K,4.4)||ae(D()<.75?"gal":"r3",yt,K,.2+D()*.34,D()*6.3,0)}for(let ht=0;ht<6;ht++){let K=P+3.6+ht*Ai/6,ct=ht%2?1:-1;if(Hi(Ue(K),K)<8)continue;let yt=((K-6)%en+en)%en;if(yt<6.5||yt>en-6)continue;let bt=Ue(K)+ct*5.3,pt=ct>0?Math.PI:0,xt=2.7;ae("lan",bt,K,xt,pt),de.lum=de.lum||[],de.lum.push([bt,Ci(bt,K),-K,xt,pt]),ht%3&&(de.lanL=de.lanL||[]).push([bt,Ci(bt,K),-K,xt,pt,0,"#7fb85a"]),(de.hal=de.hal||[]).push([bt-ct*.62*xt,Ci(bt,K)+1.62*xt,-K,1.5,0]),(de.sol=de.sol||[]).push([bt-ct*.9*xt,Ci(Ue(K),K)+.09,-K,1,0])}for(let ht=0;ht<60;ht++){let K=dc+ht*uc;if(K<P-12||K>=P+Ai+12)continue;let ct=Ln(ht*131+5),yt=pt=>pt>=P&&pt<P+Ai,bt=(pt,xt)=>xt-2.5*Math.sin(pt*.12)-1.2*Math.sin(pt*.31);for(let pt=0;pt<84;pt++){let xt=Ue(K)+(ct()-.5)*96,Qt=ct()<.5?-1:1,Vt=bt(xt,K+Qt*(5.2+ct()*3.4)),qt=.22+Math.pow(ct(),3)*1.35,xe=ct()*6.3,Ye=mn(ct,["r1","r2","r3"]),ke=Math.abs(xt-Ue(Vt));!yt(Vt)||ke<8||ae(Ye,xt,Vt,qt,xe,0,null,-.05)}for(let pt=0;pt<34;pt++){let xt=Ue(K)+(ct()-.5)*90,Qt=ct()<.5?-1:1,Vt=bt(xt,K+Qt*(5.6+ct()*1.9)),qt=ct()*6.3;if(!(!yt(Vt)||Math.abs(xt-Ue(Vt))<6.5))for(let xe=0;xe<3;xe++)ae("bru",xt+xe*.7-.7,Vt+xe%2*.5,.5+.2*xe,qt+xe,0,"#8fbf6a",-.1)}for(let pt=0;pt<20;pt++){let xt=ct()<.5?-1:1,Qt=(ct()-.5)*10.5,Vt=ct()<.1,qt=Ue(K),xe=bt(qt,K+Qt),Ye=Ue(xe)+xt*(Vt?1.2+ct()*1.4:3.1+ct()*2.6),ke=Vt?1:2+Math.floor(ct()*3),Ee=ct()*6.3,Ce=mn(ct,["#8fbf6a","#a3c874","#7fb068"]);if(!(!yt(xe)||xt===(ht%2?1:-1)))for(let Be=0;Be<ke;Be++){let Gt=Ee+Be*2.2,Ie=Be?.45+ct()*.4:0;ae(ct()<.22?"bru":"her",Ye+Math.cos(Gt)*Ie,xe+Math.sin(Gt)*Ie,(Vt?.34:.42)+ct()*.26,Ee+Be,0,Ce,-.04,1.15)}}}let Xe={t1:B,t2:B,pin:B,bui:B,her:F,bru:F,k1:H,kp:H,lan:H,lanL:B,col:U,fle:H,cha:H};for(let ht of Object.keys(de))ht==="hal"?ti(yn,Pt,de.hal,L,!1,!0):ht==="sol"?ti(St.flaq,lt,de.sol,L,!1,!0):ti(St[ht],ht==="lum"?be:Xe[ht]||U,de[ht],L,!["her","lum","fle","gal"].includes(ht),!1,!["t1","t2","bui"].includes(ht));let Ae=P+en*.5+8;if(Hi(Ue(Ae)+7,Ae)>9){let ht=C%2?-1:1,K=Ue(Ae)+(ht<0?-11.5:21),ct=Ci(K,Ae),yt=new Ke,bt=new _e(St.tour,H),pt=new _e(St.tourL,y),xt=[0,1,2,3].map(qt=>{let xe=new _e(St.petit,rt);return xe.scale.setScalar(.9+.25*(qt%2)),yt.add(xe),xe});pt.receiveShadow=!0;for(let qt of[e+.35,e-1.2,e+1.9]){let xe=new _e(Ft,Zt);xe.rotation.y=qt,yt.add(xe)}yt.add(pt),bt.castShadow=bt.receiveShadow=!0;let Qt=new _e(St.gros,rt),Vt=jt(new _e(new An(7,7),Ht));Qt.position.y=Vt.position.y=8.1,yt.add(bt,Qt,Vt),yt.position.set(K,ct-.25,-Ae),L.add(yt),He.push([Qt,8.1,C,xt,yt])}fr(L,C,Ln(C*977+41),P,(de.fle||[]).filter(ht=>!Mn(ht[0],-ht[2],8.5)),de),g.add(L),se.set(C,L)}let Ys=new Set([ye,yn,...Object.values(St),...Object.values(ie)]);function vc(C){let L=se.get(C);se.delete(C),g.remove(L),L.traverse(D=>{D.isInstancedMesh?D.dispose():D.isMesh&&!Ys.has(D.geometry)&&D.geometry.dispose()});for(let D=He.length;D--;)He[D][2]===C&&He.splice(D,1);for(let D=R.length;D--;)R[D].k===C&&R.splice(D,1)}let Zs="'Big Shoulders Display', Impact, sans-serif",yc="Barlow, Arial, sans-serif",Mc="'Barlow Condensed', Barlow, Arial, sans-serif",fs=[],eo=[],Zi=(C,L,D)=>{let P=document.createElement("canvas");P.width=C,P.height=L;let Z=P.getContext("2d");D(Z,C,L);let et=new Bi(P);return et.colorSpace=zn,et.anisotropy=8,et},w={},O=C=>new Promise(L=>{let D=new Image;D.crossOrigin="anonymous",D.onload=()=>L(D),D.onerror=()=>L(null),D.src=C}),J=C=>w[C]||(w[C]=t.img[C]?fetch(t.img[C].src).then(L=>{if(!L.ok)throw 0;return L.blob()}).then(L=>createImageBitmap(L)).catch(()=>O(t.img[C].src)):Promise.resolve(null)),X=(C,L,D,P,Z,et,_t,$)=>{if(D){let tt=t.img[L],gt=Math.min(1215,tt.c*1.5),at=gt*_t/et,Nt=Math.max(0,Math.min(1215-gt,tt.x-gt/2)),ut=Math.max(0,Math.min(717-at,tt.y-at*.42));$&&(C.filter="grayscale(1) brightness(.75)"),C.drawImage(D,Nt,ut,gt,Math.min(717,at),P,Z,et,_t),C.filter="none"}else C.fillStyle=$?"#3d3a45":bn.ln,C.fillRect(P,Z,et,_t),C.fillStyle=$?bn.mu:bn.tx,C.font=`900 ${et*.46}px ${Zs}`,C.textAlign="center",C.textBaseline="middle",C.fillText(L.slice(0,2).toUpperCase(),P+et/2,Z+_t/2)},q=C=>{try{return C.image.getContext("2d").getImageData(0,0,1,1),!0}catch{return!1}};function Et(C,L,D){return Zi(512,512,(P,Z)=>{P.save(),P.beginPath(),P.arc(Z/2,Z/2,Z/2,0,7),P.clip(),P.fillStyle="#1b1628",P.fillRect(0,0,Z,Z);let et=Ln(C*17+3);for(let _t=0;_t<900;_t++){P.fillStyle=`rgba(${et()<.5?"0,0,0":"190,180,230"},${et()*.06})`;let $=6+et()*34;P.beginPath(),P.ellipse(et()*Z,et()*Z,$,$*.5,et()*3,0,7),P.fill()}P.restore(),P.shadowColor=L,P.shadowBlur=26,P.lineWidth=30,P.strokeStyle=L,D&&P.setLineDash([54,38]),P.beginPath(),P.arc(Z/2,Z/2,Z/2-24,0,7),P.stroke(),P.setLineDash([]),P.shadowBlur=0,P.lineWidth=3,P.globalAlpha=.4,P.beginPath(),P.arc(Z/2,Z/2,Z/2-62,0,7),P.stroke(),P.globalAlpha=1,P.shadowBlur=22,P.fillStyle=L,P.font=`900 ${C>99?190:250}px ${Zs}`,P.textAlign="center",P.textBaseline="middle",P.fillText(C,Z/2,Z/2+12)})}let $t=Ve(Qo([[3.95,-.5],[3.85,0],[3.5,.04],[3.42,.24],[3.3,.34],[2.86,.34],[2.82,.2],[0,.2]],48),"#a9a6b8"),It=(()=>{let C=[Ve(tn(new Si(1.15,1.4,.34,4,4,2),0,.8,0),"#ffffff"),Ve(tn(new qn(.575,.575,.34,18).rotateX(Math.PI/2),0,1.5,0),"#ffffff"),Ve(tn(new Si(1.8,.3,1),0,.12,.1),"#ffffff")];return vn(C)})(),kt=M({color:"#4fb3c4",transparent:!0,opacity:1}),ee=null,ue=Zi(512,512,(C,L)=>{let D=Ln(21);C.fillStyle="#8f6b48",C.fillRect(0,0,L,L);for(let P=0;P<150;P++){let Z=P/150*L,et=3+D()*5;C.strokeStyle=D()<.55?`rgba(58,36,20,${.1+D()*.26})`:`rgba(214,172,122,${.08+D()*.2})`,C.lineWidth=1+D()*4,C.beginPath();for(let _t=-8;_t<=L+8;_t+=16){let $=Z+et*Math.sin((_t/L*2+P*.013)*6.2832)+2*Math.sin(_t/L*5*6.2832+P*.2);_t<0?C.moveTo(_t,$):C.lineTo(_t,$)}C.stroke()}for(let P=0;P<5;P++){let Z=40+D()*430,et=40+D()*430;for(let _t=5;_t>0;_t--)C.strokeStyle=`rgba(50,30,16,${.5-_t*.06})`,C.lineWidth=2.5,C.beginPath(),C.ellipse(Z,et,_t*6.5,_t*3,0,0,7),C.stroke();C.fillStyle="rgba(40,24,14,.7)",C.beginPath(),C.ellipse(Z,et,6,3,0,0,7),C.fill()}for(let P=0;P<26;P++){C.strokeStyle="rgba(34,20,12,.5)",C.lineWidth=1.4;let Z=D()*L,et=D()*L;C.beginPath(),C.moveTo(Z,et),C.lineTo(Z+30+D()*80,et+(D()-.5)*5),C.stroke()}});ue.wrapS=ue.wrapT=Os;let De={},Jt=C=>De[C]||(De[C]=A(new Fn({map:ue,vertexColors:!0,color:C}),{k:"plan"})),Re={v:C=>{C.fillRect(40,28,9,76),C.beginPath(),C.moveTo(49,30),C.lineTo(98,38),C.lineTo(80,54),C.lineTo(98,70),C.lineTo(49,72),C.fill()},d:(C,L)=>{C.beginPath(),C.arc(64,56,30,0,7),C.fill(),C.fillRect(48,74,32,24),C.fillStyle=L,C.beginPath(),C.arc(53,58,8.5,0,7),C.arc(75,58,8.5,0,7),C.fill(),C.fillRect(56,86,4,13),C.fillRect(68,86,4,13)},cap:C=>{C.fillRect(56,30,16,68),C.fillRect(30,56,68,16)},gone:C=>{C.fillRect(28,57,46,14),C.beginPath(),C.moveTo(66,34),C.lineTo(102,64),C.lineTo(66,94),C.fill()}},cn=null,dn=()=>cn||(cn=H.clone(),cn.onBeforeCompile=H.onBeforeCompile,cn.customProgramCacheKey=()=>"uni",cn.color.set("#8d8794"),cn);function sn(C,L,D){C.updateMatrixWorld(!0);let P=new k,Z=Ln(D*13+3),et=(_t,$,tt,gt,at,Nt,ut,vt=1)=>{let Ot=new _e(_t,$);return P.set(tt,gt,at),Ot.position.copy(C.worldToLocal(P)),Ot.rotation.y=ut,Ot.scale.set(Nt,Nt*vt,Nt),Ot.receiveShadow=!0,C.add(Ot),Ot};for(let _t of[-1.78,1.78]){let $=null,tt=null;for(let at=-1.6;at>-5.4;at-=.04){P.set(_t,at,0),L.localToWorld(P);let Nt=Ci(P.x,-P.z);if(!tt&&Nt<us-.04&&P.y<=us&&(tt=[P.x,us,P.z]),P.y<=Nt){$=[P.x,Nt,P.z];break}}if(!$)continue;let gt=L.scale.x;if(tt){let at=et(ie.omb,ds,tt[0],us+.035,tt[2],1,0);at.renderOrder=2,at.scale.set(gt*2.6,1,gt*2.4),at.rotation.y=Z()*6}else{et(ie.omb,le,$[0],$[1]+.05,$[2],1,0).scale.set(gt*1.5,1,gt*1.3);for(let Nt of[.5+Z()*.5,2.5+Z()*.6]){let ut=gt*.27,vt=$[0]+Math.cos(Nt)*ut,Ot=$[2]+Math.sin(Nt)*ut;et(St.her,jr(),vt,Ci(vt,-Ot)-.04,Ot,.42+Z()*.12,Nt)}}}}function Bn({art:C,coul:L,gauche:D,droite:P,ico:Z,bois_:et="#ffffff",gris:_t}){let $=new Ke,tt=new _e(St.pan,Jt(et)),gt=new _e(St.fer,H);tt.castShadow=tt.receiveShadow=!0;let at=new _e(St.toit,_t?dn():H);at.castShadow=!0,$.add(at);let Nt=new _e(new An(3.24,3.36),M({map:C}));Nt.position.set(0,.28,-.03);let ut=new _e(St.plq,Jt(et));ut.position.set(0,-1.86,.3),ut.castShadow=!0;let vt=Zi(1024,184,(Tt,ce,Te)=>{Tt.fillStyle="#17111f",Tt.beginPath(),Tt.roundRect(0,0,ce,Te,26),Tt.fill(),Tt.fillStyle=L,Tt.beginPath(),Tt.roundRect(8,8,ce-16,Te-16,20),Tt.fill(),Tt.strokeStyle="rgba(20,17,31,.55)",Tt.lineWidth=4,Tt.beginPath(),Tt.roundRect(20,20,ce-40,Te-40,14),Tt.stroke(),Tt.fillStyle="rgba(20,17,31,.8)";for(let re of[36,ce-36])Tt.beginPath(),Tt.arc(re,Te/2,8,0,7),Tt.fill();Tt.fillStyle=bn.bg,Tt.textBaseline="middle";let ae=P?146:164,ne=()=>Tt.font=`700 ${ae}px ${Mc}`,We=P?D+"   "+P:D;for(ne();ae>70&&Tt.measureText(We).width>ce-132;)ae-=2,ne();P?(Tt.textAlign="left",Tt.fillText(D,66,Te/2+6),Tt.textAlign="right",Tt.fillText(P,ce-66,Te/2+6)):(Tt.textAlign="center",Tt.fillText(D,ce/2,Te/2+6))}),Ot=new _e(new An(4.2,.755),M({map:vt,transparent:!0}));if(Ot.position.set(0,-1.86,.395),$.add(tt,gt,Nt,ut,Ot),Z){let Tt=new _e(St.med,H),ce=Zi(128,128,de=>{de.fillStyle=L,de.beginPath(),de.arc(64,64,63,0,7),de.fill(),de.fillStyle=bn.bg,Re[Z](de,L)}),Te=new _e(new zs(.41,32),M({map:ce,transparent:!0}));Tt.position.set(0,2.62,.5),Te.position.set(0,2.62,.61),Tt.castShadow=!0,$.add(Tt,Te)}return{q:$,zones:[tt,Nt,ut,Ot]}}let Xt=(C,L,D,{gris:P,ko:Z}={})=>{let et=$=>Zi(640,664,(tt,gt,at)=>{if(X(tt,C,$,0,0,gt,at,P),Z){tt.strokeStyle="rgba(12,9,18,.8)",tt.lineWidth=5;for(let Nt of[[[470,0],[430,90],[486,170],[440,250],[476,330]],[[430,90],[360,130],[330,120]],[[440,250],[540,300],[640,290]]])tt.beginPath(),Nt.forEach(([ut,vt],Ot)=>Ot?tt.lineTo(ut,vt):tt.moveTo(ut,vt)),tt.stroke();tt.save(),tt.translate(gt/2,at*.7),tt.rotate(-.13),tt.fillStyle="rgba(12,9,18,.55)",tt.fillRect(-400,-62,800,136),tt.fillStyle=bn.mu,tt.fillRect(-400,-66,800,124),tt.fillStyle=bn.bg,tt.font=`900 128px ${Zs}`,tt.textAlign="center",tt.textBaseline="middle",tt.fillText("K.O.",0,4),tt.restore()}Vn(tt,gt,at,D)}),_t=et(L);return q(_t)?_t:et(null)},Vn=(C,L,D,P)=>{for(let[Z,et,_t,$,tt]of[[0,0,0,70,.6],[0,0,46,0,.45],[L,0,L-46,0,.45],[0,D,0,D-56,.45]]){let gt=C.createLinearGradient(Z,et,_t,$);gt.addColorStop(0,`rgba(12,9,18,${tt})`),gt.addColorStop(1,"rgba(12,9,18,0)"),C.fillStyle=gt,C.fillRect(0,0,L,D)}C.strokeStyle=P,C.lineWidth=9,C.strokeRect(15,15,L-30,D-30)},qe={},Is=C=>qe[C]||(qe[C]=(()=>{let L=H.clone();return L.vertexColors=!1,L.color=new oe(C),L.onBeforeCompile=H.onBeforeCompile,L.customProgramCacheKey=()=>"bois",L})());async function Hn(C){let L=t.games[C],D=C*en+6,P=new Ke,Z=Math.atan(tu(D));P.position.set(Ue(D),.12,-D),P.rotation.y=-Z,g.add(P),fs[C]=P,P.userData={i:C,s:D};let et=L&&L.r==="d",_t=L?et?bn.de:bn.vi:C===t.games.length?bn.ac:bn.mu,$=new _e($t,H);$.castShadow=!0,$.receiveShadow=!0,P.add($);let tt=re=>{let Xe=new _e(new zs(2.78,48),M({map:re,transparent:!0,polygonOffset:!0,polygonOffsetFactor:-2}));return Xe.rotation.order="YXZ",Xe.rotation.set(-Math.PI/2,e+Z,0),Xe.position.y=.215,Xe};P.userData.off=tt(Et(C+1,_t,!L)),P.userData.on=tt(Et(C+1,bn.ac,!L)),P.userData.on.visible=!1,P.add(P.userData.off,P.userData.on),eo.push($,P.userData.off,P.userData.on);let gt=et,at=C%2?1:-1,Nt=e+Z,ut=1+Math.cos(Nt),vt=-Math.sin(Nt),Ot=Math.hypot(ut,vt),Tt=ut/Ot,ce=vt/Ot,Te=L?await J(L.c):null,de=L?et?bn.de:bn.vi:bn.ac,ae=L?Xt(L.c,Te,de,{gris:et,ko:et}):Zi(640,664,(re,Xe,Ae)=>{re.fillStyle="#1b1628",re.fillRect(0,0,Xe,Ae);let ht=Ln(4);for(let K=0;K<60;K++)re.fillStyle=`rgba(120,96,190,${ht()*.1})`,re.beginPath(),re.arc(ht()*Xe,ht()*Ae,30+ht()*90,0,7),re.fill();Vn(re,Xe,Ae,"rgba(0,0,0,0)"),re.strokeStyle=bn.ac,re.lineWidth=13,re.setLineDash([46,30]),re.strokeRect(34,34,Xe-68,Ae-68),re.setLineDash([]),re.fillStyle=bn.ac,re.textAlign="center",re.textBaseline="middle",re.font=`900 470px ${Zs}`,re.fillText("?",Xe/2,Ae/2+22)}),{q:ne,zones:We}=Bn({art:ae,coul:de,gauche:L?L.c:t.next,droite:L&&L.k,ico:L?L.r:null,bois_:et?"#8d8894":"#ffffff",gris:et});if(ne.rotation.order="YXZ",ne.position.set(at*8*Tt,et?2.8:2.95,at*8*ce),ne.rotation.set(-r-(et?.08:0),e+Z,et?at*.11:0),ne.scale.setScalar(1.22),P.add(ne),sn(P,ne,C*2),eo.push(...We),L&&L.e){let[re,Xe]=L.e;if(re!=="dead"){let Ae=await J(Xe),ht=re==="cap",{q:K}=Bn({art:Xt(Xe,Ae,ht?bn.su:bn.mu,{gris:!ht}),coul:ht?bn.su:bn.tx,gauche:ht?"+ "+Xe:Xe+" barr\xE9",ico:re,bois_:ht?"#ffffff":"#a39c9c"});K.rotation.order="YXZ",K.position.set(-at*7.3*Tt,2.55,-at*7.3*ce),K.rotation.set(-r,e+Z,ht?0:-at*.1),K.scale.setScalar(1),P.add(K),sn(P,K,C*2+1)}else{let Ae=new _e(It,U);Ae.castShadow=!0,Ae.position.set(-at*6*Tt,0,-at*6*ce),Ae.rotation.order="YXZ",Ae.rotation.set(-.3,e+Z,at*.08),Ae.scale.setScalar(1.6),P.add(Ae)}}mr=!0,Ls()}let ps=[],mi=new Vr(new hn,A(new sr({map:V,color:"#FFF2B0",size:.7,transparent:!0,opacity:.75,depthWrite:!1,blending:Zr,toneMapped:!1}),{k:"pt",plat:1}));{let C=Ln(5);for(let L=0;L<230;L++)ps.push([C()*96,1+C()*6,C()*96]);mi.geometry.setAttribute("position",new Kt(new Float32Array(690),3)),mi.frustumCulled=!1,g.add(mi)}let $i=[],Oe=new Vr(new hn,A(new sr({map:j,size:.46,transparent:!0,opacity:.95,depthWrite:!1,toneMapped:!1}),{k:"pt",plat:1}));{let C=Ln(8);for(let L=0;L<120;L++)$i.push([C()*96,C()*9,C()*96,.35+C()*.5]);Oe.geometry.setAttribute("position",new Kt(new Float32Array(360),3)),Oe.frustumCulled=!1,g.add(Oe)}let rn=new Ke,Zn=new _e(ye,rt),Qe=new Ke,Rn=new _e(new qn(1.5,1.5,.34,32).rotateX(Math.PI/2),M({color:bn.ac})),$n=new _e(new zs(1.28,40),M({color:bn.sf}));$n.position.z=.19,Rn.castShadow=!0,Qe.add(Rn,$n),Zn.scale.set(.9,1.4,.9),Qe.scale.setScalar(1.25),rn.add(Zn,Qe),Qe.rotation.order="YXZ",Qe.rotation.set(-r,e,0),g.add(rn);let pr={},Uf=C=>{let L=t.games[C];if(Qe.visible=!!L,Zn.visible=!L,!L)return;let D=L.c;pr[D]||(pr[D]=J(D).then(P=>{let Z=_t=>Zi(256,256,($,tt)=>X($,D,_t,0,0,tt,tt)),et=Z(P);return q(et)?et:Z(null)})),pr[D].then(P=>{t.games[no]&&t.games[no].c===D&&($n.material.map=P,$n.material.color.set("#fff"),$n.material.needsUpdate=!0,mr=!0,Ls())})},In=o,gi=0,gn=Math.min(o,t.start)*en,ei=gn,no=-1,ia=0,su=0,ru=!0,mr=!0,io=!1,Ps=1,Ki=1,_n=0,sa=1,ou=1e9,au=0,gr=C=>C*en+6+10.5;gi=gr(In);let Sc=()=>{let C=i.getBoundingClientRect();Ps=i.clientWidth||C.width||1,Ki=i.clientHeight||C.height||1,d.setSize(Ps,Ki,!1),sa=1,x.aspect=Ps/Ki,t.shift?x.setViewOffset(Ps,Ki,t.shift*Ps,(t.lift||0)*Ki,Ps,Ki):t.lift&&x.setViewOffset(Ps,Ki,0,t.lift*Ki,Ps,Ki),x.updateProjectionMatrix(),mr=!0};function bc(tout_){let C=gn+6+(t.ahead??2.5),L=Ue(C)*.7+Ue(gn+6)*.3;x.position.set(L+l*s,c*s,-C+h*s),x.lookAt(L,0,-C);let D=Math.max(-1,Math.floor((gn-44)/Ai)),P=Math.floor((gn+(t.view||66))/Ai);let file_=[];for(let $=D;$<=P;$++)se.has($)||file_.push([Math.abs(($+.5)*Ai-gn-11),()=>na($)]);for(let $ of[...se.keys()])($<D||$>P)&&vc($);let Z=Math.max(0,Math.floor((gn-44)/en)),et=Math.floor((gn+(t.view||66))/en);for(let $=Z;$<=Math.min(et,o);$++)fs[$]||file_.push([Math.abs($*en-gn),()=>{fs[$]=new Ke,Hn($)}]);file_.sort(($,tt)=>$[0]-tt[0]);let fin=performance.now()+(tout_?1/0:5);for(let[,$]of file_){$();if(performance.now()>fin){mr=!0;break}}f.position.set(Ue(gn+8)-34,52,-gn-8+18),f.target.position.set(Ue(gn+8),0,-gn-8),(Math.abs(gn-ou)>.02||au!==fs.length+se.size||sa)&&(ou=gn,au=fs.length+se.size,sa=0,d.shadowMap.needsUpdate=!0);let _t=Math.max(0,Math.round(gn/en));_t!==no&&(no=_t,Uf(_t),t.onstep&&t.onstep(_t));for(let $ of fs)if($&&$.userData.on){$.visible=$.userData.s<gi+4;let tt=$.userData.i===no;$.userData.on.visible=tt,$.userData.off.visible=!tt}}function lu(C){if(ia=0,io)return;if(vu&&!mr&&!cu&&Math.abs(ei-gn)<=.01&&C-su<10){Ls();return}let L=Math.min(.2,(C-su)/1e3||.016);su=C;let D=Math.abs(ei-gn)>.01;D&&(gn=p.matches?ei:gn+(ei-gn)*(1-Math.exp(-L*(t.speed||3.4))),Math.abs(ei-gn)<.01&&(gn=ei));let P=gr(In),Z=Math.abs(P-gi)>.02;Z&&(gi=p.matches?P:gi+(P-gi)*(1-Math.exp(-L*1.7))),gi=Math.max(gi,Math.min(P,gn+15)),v.uF.value=gi,cu=Z,p.matches||(_n+=L),v.uT.value=_n,bc(p.matches||Math.abs(gn-ici)>9),ici=gn,D&&!p.matches&&Ff(L);let et=gn+11.2,_t=p.matches?0:Math.sin(_n*2.2)*.14;rn.position.set(Ue(et),2.1+_t,-et),Zn.rotation.y=_n*1.6,m.position.set(Ue(et),2.8,-et);let $=mi.geometry.attributes.position,tt=Ue(gn+8)-48,gt=-gn-8-48,at=(vt,Ot)=>Ot+((vt-Ot)%96+96)%96;for(let vt=0;vt<$.count;vt++)$.setXYZ(vt,at(ps[vt][0],tt)+Math.sin(_n*.4+vt)*1.2,ps[vt][1]+Math.sin(_n*.6+vt*2.1)*.5,at(ps[vt][2],gt)+Math.cos(_n*.33+vt*1.7)*1.2);$.needsUpdate=!0;let Nt=Oe.geometry.attributes.position;for(let vt=0;vt<Nt.count;vt++){let Ot=$i[vt];Nt.setXYZ(vt,at(Ot[0]+_n*.55,tt)+Math.sin(_n*.9+vt)*.6,9-(9-Ot[1]+_n*Ot[3])%9,at(Ot[2]+_n*.2,gt)+Math.cos(_n*.7+vt*1.3)*.6)}Nt.needsUpdate=!0;let ut=Math.min(.12,Math.max(0,_n-to));to=_n;for(let vt of R)vt.f(_n,ut);for(let[vt,Ot,Tt,ce]of He)vt.rotation.y=_n*.6+Tt,vt.position.y=Ot+Math.sin(_n*1.5+Tt)*.15,ce.forEach((Te,de)=>{let ae=-_n*.8+de*1.5708+Tt;Te.position.set(Math.cos(ae)*1.45,Ot+.1+Math.sin(_n*1.3+de*1.9)*.35,Math.sin(ae)*1.45),Te.rotation.set(.3,_n+de,.2)});d.render(g,x),mr=!1,vu||(vu=!0,t.onready&&t.onready()),Ls()}let vu=!1,ici=gn,cu=!1,wc=0,Ac=0,so=0,Ff=C=>{if(Ac+=C,++wc>=24){let L=Ac/wc;wc=Ac=0,L>.034&&so<4&&(so++,so===1?u=Math.min(u,1.2):so===2?u=1:so===3?(f.shadow.mapSize.set(1024,1024),f.shadow.map&&(f.shadow.map.dispose(),f.shadow.map=null)):u=.75,d.setPixelRatio(u),Sc())}},hv=(t.keep,0),Tc=performance.now()+3e4,Ec=!1,Ls=()=>{Ec&&!ia&&!io&&ru&&!document.hidden&&(!p.matches&&performance.now()<Tc||mr||cu||Math.abs(ei-gn)>.01)&&!t.keep&&(ia=requestAnimationFrame(lu))},ms=()=>{mr=!0,Tc=performance.now()+45e3,Ls()},hu=()=>{Tc=performance.now()+45e3,Ls()};i.addEventListener("pointermove",hu),i.addEventListener("pointerenter",hu);let uu=new ResizeObserver(()=>{Sc(),Ls()});uu.observe(i);let du=new IntersectionObserver(C=>{ru=C[C.length-1].isIntersecting,Ls()});du.observe(i),document.addEventListener("visibilitychange",ms),p.addEventListener("change",ms);let fu=Math.hypot(Math.sin(e),Math.cos(e)*c),Of=Math.sin(e)/fu,Bf=Math.cos(e)*c/fu,Ii=null,pu=new Bo,mu=new fe,zf=C=>{C.button||(Ii={x:C.clientX,y:C.clientY,s:ei,m:!1})},gu=C=>{if(!Ii)return;let L=C.pointerType==="touch"?Ii.x-C.clientX:(Ii.x-C.clientX)*Of+(C.clientY-Ii.y)*Bf;!Ii.m&&Math.abs(L)<6||(Ii.m=!0,t.ongrab&&t.ongrab(),ei=Math.min(In*en+5,Math.max(0,Ii.s+L*2*s*Math.tan(x.fov*Math.PI/360)/Ki*(C.pointerType==="touch"?1.6:1.1))),ms())},ra=C=>{if(!Ii)return;let L=Ii;if(Ii=null,L.m){ei=Math.min(In,Math.max(0,Math.round(ei/en)))*en,ms();return}if(C.type!=="pointerup")return;let D=i.getBoundingClientRect();mu.set((C.clientX-D.left)/D.width*2-1,1-(C.clientY-D.top)/D.height*2),pu.setFromCamera(mu,x);let P=pu.intersectObjects(eo,!1)[0];if(P){let Z=P.object;for(;Z&&Z.userData.s===void 0;)Z=Z.parent;Z&&Z.userData.i<=In&&(t.ongrab&&t.ongrab(),ei=Z.userData.i*en,ms())}};i.addEventListener("pointerdown",zf),window.addEventListener("pointermove",gu),window.addEventListener("pointerup",ra),window.addEventListener("pointercancel",ra),Sc();let kf=async()=>{let C=Math.max(-1,Math.floor((gn-44)/Ai)),L=Math.floor((gn+(t.view||66))/Ai),D=Math.floor((gn+(t.view||66))/en);for(let P=C;P<=L;P++){if(await pause(),io)return;se.has(P)||na(P)}for(let P=Math.max(0,Math.floor((gn-44)/en));P<=Math.min(D,o);P++){if(await pause(),io)return;fs[P]||(fs[P]=new Ke,Hn(P))}if(await pause(),io)return;let P=new Ke;for(let Z of[!1,!0])P.add(Bn({art:V,coul:bn.vi,gauche:"",ico:"v",bois_:Z?"#8d8894":"#ffffff",gris:Z}).q);g.add(P);let et=ombres(d,g,x);g.remove(P),await et;if(io)return;bc(!0),await doux(d,g,x,()=>io);if(io)return;sa=1,Ec=!0,bc(!0),Ls()};return Promise.all([Q(),document.fonts&&document.fonts.load?Promise.race([Promise.all([document.fonts.load("900 40px 'Big Shoulders Display'"),document.fonts.load("700 20px Barlow"),document.fonts.load("700 40px 'Barlow Condensed'")]),new Promise(C=>setTimeout(C,5e3))]):0]).then(kf).catch(()=>{}),{go(C){ei=Math.min(In,Math.max(0,C))*en,ms()},jump(C){ei=gn=Math.min(In,Math.max(0,C))*en,ms()},fog(C,L){In=Math.min(o,Math.max(0,C)),L&&(gi=gr(In)),ms()},async film(C,L,D,P,Z,et=1,_t=0){let $=[];g.traverse(ut=>{ut.isMesh&&ut.geometry===ie[C]&&ut.visible&&$.push(ut)}),$.sort((ut,vt)=>ut.getWorldPosition(new k).distanceTo(rn.position)-vt.getWorldPosition(new k).distanceTo(rn.position));let tt=$[L].getWorldPosition(new k),gt=[];x.clearViewOffset();let at=Math.atan2(l,h)+_t,Nt=Math.hypot(l,h);x.position.set(tt.x+Math.sin(at)*Nt*Z,tt.y+et+c*Z*.62,tt.z+Math.cos(at)*Nt*Z),x.near=.5,x.lookAt(tt.x,tt.y+et,tt.z),x.updateProjectionMatrix();for(let ut=0;ut<P;ut++){for(let vt=0;vt<4;vt++){_n+=D/4;for(let Ot of R)Ot.f(_n,D/4)}g.updateMatrixWorld(!0),v.uT&&(v.uT.value=_n),d.render(g,x),gt.push(d.domElement.toDataURL("image/jpeg",.85))}return gt},suivi(C,L=60){let D={};for(let _t of C){let $=[];g.traverse(tt=>{tt.isMesh&&!tt.isInstancedMesh&&tt.geometry===ie[_t]&&$.push(tt)}),D[_t]=$.slice(0,2).map(tt=>({q:tt,p:null,h:null,v:null,mv:0,ma:0,mh:0}))}let P=new k,Z=new k,et=new ii;for(let _t=0;_t<L*60;_t++){_n+=1/60;for(let $ of R)$.f(_n,1/60);g.updateMatrixWorld(!0);for(let $ in D)for(let tt of D[$]){tt.q.getWorldPosition(Z),tt.q.getWorldQuaternion(et),P.set(0,0,1).applyQuaternion(et);let gt=Math.atan2(P.x,P.z);if(tt.p){let at=Z.clone().sub(tt.p).multiplyScalar(60);tt.mv=Math.max(tt.mv,at.length()),tt.v&&(tt.ma=Math.max(tt.ma,at.clone().sub(tt.v).length())),tt.mh=Math.max(tt.mh,Math.abs(pi(0,gt-tt.h,1))*60),tt.v=at}tt.p=Z.clone(),tt.h=gt}}return JSON.stringify(Object.fromEntries(Object.entries(D).map(([_t,$])=>[_t,$.map(tt=>[tt.mv,tt.ma,tt.mh].map(gt=>+gt.toFixed(2)))])))},async pres(C,L,D,P){await this.shot(C,14,3+D*2.7);let Z=[];g.traverse(tt=>{if(tt.isMesh&&(tt.geometry===ie[L]||tt.geometry===St[L])&&tt.visible)if(tt.isInstancedMesh)for(let gt=0;gt<tt.count;gt++)tt.getMatrixAt(gt,ln),Z.push(new k().setFromMatrixPosition(ln));else Z.push(tt.getWorldPosition(new k))});let et=Z.sort((tt,gt)=>tt.distanceTo(x.position)-gt.distanceTo(x.position))[Math.floor(D)%Math.max(1,Z.length)];if(!et)return;let _t=x.position.clone();x.clearViewOffset();let $=L==="tour"?4.5:L==="lan"?3:.8;x.position.set(et.x+l*P+.3*P,et.y+$+c*P*.62,et.z+h*P),x.near=.5,x.lookAt(et.x,et.y+$,et.z),x.updateProjectionMatrix(),d.render(g,x)},async shot(C,L,D=3){for(In=L,gi=gr(L),ei=gn=C*en,_n=D,v.uF.value=gi,v.uT.value=_n;!Ec;)await new Promise(P=>setTimeout(P,50));bc(!0),await new Promise(P=>setTimeout(P,1500)),sa=1,lu(performance.now())},get step(){return Math.round(ei/en)},ready:()=>fs.filter(C=>C&&C.userData.on).length,destroy(){io=!0,cancelAnimationFrame(ia),uu.disconnect(),du.disconnect(),document.removeEventListener("visibilitychange",ms),window.removeEventListener("pointermove",gu),window.removeEventListener("pointerup",ra),window.removeEventListener("pointercancel",ra);for(let C of[...se.keys()])vc(C);for(let C of formes.pret.fixes)C.dispose();formes.pret.bruit.dispose(),d.dispose(),d.forceContextLoss&&d.forceContextLoss()}}}return np(cv);})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
export default NuzRoute
