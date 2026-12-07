---
permalink: /assets/site.js
---
(() => {
  const prefix='signal-plane:v1:';
  const completed = key => { try { return localStorage.getItem(prefix+key)==='yes'; } catch { return false; } };
  for (const checkbox of document.querySelectorAll('[data-complete]')) {
    const key=checkbox.dataset.complete;
    checkbox.checked=completed(key);
    checkbox.addEventListener('change', ()=>{
      try { localStorage.setItem(prefix+key, checkbox.checked?'yes':'no'); updateProgress(); }
      catch { const status=document.querySelector('[data-storage-error]'); if(status)status.hidden=false; }
    });
  }
  const updateProgress = () => {
    for (const progress of document.querySelectorAll('[data-progress]')) {
      const items=progress.dataset.progress.split(',');
      const count=items.filter(completed).length;
      progress.value=count;
      const label=progress.parentNode.querySelector('[data-progress-label]');
      if(label) label.textContent=count+' / '+items.length+' lessons checked on this device';
    }
  };
  updateProgress();
  const filters=[...document.querySelectorAll('[data-filter]')];
  for(const filter of filters) filter.addEventListener('click',()=>{
    const category=filter.dataset.filter;
    for(const b of filters)b.setAttribute('aria-pressed', String(b===filter));
    let shown=0;
    for(const card of document.querySelectorAll('[data-category]')) {
      card.hidden=category!=='All'&&card.dataset.category!==category;
      if(!card.hidden)shown++;
    }
    const label=document.querySelector('[data-count]');
    if(label) label.textContent=shown+' tools shown';
  });
})();

for(const form of document.querySelectorAll('.news-filters')) {
  const result=form.parentElement.querySelector('[data-news-results]');
  const rows=[...result.querySelectorAll('[data-news-entry]')];
  const sections=[...result.querySelectorAll('[data-news-section]')];
  const count=form.querySelector('[data-news-count]');
  function filterNews() {
    const {q,event,month}=Object.fromEntries(new FormData(form).entries());
    const words=q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let n=0;
    for(const row of rows){
      const text=row.textContent.toLowerCase();
      row.hidden=Boolean((event&&row.dataset.event!==event)||(month&&row.dataset.month!==month)||words.some(w=>!text.includes(w)));
      if(!row.hidden)n++;
    }
    for(const group of sections)group.hidden=![...group.querySelectorAll('[data-news-entry]')].some(row=>!row.hidden);
    count.textContent=n?n+' announcements shown':'No announcements match these filters.';
  }
  form.hidden=false;
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('input',filterNews);
  form.addEventListener('reset',e=>{ e.preventDefault(); for (const key of ['q','event','month']) form.elements.namedItem(key).value=''; filterNews(); });
  filterNews();
}

for (const figure of document.querySelectorAll('[data-lab-figure]')) {
  figure.classList.add('lab-enhanced');
  const buttons=[...figure.querySelectorAll('[data-lab-node]')];
  const lights=[...figure.querySelectorAll('[data-light]')];
  function activate(key) {
    for (const button of buttons) button.setAttribute('aria-pressed',String(button.dataset.labNode===key));
    for (const light of lights) light.classList.toggle('lit',light.dataset.light===key);
  }
  buttons.forEach((b,i)=> {
    b.addEventListener('click',()=>activate(b.dataset.labNode));
    b.addEventListener('keydown',e=>{
      if(!['ArrowRight','ArrowLeft'].includes(e.key)) return;
      e.preventDefault();
      const target=buttons[(i+(e.key==='ArrowRight'?1:buttons.length-1))%buttons.length];
      target.focus();
      activate(target.dataset.labNode);
    });
  });
}
for (const quiz of document.querySelectorAll('[data-lesson-quiz]')) {
  const cards=[...quiz.querySelectorAll('[data-quiz-card]')];
  const count=quiz.querySelector('[data-quiz-count]');
  const summary=quiz.querySelector('[data-quiz-summary]');
  let active=0,score=0;
  quiz.classList.add('quiz-active');
  const sync=()=>{
    cards.forEach((card,i)=>card.hidden=i!==active);
    count.hidden=false;
    count.textContent=active<cards.length?String(active+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0'):'DONE / 0'+cards.length;
  };
  for(const [i,card] of cards.entries()){
    const field=card.querySelector('fieldset');
    const legend=card.querySelector('legend');
    const check=card.querySelector('[data-check-answer]');
    const next=card.querySelector('[data-next-card]');
    const feedback=card.querySelector('[data-feedback]');
    const buttons=card.querySelector('.quiz-buttons');
    buttons.hidden=false;
    legend.tabIndex=-1;
    check.addEventListener('click',()=>{
      const selection=field.querySelector('input:checked');
      feedback.hidden=false;
      if(!selection){
        feedback.dataset.result='missing';
        feedback.textContent='Choose an answer before checking.';
        feedback.focus();
        return;
      }
      const good=selection.value===card.dataset.key;
      if(good)score++;
      for(const input of field.querySelectorAll('input')){
        const label=input.closest('label');
        if(input.value===card.dataset.key)label.classList.add('answer-key');
        if(!good&&input===selection)label.classList.add('answer-miss');
      }
      field.disabled=true;
      feedback.dataset.result=good?'correct':'incorrect';
      feedback.textContent=(good?'Correct. ':'Not quite. ')+card.querySelector('[data-explanation]').content.textContent.trim();
      check.hidden=true;
      next.hidden=false;
      feedback.focus();
    });
    next.addEventListener('click',()=>{
      active=i+1;
      sync();
      if(active<cards.length){cards[active].querySelector('legend').focus();return;}
      summary.hidden=false;
      summary.querySelector('[data-quiz-score]').textContent=score+' of '+cards.length+' correct';
      summary.querySelector('[data-quiz-advice]').textContent=score===cards.length?'Nice work. Try applying the same decision to the lab or continue to the next lesson.':'Revisit the decision diagram and try the scenarios again. Lab evidence still matters more than a quiz score.';
      summary.focus();
    });
  }
  quiz.querySelector('[data-quiz-retry]').addEventListener('click',()=>{
    active=0;score=0;summary.hidden=true;
    for(const card of cards){
      const field=card.querySelector('fieldset');
      field.disabled=false;
      for(const input of field.querySelectorAll('input')){input.checked=false;input.closest('label').classList.remove('answer-key','answer-miss');}
      const feedback=card.querySelector('[data-feedback]');
      feedback.hidden=true;feedback.textContent='';
      card.querySelector('[data-check-answer]').hidden=false;
      card.querySelector('[data-next-card]').hidden=true;
    }
    sync();
    cards[0].querySelector('legend').focus();
  });
  sync();
}

for(const room of document.querySelectorAll('[data-case]')){
 const stages=[...room.querySelectorAll('[data-case-stage]')];
 const indicator=room.querySelector('[data-case-progress]');
 const debrief=room.querySelector('[data-case-debrief]');
 const recap=debrief.querySelector('[data-case-recap]');
 let current=0,decisions=[];
 room.classList.add('case-active');
 function render(){
  stages.forEach((s,i)=>s.hidden=i!==current);
  indicator.hidden=false;
  indicator.textContent=current===stages.length?'DEBRIEF':'DECISION '+(current+1)+' / '+stages.length;
 }
 function end(){
  const decision=decisions.reduce((sum,x)=>sum+(x.kind==='best'?2:x.kind==='partial'?1:0),0);
  const cited=decisions.filter(x=>x.cited).length;
  debrief.hidden=false;
  debrief.querySelector('[data-case-score]').textContent=(decision+cited)+' / 9 evidence-based score';
  debrief.querySelector('[data-case-scoretext]').textContent=decision+' / 6 decision points · '+cited+' / 3 corroborated decisions. This is a simulated rubric, not a certification score.';
  recap.replaceChildren();
  for(const [i,x] of decisions.entries()){
   const li=document.createElement('li');
   li.textContent='Decision '+(i+1)+': '+x.chosen+' — '+x.signal+'. Evidence: '+x.artifacts.join(' + ')+(x.cited?' corroborates this decision.':' did not corroborate the chosen decision for full credit.');
   recap.append(li);
  }
  const handoff=debrief.querySelector('[data-case-handoff]');
  const example=handoff?['','Worked handoff',...Array.from(handoff.querySelectorAll('dt')).map(term=>term.textContent+': '+term.nextElementSibling.textContent)]:[];
  const report=[room.dataset.caseName,'Synthetic training debrief','Score: '+(decision+cited)+' / 9','',...Array.from(recap.children).map(x=>x.textContent),'',debrief.querySelector('.answerbox').innerText,...example].join('\n');
  debrief.querySelector('[data-case-export]').href='data:text/plain;charset=utf-8,'+encodeURIComponent(report);
  debrief.focus();
 }
 for(const [i,s] of stages.entries()){
  const lock=s.querySelector('[data-case-lock]'),next=s.querySelector('[data-case-next]');
  const action=s.querySelector('[data-case-actions]'),outcome=s.querySelector('[data-case-outcome]');
  const choices=s.querySelector('fieldset'),cites=[...s.querySelectorAll('[data-cite]')];
  const board=room.closest('.case-layout')?.querySelector('.case-evidence');
  function inspect(select){
   const inline=s.querySelector('[data-case-inspect="'+select.dataset.cite+'"]');
   const record=board?.querySelector('[id$="artifact-'+select.value+'"]');
   inline.hidden=!record;
   inline.querySelector('strong').textContent=record?.querySelector('summary strong')?.textContent||'';
   inline.querySelector('code').textContent=record?.querySelector('code')?.textContent||'';
  }
  cites.forEach(select=>select.addEventListener('change',()=>inspect(select)));
  const verdict=outcome.querySelector('[data-case-verdict]'), rationale=outcome.querySelector('[data-case-rationale]');
  const evidence=outcome.querySelector('[data-case-evidence-note]');
  action.hidden=false;
  lock.addEventListener('click',()=>{
   outcome.hidden=false;
   const input=choices.querySelector('input:checked');
   const artifacts=cites.map(x=>x.value);
   if(!input||artifacts.some(x=>!x)||new Set(artifacts).size!==cites.length){
    outcome.dataset.kind='missing';verdict.textContent='Choose a response and two different artifacts.';rationale.textContent='One source shows an observation; the other must cross-check it.';evidence.textContent='';outcome.focus();return;
   }
   choices.disabled=true;cites.forEach(select=>select.disabled=true);
   const relevant=s.dataset.caseCitable.split(' + ');
   const cited=input.dataset.kind==='best'&&artifacts.every(x=>relevant.includes(x));
   const chosen=input.closest('label').lastElementChild.textContent;
   decisions[i]={artifacts,cited,chosen,kind:input.dataset.kind,signal:input.dataset.signal};
   outcome.dataset.kind=input.dataset.kind;verdict.textContent=input.dataset.signal;rationale.textContent=input.dataset.feedback;
   evidence.textContent=cited?'Your two records corroborate this decision.':'To earn the evidence point, pair a supported decision with two records from '+s.dataset.caseCitable+'.';
   lock.hidden=true;next.hidden=false;outcome.focus();
  });
  next.addEventListener('click',()=>{current=i+1;render();if(current===stages.length)end();else stages[current].querySelector('h3').focus();});
 }
 room.querySelector('[data-case-retry]').addEventListener('click',()=>{
  current=0;decisions=[];debrief.hidden=true;debrief.querySelector('[data-case-handoff]')?.removeAttribute('open');
  for(const s of stages){
   s.querySelector('fieldset').disabled=false;s.querySelectorAll('input').forEach(i=>i.checked=false);
   s.querySelectorAll('[data-cite]').forEach(cite=>{cite.disabled=false;cite.value='';});s.querySelectorAll('[data-case-inspect]').forEach(panel=>panel.hidden=true);
   s.querySelector('[data-case-outcome]').hidden=true;
   s.querySelector('[data-case-lock]').hidden=false;s.querySelector('[data-case-next]').hidden=true;
  }
  render();stages[0].querySelector('h3').focus();
 });
 render();
}

document.querySelectorAll(".tool-controls,.complete").forEach(el=>el.hidden=false);
