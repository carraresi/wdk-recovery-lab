const $=id=>document.getElementById(id)
const tabs=[...document.querySelectorAll('[data-scene]')]
const lamps=[...document.querySelectorAll('.progress i')]
const scenes=[
 ['The first address changed.', 'The developer set a fixed index during testing. Change the highlighted value so the app opens the address the customer requested.', 'A fixed number can pass one check. Which value changes with every request?', '1'],
 ['The first check passes.', 'A teammate tested the first address and called it a day. Review what happens when the customer switches to a second address.', 'Try index 1. It fixes the second lookup but breaks the first. The function already receives the right index.', '0'],
 ['The path looks right.', 'The app now reads saved addresses from a cache. Check whether it looks up the entry that belongs to this request.', 'The path comes from the account. The cached address comes from a separate lookup. Both need the same index.', '0']
]
let scene=0
const solved=[false,false,false]
const choices=scenes.map(s=>s[3])
const pathFor=i=>"m/84'/1'/0'/0/"+i
const records=snapshot||addresses.map((address,i)=>({address,network:'testnet',path:pathFor(i)}))
const short=a=>a.slice(0,8)+'…'+a.slice(-6)
const make=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;return e}
function pattern(target,text){
 const ns='http://www.w3.org/2000/svg'
 const svg=document.createElementNS(ns,'svg')
 svg.setAttribute('viewBox','-105 -105 210 210');svg.setAttribute('aria-hidden','true')
 const first=text===addresses[0],u=first?5:8,v=first?25:18
 for(let j=0;j<18;j++){
  const line=document.createElementNS(ns,'path')
  let d=''
  for(let n=0;n<=240;n++){
   const t=n*Math.PI/120, r=46+j*1.85+v*Math.sin(u*t+j*.21)*.82
   d+=(n?'L':'M')+(r*Math.sin(t)).toFixed(2)+' '+(r*Math.cos(t)).toFixed(2)
  }
  line.setAttribute('d',d+'Z');line.setAttribute('fill','none');line.setAttribute('stroke','currentColor');line.setAttribute('stroke-width','1.6')
  svg.append(line)
 }
 $(target).replaceChildren(svg)
}
function progress(){
 lamps.forEach((el,i)=>el.classList.toggle('done',solved[i]))
 $('score').textContent=solved.filter(Boolean).length+' of 3 fixed'
 tabs.forEach((el,i)=>el.querySelector('small').textContent=solved[i]?'✓':'0'+(i+1))
}
function setup(i){
 scene=i
 tabs.forEach((el,n)=>el.setAttribute('aria-pressed',String(i===n)))
 $('challenge').textContent=scenes[i][0];$('brief').textContent=scenes[i][1];$('hint').textContent=scenes[i][2]
 $('hint').hidden=true;$('hintToggle').textContent='Show hint';$('hintToggle').setAttribute('aria-expanded','false')
 $('inspect').open=false
 const edit=make('select','')
 edit.setAttribute('aria-label',i===2?'Cache key':'Address index')
 for(const value of ['0','1','index']){
  const option=make('option',value);option.value=value;edit.append(option)
 }
 edit.value=choices[i]
 edit.onchange=()=>{
  choices[scene]=edit.value;solved[scene]=false;progress()
  $('proof').className='proof pending';$('badge').textContent='Needs a rerun'
  $('status').textContent='Code changed';$('explain').textContent='Run the check again to compare the new selection.'
  $('next').hidden=true;$('inspect').open=false
 }
 const body=i===2?['  const a = await open(index)','  const address = cache[?]','  return { ...a, address }']:['  const selected = ?','  const a = await open(selected)','  return a']
 const lines=['async function restore(index) {',...body,'}']
 $('lines').replaceChildren()
 lines.forEach((line,n)=>{
  const row=make('div',''),code=make('div','')
  row.className='line'
  for(const t of line.split(/(async function|const |await |return |\?)/)){
   if(t==='?'){code.append(edit);row.className+=' edit'}
   else if(/^(async function|const |await |return )$/.test(t))code.append(make('b',t))
   else code.append(t)
  }
  row.append(make('span',String(n+1)),code);$('lines').append(row)
 })
 return runCheck()
}
async function runCheck(){
 const choice=choices[scene],current=scene,observed=[]
 $('run').disabled=true
 const derive=async({index})=>{
  const selected=choice==='index'?index:Number(choice)
  const entry=current===2?{...records[index],address:records[selected].address}:records[selected]
  observed[index]=entry;return entry
 }
 let reason='VERIFIED',i=1
 try{await checkRecovery(derive)}catch(e){reason=e.code||'CHECK_UNAVAILABLE';i=e.index??0}
 $('run').disabled=false
 const pass=reason==='VERIFIED'
 solved[current]=pass;progress()
 const want=addresses[i],got=observed[i].address
 $('proof').className=pass?'proof good':'proof'
 $('badge').textContent=pass?'2 of 2 match':'Hold release'
 $('beforeShort').textContent=short(want);$('afterShort').textContent=short(got)
 $('relation').textContent=want===got?'=':'≠'
 pattern('before',want);pattern('after',got)
 $('ledger').replaceChildren()
 for(let k=0;k<2;k++){
  const row=make('div',''),seen=observed[k],ok=pass||k<i
  row.className='row'
  const label=make('b',!seen?'Not run':ok?'✓ Match':reason==='PATH_CHANGED'?'Path changed':'Address changed')
  if(ok)label.className='ok'
  row.append(make('span','Address '+k),make('code',short(addresses[k])),label);$('ledger').append(row)
 }
 $('status').textContent=reason+'  /  '+(pass?'Both addresses':'Address '+i)
 $('explain').textContent=pass?'The app used each requested index. Both paths and addresses match the saved references.':reason==='ADDRESS_CHANGED'?'The path matches, but the cache returned the address for index '+choice+'. Fix the lookup before releasing.':'The app requested index '+i+' and opened index '+choice+'. The check stops at the first mismatch.'
 $('trace').replaceChildren()
 observed.forEach((a,k)=>{
  $('trace').append(make('b','Address '+k),make('code',['Expected   '+pathFor(k),addresses[k],'Update     '+a.path,a.address].join('\n')))
 })
 $('next').hidden=!pass;$('next').textContent=solved.every(Boolean)?'Take the test into your app ↗':'Next scenario →'
}
tabs.forEach((el,n)=>el.onclick=()=>setup(n))
$('run').onclick=async()=>{await runCheck();if(window.innerWidth<=850)$('proof').scrollIntoView({block:'nearest'})}
$('hintToggle').onclick=()=>{
 const open=$('hint').hidden;$('hint').hidden=!open
 $('hintToggle').textContent=open?'Hide hint':'Show hint';$('hintToggle').setAttribute('aria-expanded',String(open))
}
$('reset').onclick=()=>{choices[scene]=scenes[scene][3];return setup(scene)}
$('learn').onclick=()=>$('guide').showModal()
$('close').onclick=()=>$('guide').close()
$('next').onclick=()=>{
 if(solved.every(Boolean))return $('guide').showModal()
 let i=(scene+1)%3;while(solved[i])i=(i+1)%3
 setup(i);tabs[i].focus();tabs[i].scrollIntoView({block:'nearest'})
}
$('moduleDraft').href='data:text/markdown;charset=utf-8,'+encodeURIComponent(moduleFile)
$('download').href='data:text/javascript;charset=utf-8,'+encodeURIComponent(testFile)
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('commands').textContent);$('copy').textContent='Copied'}
 catch{const range=document.createRange();range.selectNodeContents($('commands'));const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);$('copy').textContent='Commands selected. Copy to continue.'}
}
$('source').textContent=snapshot?'SDK replay':'Simulation'
$('mode').textContent=snapshot?'Local SDK snapshot':'Browser simulation'
$('scope').textContent=snapshot?'This page compares recorded WDK results with independent references.':'The comparison runs here on fixed data. The downloaded test runs WDK.'
setup(0)
