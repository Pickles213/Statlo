import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { C } from '@/constants/theme';
import {activities,type Id} from './activities';
function h(v:unknown){return String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')}
function renderValue(v:any):string{
 if(v===null||v===undefined)return '<em>Not defined</em>';
 if(typeof v==='number')return h(Number.isInteger(v)?v:v.toFixed(6));
 if(typeof v==='string'||typeof v==='boolean')return h(v);
 if(Array.isArray(v)){
   if(v.length===0)return '—';
   if(v.length>40)return `<p>${v.length} records (first 40 shown)</p>`+renderValue(v.slice(0,40));
   if(v.every(x=>x!==null&&typeof x==='object'&&!Array.isArray(x))){
     const keys=Array.from(new Set(v.flatMap(x=>Object.keys(x)))).slice(0,8);
     return `<table><thead><tr>${keys.map(k=>`<th>${h(k)}</th>`).join('')}</tr></thead><tbody>${v.map(x=>`<tr>${keys.map(k=>`<td>${h(typeof x[k]==='object'?JSON.stringify(x[k]):typeof x[k]==='number'?Number(x[k]).toFixed(4):x[k]??'—')}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
   }
   return `<div class="code">${h(JSON.stringify(v))}</div>`;
 }
 if(typeof v==='object')return `<table>${Object.entries(v).map(([k,val])=>`<tr><th>${h(k)}</th><td>${Array.isArray(val)||typeof val==='object'?renderValue(val):renderValue(val)}</td></tr>`).join('')}</table>`;
 return h(v)
}
export async function exportReport(activity:Id,inputs:Record<string,string>,result:any){
 const module=activities.find(a=>a.id===activity)!;
 const reportTitle=`Statlo Activity ${activity}`;
 const html=`<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width"/><title>${h(reportTitle)}</title><style>
 @page{size:A4;margin:18mm 16mm} body{font:12px Inter,Arial,sans-serif;color:${C.text};line-height:1.45}header{border-bottom:1px solid ${C.line};padding-bottom:15px;margin-bottom:18px}
 small{color:${C.subdued};font:10px monospace;letter-spacing:1px}h1{font-size:26px;font-weight:400;margin:4px 0;color:${C.ink}}h2{font-size:16px;font-weight:500;margin:23px 0 10px}p{margin:4px 0}
 table{border-collapse:collapse;width:100%;margin:8px 0 15px;font-size:10px;table-layout:fixed;word-wrap:break-word}td,th{border:1px solid ${C.line};padding:7px;text-align:left;vertical-align:top}th{background:${C.panel};color:${C.text}}
 .code{white-space:pre-wrap;word-break:break-word;background:${C.bg};padding:12px;border-radius:8px}tr{break-inside:avoid}h2{break-after:avoid}
 footer{font-size:10px;color:${C.subdued};border-top:1px solid ${C.line};padding-top:12px;margin-top:32px}
 </style></head><body><header><small>Statlo / PYTHON-CALCULATED REPORT</small><h1>${h(module.title)}</h1><p>${h(module.detail)}</p><p><strong>Prepared by:</strong> Johana Ingrid B. Calingasan · BSCpE 3-2</p><p><strong>Exported:</strong> ${h(new Date().toLocaleString())}</p></header>
 <h2>Entered problem values</h2><table>${module.fields.map(f=>`<tr><th>${h(f.label)}</th><td>${h(inputs[f.key]??'')}</td></tr>`).join('')}</table>
 <h2>Python-calculated results</h2>${renderValue(result)}
 <footer>Results are calculated by the Statlo Python engine. Verify mathematical assumptions before interpreting results.</footer></body></html>`;
 if (Platform.OS === 'web') {
   await printReportInBrowser(html);
   return;
 }
 const output=await Print.printToFileAsync({html});
 if(await Sharing.isAvailableAsync())await Sharing.shareAsync(output.uri,{mimeType:'application/pdf',UTI:'com.adobe.pdf',dialogTitle:reportTitle});
 else throw new Error('The iOS share sheet is not available on this device.');
}

function printReportInBrowser(html: string) {
  return new Promise<void>((resolve, reject) => {
    const frame = document.createElement('iframe');
    frame.title = 'Statlo printable report';
    frame.tabIndex = -1;
    frame.setAttribute('aria-hidden', 'true');
    Object.assign(frame.style, { position: 'fixed', width: '1px', height: '1px', opacity: '0', pointerEvents: 'none' });
    frame.srcdoc = html;
    frame.onload = () => {
      const printWindow = frame.contentWindow;
      if (!printWindow) {
        frame.remove();
        reject(new Error('Could not open the print preview.'));
        return;
      }
      printWindow.addEventListener('afterprint', () => frame.remove(), { once: true });
      try {
        printWindow.focus();
        printWindow.print();
        resolve();
      } catch (error) {
        frame.remove();
        reject(error);
      }
    };
    document.body.appendChild(frame);
  });
}
