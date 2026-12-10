const state = {school: 0, week: 'all', view: 'all'};
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(){
 const school=schools[state.school];
 const weeks=school.weeks.filter(w=>state.week==='all'||String(w.week)===state.week);
 $('#content').innerHTML=weeks.map(w=>{
 const heading=`<div class="week-title"><span class="week-num">WEEK 0${w.week}</span><h2>${esc(w.title)}</h2></div>`;
 const table=`<div class="table-wrap"><table><thead><tr><th>天次 / 日期</th><th>日主題</th>${school.timeSlots.map(t=>`<th>${esc(t.period)}<br>${esc(t.time)}</th>`).join('')}</tr></thead><tbody>${w.days.map(d=>`<tr><td><span class="day-label">${esc(d.day)}</span><br><span class="date">日期待填</span></td><td>${esc(d.theme)}</td>${d.lessons.map(l=>`<td>${esc(l)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 const cards=`<div class="safety"><strong>安全督導：</strong>${esc(w.safetyNote)} 每班 6 組，每組 4–5 人。火源、熱水與銳器須依場地及學校規範管理。</div><div class="material-grid">${w.days.map(d=>`<article class="material-card"><span class="source">${esc(d.day)} · 課程來源：${esc(d.source)}</span><h3>${esc(d.theme)}</h3><h4>工具與設備 <small>共用 / 借用</small></h4><p>${d.tools.map(esc).join('、')}</p><h4>材料與耗材 <small>列入預算</small></h4><p>${d.consumables.map(esc).join('、')}</p></article>`).join('')}</div>`;
 return `<section class="section week">${heading}${state.view!=='materials'?`<p class="kicker">SCHEDULE / 課程表</p>${table}`:''}${state.view!=='schedule'?`<p class="kicker">MATERIALS / 材料清單</p>${cards}`:''}</section>`;
 }).join('');
 $('#budget').hidden=state.view==='schedule';
}
$('#school').innerHTML=schools.map((s,i)=>`<option value="${i}">${esc(s.school)}</option>`).join('');
$('#school').addEventListener('change',e=>{state.school=Number(e.target.value);render()});
for(const [id,key] of [['week-filter','week'],['view-filter','view']]){ $(`#${id}`).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;state[key]=b.dataset.value;for(const item of e.currentTarget.querySelectorAll('button')){const active=item===b;item.classList.toggle('active',active);item.setAttribute('aria-pressed',String(active))}render()}) }
render();
