import {newElement,uid} from './model.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export class Editor{
 constructor(root,els,links,change,navigate){Object.assign(this,{root,els,links,change,navigate})}
 render(project,p){if(!p){this.root.innerHTML='<p class="empty">Válassz ki egy oldalt.</p>';this.els.innerHTML='';this.links.innerHTML='';return}
 this.root.innerHTML=`<label>Oldal neve<input id="pgTitle" value="${esc(p.title)}"></label><label>Háttérszín<input id="pgBg" type="color" value="${p.bg}"></label><label>Átmenet<select id="pgTransition"><option value="smooth">Smooth</option><option value="fade">Fade</option><option value="slide">Slide</option></select></label>`;
 this.root.querySelector('#pgTransition').value=p.transition||'smooth';
 this.root.querySelector('#pgTitle').onchange=e=>this.change(q=>q.title=e.target.value);this.root.querySelector('#pgBg').onchange=e=>this.change(q=>q.bg=e.target.value);this.root.querySelector('#pgTransition').onchange=e=>this.change(q=>q.transition=e.target.value);
 this.els.innerHTML=p.content.map((c,i)=>this.element(c,i,project.pages)).join('');
 this.els.querySelectorAll('[data-edit]').forEach(el=>el.onchange=e=>this.change(q=>q.content[+el.dataset.index][el.dataset.edit]=e.target.value));
 this.els.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>this.change(q=>q.content.splice(+b.dataset.remove,1)));
 this.links.innerHTML=project.links.filter(l=>l.from===p.id||l.to===p.id).map(l=>{const outgoing=l.from===p.id,t=project.pages.find(x=>x.id===(outgoing?l.to:l.from));return `<div class="card"><div class="card-head"><b>${outgoing?'Kimenő':'Bejövő'} · ${l.direction}</b><button data-unlink="${l.id}" class="danger">Bontás</button></div><button data-go="${t?.id}">${esc(t?.title||'Oldal')}</button></div>`}).join('')||'<p class="empty">Nincs kapcsolat.</p>';
 this.links.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>this.navigate(b.dataset.go));this.links.querySelectorAll('[data-unlink]').forEach(b=>b.onclick=()=>this.change((q,pr)=>pr.links=pr.links.filter(x=>x.id!==b.dataset.unlink)));
 }
 element(c,i,pages){let fields='';if(c.type==='text')fields=`<label>Szöveg<textarea data-edit="text" data-index="${i}">${esc(c.text)}</textarea></label>`;
 if(['image','gif','video'].includes(c.type))fields=`<label>URL / média<input data-edit="url" data-index="${i}" value="${esc(c.url)}" placeholder="https://..."></label><label>Alternatív szöveg<input data-edit="alt" data-index="${i}" value="${esc(c.alt)}"></label>`;
 if(c.type==='button')fields=`<label>Felirat<input data-edit="label" data-index="${i}" value="${esc(c.label)}"></label><label>Céloldal<select data-edit="target" data-index="${i}"><option value="">Nincs</option>${pages.map(p=>`<option value="${p.id}" ${c.target===p.id?'selected':''}>${esc(p.title)}</option>`).join('')}</select></label><label>Külső URL<input data-edit="url" data-index="${i}" value="${esc(c.url)}"></label>`;
 return `<div class="card"><div class="card-head"><b>${c.type.toUpperCase()}</b><button class="danger" data-remove="${i}">Törlés</button></div>${fields}</div>`}
}