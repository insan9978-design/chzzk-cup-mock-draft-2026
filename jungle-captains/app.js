const players = [
  ['플레임','탑'],['파카','탑'],['러너','탑'],['룩삼','탑'],['던','탑'],['한동숙','탑'],
  ['앰비션','정글'],['소우릎','정글'],['꼴랑이','정글'],['랄로','정글'],['헤징','정글'],['삼식','정글'],
  ['큐베','미드'],['갱맘','미드'],['피닉스박','미드'],['네클릿','미드'],['소풍왔니','미드'],['강지','미드'],
  ['명훈','원딜'],['따효니','원딜'],['괴물쥐','원딜'],['고수달','원딜'],['아리사','원딜'],['서새봄','원딜'],
  ['베릴','서폿'],['와디드','서폿'],['인간젤리','서폿'],['니니아','서폿'],['탬탬버린','서폿'],['다주','서폿'],
];
const captains = [
  {name:'앰비션',role:'정글'},
  {name:'소우릎',role:'정글'},
  {name:'꼴랑이',role:'정글'},
  {name:'랄로',role:'정글'},
  {name:'헤징',role:'정글'},
  {name:'삼식',role:'정글'},
];
const draftPool = players.filter(([name])=>!captains.some(c=>c.name===name));
const laneOrder = ['탑','정글','미드','원딜','서폿'];
const draftRoles = ['탑','미드','원딜','서폿'];
const teamCount = captains.length;
const pickLimit = teamCount * draftRoles.length;
const roles = ['전체',...laneOrder];
let order=[], picks=[], filter='전체';
const $=id=>document.getElementById(id);

function renderSetup(){
  const chosen=new Set(order);
  $('startButton').disabled=order.length!==teamCount;
  $('captainOrder').innerHTML=`<div class="captain-picker-label">정글 팀장을 순서대로 선택 <span>${order.length} / ${teamCount}</span></div><div class="captain-picker">${captains.map(c=>`<button class="captain-choice ${chosen.has(c.name)?'chosen':''}" data-captain="${c.name}" ${chosen.has(c.name)?'disabled':''}><span class="role-chip role-${c.role}">${c.role}</span><strong>${c.name}</strong><span class="add-mark">${chosen.has(c.name)?'✓':'+'}</span></button>`).join('')}</div><div class="order-slots-label">드래프트 순서 <span>칸을 누르면 선택을 취소합니다</span></div><div class="order-slots">${Array.from({length:teamCount},(_,i)=>`<button class="order-slot ${order[i]?'filled':''}" data-remove="${i}"><span class="slot-number">${i+1}</span><span class="slot-captain">${order[i]||'선택 대기'}</span>${order[i]?'<span class="remove-mark">×</span>':''}</button>`).join('')}</div>`;
}
function teamIndexForPick(n){const round=Math.floor(n/teamCount),slot=n%teamCount;return round%2===0?slot:teamCount-1-slot}
function renderFilters(){$('filterBar').innerHTML=roles.map(r=>`<button class="filter-button ${filter===r?'active':''}" data-filter="${r}">${r}</button>`).join('')}
function renderDraft(){
  const done=picks.length>=pickLimit,current=done?-1:teamIndexForPick(picks.length);
  const teamName=done?'완료':order[current];
  const round=Math.floor(picks.length/teamCount)+1,pickInRound=picks.length%teamCount+1;
  $('turnSummary').textContent=done?'드래프트 완료':`현재 선택 · ${teamName} 팀 · ${round}라운드 ${pickInRound}픽`;
  $('progressText').textContent=`${picks.length} / ${pickLimit}명 선택`;
  $('undoButton').disabled=!picks.length;
  $('playerGrid').innerHTML=draftPool.filter(([,role])=>filter==='전체'||filter===role).map(([name,role])=>{
    const owner=picks.find(p=>p.name===name);
    const laneFilled=!draftRoles.includes(role)||(!done&&current>=0&&picks.some(p=>p.team===teamName&&p.role===role));
    const unavailable=Boolean(owner)||done||laneFilled;
    return `<button class="player-card ${laneFilled&&!owner?'lane-filled':''}" data-player="${name}" ${unavailable?'disabled':''} ${laneFilled&&!owner?'title="현재 팀은 이 포지션을 이미 채웠습니다"':''}><span class="role-chip role-${role}">${role}</span><span class="player-name">${name}</span>${owner?`<span class="owner-tag">${owner.team}</span>`:''}</button>`;
  }).join('');
  $('teamGrid').innerHTML=order.map((team,i)=>{
    const captain=captains.find(c=>c.name===team);
    const members=[{name:captain.name,role:captain.role,captain:true},...picks.filter(p=>p.team===team)];
    const memberRows=laneOrder.map(role=>{const member=members.find(m=>m.role===role);return `<div class="slot"><span class="slot-label">${role}</span><span class="${member?'slot-name':'slot-empty'}">${member?`${member.name}${member.captain?' · 팀장':''}`:'—'}</span></div>`}).join('');
    return `<article class="team-card ${i===current?'current':''}"><div class="team-title"><span class="team-order">${String(i+1).padStart(2,'0')}</span>${team}<span class="captain-role">정글 팀장</span></div>${memberRows}<div class="team-count">${members.length} / 5명</div></article>`;
  }).join('');
}

$('captainOrder').addEventListener('click',e=>{
  const button=e.target.closest('[data-captain]');
  if(button){if(order.length<teamCount&&!order.includes(button.dataset.captain))order.push(button.dataset.captain);renderSetup();return}
  const slot=e.target.closest('[data-remove]');
  if(slot&&order[Number(slot.dataset.remove)]){order.splice(Number(slot.dataset.remove),1);renderSetup()}
});
$('startButton').addEventListener('click',()=>{$('setup').hidden=true;$('draft').hidden=false;renderFilters();renderDraft();window.scrollTo({top:0,behavior:'smooth'})});
$('filterBar').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;filter=b.dataset.filter;renderFilters();renderDraft()});
$('playerGrid').addEventListener('click',e=>{const b=e.target.closest('[data-player]');if(!b||b.disabled)return;const [name,role]=draftPool.find(p=>p[0]===b.dataset.player);picks.push({name,role,team:order[teamIndexForPick(picks.length)]});renderDraft()});
$('undoButton').addEventListener('click',()=>{picks.pop();renderDraft()});
$('resetButton').addEventListener('click',()=>{order=[];picks=[];filter='전체';$('setup').hidden=false;$('draft').hidden=true;renderSetup();window.scrollTo({top:0,behavior:'smooth'})});
renderSetup();

