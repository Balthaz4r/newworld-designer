const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export class Preview{
 constructor(modal,screen){this.modal=modal;this.screen=screen;this.project=null;this.current=null;this.stack=[]}
 open(p,selected){this.project=p;this.stack=[];this.modal.classList.remove('hidden');const id=p.pages.some(x=>x.id===selected)?selected:(p.home||p.pages[0]?.id);this.draw(id,false)}
 refresh(){if(this.project&&this.current&&!this.modal.classList.contains('hidden'))this.draw(this.current,false)}
 draw(id,push=true){const p=this.project.pages.find(x=>x.id===id);if(!p)return;const changed=this.current!==id;if(push&&this.current&&changed)this.stack.push(this.current);this.current=id;if(changed&&this.onNavigate)this.onNavigate(id);
 const bg=p.backgroundImage?`background-image:url("${String(p.backgroundImage).replace(/"/g,'%22')}");background-size:${p.backgroundFit||'cover'};background-position:${p.backgroundPosition||'center center'};background-repeat:no-repeat;`:'';
 const incoming=this.project.links.filter(l=>l.to===id);const ratioW=Math.max(1,Number(this.project.pageWidth)||1080),ratioH=Math.max(1,Number(this.project.pageHeight)||1920);const device=this.screen.closest('.device');if(device){const availableH=Math.min(window.innerHeight*.76,820);const availableW=Math.min(390,window.innerWidth*.92);const scale=Math.min(availableW/ratioW,availableH/ratioH);device.style.width=`${Math.max(180,ratioW*scale)}px`;device.style.height=`${Math.max(240,ratioH*scale)}px`;device.style.aspectRatio=`${ratioW} / ${ratioH}`;device.style.maxHeight='none';device.style.minHeight='0';device.style.flex='0 0 auto'}this.screen.style.height='100%';this.screen.style.width='100%';this.screen.style.overflow='hidden';this.screen.innerHTML=`<section class="runtime-page" style="box-sizing:border-box;width:100%;height:100%;min-height:0;overflow:hidden;padding:0;background-color:${p.bg};${bg}background-position:${p.backgroundX??50}% ${p.backgroundY??50}%;">${p.content.map(c=>this.element(c)).join('')}</section>`;
 this.screen.querySelectorAll('[data-target],[data-url]').forEach(b=>b.onclick=()=>{if(b.dataset.target)this.draw(b.dataset.target);else if(b.dataset.url)window.open(b.dataset.url,'_blank','noopener')});
 const out=this.project.links.filter(l=>l.from===id);
 if(p.showHud===true){const h=document.createElement('nav');h.className='runtime-hud';h.innerHTML=(this.project.hud.back?'<button data-back>←</button>':'<span></span>')+(this.project.hud.home?'<button data-home>⌂</button>':'')+(this.project.hud.arrows?out.map(l=>`<button class="direction-arrow" data-next="${l.to}" aria-label="Tovább ${l.direction}">${({right:'→',left:'←',up:'↑',down:'↓'}[l.direction]||'›')}</button>`).join(''):'');this.screen.append(h);h.querySelector('[data-back]')?.addEventListener('click',()=>{const prev=this.stack.pop();if(prev)this.draw(prev,false)});h.querySelector('[data-home]')?.addEventListener('click',()=>{this.stack=[];this.draw(this.project.home,false)})}
 const cfg=p.indicator||{enabled:true,color:'#55e99b',width:68,height:22,bottom:18,animation:'pulse'};
 const directionOf=l=>l.direction||'down';
 const opposite=d=>({up:'down',down:'up',left:'right',right:'left'}[d]||'up');
 const makeGuide=(dir,color,target,kind)=>{
  const guide=document.createElement('button');guide.type='button';
  guide.className=`direction-guide-bar guide-${dir}${kind==='back'?' reverse-guide':''}${cfg.animation==='none'?' no-animation':''}`;
  guide.setAttribute('aria-label',kind==='back'?'Vissza az előző oldalra':`Tovább ${dir} irányba`);
  guide.dataset.direction=dir;
  guide.style.setProperty('--guide-color',color);
  guide.style.setProperty('--guide-width',`${Math.max(10,Math.min(100,Number(cfg.width)||68))}%`);
  guide.style.setProperty('--guide-height',`${Math.max(6,Math.min(80,Number(cfg.height)||22))}px`);
  guide.style.setProperty('--guide-length',`${Math.round(this.screen.clientWidth*Math.max(10,Math.min(100,Number(cfg.width)||68))/100)}px`);
  guide.style.opacity=String(Math.max(5,Math.min(100,Number(cfg.opacity??50)))/100);
  guide.onclick=()=>this.draw(target);
  this.screen.append(guide);
 };
 if(cfg.enabled!==false&&this.project.hud?.indicator!==false){
  out.forEach(l=>makeGuide(directionOf(l),cfg.color||'#55e99b',l.to,'next'));
  incoming.forEach(l=>makeGuide(opposite(directionOf(l)),cfg.backColor||'#f06470',l.from,'back'));
 }
 this.screen.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>this.draw(b.dataset.next));this.screen.scrollTop=0}
 mediaStyle(c){const w=Math.max(1,Math.min(100,Number(c.width)||100));const fit=c.fit||'contain';const h=fit==='cover'?'height:100%;':fit==='height'?'height:100%;width:auto;':Number(c.height)>0?`height:${Math.min(3000,Number(c.height))}px;`:'';const fitWidth=fit==='width'?'width:100%;height:auto;':'';const x=Math.max(0,Math.min(100,Number(c.x)||0)),y=Math.max(0,Math.min(100,Number(c.y)||0));return `position:absolute;left:${x}%;top:${y}%;display:block;width:${fit==='height'?'auto':fitWidth?'100%':w+'%'};${fitWidth}${h}object-fit:${fit==='cover'?'cover':fit==='fill'?'fill':'contain'};object-position:${c.objectPosition||'center center'};margin:0;max-width:100%;border-radius:12px;`}
 element(c){if(c.type==='text')return`<p>${esc(c.text).replace(/\n/g,'<br>')}</p>`;if(['image','gif'].includes(c.type))return c.url?`<img style="${this.mediaStyle(c)}" src="${esc(c.url)}" alt="${esc(c.alt)}">`:'';if(c.type==='video')return c.url?`<video style="${this.mediaStyle(c)}" controls playsinline src="${esc(c.url)}"></video>`:'';if(c.type==='button')return`<button class="runtime-action" style="--btn-bg:${esc(c.bg||'#687fe9')};--btn-color:${esc(c.color||'#ffffff')};--btn-radius:${Math.max(0,Number(c.radius??9))}px;--btn-size:${Math.max(10,Math.min(24,Number(c.fontSize)||15))}px" data-target="${esc(c.target)}" data-url="${esc(c.url)}">${esc(c.label||'Gomb')}</button>`;if(c.type==='divider')return'<hr>';return''}
}
