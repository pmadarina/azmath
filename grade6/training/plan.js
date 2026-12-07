// Daily plan, by weekday (0 = Sunday). Shared by the training page and the quiz.
const QUESTIONS_PER_DAY = 10;
const PLAN = {
  1: { name: 'Soal cerita: beras & diskon', topics: ['fa_sacks', 'fa_discount'] },
  2: { name: 'Pecahan', topics: ['fa_frac_div_whole', 'frac_add_diff', 'simplify', 'fa_sacks', 'fa_discount'] },
  3: { name: 'Desimal & persen', topics: ['fa_div_pow10', 'fa_dec_div', 'fa_round_tenth', 'fa_pct_of', 'fa_discount'] },
  4: { name: 'Bilangan negatif & pola', topics: ['fa_neg_sub', 'neg_context', 'fa_sticks', 'fa_savings', 'fa_sacks'] },
  5: { name: 'Sudut & luas', topics: ['fa_protractor_two', 'dt_isosceles', 'fa_tri_in_rect', 'dt_rect_length', 'dt_third_angle'] },
  6: { name: 'Ulang campuran', topics: ['fa_sacks', 'fa_discount', 'fa_sticks', 'fa_frac_div_whole', 'fa_pct_of', 'fa_neg_sub', 'fa_div_pow10', 'fa_tri_in_rect', 'fa_savings', 'fa_divisible'] },
  0: { name: 'Santai: soal cerita', topics: ['fa_savings', 'fa_sticks', 'fa_pct_of', 'fa_sacks', 'fa_discount'] },
};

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
