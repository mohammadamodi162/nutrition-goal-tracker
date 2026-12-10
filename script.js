const KEY='nutritrack-state-v2',OLD_KEY='nutritrack-state-v1',KEEP_DAYS=7;
const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const todayKey=()=>dateKey(new Date());
const daysAgo=n=>{const d=new Date();d.setDate(d.getDate()-n);return d};
const goalDefaults={calGoal:2000,waterGoal:2000,proteinGoal:60,carbsGoal:250,fiberGoal:30};
const emptyDay=()=>({foods:[],waterLogs:[]});
const MACROS=[['protein','proteinGoal'],['carbs','carbsGoal'],['fiber','fiberGoal']];

function prune(s){
 const keep=new Set(Array.from({length:KEEP_DAYS},(_,i)=>dateKey(daysAgo(i))));
 Object.keys(s.days).forEach(k=>{if(!keep.has(k))delete s.days[k]});
 if(!s.days[todayKey()])s.days[todayKey()]=emptyDay();
}
function load(){
 try{
  let s={...goalDefaults,days:{}};
  const cur=localStorage.getItem(KEY),old=localStorage.getItem(OLD_KEY);
  if(cur){s={...s,...JSON.parse(cur)}}
  else if(old){const o=JSON.parse(old);s.calGoal=o.calGoal||2000;s.waterGoal=o.waterGoal||2000;if(o.day)s.days[o.day]={foods:o.foods||[],waterLogs:o.waterLogs||[]}}
  if(!s.days||typeof s.days!=='object')s.days={};
  Object.values(s.days).forEach(d=>{if(!Array.isArray(d.foods))d.foods=[];if(!Array.isArray(d.waterLogs))d.waterLogs=[]});
  prune(s);return s;
 }catch{const s={...goalDefaults,days:{}};prune(s);return s}
}
let state=load();
const $=id=>document.getElementById(id);
const fmt=n=>new Intl.NumberFormat('en-IN',{maximumFractionDigits:0}).format(n);
const fmt1=n=>new Intl.NumberFormat('en-IN',{maximumFractionDigits:1}).format(n);
const day=()=>{prune(state);return state.days[todayKey()]};
function totals(d){
 const t={kcal:0,protein:0,carbs:0,fiber:0,water:0};
 if(!d)return t;
 d.foods.forEach(f=>{t.kcal+=f.kcal||0;t.protein+=f.protein||0;t.carbs+=f.carbs||0;t.fiber+=f.fiber||0});
 d.waterLogs.forEach(w=>t.water+=w.ml||0);
 return t;
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{toast('Could not save data')}}
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').classList.remove('show'),2100)}

function render(){
 const d=day(),t=totals(d),cp=Math.round(t.kcal/state.calGoal*100),wp=Math.round(t.water/state.waterGoal*100);
 $('calories').textContent=fmt(t.kcal);$('cal-left').textContent=fmt(Math.max(0,state.calGoal-t.kcal));$('cal-target-label').textContent=fmt(state.calGoal)+' kcal';$('cal-bar').style.width=Math.min(cp,100)+'%';
 $('water').textContent=fmt(t.water);$('water-left').textContent=fmt(Math.max(0,state.waterGoal-t.water));$('water-target-label').textContent=fmt(state.waterGoal)+' ml';$('water-bar').style.width=Math.min(wp,100)+'%';
 $('cal-goal').value=state.calGoal;$('water-goal').value=state.waterGoal;
 MACROS.forEach(([m,g])=>{
  $(m).textContent=fmt1(t[m]);$(m+'-target-label').textContent=fmt(state[g])+' g';
  $(m+'-bar').style.width=Math.min(Math.round(t[m]/state[g]*100),100)+'%';
  $(m+'-goal').value=state[g];
 });
 renderFoods(d);renderCups(t.water);
 $('water-history').textContent=d.waterLogs.length?`${d.waterLogs.length} drink(s) logged today · ${fmt(t.water)} ml total`:'Your water log will appear here.';
 renderWeek();
}
function renderFoods(d){
 $('food-list').replaceChildren();
 if(!d.foods.length){$('food-list').innerHTML='<div class="empty"><b>🥗</b>No food logged yet.<br>Add your first meal to start tracking.</div>'}
 [...d.foods].reverse().forEach(f=>{
  const row=document.createElement('div');row.className='food-item';
  const ico=document.createElement('span');ico.className='food-icon';ico.textContent=({Breakfast:'🍳',Lunch:'🍲',Snack:'🍎',Dinner:'🥘'})[f.meal]||'🍽️';
  const meta=document.createElement('div');meta.className='food-meta';
  const name=document.createElement('b');name.textContent=f.name;
  const meal=document.createElement('small');meal.textContent=f.meal;
  const mac=document.createElement('small');mac.className='food-macros';
  mac.textContent=`P ${fmt1(f.protein||0)}g · C ${fmt1(f.carbs||0)}g · F ${fmt1(f.fiber||0)}g`;
  meta.append(name,meal,mac);
  const amount=document.createElement('span');amount.className='food-kcal';amount.textContent=fmt(f.kcal)+' kcal';
  const del=document.createElement('button');del.className='delete';del.textContent='×';del.setAttribute('aria-label','Delete '+f.name);
  del.onclick=()=>{d.foods=d.foods.filter(x=>x.id!==f.id);save();render();toast('Food entry deleted')};
  row.append(ico,meta,amount,del);$('food-list').append(row);
 });
}
function renderCups(w){
 $('cups').replaceChildren();
 const n=Math.min(12,Math.max(5,Math.ceil(state.waterGoal/250))),filled=Math.floor(w/250);
 for(let i=0;i<n;i++){const cup=document.createElement('div');cup.className='cup'+(i<filled?' full':'');cup.textContent=i<filled?'💧':'○';$('cups').append(cup)}
}
function renderWeek(){
 const chart=$('week-chart'),body=$('week-body');
 chart.replaceChildren();body.replaceChildren();
 const rows=Array.from({length:KEEP_DAYS},(_,i)=>{const dt=daysAgo(KEEP_DAYS-1-i),k=dateKey(dt);return{k,dt,has:!!state.days[k]&&(state.days[k].foods.length||state.days[k].waterLogs.length),t:totals(state.days[k])}});
 const max=Math.max(state.calGoal,...rows.map(r=>r.t.kcal));
 rows.forEach(r=>{
  const col=document.createElement('div');col.className='wcol'+(r.k===todayKey()?' today':'');
  const bar=document.createElement('div');bar.className='wbar';
  const fill=document.createElement('i');fill.style.height=Math.round(r.t.kcal/max*100)+'%';
  if(r.t.kcal>state.calGoal)fill.classList.add('over');
  bar.append(fill);
  const val=document.createElement('small');val.textContent=r.has?fmt(r.t.kcal):'–';
  const lab=document.createElement('span');lab.textContent=r.dt.toLocaleDateString('en-IN',{weekday:'short'});
  col.append(val,bar,lab);chart.append(col);
  const tr=document.createElement('tr');if(r.k===todayKey())tr.className='today';
  const cells=[r.dt.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'}),...(r.has?[fmt(r.t.kcal),fmt1(r.t.protein),fmt1(r.t.carbs),fmt1(r.t.fiber),fmt(r.t.water)]:['–','–','–','–','–'])];
  cells.forEach(c=>{const td=document.createElement('td');td.textContent=c;tr.append(td)});
  body.append(tr);
 });
 const logged=rows.filter(r=>r.has);
 const avg=k=>logged.length?logged.reduce((a,r)=>a+r.t[k],0)/logged.length:0;
 $('week-avg').textContent=logged.length?`Average over ${logged.length} logged day(s): ${fmt(avg('kcal'))} kcal · ${fmt1(avg('protein'))}g protein · ${fmt1(avg('carbs'))}g carbs · ${fmt1(avg('fiber'))}g fiber · ${fmt(avg('water'))} ml water`:'Your last 7 days will appear here. Older days are removed automatically.';
}
function addWater(ml){day().waterLogs.push({id:Date.now(),ml});save();render();toast(fmt(ml)+' ml water added')}

$('today').textContent=new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
$('add-food').onclick=$('show-food').onclick=()=>{$('food-form').classList.remove('hidden');$('food-name').focus()};
$('cancel').onclick=()=>{$('food-form').reset();$('food-msg').textContent='';$('food-form').classList.add('hidden')};
$('food-form').onsubmit=e=>{
 e.preventDefault();
 const name=$('food-name').value.trim(),kcal=Number($('food-kcal').value);
 const protein=Number($('food-protein').value||0),carbs=Number($('food-carbs').value||0),fiber=Number($('food-fiber').value||0);
 if(!name||!Number.isFinite(kcal)||kcal<=0||kcal>10000){$('food-msg').textContent='Enter a food name and valid calorie amount.';return}
 if([protein,carbs,fiber].some(v=>!Number.isFinite(v)||v<0||v>1000)){$('food-msg').textContent='Protein, carbs and fiber must be between 0 and 1000 g.';return}
 day().foods.push({id:Date.now(),name,kcal:Math.round(kcal),protein:Math.round(protein*10)/10,carbs:Math.round(carbs*10)/10,fiber:Math.round(fiber*10)/10,meal:$('meal').value});
 save();$('food-form').reset();$('food-msg').textContent='';$('food-form').classList.add('hidden');render();toast('Food added to your diary');
};
$('quick-water').onclick=()=>addWater(250);$('add-water').onclick=()=>addWater(Number($('water-amount').value));
$('save-goals').onclick=()=>{
 const c=Number($('cal-goal').value),w=Number($('water-goal').value),p=Number($('protein-goal').value),cb=Number($('carbs-goal').value),f=Number($('fiber-goal').value);
 const ok=Number.isInteger(c)&&c>=500&&c<=10000&&Number.isInteger(w)&&w>=250&&w<=10000&&Number.isFinite(p)&&p>=10&&p<=500&&Number.isFinite(cb)&&cb>=20&&cb<=1000&&Number.isFinite(f)&&f>=5&&f<=150;
 if(!ok){toast('Please enter valid targets');return}
 Object.assign(state,{calGoal:c,waterGoal:w,proteinGoal:p,carbsGoal:cb,fiberGoal:f});save();render();toast('Your targets have been saved');
};
const focusGoal=id=>()=>{$(id).scrollIntoView({behavior:'smooth',block:'center'});$(id).focus()};
$('edit-cal').onclick=focusGoal('cal-goal');$('edit-water').onclick=focusGoal('water-goal');
MACROS.forEach(([m])=>$('edit-'+m).onclick=focusGoal(m+'-goal'));
$('profile').onsubmit=e=>{e.preventDefault();const age=+$('age').value,height=+$('height').value,weight=+$('weight').value,sex=$('sex').value,activity=+$('activity').value;if(age<18||age>100||height<100||height>250||weight<25||weight>300){$('estimate-msg').textContent='Please check your age, height and weight.';return}const bmr=10*weight+6.25*height-5*age+(sex==='male'?5:-161);const estimate=Math.round(bmr*activity/50)*50;$('cal-goal').value=estimate;$('estimate-msg').textContent=`Estimated maintenance target: about ${fmt(estimate)} kcal/day. Review it, then click Save targets.`};
save();render();
const themeBtn=$('theme');
function applyTheme(t){document.documentElement.dataset.theme=t;themeBtn.textContent=t==='dark'?'☀️':'🌙';themeBtn.title=t==='dark'?'Switch to light mode':'Switch to dark mode';const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t==='dark'?'#161a1d':'#f3f7f2'}
themeBtn.onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('nutritrack-theme',t)}catch{}applyTheme(t)};
applyTheme(document.documentElement.dataset.theme||'dark');
