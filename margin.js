/* Merchant Margin Lab: dependency-free unit economics. MIT license. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MarginLab = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const fields = ['price','shippingRevenue','productCost','shippingCost','packaging','feePercent','feeFixed','adCost','returnReserve','monthlyFixed','monthlyOrders','targetMargin'];
  const defaults = Object.freeze({price:49,shippingRevenue:0,productCost:15,shippingCost:6,packaging:1,feePercent:2.9,feeFixed:0.30,adCost:10,returnReserve:2,monthlyFixed:39,monthlyOrders:100,targetMargin:20});
  function calculate(input) {
    const v = {};
    for (const key of fields) {
      const n = input[key];
      if (typeof n !== 'number' || !Number.isFinite(n) || n < 0 || n > 1e9) throw new RangeError(key + ' must be a finite, non-negative number no greater than 1 billion.');
      v[key] = n;
    }
    if (v.feePercent > 100 || v.targetMargin > 100) throw new RangeError('Percentages cannot exceed 100.');
    if (!Number.isInteger(v.monthlyOrders)) throw new RangeError('Monthly orders must be a whole number.');
    const revenue = v.price + v.shippingRevenue;
    const fee = revenue * v.feePercent / 100 + v.feeFixed;
    const nonAdCost = v.productCost + v.shippingCost + v.packaging + fee + v.returnReserve;
    const beforeAds = revenue - nonAdCost;
    const contribution = beforeAds - v.adCost;
    const margin = revenue > 0 ? contribution / revenue * 100 : null;
    const monthlyRevenue = revenue * v.monthlyOrders;
    const monthlyVariableCost = (nonAdCost + v.adCost) * v.monthlyOrders;
    const monthlyProfit = contribution * v.monthlyOrders - v.monthlyFixed;
    const monthlyMargin = monthlyRevenue > 0 ? monthlyProfit / monthlyRevenue * 100 : null;
    const fixedPerOrder = v.monthlyOrders > 0 ? v.monthlyFixed / v.monthlyOrders : null;
    const breakEvenCPA = beforeAds;
    const breakEvenROAS = beforeAds > 0 && revenue > 0 ? revenue / beforeAds : null;
    const fullCostCPA = fixedPerOrder === null ? null : beforeAds - fixedPerOrder;
    const targetCPA = fixedPerOrder === null ? null : beforeAds - fixedPerOrder - revenue * v.targetMargin / 100;
    const actualROAS = v.adCost > 0 ? revenue / v.adCost : null;
    const breakEvenOrders = v.monthlyFixed === 0 ? 0 : contribution > 0 ? Math.ceil(v.monthlyFixed / contribution) : null;
    return { revenue, fee, nonAdCost, beforeAds, contribution, margin, monthlyRevenue, monthlyVariableCost, monthlyProfit, monthlyMargin, fixedPerOrder, breakEvenCPA, breakEvenROAS, fullCostCPA, targetCPA, actualROAS, breakEvenOrders };
  }
  return { fields, defaults, calculate };
});
