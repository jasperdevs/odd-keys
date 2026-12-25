// Makes public/assets/sounds/band from the 28 downloaded files: node scripts/band.mjs <folder with drums/ and bass/> <out>. Needs ffmpeg.
import {execFileSync as X} from 'node:child_process'; import {readdirSync as L,mkdirSync as M,statSync} from 'node:fs';
const [,,raw,out]=process.argv; M(out,{recursive:true}); const R=44100;
const load=f=>{const b=X('ffmpeg',['-v','error','-i',f,'-ac','1','-ar',R,'-f','f32le','-'],{maxBuffer:1e9});return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
const long={kick:.6,hat:.3,snare:.55,stick:.4,bass:2.4}; let total=0;
for(const dir of ['drums','bass']) for(const f of L(`${raw}/${dir}`)){
 const x=load(`${raw}/${dir}/${f}`); let peak=0; for(const v of x)peak=Math.max(peak,Math.abs(v));
 let on=x.findIndex(v=>Math.abs(v)>peak*.05); const from=Math.max(0,on-Math.round(R*.002));
 const kind=dir==='bass'?'bass':/kick/.test(f)?'kick':/hh/.test(f)?'hat':/cross/.test(f)?'stick':'snare';
 const n=/_vl(\d+)(?:_rr(\d))?/.exec(f); const midi={c2:36,eb2:39,gb2:42,a2:45}[f.split('_')[0]];
 const name=kind==='bass'?`bass-${midi}-${n[2]}`:kind==='hat'?`hat-${n[1]==='2'?+n[2]:+n[2]+4}`:kind==='kick'?`kick-${n[2]}`:kind==='snare'?`snare-${n[1]-11}`:`stick-${n[1]-5}`;
 let pitch=''; if(kind==='bass'){ // autocorrelation 0.3-0.8 s
  const a=from+R*.3,N=R*.4; let best=0,at=0; const c=lag=>{let s=0,e=0,g=0;for(let i=0;i<N;i+=2){const p=x[a+i],q=x[a+i+lag];s+=p*q;e+=p*p;g+=q*q}return s/Math.sqrt(e*g)}; const cs=[]; for(let lag=200;lag<1800;lag++)cs[lag]=c(lag); const top=Math.max(...cs.filter(v=>v!==undefined)); for(let lag=201;lag<1799;lag++)if(cs[lag]>top*.96&&cs[lag]>=cs[lag-1]&&cs[lag]>=cs[lag+1]){at=lag;break}
  const [p,q,r]=[cs[at-1],cs[at],cs[at+1]],t=at+(p-r)/(2*(p-2*q+r)); pitch=(69+12*Math.log2(R/t/440)).toFixed(2)}
 const len=long[kind],gain=.7/peak;
 X('ffmpeg',['-v','error','-y','-i',`${raw}/${dir}/${f}`,'-af',`aresample=${R},atrim=start=${from/R}:duration=${len},asetpts=PTS-STARTPTS,volume=${gain},afade=t=in:d=0.001,afade=t=out:st=${len*.6}:d=${len*.4}`,'-ac','1','-map_metadata','-1','-c:a','libmp3lame','-q:a','3',`${out}/${name}.mp3`]);
 const size=statSync(`${out}/${name}.mp3`).size; total+=size; console.log(name.padEnd(12),`start ${(from/R*1000).toFixed(0)} ms`,`peak ${peak.toFixed(3)}`,`${size} B`,pitch);
}
console.log('total',total);
