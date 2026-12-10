// Geist-style 10-step scales generated in OKLCH, written out as hex.
const STEPS=[100,200,300,400,500,600,700,800,900,1000];
const lin=c=>c<=0.0031308?12.92*c:1.055*c**(1/2.4)-0.055;
const toLin=c=>{c/=255;return c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4};
function oklchToRgb(L,C,H){const h=H*Math.PI/180,a=C*Math.cos(h),b=C*Math.sin(h);
 const l=(L+0.3963377774*a+0.2158037573*b)**3,m=(L-0.1055613458*a-0.0638541728*b)**3,s=(L-0.0894841775*a-1.291485548*b)**3;
 return [4.0767416621*l-3.3077115913*m+0.2309699292*s,-1.2684380046*l+2.6097574011*m-0.3413193965*s,-0.0041960863*l-0.7034186147*m+1.707614701*s];}
function hex(L,C,H){let c=C,rgb;for(;;){rgb=oklchToRgb(L,c,H);if(rgb.every(v=>v>=-1e-4&&v<=1+1e-4)||c<=0)break;c-=0.002}
 return '#'+rgb.map(v=>Math.round(Math.min(1,Math.max(0,lin(Math.min(1,Math.max(0,v)))))*255).toString(16).padStart(2,'0')).join('')}
function lum(h){const n=parseInt(h.slice(1),16);return 0.2126*toLin(n>>16)+0.7152*toLin(n>>8&255)+0.0722*toLin(n&255)}
const contrast=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)};
// Lightness per step; 700/800 come from the hue's solid.
const Ls={light:[.975,.962,.94,.91,.85,.74,null,null,.5,.27],dark:[.215,.245,.285,.315,.37,.6,null,null,.76,.965]};
// Chroma as a fraction of the hue's solid chroma.
const Cs={light:[.07,.1,.16,.25,.4,.62,1,1,.85,.45],dark:[.13,.17,.24,.29,.36,.75,1,1,.62,.12]};
const HUES={gray:[.62,.012,264],ruby:[.46,.179,26.3],pink:[.525,.199,4],orange:[.68,.19,45],amber:[.82,.17,76],yellow:[.88,.17,98],
 red:[.6,.205,33],lime:[.8,.19,128],green:[.62,.17,148],teal:[.64,.12,182],cyan:[.7,.13,215],blue:[.576,.25,258],indigo:[.52,.22,276],violet:[.55,.24,293],purple:[.56,.23,318]};
const PINS={ruby:{700:'#a50f18',800:'#8a0c14'}};
const out={light:{},dark:{}},meta={};
for(const [name,[sL,sC,H]] of Object.entries(HUES)){
 for(const mode of ['light','dark']) STEPS.forEach((s,i)=>{
  let L=Ls[mode][i];const C=sC*Cs[mode][i];
  if(s===700)L=sL; if(s===800)L=sL-(sL>0.75?0.04:0.06);
  if(name==='gray'){ // portfolio neutrals: cool gray in light, near-neutral in dark
   const gc=mode==='light'?[.003,.004,.006,.008,.01,.012,.012,.014,.02,.032][i]:[.003,.003,.004,.004,.005,.007,.008,.008,.008,.004][i];
   // Dark fills ride up with the lifted ground so the layer steps keep their size; secondary text
   // sits closer to the softened primary text.
   if(mode==='dark'&&s<=500)L+=.023; if(mode==='dark'&&s===900)L=.74;
   out[mode][`--${name}-${s}`]=hex(L,gc,mode==='light'?264:255);return;}
  out[mode][`--${name}-${s}`]=PINS[name]?.[s]??hex(L,C,H);
 });
 const solid=out.light[`--${name}-700`];
 meta[name]={onSolid:contrast(solid,'#ffffff')>=contrast(solid,'#111111')?'#ffffff':'#111111'};
}
// Primary text is a soft deep gray in light and an off-white in dark, so text never glares.
out.light['--gray-1000']='#23272f';
out.dark['--gray-1000']='#d6d8dc';
Object.assign(out.light,{'--bg-100':'#ffffff','--bg-200':'#fafafb','--ruby-bright':'#dc1826','--ruby-deep':'#760810'});
Object.assign(out.dark,{'--bg-100':'#191a1b','--bg-200':'#141516','--ruby-bright':'#dc1826','--ruby-deep':'#760810'});
for(const n in meta){out.light[`--${n}-on`]=meta[n].onSolid;out.dark[`--${n}-on`]=meta[n].onSolid}
const block=o=>Object.entries(o).map(([k,v])=>`  ${k}: ${v};`).join('\n');
require('fs').writeFileSync(__dirname+'/palette.light.css',block(out.light));
require('fs').writeFileSync(__dirname+'/palette.dark.css',block(out.dark));
require('fs').writeFileSync(__dirname+'/palette.json',JSON.stringify({hues:Object.keys(HUES),light:out.light,dark:out.dark},null,1));
// Report contrast for text steps.
for(const n of Object.keys(HUES)){const L=out.light,D=out.dark;
 console.log(n.padEnd(7),STEPS.map(s=>L[`--${n}-${s}`]).join(' '),'| t900 L',contrast(L[`--${n}-900`],'#ffffff').toFixed(1),'D',contrast(D[`--${n}-900`],'#191a1b').toFixed(1),'on',meta[n].onSolid,contrast(L[`--${n}-700`],meta[n].onSolid).toFixed(1));}
