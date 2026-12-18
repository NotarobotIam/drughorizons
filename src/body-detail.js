// One Loop subdivision step: 4 child triangles per face, with smooth edge/vertex positions.
export function subdivideBody(positions,indices){
 const count=positions.length/3,neighbors=Array.from({length:count},()=>new Set()),edges=new Map();
 const add=(a,b,opposite)=>{neighbors[a].add(b);neighbors[b].add(a);const lo=Math.min(a,b),hi=Math.max(a,b),key=lo+':'+hi;let e=edges.get(key);if(!e){e={a:lo,b:hi,opposites:[],index:count+edges.size};edges.set(key,e)}e.opposites.push(opposite);return e.index};
 for(let i=0;i<indices.length;i+=3){const [a,b,c]=indices.slice(i,i+3);add(a,b,c);add(b,c,a);add(c,a,b)}
 const out=new Float32Array((count+edges.size)*3),boundary=Array.from({length:count},()=>[]);
 for(const e of edges.values())if(e.opposites.length===1){boundary[e.a].push(e.b);boundary[e.b].push(e.a)}
 for(let i=0;i<count;i++){const ns=[...neighbors[i]],bs=boundary[i],n=ns.length,beta=n===3?3/16:3/(8*n);for(let k=0;k<3;k++)out[i*3+k]=bs.length===2?positions[i*3+k]*.75+(positions[bs[0]*3+k]+positions[bs[1]*3+k])*.125:n?positions[i*3+k]*(1-n*beta)+ns.reduce((s,j)=>s+positions[j*3+k],0)*beta:positions[i*3+k]}
 for(const e of edges.values())for(let k=0;k<3;k++)out[e.index*3+k]=e.opposites.length===2?(positions[e.a*3+k]+positions[e.b*3+k])*3/8+(positions[e.opposites[0]*3+k]+positions[e.opposites[1]*3+k])/8:(positions[e.a*3+k]+positions[e.b*3+k])/2;
 const tris=[];for(let i=0;i<indices.length;i+=3){const [a,b,c]=indices.slice(i,i+3),edge=(x,y)=>edges.get(Math.min(x,y)+':'+Math.max(x,y)).index,ab=edge(a,b),bc=edge(b,c),ca=edge(c,a);tris.push(a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca)}
 return {positions:out,indices:tris};
}
