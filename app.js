const STORAGE_KEY = "signallab_messages_v1";
const $ = (id) => document.getElementById(id);
let messages = [];
try { messages = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch { messages = []; }

function save(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(messages)); render(); }
function dateLabel(iso){ return new Date(iso).toLocaleString("uk-UA",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}); }
function render(){
  $("totalCount").textContent = messages.length;
  const today = new Date().toDateString();
  $("todayCount").textContent = messages.filter(m=>new Date(m.createdAt).toDateString()===today).length;
  $("lastTime").textContent = messages.length ? dateLabel(messages[0].createdAt) : "—";
  const list = $("messageList");
  if(!messages.length){
    list.innerHTML = '<div class="empty"><div>✉</div><b>Поки немає повідомлень</b><span>Додай перший запис у форму вище.</span></div>';
    return;
  }
  list.replaceChildren();
  messages.forEach(m=>{
    const item=document.createElement("article"); item.className="message";
    const content=document.createElement("div"); content.style.flex="1";
    const title=document.createElement("h4"); title.textContent=m.subject;
    const body=document.createElement("p"); body.textContent=m.body;
    const meta=document.createElement("div"); meta.className="message-meta"; meta.textContent=dateLabel(m.createdAt);
    content.append(title,body,meta);
    const right=document.createElement("div"); right.style.display="flex"; right.style.alignItems="center"; right.style.gap="9px";
    const cat=document.createElement("span"); cat.className="category"; cat.textContent=m.category;
    const del=document.createElement("button"); del.className="delete-btn"; del.type="button"; del.title="Видалити запис"; del.textContent="×";
    del.addEventListener("click",()=>{messages=messages.filter(x=>x.id!==m.id);save();});
    right.append(cat,del); item.append(content,right); list.append(item);
  });
}
$("messageForm").addEventListener("submit",e=>{
  e.preventDefault();
  const subject=$("subject").value.trim(), body=$("body").value.trim();
  if(!subject||!body)return;
  messages.unshift({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),subject,body,category:$("category").value,createdAt:new Date().toISOString()});
  save(); e.target.reset();
  if($("soundToggle").checked){try{const c=new(window.AudioContext||window.webkitAudioContext)();const o=c.createOscillator();const g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=660;g.gain.value=.035;o.start();o.stop(c.currentTime+.12);}catch{}}
});
$("clearBtn").addEventListener("click",()=>{
  if(messages.length && confirm("Видалити всю історію повідомлень?")){messages=[];save();}
});
$("exportBtn").addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify(messages,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="signallab-backup.json";a.click();URL.revokeObjectURL(url);
});
render();
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
