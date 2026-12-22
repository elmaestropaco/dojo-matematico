const assert=require('node:assert/strict'),lib=require('../tablas-apoyos.js');
assert.deepEqual(lib.tables(),[1,2,3,4,5,6,7,8,9,10]);
assert.deepEqual(lib.tables(0),[]);assert.equal(lib.mask(-1),1023);assert.equal(lib.mask(1.5),1023);
for(let table=1;table<=10;table++)for(const kind of ['mul','divTables'])for(let n=1;n<=10;n++){
  const sequence=[.5,(n-.5)/10];const op=lib.generate(kind,{tablesMask:1<<(table-1)},()=>sequence.shift());
  assert.equal(op.table,table);assert.equal(op.b,kind==='mul'?n:table);assert.equal(op.a,kind==='mul'?table:table*n);assert.equal(op.answer,kind==='mul'?table*n:n);
}
assert.throws(()=>lib.generate('mul',{tablesMask:0}),/tabla/);
for(const [kind,a,b,result]of [['add',99,1,'100'],['add',999999999,999999999,'1999999998'],['sub',1000,1,'999'],['sub',1000,999,'1'],['sub',1010,19,'991'],['sub',23,23,'0'],['mul',45,106,'4770'],['mul',999999999,999999999,'999999998000000001'],['mul',0,99,'0']]){
  const data=lib.model({kind,a,b});assert.equal(data.answer,result);assert.ok(data.steps.at(-1).final);
  for(let i=0;i<data.steps.length;i++){const html=lib.render(data,i);assert.ok(!/undefined|NaN/.test(html));assert.ok(html.includes('<table'));}
  assert.ok(lib.render(data,data.steps.length-1).includes(result.at(-1)));
}
const borrow=lib.model({kind:'sub',a:1000,b:1});assert.deepEqual(borrow.steps[1].rows[0].cells,['10','9','9','0']);assert.equal(borrow.steps[1].rows[3].cells[0],'9');
assert.equal(lib.model({kind:'sub',a:1,b:2}),null);assert.equal(lib.model({kind:'add',a:1.1,b:2}),null);assert.equal(lib.model({kind:'mul',a:-1,b:2}),null);
console.log('OK: all selected multiplication/inverse tables, empty/invalid masks, chained borrowing, carries, exact 18-digit products and visual steps.');
