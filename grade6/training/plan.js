// The plan is a sequence of exercises, not a weekly calendar. Where it goes next depends on how the
// last exercise on the current step went (see nextStep), so doing two in a day can move it on twice.
// Shared by the training page and the quiz.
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

// Adaptive plan. Replays the daily exercises in order; for the step that was current:
//   forward  if at least 8 of 10 were right at exam level (level 2, no hint),
//   easier   if 4 or fewer were right at all: the same step again, every question starting at the basic
//            level and climbing back up within the exercise as answers come in right,
//   otherwise repeat it, as many times as it takes.
// Steps whose topics are all exam-ready are skipped when moving forward.
const STEP_RULE={forward:0.8, easier:0.4};
const OLD_NAMES={'Santai: soal cerita':'Soal cerita'};
// After a Trial UAS, the topics answered wrong come first, until each has been right twice at exam
// level (no hint) in later practice. The main plan carries on from where it was after that.
const FIX_NAME='Perbaiki Trial';
function trialFix(sorted){
  let i=sorted.length-1;
  while(i>=0&&sorted[i].plan!=='Bab Trial UAS') i--;
  if(i<0) return [];
  const later=sorted.slice(i+1).flatMap(s=>s.answers||[]);
  return [...new Set(sorted[i].answers.filter(a=>!a.ok||a.hint).map(a=>a.topic))]
    .filter(t=>later.filter(a=>a.topic===t&&a.ok&&!a.hint&&(a.level||2)===2).length<2);
}
function nextStep(sessions){
  const sorted=[...sessions].sort((a,b)=>a.at<b.at?-1:1);
  const ready=t=>examReady(sorted,t);
  const skipFrom=i=>{ for(let k=0;k<STEPS.length;k++){ const j=(i+k)%STEPS.length; if(!STEPS[j].topics.every(ready)) return j; } return i%STEPS.length; };
  let step=0, tries=0, n=0, last='';
  sorted.forEach(s=>{
    if(!s.answers||/^Bab /.test(s.plan||'')) return;
    n++;
    const name=OLD_NAMES[s.plan]||s.plan;
    if(STEPS[step].name!==name) return;            // an exercise from the old weekday plan: counted, not judged
    const total=s.answers.length||1;
    const exam=s.answers.filter(a=>a.ok&&!a.hint&&(a.level||2)===2).length/total;
    const any=s.answers.filter(a=>a.ok&&!a.hint).length/total;
    tries++;
    if(exam>=STEP_RULE.forward){ step=skipFrom(step+1); tries=0; last='maju'; }
    else if(any<=STEP_RULE.easier) last='dasar';
    else last='ulang';
  });
  step=skipFrom(step);
  const fix=trialFix(sorted);
  if(fix.length) return {name:FIX_NAME,topics:fix,index:step,number:n+1,tries,last:'fix',easy:false,count:Math.min(24,Math.max(QUESTIONS_PER_DAY,fix.length*2))};
  return {...STEPS[step],index:step,number:n+1,tries,last,easy:last==='dasar'};
}

// Adaptive level per topic, replayed answer by answer from the saved history (and the answers of
// the session in progress). 2 = exam level, 1 = basics. Right without a hint goes up, anything else goes down.
function levelOf(sessions,topic,start=2){
  let level=start;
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
