// The plan is a sequence of exercises, not a weekly calendar: every finished exercise moves to the
// next step, so doing two in a day moves the plan on twice. Shared by the training page and the quiz.
const QUESTIONS_PER_DAY = 10;
const STEPS = [
  { name: 'Soal cerita: beras & diskon', topics: ['fa_sacks', 'fa_discount'] },
  { name: 'Pecahan', topics: ['fa_frac_div_whole', 'frac_add_diff', 'simplify', 'fa_sacks', 'fa_discount'] },
  { name: 'Desimal & persen', topics: ['fa_div_pow10', 'fa_dec_div', 'fa_round_tenth', 'fa_pct_of', 'fa_discount'] },
  { name: 'Bilangan negatif & pola', topics: ['fa_neg_sub', 'neg_context', 'fa_sticks', 'fa_savings', 'fa_sacks'] },
  { name: 'Sudut & luas', topics: ['fa_protractor_two', 'dt_isosceles', 'fa_tri_in_rect', 'dt_rect_length', 'dt_third_angle'] },
  { name: 'Soal cerita', topics: ['fa_savings', 'fa_sticks', 'fa_pct_of', 'fa_sacks', 'fa_discount'] },
  { name: 'Ulang campuran', topics: ['fa_sacks', 'fa_discount', 'fa_sticks', 'fa_frac_div_whole', 'fa_pct_of', 'fa_neg_sub', 'fa_div_pow10', 'fa_tri_in_rect', 'fa_savings', 'fa_divisible'] },
];
const PLAN = STEPS;   // older name, kept for the readiness check

// Next exercise: one step on from the number of exercises done so far. A step whose topics are all
// exam-ready already is skipped, so the plan spends the time where the exam level is not reached yet.
function nextStep(sessions){
  const done=sessions.filter(s=>s.answers&&!/^Bab /.test(s.plan||'')).length;
  for(let k=0;k<STEPS.length;k++){
    const i=(done+k)%STEPS.length, st=STEPS[i];
    if(!st.topics.every(t=>examReady(sessions,t))) return {...st,index:i,number:done+1};
  }
  const i=done%STEPS.length;
  return {...STEPS[i],index:i,number:done+1};
}

// Adaptive level per topic, replayed answer by answer from the saved history (and the answers of
// the session in progress). 2 = exam level, 1 = basics. Right without a hint goes up, anything else goes down.
function levelOf(sessions,topic){
  let level=2;
  [...sessions].sort((a,b)=>a.at<b.at?-1:1).forEach(s=>s.answers.forEach(a=>{
    if(!a||a.topic!==topic) return;
    level=(a.ok&&!a.hint)?2:1;
  }));
  return level;
}
// Ready for the exam: the last 3 answers at exam level were all right, without hints.
function examReady(sessions,topic){
  const last=[...sessions].sort((a,b)=>a.at<b.at?-1:1).flatMap(s=>s.answers)
    .filter(a=>a.topic===topic&&(a.level||2)===2).slice(-3);
  return last.length===3&&last.every(a=>a.ok&&!a.hint);
}
