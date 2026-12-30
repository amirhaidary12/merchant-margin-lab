const {test}=require('node:test');
const assert=require('node:assert/strict');
const {calculate,defaults}=require('../margin.js');
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,`${actual} != ${expected}`);
test('example scenario computes all major metrics',()=>{
  const x=calculate(defaults);close(x.revenue,49);close(x.fee,1.721);close(x.nonAdCost,25.721);close(x.beforeAds,23.279);close(x.contribution,13.279);close(x.margin,13.279/49*100);close(x.monthlyProfit,1288.9);close(x.breakEvenCPA,23.279);close(x.fullCostCPA,22.889);close(x.targetCPA,13.089);close(x.breakEvenROAS,49/23.279);assert.equal(x.breakEvenOrders,3);
});
test('zero sales and ad spend do not produce infinite ratios',()=>{const x=calculate({...defaults,price:0,shippingRevenue:0,adCost:0,monthlyOrders:0});assert.equal(x.margin,null);assert.equal(x.actualROAS,null);assert.equal(x.monthlyMargin,null);assert.equal(x.targetCPA,null);assert.equal(x.monthlyProfit,-39);});
test('negative contribution gives no finite monthly break-even',()=>{const x=calculate({...defaults,adCost:100});assert.ok(x.contribution<0);assert.equal(x.breakEvenOrders,null);});
test('shipping revenue included in fees and revenue',()=>{const x=calculate({...defaults,shippingRevenue:10});close(x.revenue,59);close(x.fee,2.011);});
test('no fixed expense means zero orders to cover it',()=>{assert.equal(calculate({...defaults,monthlyFixed:0}).breakEvenOrders,0);});
test('rejects nonfinite, negative, missing and excessive inputs',()=>{for(const price of [-1,Infinity,NaN,undefined,1e10,'12'])assert.throws(()=>calculate({...defaults,price}),RangeError);assert.throws(()=>calculate({...defaults,feePercent:101}));assert.throws(()=>calculate({...defaults,monthlyOrders:2.5}));});
test('a 100% target margin with costs yields an infeasible CPA',()=>{assert.ok(calculate({...defaults,targetMargin:100}).targetCPA<0);});
test('a zero price order with shipping revenue is valid',()=>{const x=calculate({...defaults,price:0,shippingRevenue:10});close(x.revenue,10);assert.ok(Number.isFinite(x.margin));});
