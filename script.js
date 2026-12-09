const KEY='nutritrack-state-v1';
const todayKey=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const defaults={day:todayKey(),calGoal:2000,waterGoal:2000,foods:[],waterLogs:[]};
function load(){try{const s={...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')};if(s.day!==todayKey()){s.day=todayKey();s.foods=[];s.waterLogs=[]}if(!Array.isArray(s.foods))s.foods=[];if(!Array.isArray(s.waterLogs))s.waterLogs=[];return s}catch{return {...defaults}}}
let state=load();
const $=id=>document.getElementById(id);
const fmt=n=>new Intl.NumberFormat('en-IN',{maximumFractionDigits:0}).format(n);
const calories=()=>state.foods.reduce((a,x)=>a+x.kcal,0);
const water=()=>state.waterLogs.reduce((a,x)=>a+x.ml,0);
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').classList.remove('show'),2100)}
function render(){
 const c=calories(),w=water(),cp=Math.round(c/state.calGoal*100),wp=Math.round(w/state.waterGoal*100);
 $('calories').textContent=fmt(c);$('cal-left').textContent=fmt(Math.max(0,state.calGoal-c));$('cal-target-label').textContent=fmt(state.calGoal)+' kcal';$('cal-bar').style.width=Math.min(cp,100)+'%';
 $('water').textContent=fmt(w);$('water-left').textContent=fmt(Math.max(0,state.waterGoal-w));$('water-target-label').textContent=fmt(state.waterGoal)+' ml';$('water-bar').style.width=Math.min(wp,100)+'%';
 $('cal-goal').value=state.calGoal;$('water-goal').value=state.waterGoal;
 $('food-list').replaceChildren();
 if(!state.foods.length){$('food-list').innerHTML='<div class="empty"><b>🥗</b>No food logged yet.<br>Add your first meal to start tracking.</div>'}
 [...state.foods].reverse().forEach(f=>{const row=document.createElement('div');row.className='food-item';const ico=document.createElement('span');ico.className='food-icon';ico.textContent=({Breakfast:'🍳',Lunch:'🍲',Snack:'🍎',Dinner:'🥘'})[f.meal]||'🍽️';const meta=document.createElement('div');meta.className='food-meta';const name=document.createElement('b');name.textContent=f.name;const meal=document.createElement('small');meal.textContent=f.meal;meta.append(name,meal);const amount=document.createElement('span');amount.className='food-kcal';amount.textContent=fmt(f.kcal)+' kcal';const del=document.createElement('button');del.className='delete';del.textContent='×';del.setAttribute('aria-label','Delete '+f.name);del.onclick=()=>{state.foods=state.foods.filter(x=>x.id!==f.id);save();render();toast('Food entry deleted')};row.append(ico,meta,amount,del);$('food-list').append(row)});
 $('cups').replaceChildren();const n=Math.min(12,Math.max(5,Math.ceil(state.waterGoal/250))),filled=Math.floor(w/250);for(let i=0;i<n;i++){const cup=document.createElement('div');cup.className='cup'+(i<filled?' full':'');cup.textContent=i<filled?'💧':'○';$('cups').append(cup)}
 $('water-history').textContent=state.waterLogs.length?`${state.waterLogs.length} drink(s) logged today · ${fmt(w)} ml total`:'Your water log will appear here.';
}
function addWater(ml){state.waterLogs.push({id:Date.now(),ml});save();render();toast(fmt(ml)+' ml water added')}
$('today').textContent=new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
$('add-food').onclick=$('show-food').onclick=()=>{$('food-form').classList.remove('hidden');$('food-name').focus()};
$('cancel').onclick=()=>{$('food-form').reset();$('food-form').classList.add('hidden')};
$('food-form').onsubmit=e=>{e.preventDefault();const name=$('food-name').value.trim(),kcal=Number($('food-kcal').value);if(!name||!Number.isFinite(kcal)||kcal<=0||kcal>10000){$('food-msg').textContent='Enter a food name and valid calorie amount.';return}state.foods.push({id:Date.now(),name,kcal:Math.round(kcal),meal:$('meal').value});save();$('food-form').reset();$('food-form').classList.add('hidden');render();toast('Food added to your diary')};
$('quick-water').onclick=()=>addWater(250);$('add-water').onclick=()=>addWater(Number($('water-amount').value));
$('save-goals').onclick=()=>{const c=Number($('cal-goal').value),w=Number($('water-goal').value);if(!Number.isInteger(c)||c<500||c>10000||!Number.isInteger(w)||w<250||w>10000){toast('Please enter valid targets');return}state.calGoal=c;state.waterGoal=w;save();render();toast('Your targets have been saved')};
$('edit-cal').onclick=()=>{$('cal-goal').scrollIntoView({behavior:'smooth',block:'center'});$('cal-goal').focus()};
$('edit-water').onclick=()=>{$('water-goal').scrollIntoView({behavior:'smooth',block:'center'});$('water-goal').focus()};
$('profile').onsubmit=e=>{e.preventDefault();const age=+$('age').value,height=+$('height').value,weight=+$('weight').value,sex=$('sex').value,activity=+$('activity').value;if(age<18||age>100||height<100||height>250||weight<25||weight>300){$('estimate-msg').textContent='Please check your age, height and weight.';return}const bmr=10*weight+6.25*height-5*age+(sex==='male'?5:-161);const estimate=Math.round(bmr*activity/50)*50;$('cal-goal').value=estimate;$('estimate-msg').textContent=`Estimated maintenance target: about ${fmt(estimate)} kcal/day. Review it, then click Save targets.`};
render();
