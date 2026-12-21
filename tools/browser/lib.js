// shared helpers, prepended to each browser script
function sqHeading(title){
  const c=[];
  document.querySelectorAll('div,span,h2,h3,button').forEach(e=>{
    const own=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
    if(own===title) c.push(e);
  });
  return c.sort((a,b)=>b.getBoundingClientRect().width-a.getBoundingClientRect().width)[0]||null;
}
function sqScrollTo(el){
  let p=el.parentElement; while(p && !(p.scrollHeight>p.clientHeight+10 && /(auto|scroll)/.test(getComputedStyle(p).overflowY))) p=p.parentElement;
  if(p){ const r=el.getBoundingClientRect(), pr=p.getBoundingClientRect(); p.scrollTop += (r.top-pr.top) - 8; } else el.scrollIntoView({block:'start'});
}
function sqDeepAll(root){ const out=[]; const walk=(r)=>{ r.querySelectorAll('*').forEach(e=>{ out.push(e); if(e.shadowRoot) walk(e.shadowRoot); }); }; walk(root||document); return out; }
function sqDeepText(re){ for(const e of sqDeepAll()){ for(const n of e.childNodes){ if(n.nodeType===3 && re.test(n.textContent.trim())) return e; } } return null; }
function sqVisible(e){ const r=e.getBoundingClientRect(); return r.width>0 && r.height>0; }
function sqButton(label){ return [...document.querySelectorAll('button')].filter(b=>sqVisible(b)&&(b.innerText||'').trim()===label).pop()||null; }
function sqClick(label){ const b=sqButton(label); if(!b) return 'no button "'+label+'"'; if(b.disabled) return 'button "'+label+'" is disabled'; b.scrollIntoView({block:'center'}); b.click(); return 'clicked "'+label+'"'; }
function sqSetValue(el, value){ const proto=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto,'value').set.call(el,value); el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true})); return 'set '+value.length+' chars'; }
function sqDialog(){ return [...document.querySelectorAll('[role=dialog]')].filter(sqVisible).pop()||null; }
