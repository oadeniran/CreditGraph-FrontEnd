// A projected wireframe torus, drawn locally so the hero works without network access.
export default function NetworkArt() {
 const project=(u,v)=>{
   const r=1.55+0.57*Math.cos(v);
   const x=r*Math.cos(u), y=r*Math.sin(u), z=0.57*Math.sin(v);
   const a=0.48, b=-0.32;
   const yy=y*Math.cos(a)-z*Math.sin(a), zz=y*Math.sin(a)+z*Math.cos(a);
   const xx=x*Math.cos(b)-yy*Math.sin(b), y2=x*Math.sin(b)+yy*Math.cos(b);
   const k=125/(1-zz*0.07);
   return [310+xx*k,270+y2*k*0.82];
 };
 const line=(points)=>points.map(([x,y],i)=>(i?"L":"M")+x.toFixed(1)+" "+y.toFixed(1)).join(" ")+" Z";
 const rings=Array.from({length:54},(_,i)=>line(Array.from({length:72},(_,j)=>project(i*Math.PI*2/54,j*Math.PI*2/72))));
 const rails=Array.from({length:22},(_,i)=>line(Array.from({length:120},(_,j)=>project(j*Math.PI*2/120,i*Math.PI*2/22))));
 return <svg className="network-art" viewBox="0 0 620 540" role="img" aria-label="Abstract three-dimensional credit network">
   <defs><linearGradient id="mesh" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#3267bd"/><stop offset=".48" stopColor="#5289d8"/><stop offset="1" stopColor="#779ae0"/></linearGradient><radialGradient id="glow"><stop stopColor="#9bbdf6" stopOpacity=".24"/><stop offset="1" stopColor="#baf6eb" stopOpacity="0"/></radialGradient></defs>
   <ellipse cx="310" cy="280" rx="300" ry="240" fill="url(#glow)"/>
   <g fill="none" stroke="url(#mesh)" strokeWidth="1.05" opacity=".86">{rings.map((d,i)=><path key={"r"+i} d={d}/>)}{rails.map((d,i)=><path key={"l"+i} d={d}/>)}</g>
   {[[106,188],[490,340],[321,83]].map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r="9" fill="#f7fbff" stroke="#4c77cb"/><circle cx={x} cy={y} r="3" fill="#3267bd"/></g>)}
 </svg>;
}
