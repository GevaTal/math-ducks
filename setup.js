// The setup screen
document.head.insertAdjacentHTML('beforeend',`<style>
#setup{z-index:7;background:#0f8fa3;color:var(--ink);place-content:start center;gap:14px}
#setup h2{color:#fff;font-size:clamp(32px,6vmin,52px)}#setup>p{color:#fff;margin:0;font-weight:700;font-size:19px}
#rows{display:grid;gap:14px;width:min(94vw,720px)}
.row{position:relative;display:grid;grid-template-columns:104px minmax(0,1fr);gap:6px 16px;background:#fff;border-radius:24px;padding:16px;text-align:right}
.row.bad{box-shadow:0 0 0 5px var(--coral)}
.row .me svg{display:block;width:104px;height:104px}
.row .me button{display:block;width:100%;min-height:44px;margin-top:6px;border-radius:12px;background:var(--sand);font-weight:700}
.row label{display:block;font-weight:700;font-size:16px;margin:2px 0}
.row input{width:100%;height:52px;border:3px solid #d5c69c;border-radius:14px;padding:0 12px;font:700 20px Rubik,Arial,sans-serif;color:var(--ink);background:#fff;-webkit-user-select:text;user-select:text}
.row input:focus{outline:0;border-color:var(--ink)}
.row .f{display:flex;gap:8px;margin-bottom:8px}.row .hear{flex:none;min-height:52px;padding:0 14px;border-radius:14px;background:var(--sun);font-weight:700;font-size:17px}
.row .fix{background:var(--sand);border-radius:14px;padding:6px 10px 10px;margin-bottom:8px}.row .fix[hidden]{display:none}.row .fix input{direction:ltr;text-align:left}
.row .pick{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 8px}.row .pick button{min-width:52px;min-height:48px;padding:0 14px;border-radius:14px;background:var(--sand);font-weight:700;font-size:19px}
.row .del{position:absolute;left:10px;top:8px;min-height:44px;padding:0 12px;background:none;font-weight:700;color:#b5302a}
#edit{position:absolute;left:16px;top:16px;min-height:48px;padding:0 18px;border-radius:14px;background:#ffffff30;color:#fff;font-weight:700}
#setup .add{min-height:56px;padding:0 26px;border-radius:18px;background:#ffffff30;color:#fff;font-weight:700;font-size:20px}#setup button[hidden]{display:none}
@media(max-width:500px){.row{grid-template-columns:76px minmax(0,1fr);padding:12px}.row .me svg{width:76px;height:76px}}
</style>`);
document.body.insertAdjacentHTML('beforeend','<div class="full" id="setup" hidden><h2>מי משחק?</h2><p id="tip" role="status"></p><div id="rows"></div><button class="add" id="more">להוסיף שחקן</button><button class="go" id="begin">מתחילים!</button><button class="add" id="undo">ביטול</button></div>');
document.querySelector('.set').insertAdjacentHTML('afterbegin','<button class="tog" id="who">שחקנים</button>');
// The turn screen covers the header, so it gets the button too
$('card').insertAdjacentHTML('beforeend','<button id="edit">שחקנים</button>');
let draft=[];
const TIP='השמות נשמרים רק במכשיר הזה';
function setup(){
  clear();busy=true;P=null;for(const i of['card','hatch','album'])$(i).hidden=true;
  // was: where this player's stars and ducks are now
  draft=PLAYERS.length?PLAYERS.map((p,i)=>({...p,was:i})):[blank()];
  $('undo').hidden=!PLAYERS.length;$('tip').textContent=TIP;$('setup').hidden=false;rows();
}
function blank(){return{name:'',said:'',nick:'',nickSaid:'',boy:null,age:null,hair:0,skin:1}}
function rows(){
  const field=(k,label,ph)=>`<label>${label}<span class="f"><input data-k="${k}" maxlength="14" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="${ph}"><button class="hear" data-hear="${k}">להשמיע</button></span></label>`
    +`<label class="fix" data-fix="${k}">לא נשמע טוב? אפשר לכתוב באנגלית איך אומרים<input data-k="${k==='name'?'said':'nickSaid'}" maxlength="24" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Alma"></label>`;
  $('rows').innerHTML=draft.map((_,i)=>`<div class="row" data-i="${i}"><div class="me"><svg viewBox="0 0 100 100" aria-hidden="true"></svg><button data-do="hair">שיער</button><button data-do="skin">עור</button></div><div>`
    +field('name','שם','איך קוראים לך?')+field('nick','כינוי (לא חובה)','למשל: נינוש')
    +'<div class="pick" role="group" aria-label="בן או בת"><button data-boy="0">בת</button><button data-boy="1">בן</button></div>'
    +'<label>גיל</label><div class="pick" role="group" aria-label="גיל">'+[3,4,5,6].map(a=>`<button data-age="${a}">${a===6?'6 ומעלה':a}</button>`).join('')+'</div></div>'
    +(draft.length>1?'<button class="del" data-do="del">להסיר</button>':'')+'</div>').join('');
  $('rows').querySelectorAll('input').forEach(e=>e.value=draft[e.closest('.row').dataset.i][e.dataset.k]||'');
  $('more').hidden=draft.length>3;draft.forEach((_,i)=>paint(i));
}
function paint(i){
  const p=draft[i],e=$('rows').children[i],l=LOOKS[+!!p.boy],h=l[p.hair%l.length];
  e.querySelector('svg').innerHTML=face(h[0],h[1],h[2],SHIRTS[i],TONES[p.skin]);
  e.querySelectorAll('[data-boy]').forEach(b=>b.setAttribute('aria-pressed',p.boy!==null&&+b.dataset.boy===+p.boy));
  e.querySelectorAll('[data-age]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.age===p.age));
  // The English spelling is offered once the name was heard
  e.querySelectorAll('[data-fix]').forEach(f=>{const k=f.dataset.fix;f.hidden=!(p['heard'+k]||p[k==='name'?'said':'nickSaid'])});
}
const fine=r=>{r.classList.remove('bad');$('tip').textContent=TIP};
function hear(p,k){
  const n=p[k].trim(),said=(k==='name'?p.said:p.nickSaid).trim();if(!n)return;
  const old=TEAM.said,on=S.snd;TEAM.said=[[n,said||n]];S.snd=true;
  speak(k==='name'?'עכשיו התור של '+n:'כל הכבוד, '+n+'!');TEAM.said=old;S.snd=on;
}
$('rows').addEventListener('input',e=>{const r=e.target.closest('.row');draft[r.dataset.i][e.target.dataset.k]=e.target.value;fine(r)});
$('rows').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()});
$('rows').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;e.preventDefault();
  const i=+b.closest('.row').dataset.i,p=draft[i],d=b.dataset;
  if(d.hear){hear(p,d.hear);if(p[d.hear].trim())p['heard'+d.hear]=true;else b.previousElementSibling.focus()}
  if(d.boy){p.boy=d.boy==='1';p.hair=0}
  if(d.age)p.age=+d.age;
  if(d.do==='hair')p.hair=(p.hair+1)%LOOKS[+!!p.boy].length;
  if(d.do==='skin')p.skin=(p.skin+1)%TONES.length;
  if(d.do==='del'){draft.splice(i,1);rows();return}
  fine(b.closest('.row'));paint(i);
};
$('more').onclick=()=>{draft.push(blank());rows();$('rows').lastChild.scrollIntoView({block:'center'})};
$('undo').onclick=()=>{$('setup').hidden=true;start()};
$('who').onclick=setup;
$('edit').onclick=e=>{e.stopPropagation();setup()};
$('begin').onclick=()=>{
  const bad=draft.findIndex(p=>!p.name.trim()||p.boy===null||!p.age);
  if(bad>=0){
    const p=draft[bad],e=$('rows').children[bad];e.classList.add('bad');e.scrollIntoView({block:'center'});
    $('tip').textContent='חסר: '+[!p.name.trim()&&'שם',p.boy===null&&'בן או בת',!p.age&&'גיל'].filter(Boolean).join(', ');return;
  }
  // Each player keeps the stars and ducks they had
  const keep=(k,d)=>draft.map(p=>p.was===undefined?d():S[k][p.was]),now=draft.findIndex(p=>p.was===S.turn),egg=draft.findIndex(p=>p.was===S.hatch);
  S={...S,egg:keep('egg',()=>0),got:keep('got',()=>[]),friend:keep('friend',()=>null),stars:keep('stars',()=>0),recent:draft.map(()=>[]),turn:Math.max(0,now),hatch:egg<0?null:egg};
  save();
  try{localStorage.setItem('duck-game-players',JSON.stringify(draft.map(p=>({name:p.name.trim(),said:p.said.trim(),nick:p.nick.trim(),nickSaid:p.nickSaid.trim(),boy:p.boy,age:p.age,hair:p.hair,skin:p.skin}))))}
  catch{$('tip').textContent='אי אפשר לשמור במכשיר הזה. אולי הדפדפן במצב פרטי';return}
  location.reload();
};
