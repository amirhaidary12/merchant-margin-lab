'use strict';
const $ = id => document.getElementById(id);
const { fields, defaults, calculate } = window.MarginLab;
const labels = { price:'Product price',shippingRevenue:'Shipping revenue',productCost:'Product cost',shippingCost:'Shipping cost',packaging:'Packaging',feePercent:'Payment fee %',feeFixed:'Fixed payment fee',adCost:'Ad cost per order',returnReserve:'Returns reserve',monthlyFixed:'Monthly fixed expenses',monthlyOrders:'Monthly orders',targetMargin:'Target net margin %' };
let current = null;
const colors = ['#617d91','#9eb6a7','#b6a18a','#c39d5b','#726c9d','#e29072','#259870'];
const money = n => n === null ? 'N/A' : new Intl.NumberFormat('en-CA',{style:'currency',currency:$('currency').value,currencyDisplay:'narrowSymbol',maximumFractionDigits:2}).format(n);
const percent = n => n === null ? 'N/A' : n.toFixed(1) + '%';
const roas = n => n === null ? 'N/A' : n.toFixed(2) + '×';
function populate() { for (const key of fields) $(key).value=defaults[key]; render(); }
function render() {
  const v = Object.fromEntries(fields.map(k => [k, $(k).valueAsNumber]));
  try {
    const d = calculate(v); current={v,d}; $('error').hidden=true; $('results').classList.remove('invalid-results'); $('export').disabled=false;
    const formatters = { contribution:money,margin:percent,monthlyProfit:money,breakEvenCPA:money,breakEvenROAS:roas,fullCostCPA:money,targetCPA:money,actualROAS:roas,monthlyRevenue:money,monthlyVariableCost:money,monthlyMargin:percent,breakEvenOrders:n=>n===null?'Not attainable':n.toLocaleString('en-CA') };
    Object.entries(formatters).forEach(([k,fmt])=>$(k).textContent=fmt(d[k]));
    $('fixedExpenses').textContent=money(v.monthlyFixed);
    $('status').textContent=d.contribution>0?'Positive order contribution':d.contribution<0?'Loss per order':'Order break-even';
    $('contribution').closest('.hero').classList.toggle('loss',d.contribution<0);
    $('adNote').textContent=d.targetCPA!==null&&d.targetCPA<0?'Your target margin is not attainable even at zero advertising cost with these assumptions.':d.breakEvenCPA<0?'Your non-advertising costs already exceed revenue.':'CPA is ad spend per acquired order. ROAS is revenue divided by ad spend.';
    const items=[['Product',v.productCost],['Shipping',v.shippingCost],['Packaging',v.packaging],['Payment fees',d.fee],['Advertising',v.adCost],['Returns reserve',v.returnReserve],['Contribution',Math.max(0,d.contribution)]];
    const total=items.reduce((sum,[,n])=>sum+n,0); $('bar').replaceChildren(); $('breakdown').replaceChildren();
    for(let i=0;i<items.length;i++){
      const [label,amount]=items[i]; const segment=document.createElement('span');segment.style.background=colors[i];segment.style.width=(total>0?100*amount/total:0)+'%';$('bar').append(segment);
      const line=document.createElement('div');line.className='line-item';const left=document.createElement('span');left.className='legend';const dot=document.createElement('span');dot.className='dot';dot.style.background=colors[i];left.append(dot,document.createTextNode(label));const right=document.createElement('strong');right.textContent=money(i===6?d.contribution:amount);if(i===6&&d.contribution<0)right.className='negative';line.append(left,right);$('breakdown').append(line);
    }
  } catch(e) { current=null; $('error').textContent='Check all amounts: '+e.message; $('error').hidden=false; $('results').classList.add('invalid-results');$('export').disabled=true; for(const el of $('results').querySelectorAll('dd, .hero-number, .hero-grid strong'))el.textContent='—';$('status').textContent='Correct the inputs';$('bar').replaceChildren();$('breakdown').replaceChildren();$('adNote').textContent=''; }
}
$('inputs').addEventListener('submit',e=>e.preventDefault());
$('inputs').addEventListener('input',render);
$('currency').addEventListener('change',render);
$('reset').addEventListener('click',populate);
$('export').addEventListener('click',()=>{
  if(!current)return;const {v,d}=current;const rows=[['Currency',$('currency').value],...fields.map(k=>[labels[k],v[k]]),...Object.entries(d).map(([k,n])=>[k,n===null?'N/A':Number(n.toFixed(6))])];const csv='Metric,Value\r\n'+rows.map(r=>r.join(',')).join('\r\n')+'\r\n';const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='merchant-margin-scenario.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
populate();
