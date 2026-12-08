// Level 1 ("dasar"): one idea, small numbers. Used when a topic is going badly.
// The functions use the quiz page's helpers (faQ, ri, uniqueGen, ...) when they are called.
function ez(key,params,make){
  const p=uniqueGen('ez_'+key,params);
  const [en,id,cor,wrongs,sEn,sId]=make(...p);
  // numeric answers get spare wrong numbers, in case two of the listed ones coincide
  const spare=isNaN(+cor)?[]:padNum(+cor,[],-1000);
  const q=faQ(en,id,String(cor),wrongs.concat(spare).map(String),sEn,sId);
  q._params=p;
  if(key==='discount') q.concept=DISCOUNT_TIP;
  return q;
}
const EASY={
  fa_sacks:()=>ez('sacks',()=>[ri(2,5),pickA([10,20]),pickA([2,5])],(s,w,p)=>[
    `${s} bags have ${w} sweets each. All the sweets are put together, then packed into boxes of ${p}. How many boxes?`,
    `Ada ${s} kantong, tiap kantong berisi ${w} permen. Semua permen dikumpulkan, lalu dimasukkan ke kotak berisi ${p}. Jadi berapa kotak?`,
    s*w/p,[s*w,w/p,s+w,s*p],
    [`First, all together: ${s} × ${w} = ${s*w}`,`Then split into groups of ${p}: ${s*w} ÷ ${p} = <b>${s*w/p}</b>`],
    [`Pertama, kumpulkan semua: ${s} × ${w} = ${s*w}`,`Lalu bagi per ${p}: ${s*w} ÷ ${p} = <b>${s*w/p}</b>`]]),
  // Real exam-style numbers (e.g. $2000, 20%), with the picture in the question itself as support.
  fa_discount:()=>ez('discount',()=>[pickA([500,800,1200,1500,2000,2500,3000,4000,4500,6000]),pickA([20,30,40,60,25,75])],(h,p)=>{
    const off=h*p/100, c=h-off;
    return[
      `A bike costs $${h}. In a sale it has a <b>${p}% discount</b>. How many dollars do you pay?${discountBar(h,p,'en')}`,
      `Harga sepeda $${h}. Saat obral ada <b>diskon ${p}%</b>. Berapa dolar yang dibayar?${discountBar(h,p,'id')}`,
      c,[off,h,h+off,h-p,h-h/10],...discountSteps(h,p)];}),
  fa_pct_of:()=>ez('pct',()=>[pickA([10,50]),ri(2,20)*10],(p,n)=>[
    `${p}% of ${n} is ?`,`${p}% dari ${n} = ?`,n*p/100,[n-n*p/100,n,p],
    [p===50?`50% means half.`:`10% means divide by 10.`,`<b>${n*p/100}</b>`],[p===50?`50% artinya setengah.`:`10% artinya dibagi 10.`,`<b>${n*p/100}</b>`]]),
  fa_savings:()=>ez('savings',()=>[ri(2,9)*10,ri(2,5),ri(2,9)*10],(a,m,b)=>[
    `Sara saves $${a} each month for ${m} months. Then she gets $${b} more. How many dollars does she have?`,
    `Sara menabung $${a} tiap bulan selama ${m} bulan. Lalu ia mendapat tambahan $${b}. Berapa dolar uangnya?`,
    a*m+b,[a*m,a+b,a+m+b],
    [`Savings: ${m} × ${a} = ${a*m}`,`Add: ${a*m} + ${b} = <b>${a*m+b}</b>`],[`Tabungan: ${m} × ${a} = ${a*m}`,`Tambahkan: ${a*m} + ${b} = <b>${a*m+b}</b>`]]),
  fa_sticks:()=>ez('sticks',()=>[ri(3,9),ri(2,5)],(a,d)=>[
    `What comes next? <b>${a}, ${a+d}, ${a+2*d}, ___</b>`,`Berapa bilangan berikutnya? <b>${a}, ${a+d}, ${a+2*d}, ___</b>`,
    a+3*d,[a+2*d+1,a+4*d,a*4],
    [`It goes up by ${d} each time.`,`${a+2*d} + ${d} = <b>${a+3*d}</b>`],[`Bertambah ${d} setiap kali.`,`${a+2*d} + ${d} = <b>${a+3*d}</b>`]]),
  fa_neg_sub:()=>ez('neg',()=>[ri(1,9),ri(1,9)],(a,b)=>[
    `The temperature is −${a}°. It drops ${b}° more. What is it now?`,`Suhunya −${a}°. Lalu turun lagi ${b}°. Berapa suhunya sekarang?`,
    -a-b,[a+b,b-a,a-b],
    [`Going down means moving further below zero.`,`−${a} − ${b} = <b>−${a+b}</b>`],[`Turun artinya makin jauh di bawah nol.`,`−${a} − ${b} = <b>−${a+b}</b>`]]),
  neg_context:()=>ez('negctx',()=>[ri(1,8),ri(1,8)],(a,b)=>[
    `The temperature is −${a}°. It goes up ${b}°. What is it now?`,`Suhunya −${a}°. Lalu naik ${b}°. Berapa suhunya sekarang?`,
    b-a,[-a-b,a+b,a-b],
    [`Start at −${a} and count up ${b}.`,`<b>${b-a}</b>`],[`Mulai dari −${a}, hitung naik ${b}.`,`<b>${b-a}</b>`]]),
  fa_div_pow10:()=>ez('pow10',()=>[ri(2,99)*10,pickA([10,10,100])],(n,p)=>[
    `${n} ÷ ${p} = ?`,`${n} ÷ ${p} = ?`,n/p,[n*p,n/p*10,n/p/10],
    [`Dividing by ${p} makes each digit move ${p===10?1:2} place(s) to the right.`,`<b>${n/p}</b>`],[`Dibagi ${p}: setiap angka bergeser ${p===10?1:2} tempat ke kanan.`,`<b>${n/p}</b>`]]),
  fa_dec_div:()=>ez('decdiv',()=>[ri(2,5),ri(11,45)],(d,t)=>{
    const n=(d*t/10).toFixed(1), c=(t/10).toFixed(1);
    return[`${n} ÷ ${d} = ?`,`${n} ÷ ${d} = ?`,c,[String(t),(t/100).toFixed(2),(t/10+1).toFixed(1),(t/10+0.1).toFixed(1)],
      [`Divide, and keep the decimal point in line.`,`Check: ${c} × ${d} = ${n}`],[`Bagi, koma desimalnya tetap sejajar.`,`Cek: ${c} × ${d} = ${n}`]];}),
  fa_round_tenth:()=>ez('round',()=>[ri(1,9),ri(1,8),pickA([1,2,3,7,8,9])],(w,a,b)=>{
    const n=`${w}.${a}${b}`, down=`${w}.${a}`, up=((w*10+a+1)/10).toFixed(1), c=b>=5?up:down;
    return[`${n} is between ${down} and ${up}. Which one is it closer to?`,`${n} ada di antara ${down} dan ${up}. Lebih dekat ke yang mana?`,c,[b>=5?down:up,String(w),String(w+1)],
      [`Look at the last digit: ${b}.`,`<b>${c}</b>`],[`Lihat angka terakhirnya: ${b}.`,`<b>${c}</b>`]];}),
  fa_frac_div_whole:()=>ez('fracdiv',()=>[ri(2,6),ri(2,3)],(d,k)=>{
    const c=frac(1,d*k);
    return[`${frac(1,d)} of a cake is shared by ${k} children. What part of the whole cake does each get?`,`${frac(1,d)} bagian kue dibagi untuk ${k} anak. Tiap anak dapat berapa bagian dari kue utuh?`,c,[frac(k,d),frac(1,d+k),frac(1,d),frac(1,d*k+1)],
      [`Cut each ${frac(1,d)} piece into ${k}.`,`The whole cake now has ${d*k} equal parts: <b>${c}</b>`],[`Potong bagian ${frac(1,d)} itu menjadi ${k}.`,`Kue utuh jadi ${d*k} bagian sama besar: <b>${c}</b>`]];}),
  frac_add_diff:()=>ez('fracadd',()=>[pickA([5,7,8,9]),ri(1,3),ri(1,3)],(d,a,b)=>[
    `${frac(a,d)} + ${frac(b,d)} = ?`,`${frac(a,d)} + ${frac(b,d)} = ?`,frac(a+b,d),[frac(a+b,2*d),frac(a*b,d*d),frac(a+b+1,d)],
    [`Same bottom number: add only the top numbers.`,`<b>${frac(a+b,d)}</b>`],[`Penyebut sama: jumlahkan pembilangnya saja.`,`<b>${frac(a+b,d)}</b>`]]),
  simplify:()=>ez('simplify',()=>[pickA([[1,2],[1,3],[2,3],[1,4],[3,4]]).join('/'),ri(2,4)],(f,k)=>{
    const[a,b]=f.split('/').map(Number);
    return[`${frac(a*k,b*k)} is the same as ?`,`${frac(a*k,b*k)} sama dengan ?`,frac(a,b),[frac(a,b+1),frac(a+1,b+2),frac(b,a)],
      [`Divide top and bottom by ${k}.`,`<b>${frac(a,b)}</b>`],[`Bagi atas dan bawah dengan ${k}.`,`<b>${frac(a,b)}</b>`]];}),
  fa_divisible:()=>ez('divisible',()=>[pickA([2,5,10]),ri(11,99)],(d,k)=>{
    const c=d*k;
    return[`Which number can be divided by ${d} with nothing left over?`,`Bilangan mana yang habis dibagi ${d}?`,c,[c+1,c+3,c-1],
      [`<b>${c}</b> ÷ ${d} = ${k}`],[`<b>${c}</b> ÷ ${d} = ${k}`]];}),
  fa_tri_in_rect:()=>ez('tri',()=>[ri(3,12)*2,ri(3,9)],(l,b)=>[
    `A rectangle has an area of ${l*b} cm². It is cut along the diagonal into 2 equal triangles. Area of one triangle in cm²?`,`Persegi panjang luasnya ${l*b} cm². Dipotong lewat diagonal menjadi 2 segitiga sama besar. Luas satu segitiga dalam cm²?`,
    l*b/2,[l*b,l*b*2,l+b],
    [`Two equal halves.`,`${l*b} ÷ 2 = <b>${l*b/2}</b>`],[`Dua bagian sama besar.`,`${l*b} ÷ 2 = <b>${l*b/2}</b>`]]),
  dt_rect_length:()=>ez('rectlen',()=>[ri(3,10),ri(2,9)],(l,b)=>[
    `Area = length × breadth. ___ × ${b} = ${l*b}. What is the missing length?`,`Luas = panjang × lebar. ___ × ${b} = ${l*b}. Berapa panjangnya?`,
    l,[l*b,l*b-b,b===l?l+1:b],
    [`${l*b} ÷ ${b} = <b>${l}</b>`],[`${l*b} ÷ ${b} = <b>${l}</b>`]]),
  dt_third_angle:()=>ez('third',()=>[ri(3,8)*10,ri(3,8)*10],(a,b)=>[
    `The three angles of a triangle add up to 180°. Two of them are ${a}° and ${b}°. The third one is?`,`Jumlah tiga sudut segitiga 180°. Dua sudutnya ${a}° dan ${b}°. Sudut ketiganya?`,
    180-a-b,[a+b,180-a,180-b],
    [`${a} + ${b} = ${a+b}`,`180 − ${a+b} = <b>${180-a-b}</b>`],[`${a} + ${b} = ${a+b}`,`180 − ${a+b} = <b>${180-a-b}</b>`]]),
  dt_isosceles:()=>ez('iso',()=>[ri(3,8)*10],a=>[
    `An isosceles triangle has two equal angles. One of them is ${a}°. How big is the other equal angle?`,`Segitiga sama kaki punya dua sudut yang sama besar. Salah satunya ${a}°. Berapa sudut pasangannya?`,
    a,[180-a,180-2*a,90-a],
    [`Equal angles have the same size: <b>${a}</b>`],[`Sudut yang sama besar nilainya sama: <b>${a}</b>`]]),
  fa_protractor_two:()=>ez('protr',()=>[ri(2,16)*10],a=>[
    `The angle is ${a}°. Compared with a square corner (90°), it is?`,
    `Sudutnya ${a}°. Dibandingkan sudut siku-siku (90°), sudut ini?`,
    a<90?'< 90°':a>90?'> 90°':'= 90°',['< 90°','> 90°','= 90°','180°'],
    [`Compare ${a} with 90.`,`Use this to choose the right protractor scale.`],[`Bandingkan ${a} dengan 90.`,`Ini cara memilih skala busur yang benar.`]]),
};
