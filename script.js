"use strict";
const headers=["SKU", "Product", "Category", "Count", "Minimum", "Target", "Reorder"];
const filename='stocksense-sample.csv';
const $=id=>document.getElementById(id);
const count=n=>new Intl.NumberFormat('en-IN',{maximumFractionDigits:1}).format(n);
const avg=xs=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:0;
const normalize=(v)=>String(v).trim().toLowerCase();
function node(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;}
function output(metrics,bars,rows,labels,status,note){
 for(let i=0;i<3;i++){$('label-'+i).textContent=labels[i];$('metric-'+i).textContent=metrics[i];}
 $('status').textContent=status+(note?' '+note:'');
 $('bars').replaceChildren();
 const width=Math.max(1,...bars.map(r=>r[1]));
 for(const [label,n,display] of bars){
  const li=node('li');const rail=node('progress',null,'rail');rail.setAttribute('aria-hidden','true');rail.max=width;rail.value=n;
  li.append(node('span',label),rail,node('span',display));$('bars').append(li);
 }
 $('chart-empty').hidden=bars.length>0;
 const body=$('table-body');body.replaceChildren();
 for(const values of rows){const tr=node('tr');values.forEach((v,i)=>{const cell=node(i===0?'th':'td',String(v));if(!i)cell.scope='row';tr.append(cell);});body.append(tr);}
 $('table-empty').hidden=rows.length>0;
 $('export').disabled=!rows.length;
 exportable=rows;
}
function csv(rows){
 return rows.map(row=>row.map(v=>{
  let s=String(v);
  if(typeof v==='string'&&/^\s*[+@=\-]/u.test(s))s="'"+s;
  return '"'+s.replace(/"/gu,'""')+'"';
 }).join(',')).join('\r\n')+'\r\n';
}
let exportable=[];
$('export').addEventListener('click',()=>{
 if(!exportable.length)return;
 const url=URL.createObjectURL(new Blob([csv([headers,...exportable])],{type:'text/csv;charset=utf-8'}));
 const a=node('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
});

const inventory=[
 ['HT-01','Hex bolt pack','Hardware',6,10,30],['HT-02','Precision screwdriver','Hardware',19,10,30],
 ['OF-01','A5 notebook','Office',9,9,36],['OF-02','Learning placards','Office',18,5,25],
 ['PK-01','Small shipping box','Packaging',3,10,45],['PK-02','Paper packing tape','Packaging',27,8,40]
];
const sku=$('stock-sku'),newCount=$('stock-count');
for(const row of inventory){const option=node('option',row[0]+' · '+row[1]);option.value=row[0];sku.append(option);}
const find=()=>inventory.find(row=>row[0]===sku.value);
function replenish(row){return row[3]<=row[4]?Math.max(0,row[5]-row[3]):0;}
function refresh(){
 const query=normalize($('search').value),category=$('category').value,onlyLow=$('low').value==='yes';
 const rows=inventory.filter(row=>(!query||normalize(row[0]+' '+row[1]).includes(query))&&(!category||category===row[2])&&(!onlyLow||row[3]<=row[4]));
 const labels=[['Visible items',count(rows.length)],['At/below minimum',count(rows.filter(r=>r[3]<=r[4]).length)],['Units to reorder',count(rows.reduce((t,r)=>t+replenish(r),0))]];
 const bars=rows.map(row=>[row[0],replenish(row),count(replenish(row))+' units']).filter(row=>row[1]>0);
 output(labels.map(x=>x[1]),bars,rows.map(row=>[...row,replenish(row)]),labels.map(x=>x[0]),
 rows.length+' sample stock rows shown. Filter resets do not reset your edits.',
 'Inventory is stored only until this tab reloads.');
}
function showCount(){newCount.value=find()?.[3]??'';newCount.removeAttribute('aria-invalid');}
sku.addEventListener('change',showCount);
$('stock-editor').addEventListener('submit',e=>{
 e.preventDefault();const row=find(),n=newCount.valueAsNumber;
 if(!row||!Number.isInteger(n)||n<0||n>99999){
  newCount.setAttribute('aria-invalid','true');$('edit-msg').textContent='Enter a whole stock count between 0 and 99,999.';newCount.focus();return;
 }
 row[3]=n;newCount.removeAttribute('aria-invalid');$('edit-msg').textContent=row[0]+' count updated to '+count(n)+'.';refresh();
});
for(const id of ['search','category','low'])$(id).addEventListener('input',refresh);
$('reset').addEventListener('click',()=>{for(const id of ['search','category','low'])$(id).value='';refresh();});
showCount();refresh();
