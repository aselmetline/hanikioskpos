import { describe, expect, it } from 'bun:test';
import { isFinancialService, makeFinancialService, serviceProductId, servicePrincipalTotal } from './financialService';
import { lineFigures, byProduct, byInvoice, capital } from './profitCalc';
import { parseQuantity } from './quantity';
import type { Product, Sale } from '@/types/pos';
const product: Product = { id:'service', name:'STEG', nameAr:'STEG', category:'services', price:0, cost:999, stock:0, unit:'خدمة', lowStockAlert:0 };
const operation = makeFinancialService(product, 50, 1.5, 'one');
const item = { product: operation, quantity:1, discount:0, serviceAmount:50, commissionAmount:1.5 };
const sale: Sale = { id:'sale', items:[item], subtotal:51.5, tax:0, discount:0, total:51.5, paymentMethod:'cash', createdAt:new Date() };
describe('financial service commission rules', () => {
 it('recognizes services category or explicit financial flag', () => {
  expect(isFinancialService(product)).toBe(true);
  expect(isFinancialService({...product,category:'daily',isFinancialService:true})).toBe(true);
  expect(isFinancialService({...product,category:'daily'})).toBe(false);
 });
 it('collects 50.000 + 1.500 = 51.500 and snapshots 50.000 cost', () => {
  expect([operation.price,operation.cost,operation.serviceAmount,operation.commissionAmount]).toEqual([51.5,50,50,1.5]);
 });
 it('keeps each repeated service operation independent', () => {
  const second = makeFinancialService(product, 25, 0.5, 'two');
  expect(second.id === operation.id).toBe(false);
  expect(serviceProductId(second.id)).toBe('service');
  expect(second.price).toBe(25.5);
 });
 it('earns only 1.500 even when the catalogue cost changes', () => {
  expect(lineFigures(item, () => 999)).toEqual({revenue:51.5,cost:50,profit:1.5});
  expect(byInvoice([sale],[{...product,cost:999}])[0].profit).toBe(1.5);
 });
 it('groups operations under the original service product', () => {
  const second = {...item, product:makeFinancialService(product,50,1.5,'two')};
  expect(byProduct([{...sale,items:[item,second]}],[product],false)).toHaveLength(1);
  expect(byProduct([{...sale,items:[item,second]}],[product],false)[0].profit).toBe(3);
 });
 it('excludes 50.000 principal from P&L and excludes cancelled operations', () => {
  expect(sale.total - servicePrincipalTotal([sale])).toBe(1.5);
  expect(servicePrincipalTotal([{...sale,status:'cancelled'}])).toBe(0);
 });
 it('accepts custom zero commission and decimal comma', () => {
  expect(makeFinancialService(product,parseQuantity('50,000'),parseQuantity('0,000'),'zero').price).toBe(50);
  expect(makeFinancialService(product,0.1,0.2,'millimes').price).toBe(0.3);
 });
 it('rejects invalid principal and commission', () => {
  expect(() => makeFinancialService(product,0,1,'x')).toThrow();
  expect(() => makeFinancialService(product,50,-1,'x')).toThrow();
  expect(() => makeFinancialService(product,NaN,1,'x')).toThrow();
 });
 it('does not include service stock in physical capital', () => {
  expect(capital([{...product,stock:500}]).costValue).toBe(0);
 });
});
