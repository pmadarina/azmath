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
  const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const fmt=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>');
  const chat=()=>{ const q=queue[cur]; if(!q) return []; return q._chat||(q._chat=[]); };

  function draw(){
    const box=document.getElementById('tmsgs'), q=queue[cur];
    if(!box||!q) return;
    const c=chat();
    box.innerHTML=`<div class="tm sys">${NAME} lihat soal yang lagi kamu kerjakan. Dia tidak akan kasih jawabannya, tapi bantu kamu sampai ketemu sendiri.</div>
      <div class="tm bot">Hai Ale! 👋 Ada yang bikin bingung di soal ini? Tanya aja ya.</div>`+c.map(m=>`<div class="tm ${m.r}">${fmt(m.t)}</div>`).join('');
    document.getElementById('tchips').innerHTML=c.length?'':['Aku ga ngerti soalnya','Kenapa jawabanku salah?','Kasih contoh yang mirip'].map(t=>`<button type="button">${t}</button>`).join('');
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
    let reply;
    try{
      const r=await fetch('/api/tutor',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...context(),msgs:c.slice(-10)})});
      if(r.ok) reply=(await r.json()).reply;
      else if(r.status===429) reply=(await r.json().catch(()=>({}))).error==='limit'?`${NAME} istirahat dulu untuk hari ini 😴 Besok tanya lagi ya.`:'Pelan-pelan ya, tunggu sebentar lalu tanya lagi 🙂';
      else reply=`${NAME} lagi ga bisa jawab. Coba lagi sebentar ya.`;
    }catch(e){ reply=`${NAME} lagi ga bisa jawab. Coba lagi sebentar ya.`; }
    busy=false; document.getElementById('tsend').disabled=false;
    if(!reply) reply=`${NAME} lagi ga bisa jawab. Coba lagi sebentar ya.`;
    c.push({r:'bot',t:reply});
    if(queue[cur]===q) draw();
  }
  // called by the practice page every time a question is shown, and when the exam rules change
  window.tutorOnQuestion=function(){ if(!on) return; fab.style.display=allowed()&&!open?'block':'none'; if(!allowed()){ open=false; document.body.classList.remove('tutor-open'); return; } let want=false; try{want=localStorage.getItem(LS)==='1';}catch(e){} if(want&&!open) setOpen(true); else if(open) draw(); };
  fetch('/api/tutor').then(r=>r.ok?r.json():null).then(j=>{ if(j&&j.on){ on=true; tutorOnQuestion(); } }).catch(()=>{});
})();
