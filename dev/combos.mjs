const L=[16,17,16,16,18,16,16,17,18,17];
const par=L.map(x=>x-2);
const target=843270;
const ranges=L.map(x=>{const a=[];for(let d=10;d<=x;d++)a.push(d);return a;});
let found=0;
const pick=[];
function rec(i,sum){
  if(i===10){const score=Math.round(100*sum); if(score===target){console.log(JSON.stringify(pick));found++; if(found>30)process.exit();} return;}
  for(const d of ranges[i]){
    const p=200+800*Math.min(1,par[i]/d)**2;
    pick[i]=d;
    rec(i+1,sum+p);
  }
}
rec(0,0);
console.log('found',found);
