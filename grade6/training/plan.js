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

// Level per topic, replayed from the saved history. 2 = normal, 1 = basics.
// Down: 2 or fewer right out of 4. Up again: at least 4 right out of 5. A hint counts as not right.
function levelOf(sessions,topic){
  let level=2, block=[];
  [...sessions].sort((a,b)=>a.at<b.at?-1:1).forEach(s=>s.answers.forEach(a=>{
    if(a.topic!==topic||(a.level||2)!==level) return;
    block.push(a.ok&&!a.hint);
    const right=block.filter(Boolean).length;
    if(level===2&&block.length===4){ if(right<=2) level=1; block=[]; }
    else if(level===1&&block.length===5){ if(right>=4) level=2; block=[]; }
  }));
  return level;
}
