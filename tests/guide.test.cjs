'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),guide=require('../public/static/guide.js');
test('completed checklist never claims factual validation',()=>{const answers=Object.fromEntries(guide.steps.map(s=>[s.id,'yes']));const result=guide.summarize(answers);assert.equal(result.reviewed,5);assert.match(result.message,/Concluir etapas não confirma/);assert.equal(result.kind,'reviewed');});
test('missing evidence takes priority over pending checks',()=>{const result=guide.summarize({evidence:'no'});assert.equal(result.kind,'gaps');assert.match(result.next,/documento/);assert.match(result.message,/não prova.*falsa/);});
test('not applicable only permitted for media',()=>{const result=guide.summarize({origin:'na',media:'na',context:'unexpected'});assert.equal(result.reviewed,1);assert.match(result.next,/link original/);});
test('search query is encoded and requires a claim',()=>{assert.equal(guide.searchUrl('  '),null);const url=new URL(guide.searchUrl('a & b # c'));assert.equal(url.searchParams.get('q'),'a & b # c');});
test('export carries unanswered questions and limitations',()=>{const text=guide.exportText('Aulas suspensas amanhã',{},{});assert.match(text,/Ainda vou conferir/);assert.match(text,/Não é um laudo/);assert.match(text,/não verificou automaticamente/);});
