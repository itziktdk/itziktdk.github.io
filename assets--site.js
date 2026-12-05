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

document.querySelectorAll(".tool-controls,.complete").forEach(el=>el.hidden=false);
