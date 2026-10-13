(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.C1NC0Guide=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const steps=[
    {id:'origin',title:'Descubra de onde veio',question:'Você chegou à publicação original?',why:'Um print, uma mensagem encaminhada ou um nome de autor pode esconder a origem. Saber quem publicou permite cobrar a informação.',actions:['Abra o link original, além do print ou da mensagem recebida. Se não houver link, peça a quem enviou.','Procure quem publicou e quem assina. Veja a página de apresentação do veículo e confirme o endereço do site.'],example:'Uma mensagem diz “um especialista confirmou”. Procure o nome, a declaração completa e onde ela foi publicada.',next:'Peça o link original e descubra quem responde pela publicação.'},
    {id:'context',title:'Confira a data e o contexto',question:'A data e o contexto combinam com a mensagem?',why:'Um fato real pode enganar quando aparece como novo, em outro lugar ou sem as partes que explicam o que aconteceu.',actions:['Compare a data da publicação com a data do acontecimento. Procure atualizações e correções.','Leia o texto completo. Confira se o título respeita as ressalvas, o local e as condições descritas.'],example:'Uma notícia de anos atrás volta a circular com “aconteceu hoje”. O problema pode estar na legenda nova.',next:'Confira o ano, o lugar e a versão completa antes de usar a manchete como conclusão.'},
    {id:'coverage',title:'Compare com fontes independentes',question:'Você encontrou outra fonte que apurou a afirmação?',why:'Muitos sites podem repetir o mesmo texto. Repetição não é confirmação independente.',actions:['Busque a frase principal junto com nomes, lugar e data. Leia os resultados, não apenas as manchetes.','Compare quem é a fonte de cada matéria. Procure cobertura que tenha feito sua própria apuração e checagens que mostrem como chegaram à conclusão.'],example:'Três páginas copiam um mesmo comunicado. Elas representam uma única origem, não três confirmações.',next:'Procure uma cobertura que investigou a afirmação, em vez de apenas repeti-la.'},
    {id:'evidence',title:'Abra a evidência original',question:'A evidência citada sustenta exatamente a afirmação?',why:'Citar um estudo ou mostrar um número não basta. A fonte pode dizer algo mais limitado ou diferente da manchete.',actions:['Abra o estudo, documento, tabela ou declaração citada. Confira o autor, a data e o trecho usado.','Veja a unidade dos números, o período, o grupo estudado e as limitações. Diferencie fato, opinião, hipótese, publicidade e sátira.'],example:'Um estudo encontrou uma associação. Isso não significa, por si só, que uma coisa causou a outra.',next:'Encontre o documento ou a declaração completa e compare com a frase que está circulando.'},
    {id:'media',title:'Confira fotos e vídeos',question:'Se houver imagem ou vídeo, você confirmou a origem?',why:'Uma imagem verdadeira também pode estar em uma legenda falsa, mostrar outro lugar ou ter sido recortada.',actions:['Use uma busca por imagem para procurar publicações anteriores. Compare data, lugar e legenda.','Em vídeos, procure a gravação completa e quem a publicou. Aparência realista, sozinha, não confirma autenticidade.'],example:'Uma foto antiga de uma enchente é usada como se mostrasse um acontecimento de agora.',next:'Busque a imagem original ou a gravação completa para conferir data, lugar e legenda.',optional:true},
  ];
  function summarize(answers){
    const valid=new Set(['yes','no','pending','na']);
    const statuses=steps.map(step=>{const value=answers[step.id];return value==='na'&&!step.optional?'pending':valid.has(value)?value:'pending';});
    const gaps=steps.filter((_,i)=>statuses[i]==='no');
    const pending=steps.filter((_,i)=>statuses[i]==='pending');
    const reviewed=statuses.filter(s=>s==='yes'||s==='na').length;
    if(gaps.length)return {kind:'gaps',reviewed,total:steps.length,title:'Há pontos que você ainda não conseguiu confirmar.',message:'Isso não prova que a notícia é falsa. Também não é suficiente para tratá-la como confirmada. Espere antes de compartilhar.',next:gaps[0].next,gaps:gaps.map(s=>s.title),pending:pending.map(s=>s.title)};
    if(pending.length)return {kind:'pending',reviewed,total:steps.length,title:'Seu próximo passo: '+pending[0].title.toLowerCase()+'.',message:'Você pode voltar ao roteiro depois de consultar as fontes. Marque apenas o que realmente conseguiu conferir.',next:pending[0].next,gaps:[],pending:pending.map(s=>s.title)};
    return {kind:'reviewed',reviewed,total:steps.length,title:'Você percorreu o roteiro. Agora avalie as evidências.',message:'Concluir etapas não confirma a notícia. Revise se as fontes são independentes, atuais e sustentam exatamente a afirmação. Se houver dúvida ou contradição, não compartilhe como fato.',next:'Se decidir compartilhar, inclua o link da fonte, a data e as ressalvas. Se encontrar um erro, informe a correção a quem enviou.',gaps:[],pending:[]};
  }
  function searchUrl(claim,checking=false){
    const text=String(claim||'').trim().slice(0,400);
    return text?'https://www.google.com/search?q='+encodeURIComponent(text+(checking?' checagem de fatos':'')):null;
  }
  function exportText(claim,answers,notes){
    const summary=summarize(answers);
    const labels={yes:'Consegui conferir',no:'Não consegui confirmar',pending:'Ainda vou conferir',na:'Não há imagem ou vídeo'};
    const lines=['C1NC0 — Meu roteiro de verificação','','Afirmação: '+(String(claim||'').trim()||'Ainda não registrada'),''];
    steps.forEach(step=>{let value=answers[step.id]||'pending';if(value==='na'&&!step.optional)value='pending';lines.push(step.title+': '+(labels[value]||labels.pending));if(notes[step.id])lines.push('Minha anotação: '+String(notes[step.id]));});
    lines.push('',summary.title,summary.message,'Próximo passo: '+summary.next,'','Este roteiro registra suas respostas. Não é um laudo, certificado nem prova de veracidade.','O C1NC0 não verificou automaticamente as fontes que você consultou.');
    return lines.join('\n');
  }
  return {steps,summarize,searchUrl,exportText};
});
