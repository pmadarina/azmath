// A tutor panel on the right of the practice page. It only asks the server (/api/tutor); the API key
// never reaches the browser. Off in the Trial UAS and the full exam, and whenever the server has no key.
(function(){
  const NAME='Kak Guru';   // the tutor's name: change it here, nowhere else
  const LS='azmath-tutor';
  let on=false, open=false, busy=false;
  const css=document.createElement('style');
  css.textContent=`
  #tfab{position:fixed;right:18px;bottom:18px;z-index:60;border:none;background:linear-gradient(135deg,#6c5ce7,#a29bfe);color:#fff;border-radius:30px;padding:13px 20px;font-weight:800;font-size:.95rem;box-shadow:0 4px 16px rgba(108,92,231,.5);cursor:pointer;font-family:inherit;display:none}
  #tpanel{position:fixed;top:0;right:0;bottom:0;width:360px;z-index:70;background:#fff;box-shadow:-3px 0 22px rgba(108,92,231,.25);display:none;flex-direction:column}
  body.tutor-open #tpanel{display:flex}
  @media(min-width:900px){body.tutor-open{padding-right:372px}}
  @media(max-width:899px){#tpanel{top:auto;left:0;width:auto;height:62vh;border-radius:18px 18px 0 0}body.tutor-open{padding-bottom:64vh}}
  #tpanel .ph{background:linear-gradient(135deg,#6c5ce7,#a29bfe);color:#fff;padding:11px 14px;display:flex;align-items:center;gap:10px}
  #tpanel .av{width:34px;height:34px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-size:1.25rem}
  #tpanel .ph b{font-size:.95rem;display:block}#tpanel .ph small{font-size:.68rem;opacity:.9}
  #tpanel .x{margin-left:auto;background:rgba(255,255,255,.2);border:none;color:#fff;border-radius:8px;padding:6px 11px;cursor:pointer;font-weight:800;font-size:.75rem;font-family:inherit;white-space:nowrap}
  #tmsgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:#f8f6ff}
  .tm{max-width:88%;padding:9px 13px;border-radius:14px;font-size:.9rem;line-height:1.5}
  .tm.bot{background:#fff;border:1.5px solid #e4defc;align-self:flex-start;border-bottom-left-radius:4px}
  .tvis{background:#fff;border-radius:10px;margin-top:8px;padding:4px}
  .tm.me{background:#6c5ce7;color:#fff;align-self:flex-end;border-bottom-right-radius:4px}
  .tm.sys{align-self:center;background:#eceaff;color:#667;font-size:.72rem;padding:4px 10px;border-radius:10px;text-align:center}
  #tchips{display:flex;flex-wrap:wrap;gap:6px;padding:8px 12px 0;background:#f8f6ff}
  #tchips button{border:1.5px solid #c9bffa;background:#fff;color:#5b4bd5;border-radius:14px;padding:5px 11px;font-size:.78rem;font-weight:700;cursor:pointer;font-family:inherit}
  #tform{display:flex;gap:8px;padding:10px 12px;border-top:1px solid #eee}
  #tform input{flex:1;min-width:0;border:2px solid #dcd6fa;border-radius:12px;padding:9px 12px;font-size:1rem;font-family:inherit}
  #tform button{border:none;background:#6c5ce7;color:#fff;border-radius:12px;padding:0 16px;font-weight:800;cursor:pointer;font-family:inherit}
  #tform button:disabled{opacity:.5}
  .tdots span{display:inline-block;width:6px;height:6px;background:#a29bfe;border-radius:50%;margin:0 2px;animation:tb 1s infinite}
  .tdots span:nth-child(2){animation-delay:.15s}.tdots span:nth-child(3){animation-delay:.3s}
  @keyframes tb{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-5px)}}`;
  document.head.appendChild(css);
  const fab=document.createElement('button'); fab.id='tfab'; fab.textContent='💬 Tanya '+NAME; fab.onclick=()=>setOpen(true);
  const panel=document.createElement('aside'); panel.id='tpanel';
  panel.innerHTML=`<div class="ph"><div class="av">🧑‍🏫</div><div><b>${NAME}</b><small>Bantu kamu mikir, bukan kasih jawaban</small></div><button class="x" id="tclose">Sembunyikan ▸</button></div>
    <div id="tmsgs"></div><div id="tchips"></div>
    <form id="tform" autocomplete="off"><input id="tin" placeholder="Ketik pertanyaanmu…" maxlength="500"><button id="tsend">Kirim</button></form>`;
  document.body.append(fab,panel);
  panel.querySelector('#tclose').onclick=()=>setOpen(false);
  panel.querySelector('#tform').onsubmit=e=>{ e.preventDefault(); const i=document.getElementById('tin'); const v=i.value.trim(); if(v){ i.value=''; ask(v); } };

  const allowed=()=>on&&(!isExam||fromExamPractice);
  function setOpen(v){
    open=v&&allowed();
    document.body.classList.toggle('tutor-open',open);
    fab.style.display=allowed()&&!open?'block':'none';
    try{localStorage.setItem(LS,v?'1':'0');}catch(e){}
    if(open) draw();
  }
  // ── pictures: the server sends a checked spec (type + numbers), drawn here. Nothing from the model is inserted as markup. ──
  const INK='#4b3fc7', FILL='#b8c6ee', SOFT='#f3f8ff';
  const X=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const T=(x,y,t,sz=12,anchor='middle',col='#1a1a2e',w='600')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${sz}" font-weight="${w}" fill="${col}" font-family="system-ui,sans-serif">${X(t)}</text>`;
  const fmt1=v=>String(Math.round(v*1e6)/1e6);
  const svg=(w,h,body)=>`<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${w}px;display:block;margin:8px auto 2px">${body}</svg>`;
  const VIS={
    bar:v=>{ const W=290,w=W/v.parts; let o=''; for(let i=0;i<v.parts;i++) o+=`<rect x="${5+i*w}" y="8" width="${w}" height="34" fill="${i<v.shaded?FILL:'#fff'}" stroke="${INK}" stroke-width="1.6"/>`;
      return svg(300,v.caption?72:52,o+(v.caption?T(150,64,v.caption,12):'')); },
    numline:v=>{ const L=20,R=300,pos=n=>L+(n-v.min)/(v.max-v.min)*(R-L), span=v.max-v.min;
      const step=v.step||(span<=10?1:span<=20?2:span<=50?5:span<=100?10:span/10);
      const n=Math.floor(span/step+1e-9), every=n>12?2:1; let o=`<line x1="${L}" y1="40" x2="${R}" y2="40" stroke="${INK}" stroke-width="2"/>`;
      for(let i=0;i<=n;i++){ const x=v.min+i*step, px=pos(x); o+=`<line x1="${px}" y1="34" x2="${px}" y2="46" stroke="${INK}" stroke-width="1.5"/>`+(i%every===0?T(px,62,fmt1(x),11):''); }
      v.marks.forEach(m=>{ o+=`<circle cx="${pos(m)}" cy="40" r="6" fill="#e17055"/>`+T(pos(m),24,fmt1(m),12,'middle','#e17055','800'); });
      return svg(320,72,o); },
    groups:v=>{ const per=Math.min(v.groups,v.groups<=4?v.groups:Math.ceil(v.groups/2)), rows=Math.ceil(v.groups/per), cols=Math.min(v.each,5), dr=Math.ceil(v.each/cols), gw=cols*16+14, gh=dr*16+14;
      let o=''; for(let g=0;g<v.groups;g++){ const x=8+(g%per)*(gw+8), y=8+Math.floor(g/per)*(gh+8); o+=`<rect x="${x}" y="${y}" width="${gw}" height="${gh}" rx="10" fill="${SOFT}" stroke="${INK}" stroke-width="1.5"/>`;
        for(let k=0;k<v.each;k++) o+=`<circle cx="${x+14+(k%cols)*16}" cy="${y+14+Math.floor(k/cols)*16}" r="5.5" fill="${FILL}" stroke="${INK}"/>`; }
      const W=8+per*(gw+8), H=8+rows*(gh+8)+(v.caption?20:0); return svg(W,H,o+(v.caption?T(W/2,H-6,v.caption,12):'')); },
    rect:v=>{ const nw=typeof v.w==='number', nh=typeof v.h==='number', ratio=nw&&nh?Math.max(.35,Math.min(2.6,v.w/v.h)):1.6, w=ratio>=1?200:Math.max(90,200*ratio), h=ratio>=1?Math.max(70,200/ratio):200, x0=48,y0=14;
      let o=`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${SOFT}" stroke="${INK}" stroke-width="2"/>`;
      if(nw&&nh&&v.w<=20&&v.h<=20){ for(let i=1;i<v.w;i++) o+=`<line x1="${x0+i*w/v.w}" y1="${y0}" x2="${x0+i*w/v.w}" y2="${y0+h}" stroke="#c9d3f0"/>`; for(let j=1;j<v.h;j++) o+=`<line x1="${x0}" y1="${y0+j*h/v.h}" x2="${x0+w}" y2="${y0+j*h/v.h}" stroke="#c9d3f0"/>`; }
      o+=T(x0+w/2,y0+h+20,v.w,14,'middle','#e17055','800')+T(x0-10,y0+h/2+5,v.h,14,'end','#e17055','800');
      if(v.area!==undefined) o+=`<rect x="${x0+w/2-34}" y="${y0+h/2-14}" width="68" height="28" rx="8" fill="#fff" stroke="${INK}"/>`+T(x0+w/2,y0+h/2+5,'area '+v.area,12);
      return svg(x0+w+20,y0+h+30,o); },
    angle:v=>{ const cx=60,cy=120,R=90,r=(v.deg*Math.PI)/180, big=v.deg>180?1:0, ex=cx+R*Math.cos(-r), ey=cy+R*Math.sin(-r), ax=cx+34*Math.cos(-r), ay=cy+34*Math.sin(-r);
      const mid=-r/2, lx=cx+54*Math.cos(mid), ly=cy+54*Math.sin(mid)+4;
      return svg(200,150,`<line x1="${cx}" y1="${cy}" x2="${cx+R}" y2="${cy}" stroke="${INK}" stroke-width="2.4"/><line x1="${cx}" y1="${cy}" x2="${ex}" y2="${ey}" stroke="${INK}" stroke-width="2.4"/>`
        +`<path d="M ${cx+34} ${cy} A 34 34 0 ${big} 0 ${ax} ${ay}" fill="none" stroke="#e17055" stroke-width="2.4"/>`+T(lx+(v.deg<60?18:0),ly,v.label===undefined?v.deg+'°':(v.label==='?'?'?':v.label+'°'),14,'middle','#e17055','800')); },
    triangle:v=>{ const lab=x=>x==='?'?'?':x+'°', list=[v.a,v.b,v.c], k=list.indexOf(90), col='#e17055';
      if(k>=0){ const o=list.filter((_,i)=>i!==k);   // a right angle: draw it as one, at the bottom left
        return svg(260,138,`<polygon points="30,14 30,118 240,118" fill="${SOFT}" stroke="${INK}" stroke-width="2.2"/><path d="M30 102 H46 V118" fill="none" stroke="${col}" stroke-width="2"/>`
          +T(54,108,'90°',12,'start',col,'800')+T(44,48,lab(o[0]),13,'start',col,'800')+T(196,112,lab(o[1]),13,'middle',col,'800')); }
      return svg(260,138,`<polygon points="130,14 20,118 240,118" fill="${SOFT}" stroke="${INK}" stroke-width="2.2"/>`+T(130,50,lab(v.a),13,'middle',col,'800')+T(46,112,lab(v.b),13,'middle',col,'800')+T(214,112,lab(v.c),13,'middle',col,'800')); },
    grid100:v=>{ let o=''; for(let i=0;i<100;i++){ const c=i%10, r=Math.floor(i/10); o+=`<rect x="${5+c*18}" y="${5+r*18}" width="18" height="18" fill="${i<v.shaded?FILL:'#fff'}" stroke="${INK}" stroke-width="1"/>`; }
      return svg(190,v.caption?212:192,o+(v.caption?T(95,206,v.caption,12):'')); },
  };
  const drawVis=v=>VIS[v.type]?`<div class="tvis">${VIS[v.type](v)}</div>`:'';
  const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const fmt=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>');
  const chat=()=>{ const q=queue[cur]; if(!q) return []; return q._chat||(q._chat=[]); };

  function draw(){
    const box=document.getElementById('tmsgs'), q=queue[cur];
    if(!box||!q) return;
    const c=chat();
    box.innerHTML=`<div class="tm sys">${NAME} lihat soal yang lagi kamu kerjakan. Dia tidak akan kasih jawabannya, tapi bantu kamu sampai ketemu sendiri.</div>
      <div class="tm bot">Hai Ale! 👋 Ada yang bikin bingung di soal ini? Tanya aja ya.</div>`+c.map(m=>`<div class="tm ${m.r}">${fmt(m.t)}${(m.v||[]).map(drawVis).join('')}</div>`).join('');
    document.getElementById('tchips').innerHTML=(c.length?['Gambarin dong','Jelasin lagi pelan-pelan']:['Aku ga ngerti soalnya','Kenapa jawabanku salah?','Gambarin dong']).map(t=>`<button type="button">${t}</button>`).join('');
    document.querySelectorAll('#tchips button').forEach(b=>b.onclick=()=>ask(b.textContent));
    box.scrollTop=box.scrollHeight;
  }
  function context(){
    const q=queue[cur], area=document.getElementById('qArea');
    const txt=[...area.querySelectorAll('.q-text,.word-box')].map(e=>e.innerText.trim()).join('\n');
    const opts=[...area.querySelectorAll('.opt[data-l]')].map(b=>b.getAttribute('data-l')+') '+b.innerText.replace(/^[A-Z]\s*/,'').trim());
    let answer=typedKey(q);
    if(answer===null){
      const b=area.querySelector(`.opt[data-l="${q.ans}"]`);
      const v=b?b.innerText.replace(/^[A-Z]\s*/,'').trim():'';
      answer=v?`${q.ans}) ${v}`:'choice '+q.ans;
    }
    const how=(typeof HOW!=='undefined'&&HOW[q.topic])?HOW[q.topic].en:[];
    const a=dayAnswers[cur];
    return{name:NAME,topic:q.topic,lang:'id',question:txt,options:opts,answer:String(answer),method:how,tries:q._tries||0,typed:(a&&a.typed)||''};
  }
  async function ask(text){
    if(busy||!queue[cur]) return;
    const q=queue[cur], c=chat();
    c.push({r:'me',t:text}); busy=true; draw();
    const box=document.getElementById('tmsgs'), dots=document.createElement('div');
    dots.className='tm bot'; dots.innerHTML='<span class="tdots"><span></span><span></span><span></span></span>'; box.appendChild(dots); box.scrollTop=box.scrollHeight;
    document.getElementById('tsend').disabled=true;
    let reply, pics=[];
    try{
      const r=await fetch('/api/tutor',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...context(),msgs:c.slice(-10).map(m=>({r:m.r,t:m.t+(m.v&&m.v.length?' [you showed a picture: '+m.v.map(x=>x.type).join(', ')+']':'')}))})});
      if(r.ok){ const j=await r.json(); reply=j.reply; pics=j.visuals||[]; }
      else if(r.status===429) reply=(await r.json().catch(()=>({}))).error==='limit'?`${NAME} istirahat dulu untuk hari ini 😴 Besok tanya lagi ya.`:'Pelan-pelan ya, tunggu sebentar lalu tanya lagi 🙂';
      else reply=`${NAME} lagi ga bisa jawab. Coba lagi sebentar ya.`;
    }catch(e){ reply=`${NAME} lagi ga bisa jawab. Coba lagi sebentar ya.`; }
    busy=false; document.getElementById('tsend').disabled=false;
    if(!reply) reply=`${NAME} lagi ga bisa jawab. Coba lagi sebentar ya.`;
    c.push({r:'bot',t:reply,v:pics});
    if(queue[cur]===q) draw();
  }
  // called by the practice page every time a question is shown, and when the exam rules change
  window.tutorOnQuestion=function(){ if(!on) return; fab.style.display=allowed()&&!open?'block':'none'; if(!allowed()){ open=false; document.body.classList.remove('tutor-open'); return; } let want=false; try{want=localStorage.getItem(LS)==='1';}catch(e){} if(want&&!open) setOpen(true); else if(open) draw(); };
  fetch('/api/tutor').then(r=>r.ok?r.json():null).then(j=>{ if(j&&j.on){ on=true; tutorOnQuestion(); } }).catch(()=>{});
})();
