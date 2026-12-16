import {DB} from './db.js';
import {freshProject,newPage,newElement,copy,direction,uid} from './model.js';
import {Canvas} from './canvas.js';
import {Editor} from './editor.js';
import {Modules} from './modules.js';
import {Preview} from './preview.js';
import {exportPWA} from './export.js';
const $=s=>document.querySelector(s);let project=freshProject(),selected=null,undoStack=[],redoStack=[],connecting=null;
const canvas=new Canvas({stage:$('#stage'),world:$('#world'),nodes:$('#nodes'),svg:$('#wires'),zoom:$('#zoomText')},{onSelect:select,onMove:(id,pos)=>{const p=project.pages.find(x=>x.id===id);if(p){p.x=pos.x;p.y=pos.y}} ,onConnect:connectNode});
const editor=new Editor($('#pageProperties'),$('#elementProperties'),$('#connectionsList'),mutate,select);
const preview=new Preview($('#previewModal'),$('#previewContent'));preview.onNavigate=id=>{selected=id;render()};preview.onEditStart=()=>snap();preview.onEdit=()=>render();
const modules=new Modules($('#moduleList'),$('#moduleDetails'),insertModule);
function status(s){$('#status').textContent=s}
function snap(){undoStack.push(copy({project,selected}));if(undoStack.length>100)undoStack.shift();redoStack=[];updateHistory()}
function mutate(fn){snap();fn(project.pages.find(p=>p.id===selected),project);render()}
function updateHistory(){$('#undo').disabled=!undoStack.length;$('#redo').disabled=!redoStack.length}
function select(id){selected=id;render()}
function render(){canvas.render(project,selected);editor.render(project,project.pages.find(p=>p.id===selected));sync();updateHistory();preview.refresh()}
function sync(){const pw=Number(project.pageWidth)||1080,ph=Number(project.pageHeight)||1920;$('#pageWidth').value=pw;$('#pageHeight').value=ph;const ratioOptions=['9:16','3:4','2:3','1:1','16:9'];const ratio=ratioOptions.find(v=>{const [w,h]=v.split(':').map(Number);return Math.abs(pw/ph-w/h)<0.002})||'custom';$('#pageRatio').value=ratio;$('#pageWidth').disabled=ratio!=='custom';$('#pageHeight').disabled=ratio!=='custom';const map={projectName:'projectName',appName:'appName',shortName:'shortName',description:'description',theme:'theme',background:'background'};Object.entries(map).forEach(([id,k])=>$('#'+id).value=project[k]??'');Object.entries({hudBack:'back',hudHome:'home',hudArrows:'arrows',swipe:'swipe',showIndicator:'indicator'}).forEach(([id,k])=>$('#'+id).checked=!!project.hud[k])}
function addPage(){snap();const p=newPage(260+Math.random()*180,190+Math.random()*180);project.pages.push(p);if(!project.home)project.home=p.id;selected=p.id;render()}
function connectNode(id){if(!connecting){connecting=id;status('Most válaszd ki a kapcsolat céloldalát.');return}if(connecting===id){connecting=null;status('Kapcsolat megszakítva.');return}const a=project.pages.find(x=>x.id===connecting),b=project.pages.find(x=>x.id===id);snap();project.links.push({id:uid(),from:a.id,to:b.id,direction:direction(a,b)});connecting=null;canvas.mode=false;$('#connect').classList.remove('accent');render();status('Kapcsolat elkészült.')}
function addEl(type){if(!selected)addPage();snap();project.pages.find(p=>p.id===selected).content.push(newElement(type));render()}
function insertModule(m){if(!selected)addPage();snap();const p=project.pages.find(x=>x.id===selected);p.content.push({...copy(m.element),id:uid()});render();status('Modul elhelyezve: '+m.name)}
$('#newPage').onclick=addPage;$('#connect').onclick=()=>{canvas.mode=!canvas.mode;connecting=null;$('#connect').classList.toggle('accent',canvas.mode);status(canvas.mode?'Kapcsolat mód: kattints két oldalra.':'Normál mód.')};
document.querySelectorAll('[data-element]').forEach(b=>b.onclick=()=>addEl(b.dataset.element));
$('#deletePage').onclick=()=>{if(!selected)return;snap();project.pages=project.pages.filter(p=>p.id!==selected);project.links=project.links.filter(l=>l.from!==selected&&l.to!==selected);if(project.home===selected)project.home=project.pages[0]?.id||null;selected=project.home;render()};
$('#homePage').onclick=()=>{if(!selected)return;snap();project.home=selected;render();status('Kezdőoldal beállítva.')};
$('#centerCanvas').onclick=()=>canvas.viewport(100,100,1);$('#zoomPlus').onclick=()=>canvas.viewport(canvas.tx,canvas.ty,Math.min(2.5,canvas.scale*1.15));$('#zoomMinus').onclick=()=>canvas.viewport(canvas.tx,canvas.ty,Math.max(.25,canvas.scale/1.15));$('#gridToggle').onclick=()=>$('#stage').classList.toggle('no-grid');
$('#undo').onclick=()=>{if(!undoStack.length)return;redoStack.push(copy({project,selected}));const s=undoStack.pop();project=s.project;selected=s.selected;render()};
$('#redo').onclick=()=>{if(!redoStack.length)return;undoStack.push(copy({project,selected}));const s=redoStack.pop();project=s.project;selected=s.selected;render()};
$('#save').onclick=async()=>{project.updated=new Date().toISOString();await DB.set('project',project);status('Projekt mentve ebben a böngészőben.')};
$('#projectExport').onclick=()=>download(JSON.stringify(project,null,2),(project.projectName||'newworld')+'.json','application/json');
$('#projectImport').onclick=()=>$('#importFile').click();
$('#importFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const p=JSON.parse(await f.text());if(!Array.isArray(p.pages)||!Array.isArray(p.links))throw Error('Nem érvényes NewWorld projekt.');snap();project=p;selected=p.home||p.pages[0]?.id||null;render();status('Projekt betöltve.')}catch(err){alert(err.message)}e.target.value=''};

const ratios={'9:16':[1080,1920],'3:4':[1080,1440],'2:3':[1080,1620],'1:1':[1080,1080],'16:9':[1920,1080]};
$('#pageRatio').onchange=e=>{if(e.target.value==='custom'){snap();project.pageWidth=Number($('#pageWidth').value)||1080;project.pageHeight=Number($('#pageHeight').value)||1920;$('#pageWidth').disabled=false;$('#pageHeight').disabled=false;return}snap();[project.pageWidth,project.pageHeight]=ratios[e.target.value];sync();preview.refresh()};
for(const id of ['pageWidth','pageHeight'])$('#'+id).onchange=e=>{snap();project[id==='pageWidth'?'pageWidth':'pageHeight']=Math.max(240,Math.min(7680,Number(e.target.value)||1080));$('#pageRatio').value='custom';$('#pageWidth').disabled=false;$('#pageHeight').disabled=false;preview.refresh()};
function download(data,name,type){const b=new Blob([data],{type}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
for(const [id,key] of Object.entries({projectName:'projectName',appName:'appName',shortName:'shortName',description:'description',theme:'theme',background:'background'}))$('#'+id).onchange=e=>{snap();project[key]=e.target.value};
for(const [id,key] of Object.entries({hudBack:'back',hudHome:'home',hudArrows:'arrows',swipe:'swipe',showIndicator:'indicator'}))$('#'+id).onchange=e=>{snap();project.hud[key]=e.target.checked};
$('#assetUpload').onchange=async e=>{if(!selected){alert('Előbb válassz oldalt.');return}for(const f of [...e.target.files]){const data=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)});snap();const type=f.type.startsWith('video/')?'video':f.type==='image/gif'?'gif':'image';project.pages.find(p=>p.id===selected).content.push({id:uid(),type,url:data,alt:f.name});}render();e.target.value='';status('Média hozzáadva a projekthez.')};
$('#moduleUpload').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{await modules.install(JSON.parse(await f.text()));status('Modul telepítve.')}catch(err){alert('Modulhiba: '+err.message)}e.target.value=''};
$('#stage').addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('text/newworld-module'))e.preventDefault()});$('#stage').addEventListener('drop',e=>{const id=e.dataTransfer.getData('text/newworld-module'),m=modules.items.find(x=>x.id===id);if(m)insertModule(m)});
$('#preview').onclick=()=>preview.open(project,selected);
$('#closePreview').onclick=()=>$('#previewModal').classList.add('hidden');
$('#pwaExport').onclick=async()=>{try{project.updated=new Date().toISOString();await exportPWA(project);status('PWA csomag elkészült.')}catch(e){alert(e.message)}};
async function init(){await modules.init();const saved=await DB.get('project');if(saved){project=saved;selected=project.home||project.pages[0]?.id||null}else addPage();render()}
init().catch(e=>{console.error(e);status('Indítási hiba: '+e.message)});