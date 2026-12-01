const L=[16,17,16,16,18,16,16,17,18,17];
const par=L.map(x=>x-2);
const pts=(i,d)=>200+800*Math.min(1,par[i]/d)**2;
const lo=8432.695, hi=8432.705;
let found=0, with18=0;
const pick=[];
function rec(i,sum){
  if(sum>hi+1e-9) return;
  if(i===10){
    if(sum>=lo-1e-9 && sum<=hi+1e-9){found++; if(pick[7]===18){with18++; if(with18<=5)console.log('i008=18',JSON.stringify([...pick]));} if(found<=8)console.log(JSON.stringify([...pick]));}
    return;
  }
  // remaining max
  for(let d=8; d<=L[i]; d++){
    const p=pts(i,d);
    pick[i]=d;
    rec(i+1,sum+p);
  }
}
rec(0,0);
console.log('found',found,'with i008=18',with18);
