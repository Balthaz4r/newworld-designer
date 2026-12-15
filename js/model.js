export const uid=()=>crypto.randomUUID();
export const freshProject=()=>({schema:1,projectName:'NewWorld projekt',appName:'Saját PWA',shortName:'Saját PWA',description:'Saját készítésű alkalmazás.',theme:'#11141b',background:'#11141b',home:null,pages:[],links:[],hud:{back:true,home:true,arrows:true,swipe:true,indicator:true},assets:[],updated:new Date().toISOString()});
export const newPage=(x=300,y=250)=>({id:uid(),title:'Új oldal',x,y,bg:'#171d28',transition:'smooth',content:[]});
export const newElement=type=>({id:uid(),type,...({text:{text:'Írd ide a szöveget…'},button:{label:'Tovább',target:'',url:''},image:{url:'',alt:''},gif:{url:'',alt:''},video:{url:'',alt:''},divider:{}}[type]||{})});
export const copy=o=>JSON.parse(JSON.stringify(o));
export const direction=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y;return Math.abs(dx)>Math.abs(dy)?(dx>=0?'right':'left'):(dy>=0?'down':'up')};