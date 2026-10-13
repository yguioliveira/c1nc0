'use strict';
const form = document.querySelector('#analysis-form');
const error = document.querySelector('#form-error');
const progress = document.querySelector('#progress');
const submit = document.querySelector('#submit');
let running = false;
const motionButton = document.querySelector('#motion-toggle');
const motionLabel = document.querySelector('#motion-label');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let effectsPaused = false;
try { effectsPaused = localStorage.getItem('c1nc0.motion') === 'paused'; } catch {}
function updateMotion(){
  const paused = effectsPaused || reducedMotion.matches;
  document.body.dataset.motion = paused ? 'paused' : 'running';
  motionButton.setAttribute('aria-pressed',String(!paused));
  motionButton.disabled = reducedMotion.matches;
  motionLabel.textContent = reducedMotion.matches ? 'Efeitos reduzidos' : paused ? 'Efeitos pausados' : 'Efeitos ativos';
}
motionButton.addEventListener('click',()=>{effectsPaused=!effectsPaused;try{localStorage.setItem('c1nc0.motion',effectsPaused?'paused':'running');}catch{}updateMotion();});
reducedMotion.addEventListener('change',updateMotion);
updateMotion();
function mode(){ return form.elements.mode.value; }
function clearError(){ error.hidden = true; error.textContent = ''; for (const id of ['url','text']) document.getElementById(id).removeAttribute('aria-invalid'); }
function showError(message, field){ error.textContent = message; error.hidden = false; if(field){ field.setAttribute('aria-invalid','true'); field.focus(); } }
form.addEventListener('change', () => {document.querySelector('#url-fields').hidden=mode()!=='url';document.querySelector('#text-fields').hidden=mode()!=='text';clearError();});
function node(tag, text, className){ const el=document.createElement(tag);el.textContent=text;if(className)el.className=className;return el; }
function render(data, sample=false){
  document.querySelector('#result-title').textContent=data.title;
  document.querySelector('#result-source').textContent=data.source;
  document.querySelector('#sample-label').hidden=!sample;
  const observations=document.querySelector('#observations');observations.replaceChildren();
  data.observations.forEach((o,i)=>{const article=node('article','','observation');article.append(node('span',`PISTA 0${i+1}`,'small-index'),node('h3',o.name),node('p',o.value,'value'),node('p',o.note,'note'));observations.append(article);});
  const predictions=document.querySelector('#predictions');predictions.replaceChildren();
  [['Gaussian Naive Bayes',data.predictions.gaussian],['Multinomial Naive Bayes + TF-IDF',data.predictions.multinomial]].forEach(([name,label])=>{const el=node('div','','model');el.append(node('h3',name),node('p',`Padrão associado ao rótulo “${label}” no treinamento.`));predictions.append(el);});
  document.querySelector('#model-warning').textContent=(data.predictions.agree?'Os modelos concordaram no rótulo. ':'Os modelos divergiram no rótulo. ')+data.warning;
  const technical=document.querySelector('#technical');technical.replaceChildren();
  data.technical.forEach(f=>{const el=node('div','');el.append(node('dt',f.name),node('dd',f.value===null?'Não disponível':new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2}).format(f.value)));technical.append(el);});
  const results=document.querySelector('#results');results.querySelectorAll('details').forEach(d=>d.open=false);results.hidden=false;document.querySelector('#result-title').focus();results.scrollIntoView({block:'start'});
}
form.addEventListener('submit',async e=>{
  e.preventDefault();if(running)return;clearError();
  const payload={mode:mode()};
  if(payload.mode==='url'){
    payload.url=form.elements.url.value.trim();
    try {const u=new URL(payload.url);if(u.protocol!=='https:'||u.username||u.password)throw new Error();} catch {showError('Informe um link HTTPS público válido.',form.elements.url);return;}
  }else{payload.title=form.elements.title.value.trim();payload.text=form.elements.text.value.trim();if(payload.text.length<100){showError('Cole pelo menos 100 caracteres para analisar.',form.elements.text);return;}}
  running=true;submit.disabled=true;form.setAttribute('aria-busy','true');document.querySelector('.submit-label').textContent='Investigando o conteúdo';progress.textContent='Observando o conteúdo e comparando padrões…';document.querySelector('#results').hidden=true;
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),60000);
  try {const response=await fetch('/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal});const data=await response.json();if(!response.ok)throw new Error(data.error||'Não foi possível concluir a análise.');render(data);progress.textContent='Análise concluída. As observações estão abaixo.';}
  catch(err){showError(err.name==='AbortError'?'A análise demorou demais. Tente novamente ou cole o texto.':err.message);progress.textContent='';}
  finally{clearTimeout(timer);running=false;submit.disabled=false;form.removeAttribute('aria-busy');document.querySelector('.submit-label').textContent='Observar a notícia';}
});
document.querySelector('#restart').addEventListener('click',()=>{document.querySelector('#results').hidden=true;document.querySelector('#investigar').scrollIntoView();(mode()==='url'?form.elements.url:form.elements.text).focus();});
document.querySelector('#example').addEventListener('click',()=>{
  if(running)return;
  const names=['Links externos','Domínios externos','Tokens','Palavras','Types','Verbos','Substantivos','Adjetivos','Advérbios','Pronomes','Verbos subj./imper.','Palavras maiúsculas','Caracteres','Comprimento médio da sentença','Comprimento médio da palavra','Erros ortográficos','Emotividade','Diversidade lexical','Coerência título/conteúdo'];
  const values=[4,2,380,380,190,42,95,20,8,12,3,2,2180,19,5.1,null,.2,.65,80];
  render({title:'Como investigar uma notícia sobre uma nova descoberta',source:'Exemplo ilustrativo · nenhuma página foi coletada',observations:[{name:'Autoria',value:'Nome informado na página',note:'Ter um nome é um ponto de partida. Confira a trajetória e a fonte usada.'},{name:'Data de publicação',value:'Data informada na página',note:'Confirme se a notícia se refere a um fato recente ou a uma republicação.'},{name:'Referências externas',value:'2 domínios',note:'Abra as referências e procure o estudo ou documento original.'}],technical:names.map((name,i)=>({name,value:values[i]})),predictions:{gaussian:'fake',multinomial:'true',agree:false},warning:'Saídas fictícias para demonstrar a interface. Não verificam fatos nem estimam veracidade.'},true);
});
document.querySelector('#hero-example').addEventListener('click',()=>document.querySelector('#example').click());
