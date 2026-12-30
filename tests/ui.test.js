/* Minimal DOM test double: verifies UI bindings without requiring a browser. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const MarginLab=require('../margin.js');
test('UI initializes, recalculates, rejects invalid entries and resets',()=>{
  const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  const ids=[...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,'all IDs should be unique');
  function element(){
    return {value:'',textContent:'',style:{},hidden:false,disabled:false,children:[],events:{},classList:{toggle(){},add(){},remove(){}},get valueAsNumber(){return this.value===''?NaN:Number(this.value);},append(...children){this.children.push(...children)},replaceChildren(){this.children=[]},addEventListener(type,fn){this.events[type]=fn},closest(){return this},querySelectorAll(){return []}};
  }
  const elements=Object.fromEntries(ids.map(id=>[id,element()]));elements.currency.value='CAD';
  const document={getElementById:id=>elements[id],createElement:element,createTextNode:text=>text};
  const code=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
  vm.runInNewContext(code,{window:{MarginLab},document,Intl});
  assert.equal(elements.contribution.textContent,'$13.28');
  assert.equal(elements.monthlyProfit.textContent,'$1,288.90');
  elements.adCost.value='100';elements.inputs.events.input();assert.match(elements.status.textContent,/Loss/);
  elements.price.value='';elements.inputs.events.input();assert.equal(elements.error.hidden,false);assert.equal(elements.export.disabled,true);
  elements.reset.events.click();assert.equal(elements.error.hidden,true);assert.equal(elements.export.disabled,false);assert.equal(elements.contribution.textContent,'$13.28');
});
