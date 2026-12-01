const L=[16,17,16,16,18,16,16,17,18,17];
const par=L.map(x=>x-2);
function score(ds){let s=0;for(let i=0;i<10;i++){s+=200+800*Math.min(1,par[i]/ds[i])**2;}return Math.round(100*s);}
const combos=[
[16,17,16,15,17,16,16,17,17,17],
[15,17,16,16,17,16,16,17,17,17],
[16,17,15,16,17,16,16,17,17,17],
[16,17,16,16,17,15,16,17,17,17],
[16,17,16,16,17,16,15,17,17,17],
];
for(const c of combos)console.log(c.join(','),score(c));
console.log('par',par.join(','));
console.log('all-at-L',score(L));
