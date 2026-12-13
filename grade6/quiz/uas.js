// Trial UAS: a practice paper laid out like the semester-1 final assessment: the same parts, the same
// question types in the same order, with fresh numbers and names every attempt.
// Uses the quiz page's helpers (faQ, mkOpts, Generators, ...) when the functions are called.

// English only, like the real paper.
function uq(text,opts_cor,wrongs,steps,pic){
  const q=faQ(text,text,opts_cor,wrongs,steps,steps);
  if(pic) q.math=pic;
  return q;
}
const uFrac=(n,d)=>{ const[x,y]=sfrac(n,d); return y===1?String(x):frac(x,y); };
const uMixed=(n,d)=>{ const[x,y]=sfrac(n,d); const w=Math.floor(x/y), r=x-w*y; return r?(w?w+' ':'')+frac(r,y):String(w); };
const uNames=()=>shuffA(['Rafi','Sinta','Dimas','Nadia','Bimo','Laras','Kevin','Putri']);
// first parameter set that passes the check; the last one if none does
function uTry(make,ok){ let v; for(let i=0;i<200;i++){ v=make(); if(ok(v)) return v; } return v; }
// several numbers as one option, e.g. the answers of a "list all" question
const uList=a=>a.join(', ');
function uSets(numbers,d){
  const cor=numbers.filter(n=>n%d===0), rest=numbers.filter(n=>n%d!==0);
  const wrongs=shuffA([cor.slice(1),cor.concat(rest.slice(0,1)),cor.slice(1).concat(rest.slice(0,1)),cor.slice(0,-1).concat(rest.slice(-1))])
    .filter(s=>s.length).map(s=>uList([...s].sort((a,b)=>a-b)));
  return[uList([...cor].sort((a,b)=>a-b)),wrongs];
}

const UAS_GENS={
  uas_cup:()=>{
    const step=pickA([50,100,200]), max=step*5;
    let o=`<path d="M 70 15 L 70 165 L 170 165 L 170 15" fill="#f3f8ff" stroke="${_NS}" stroke-width="2"/>`;
    for(let i=1;i<=5;i++){ const y=165-i*28; o+=`<line x1="70" y1="${y}" x2="100" y2="${y}" stroke="${_NS}" stroke-width="1.5"/>`+_txt(106,y+4,i*step+(i===5?' ml':''),11,'#1a1a2e','start'); }
    return uq('What is the <b>capacity</b> of the measuring cup?',max+' ml',[step+' ml',step*3+' ml',step*4+' ml',(max+step*3)+' ml'],
      [`Capacity = the most the cup can hold.`,`The highest mark is <b>${max} ml</b>.`],svgBox(240,180,o));
  },
  uas_dec_add:()=>{
    const[a,b]=uniqueGen('uas_dec_add',()=>[ri(210000,480000),ri(120000,390000)]);
    const f=v=>(v/1000).toFixed(3), n=uNames();
    return uq(`${n[0]} travelled ${f(a)} km and ${n[1]} travelled ${f(b)} km. What distance did they travel <b>together</b>?`,f(a+b),
      [f(a+b-6000),f(Math.abs(a-b)),f(Math.abs(a-b)-300),f(a+b+100)],[`Together means add.`,`${f(a)} + ${f(b)} = <b>${f(a+b)}</b>`]);
  },
  uas_dec_greatest:()=>{
    const rows=uTry(()=>{
      const one=()=>{ const a=ri(3200,8900), b=ri(1000,a-1500); return[a,b]; };
      return[one(),[ri(5,7)*1000,ri(1100,3900)],one(),one()];
    },r=>new Set(r.map(([a,b])=>Math.round((a-b)/100))).size===4);
    const f=v=>String(v/1000), name=([a,b])=>`${f(a)} − ${f(b)}`, sorted=[...rows].sort((x,y)=>(y[0]-y[1])-(x[0]-x[1]));
    return uq('Which of the following gives the <b>greatest</b> answer?',name(sorted[0]),sorted.slice(1).map(name),
      [...rows.map(([a,b])=>`${f(a)} − ${f(b)} = ${f(a-b)}`),`Greatest: <b>${name(sorted[0])}</b>`]);
  },
  uas_gcf:()=>{
    const[a,b]=uniqueGen('uas_gcf',()=>pickA([[18,24],[12,30],[24,36],[16,40],[20,50],[27,45],[28,42],[30,45],[32,48]]));
    const g=gcd2(a,b);
    return uq(`Find the <b>greatest common factor</b> of ${a} and ${b}.`,String(g),[1,g/2%1?g+1:g/2,a*b/g].map(String),
      [`List the factors of ${a} and of ${b}.`,`The biggest number in both lists is <b>${g}</b>.`]);
  },
  uas_money:()=>{
    const[n,cents]=uniqueGen('uas_money',()=>[ri(11,18),ri(25,79)*5]);
    const c=n*cents, m=v=>'$'+(v/100).toFixed(2);
    return uq(`${uNames()[0]} needs to buy ${n} identical pens. Each pen costs ${m(cents)}. How much money must be paid?`,m(c),
      [m(c-20),m(c+90),m(c+100),m(c-100)],[`${n} × ${m(cents)}`,`= <b>${m(c)}</b>`]);
  },
  uas_order:()=>{
    const v=uTry(()=>[pickA([[1,4,25],[1,5,20],[2,5,40],[3,10,30]]),ri(3,7)*10,ri(11,49),ri(11,49)],
      ([fr,d1,p,d2])=>new Set([fr[2],d1,p,d2]).size===4);
    const[fr,d1,p,d2]=v, n=uNames().slice(0,4);
    const shown=[frac(fr[0],fr[1]),'0.'+d1/10,p+'%','0.'+d2], val=[fr[2],d1,p,d2];
    const names=ix=>ix.map(i=>n[i]).join(', '), order=[0,1,2,3].sort((x,y)=>val[x]-val[y]);
    const swap=(a,i)=>{ const b=[...a]; [b[i],b[i+1]]=[b[i+1],b[i]]; return b; };
    return uq(`${n.join(', ')} run a relay race. They run ${shown.join(', ')} of the total distance, in that order of names. Order them from the <b>shortest</b> distance to the <b>longest</b>.`,
      names(order),[names([0,1,2,3]),names([...order].reverse()),names(swap(order,0)),names(swap(order,1)),names(swap(order,2))].filter(x=>x!==names(order)),
      [`Write them all as percentages: ${val.map((x,i)=>n[i]+' '+x+'%').join(', ')}.`,`Shortest to longest: <b>${names(order)}</b>`]);
  },
  uas_time:()=>{
    const t=uniqueGen('uas_time',()=>pickA([2,3,4,6,7,8,9])), s=t*6;
    return uq(`Convert. 0.${t} min = ______ s`,String(s),[String(t*10),String(t*3),String(t*5),String(s+6),String(t)],
      [`1 minute = 60 seconds.`,`0.${t} × 60 = <b>${s}</b>`]);
  },
  uas_twelfths:()=>{
    const[a,b]=uniqueGen('uas_twelfths',()=>[pickA([1,2]),pickA([1,3])]);
    const s=4*a+3*b, w=v=>v+' twelfths';
    return uq(`How many twelfths are there in the sum of ${frac(a,3)} and ${frac(b,4)}?`,w(s),[w(a+b),w(12),w(s+1),w(s-1),w(s-3)],
      [`${frac(a,3)} = ${frac(4*a,12)} and ${frac(b,4)} = ${frac(3*b,12)}`,`${4*a} + ${3*b} = <b>${s} twelfths</b>`]);
  },
  uas_frac_week:()=>{
    const[p,d]=uniqueGen('uas_frac_week',()=>pickA([[2,3],[3,4],[2,5],[3,5],[4,5],[5,6]]));
    const c=uMixed(7*p,d), name=uNames()[0];
    return uq(`${name} spends ${frac(p,d)} h reading a book every day. How many hours does ${name} spend reading in <b>a week</b>?`,c,
      [frac(p,7*d),uMixed(7*p,7),uMixed(7*p+d,d),uMixed(7*p-1,d),uMixed(5*p,d)].filter(x=>x!==c),
      [`A week has 7 days.`,`${frac(p,d)} × 7 = ${frac(7*p,d)} = <b>${c}</b>`]);
  },
  uas_bars:()=>{
    const[w,d,g]=uniqueGen('uas_bars',()=>pickA([[5,3,5],[4,3,4],[4,3,2],[6,4,6],[3,4,6]]));
    const groups=w*d/g, cell=18;
    const bar=(x,y,on)=>Array.from({length:d},(_,i)=>_rect(x+i*cell,y,cell,cell,i<on?'#b8c6ee':'#fff')).join('');
    const bw=d*cell+10, perRow=Math.floor(330/bw);
    let o='';
    for(let i=0;i<w;i++) o+=bar(6+(i%perRow)*bw,8+Math.floor(i/perRow)*26,d);
    const y0=8+Math.ceil(w/perRow)*26+24;
    o+=_txt(6,y0-8,'shared into equal groups:',11,'#1a1a2e','start');
    const full=Math.floor(g/d), rest=g%d, rows=full+(rest?1:0);
    for(let k=0;k<groups;k++){
      const x=6+(k%perRow)*bw, y=y0+Math.floor(k/perRow)*(rows*22+12);
      for(let j=0;j<rows;j++) o+=bar(x,y+j*22,j<full?d:rest);
    }
    const H=y0+Math.ceil(groups/perRow)*(rows*22+12);
    const size=uFrac(g,d), eq=(a,b,c)=>`${a} ÷ ${b} = ${c}`, c=eq(w,size,groups);
    return uq('Which division sentence matches the picture?',c,
      [eq(w,uFrac(rest||g,d),groups),eq(groups,size,w),eq(uFrac(g,w*d),uFrac(g,w*d),groups),eq(w,uFrac(d,g),groups),eq(w*d,g,w)].filter(x=>x!==c),
      [`There are ${w} whole bars.`,`Each group is ${size} of a bar, and there are ${groups} groups.`,`<b>${c}</b>`],svgBox(345,H,o));
  },
  uas_times:()=>{
    const h=uniqueGen('uas_times',()=>2*ri(6,18)), c=h*3/2, n=uNames();
    return uq(`${n[0]} has ${h} strawberries. ${n[1]} has ${frac(3,2)} as many strawberries as ${n[0]}. How many strawberries does ${n[1]} have?`,String(c),
      [String(h*2/3%1?h+3:h*2/3),String(h+h),String(h+2),String(h/2)],[`${frac(3,2)} of ${h} = ${h} ÷ 2 × 3`,`= <b>${c}</b>`]);
  },
  uas_reflex:()=>{
    const th=uniqueGen('uas_reflex',()=>ri(6,12)*5), ang=180+th;
    const cx=160,cy=160,R=140, pt=(s,r)=>{ const a=(180-s)*Math.PI/180; return[+(cx+r*Math.cos(a)).toFixed(1),+(cy-r*Math.sin(a)).toFixed(1)]; };   // s = scale value, clockwise from the left
    let o=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="#f3f8ff" stroke="${_NS}" stroke-width="1.5"/>`;
    for(let s=0;s<360;s+=10){ const a=pt(s,R),z=pt(s,R-8),l=pt(s,R-18); o+=`<line x1="${a[0]}" y1="${a[1]}" x2="${z[0]}" y2="${z[1]}" stroke="${_NS}"/>`+_txt(l[0],l[1]+3,s,8,'#1a1a2e'); }
    [0,ang].forEach(s=>{ const e=pt(s,R+12); o+=`<line x1="${cx}" y1="${cy}" x2="${e[0]}" y2="${e[1]}" stroke="#d63031" stroke-width="2.4"/>`; });
    const arc=Array.from({length:41},(_,i)=>pt(ang*i/40,34).join(',')).join(' ');
    o+=`<polyline points="${arc}" fill="none" stroke="#0984e3" stroke-width="2.4"/>`+_txt(cx,cy-46,'?',18,'#0984e3');
    return uq('Find the size of the angle marked <b>?</b> in degrees.',ang+'°',[(360-ang)+'°',th+'°',(180-th)+'°',(ang+10)+'°'],
      [`The blue arc goes the long way round, so the angle is more than 180°.`,`Start at 0 and follow the numbers along the blue arc to the other line: <b>${ang}°</b>.`],svgBox(320,320,o));
  },
  uas_compare:()=>{
    const[a,b,c]=uniqueGen('uas_compare',()=>[pickA([1,2]),pickA([1,5]),pickA([2,4,5,7])]);
    const n=uNames(), who=n.slice(0,3), v=[a*6,b*3,c*2], best=v.indexOf(Math.max(...v));
    const claim=pickA([0,1,2]), fr=[[a,3],[b,6],[c,9]].map(x=>frac(x[0],x[1]));
    const eq=i=>`${fr[i]} = ${frac(v[i],18)}`;
    const cor=claim===best?`Yes, because ${eq(best)} is the biggest.`:`No, ${who[best]} ate the most because ${eq(best)}.`;
    const other=[0,1,2].filter(i=>i!==best);
    const wrongs=[claim===best?`No, ${who[other[0]]} ate the most because ${eq(other[0])}.`:`Yes, because ${eq(claim)} is the biggest.`,
      `No, ${who[other[1]]} ate the most because ${eq(other[1])}.`,`They all ate the same because the pizzas are the same size.`];
    return uq(`${who.join(', ')} ordered a pizza each, all the same size. ${who[0]} ate ${fr[0]} of the pizza, ${who[1]} ate ${fr[1]} and ${who[2]} ate ${fr[2]}. ${who[claim]} says, "I ate the most." Is that correct?`,
      cor,wrongs,[`Make the denominators the same (18): ${[0,1,2].map(eq).join(', ')}.`,`<b>${who[best]}</b> ate the most.`]);
  },
};

const UAS_NAMES={
  uas_cup:{en:'Capacity of a Cup',id:'Kapasitas Gelas Ukur'},
  uas_dec_add:{en:'Add Decimals',id:'Jumlah Desimal'},
  uas_dec_greatest:{en:'Subtract Decimals',id:'Kurang Desimal'},
  uas_gcf:{en:'Greatest Common Factor',id:'FPB'},
  uas_money:{en:'Multiply Money',id:'Kali Uang Desimal'},
  uas_order:{en:'Order Fractions, Decimals, Percents',id:'Urutkan Pecahan, Desimal, Persen'},
  uas_time:{en:'Minutes to Seconds',id:'Menit ke Detik'},
  uas_twelfths:{en:'Add Fractions',id:'Jumlah Pecahan'},
  uas_frac_week:{en:'Fraction × 7',id:'Pecahan × 7'},
  uas_bars:{en:'Division Picture',id:'Gambar Pembagian'},
  uas_times:{en:'Times as Many',id:'Kali Lipat Pecahan'},
  uas_reflex:{en:'Reflex Angle',id:'Sudut Refleks'},
  uas_compare:{en:'Compare Fractions',id:'Bandingkan Pecahan'},
};

// ── Questions that only the paper needs (practice after a mistake uses the topic's usual generator) ──
function uasBrackets4(){
  const[a,b,c,d]=uTry(()=>[ri(2,5),ri(5,9),ri(1,4),pickA([4,6,8])],
    ([a,b,c,d])=>b>c&&new Set([a*(b-c)+d/2,a*(b-c+d)/2,a*b-c+d/2,a*b-(c+d)/2]).size===4&&Number.isInteger(a*(b-c+d)/2)&&Number.isInteger(a*b-(c+d)/2));
  const t=a*(b-c)+d/2;
  return uq(`Put brackets to make the statement true.<br><b>${a} × ${b} − ${c} + ${d} ÷ 2 = ${t}</b>`,`${a} × (${b} − ${c}) + ${d} ÷ 2`,
    [`${a} × (${b} − ${c} + ${d}) ÷ 2`,`(${a} × ${b} − ${c}) + ${d} ÷ 2`,`${a} × ${b} − (${c} + ${d}) ÷ 2`],
    [`Work out the brackets first in each choice.`,`${a} × ${b-c} + ${d/2} = <b>${t}</b>`]);
}
function uasBracketsA(){
  const[a,b,c,d]=uTry(()=>[ri(3,6),ri(5,9),ri(2,5),ri(11,19)],([a,b,c,d])=>b+c>d/a&&new Set([a*(b+c)-d,a*b+c-d,a*(b+c-d),a*b+(c-d)*1]).size>=3&&a*(b+c)-d>0);
  const t=a*(b+c)-d;
  return uq(`Insert brackets to make the statement true.<br><b>${a} × ${b} + ${c} − ${d} = ${t}</b>`,`${a} × (${b} + ${c}) − ${d}`,
    [`(${a} × ${b} + ${c}) − ${d}`,`${a} × (${b} + ${c} − ${d})`,`${a} × ${b} + (${c} − ${d})`],[`${a} × ${b+c} − ${d} = <b>${t}</b>`]);
}
function uasBracketsB(){
  const[a,b,c,d]=uTry(()=>[ri(18,26),ri(9,14),ri(4,9),ri(2,5)],([a,b])=>a>b+3);
  const t=(a-b)*c+d;
  return uq(`Insert brackets to make the statement true.<br><b>${a} − ${b} × ${c} + ${d} = ${t}</b>`,`(${a} − ${b}) × ${c} + ${d}`,
    [`${a} − (${b} × ${c}) + ${d}`,`${a} − ${b} × (${c} + ${d})`,`(${a} − ${b}) × (${c} + ${d})`],[`${a-b} × ${c} + ${d} = <b>${t}</b>`]);
}
// square pyramid nets: three fold up, one has two triangles that land on the same face
function uasNet(){
  const s=34, A=[0,s], B=[s,s], C=[s,0], D=[0,0];
  const apex=(p,q)=>{ const dx=q[0]-p[0], dy=q[1]-p[1], h=Math.sqrt(3)/2; return[p[0]+dx/2-dy*h,p[1]+dy/2+dx*h]; };   // triangle on the outer side of p→q
  const P=apex(A,B), Q=apex(B,C), R=apex(C,D), S=apex(D,A);
  const AB=[A,B,P], BC=[B,C,Q], CD=[C,D,R], DA=[D,A,S];
  const nets={
    star:[AB,BC,CD,DA],
    v1:[AB,BC,CD,[A,P,apex(A,P)]],
    v2:[AB,BC,CD,[R,D,apex(R,D)]],
    bad:[AB,BC,CD,[P,B,apex(P,B)]],
  };
  const draw=tris=>{
    const all=[A,B,C,D,...tris.flat()], mx=(Math.min(...all.map(p=>p[0]))+Math.max(...all.map(p=>p[0])))/2, my=(Math.min(...all.map(p=>p[1]))+Math.max(...all.map(p=>p[1])))/2;
    const r=Math.max(...all.map(p=>Math.hypot(p[0]-mx,p[1]-my))), a=ri(0,11)*Math.PI/6, size=Math.ceil(2*r+10);
    const T=p=>{ const x=p[0]-mx, y=p[1]-my; return[r+5+x*Math.cos(a)-y*Math.sin(a),r+5+x*Math.sin(a)+y*Math.cos(a)]; };
    return svgBox(size,size,[[A,B,C,D],...tris].map(f=>_poly(f.map(T),'#e9f0ff')).join(''),'4px auto');
  };
  const order=shuffA(['star','v1','v2','bad']), L=['A','B','C','D'];
  const opts=order.map((k,i)=>({l:L[i],v:draw(nets[k])})), ans=L[order.indexOf('bad')];
  const steps=[`A square-based pyramid needs one triangle for each side of the square.`,`In net <b>${ans}</b> two triangles fold onto the same side, so one side stays open.`];
  return{text:{en:'Which of the following nets does <b>not</b> form a square-based pyramid?',id:'Which of the following nets does <b>not</b> form a square-based pyramid?'},
    math:null,isWord:true,opts,ans,steps:{en:steps,id:steps},concept:{en:steps[0],id:steps[0]}};
}
const uasCirclePic=()=>{
  const l=(x,y)=>`<line x1="110" y1="100" x2="${x}" y2="${y}" stroke="${_NS}" stroke-width="1.8"/>`;
  return svgBox(220,200,`<circle cx="110" cy="100" r="75" fill="#f3f8ff" stroke="${_NS}" stroke-width="1.8"/>`+l(35,100)+l(185,100)+l(110,25)+l(73,165)
    +_txt(24,104,'A',14)+_txt(196,104,'C',14)+_txt(110,18,'B',14)+_txt(66,180,'D',14)+_txt(120,116,'O',14));
};
function uasCircle(part){
  const[text,cor,wrongs]={
    a:['(a) Point O is the ______ of the circle.','centre',['radius','diameter','circumference']],
    b:['(b) Line ______ is the diameter of the circle.','AC',['OB','OD','OA']],
    c:['(c) Line OB is the ______ of the circle.','radius',['diameter','centre','circumference']],
  }[part];
  return uq('AC is a straight line. '+text,cor,wrongs,[`Centre = the middle point. Radius = centre to edge. Diameter = edge to edge through the centre.`,`Answer: <b>${cor}</b>`],uasCirclePic());
}
function uasList(d){
  const nums=uTry(()=>shuffA(Array.from({length:40},(_,i)=>12+i*2)).slice(0,5).sort((x,y)=>x-y),
    n=>{ const k=n.filter(x=>x%d===0).length; return k>=2&&k<=3; });
  const[cor,wrongs]=uSets(nums,d);
  return uq(`Here are the numbers <b>${nums.join(' &nbsp; ')}</b>.<br>All the numbers that are divisible by <b>${d}</b> are:`,cor,wrongs,
    [d===3?'Add the digits: the sum must be divisible by 3.':'The number made by the last two digits must be divisible by 4.',`Answer: <b>${cor}</b>`]);
}
function uasClassify(nums,d){
  const[cor,wrongs]=uSets(nums,d);
  const rule={3:'The digit sum is divisible by 3.',6:'The number is even and its digit sum is divisible by 3.',9:'The digit sum is divisible by 9.'}[d];
  return uq(`Classify the numbers: <b>${nums.join(' &nbsp; ')}</b><br>Which are <b>all</b> the numbers divisible by <b>${d}</b>?`,cor,wrongs,[rule,`Answer: <b>${cor}</b>`]);
}
// six numbers with at least two in each group (every number divisible by 6 or 9 is also divisible by 3)
function uasClassNumbers(){
  return uTry(()=>[18*ri(6,40),6*(2*ri(20,200)+1)*1,9*(2*ri(20,300)+1),3*ri(300,2000),ri(100,999),2*ri(1000,4000)],
    n=>new Set(n).size===6&&[3,6,9].every(d=>{ const k=n.filter(x=>x%d===0).length; return k>=2&&k<6; })).sort((a,b)=>a-b);
}

// ── The paper: [topic, question] in the order of the real one ──
function buildUasPaper(){
  const gen=t=>[t,Generators[t]()];
  const where=(t,ok)=>[t,uTry(()=>Generators[t](),ok)];
  const nums=uasClassNumbers();
  const parts=[
    ['I. Choose the correct answer',true,[
      gen('fa_div_pow10'),gen('fa_count_005'),['dt_brackets',uasBrackets4()],gen('fa_tri_in_rect'),gen('dt_trapezium'),
      ['dt_net_pyramid',uasNet()],gen('uas_cup'),gen('uas_dec_add'),gen('uas_dec_greatest'),gen('fa_savings'),
      gen('dt_rect_length'),gen('uas_gcf'),gen('fa_dec_div'),gen('uas_money'),gen('fa_discount'),
      gen('uas_order'),gen('uas_time'),gen('uas_twelfths'),gen('fa_frac_div_whole'),gen('uas_frac_week')]],
    ['II. Fill in the blank',false,[
      gen('fa_round_tenth'),gen('fa_round_tenth'),['dt_brackets',uasBracketsA()],['dt_brackets',uasBracketsB()],
      ['dt_circle_blanks',uasCircle('a')],['dt_circle_blanks',uasCircle('b')],['dt_circle_blanks',uasCircle('c')],
      where('dt_isosceles',q=>q.text.en.includes('<b>p</b>')),gen('fa_neg_sub'),gen('fa_mul11'),
      ['fa_divisible',uasList(3)],['fa_divisible',uasList(4)],gen('fa_pct_of'),gen('uas_bars'),gen('uas_times')]],
    ['III. Show your working (use paper)',false,[
      gen('fa_sacks'),where('fa_protractor_two',q=>q._meta.th>=45&&q._meta.th<=80),where('fa_protractor_two',q=>q._meta.th>=15&&q._meta.th<=40),
      gen('uas_reflex'),gen('fa_sticks'),
      ['fa_divisible',uasClassify(nums,3)],['fa_divisible',uasClassify(nums,6)],['fa_divisible',uasClassify(nums,9)],gen('uas_compare')]],
  ];
  const list=[];
  parts.forEach(([title,mcq,items])=>items.forEach(([topic,q],i)=>{
    q.topic=topic; q.level=2; q.mcq=mcq;
    q.tag={en:`${title.split('.')[0]} · ${i+1} of ${items.length}`,id:`${title.split('.')[0]} · ${i+1} dari ${items.length}`};
    if(i===0) q.section={en:title,id:title};
    list.push(q);
  }));
  return list;
}
