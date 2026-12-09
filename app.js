const $ = (id) => document.getElementById(id);
const STORE = { settings: "dss_settings_v1", chats: "dss_chats_v1", active: "dss_active_v1" };
let settings = JSON.parse(localStorage.getItem(STORE.settings) || '{"endpoint":"","model":"Demo assistant","system":"You are a helpful, accurate assistant. Explain things clearly and safely."}');
let chats = JSON.parse(localStorage.getItem(STORE.chats) || "[]");
let activeId = localStorage.getItem(STORE.active) || null;
let busy = false;

function saveChats(){ localStorage.setItem(STORE.chats, JSON.stringify(chats)); }
function currentChat(){ return chats.find(c => c.id === activeId); }
function newChat(){ const c={id:crypto.randomUUID(),title:"New chat",messages:[],updated:Date.now()};chats.unshift(c);activeId=c.id;localStorage.setItem(STORE.active,activeId);saveChats();renderAll(); }
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function basicMarkdown(text){
  let s=escapeHTML(text);
  s=s.replace(/```([\s\S]*?)```/g,(_,c)=>'<pre><code>'+c.trim()+'</code></pre>');
  s=s.replace(/`([^`]+)`/g,'<code>$1</code>');
  s=s.replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>');
  s=s.replace(/\*(.*?)\*/g,'<em>$1</em>');
  return s.split(/\n{2,}/).map(p=>p.startsWith("<pre>")?p:'<p>'+p.replace(/\n/g,"<br>")+'</p>').join("");
}
function renderAll(){renderHistory();renderMessages();updateConnection();}
function renderHistory(){
  const host=$("historyList");host.innerHTML="";
  chats.slice(0,30).forEach(c=>{const b=document.createElement("button");b.className="history-item"+(c.id===activeId?" active":"");b.textContent=c.title;b.onclick=()=>{activeId=c.id;localStorage.setItem(STORE.active,activeId);renderAll();$("sidebar").classList.remove("open");};host.appendChild(b);});
}
function renderMessages(){
  const chat=currentChat(), host=$("messages"), welcome=$("welcome");
  host.innerHTML="";welcome.style.display=chat&&chat.messages.length?"none":"block";
  if(!chat)return;
  chat.messages.forEach(m=>{const row=document.createElement("div");row.className="message "+m.role;const av=document.createElement("div");av.className="avatar";av.textContent=m.role==="user"?"You":"✦";const bubble=document.createElement("div");bubble.className="bubble";bubble.innerHTML=basicMarkdown(m.content);row.append(av,bubble);host.appendChild(row);});
  $("chatArea").scrollTop=$("chatArea").scrollHeight;
}
function updateConnection(){
  const connected=!!settings.endpoint;
  $("connectionDot").parentElement.classList.toggle("connected",connected);
  $("connectionText").textContent=connected?"Endpoint configured":"Demo mode";
  $("composerStatus").textContent=connected?"Connected endpoint · Check provider quota":"Demo mode · Connect a model in Settings";
  $("modelChip").textContent=settings.model||"Demo assistant";
}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2500);}
function openSettings(){ $("endpointInput").value=settings.endpoint||"";$("modelInput").value=settings.model||"";$("systemInput").value=settings.system||"";$("testResult").textContent="";$("settingsModal").hidden=false;}
function saveSettings(){settings={endpoint:$("endpointInput").value.trim(),model:$("modelInput").value.trim()||"assistant",system:$("systemInput").value.trim()};localStorage.setItem(STORE.settings,JSON.stringify(settings));$("settingsModal").hidden=true;updateConnection();toast("Settings saved on this device.");}
async function sendMessage(text){
  text=text.trim();if(!text||busy)return;
  if(!activeId)newChat();const chat=currentChat();chat.messages.push({role:"user",content:text});if(chat.messages.length===1)chat.title=text.slice(0,36)+(text.length>36?"…":"");chat.updated=Date.now();saveChats();renderAll();
  $("messageInput").value="";$("messageInput").style.height="auto";busy=true;$("sendBtn").disabled=true;
  const placeholder={role:"assistant",content:""};chat.messages.push(placeholder);renderMessages();
  try{
    if(!settings.endpoint){placeholder.content="This is the interface demo. To receive real AI answers, configure an OpenAI-compatible backend endpoint in Settings. No model is running inside this webpage."; }
    else{
      const payload={model:settings.model||"assistant",messages:[{role:"system",content:settings.system||"You are a helpful assistant."},...chat.messages.slice(0,-1).map(m=>({role:m.role,content:m.content}))],stream:false};
      const response=await fetch(settings.endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      if(!response.ok)throw new Error("Server returned HTTP "+response.status);
      const data=await response.json();placeholder.content=data.choices?.[0]?.message?.content||data.output_text||"The server returned no readable message.";
    }
  }catch(e){placeholder.content="Connection error: "+e.message+"\n\nCheck the endpoint URL, server status, CORS settings, and provider quota."; }
  busy=false;$("sendBtn").disabled=false;saveChats();renderAll();
}
async function testConnection(){
  const endpoint=$("endpointInput").value.trim(),model=$("modelInput").value.trim()||"assistant";
  if(!endpoint){$("testResult").textContent="Enter your backend endpoint URL first.";return;}
  $("testResult").textContent="Testing…";
  try{const r=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model,messages:[{role:"user",content:"Reply with OK."}],stream:false})});if(!r.ok)throw new Error("HTTP "+r.status);const d=await r.json();$("testResult").textContent="Success: "+(d.choices?.[0]?.message?.content||"Endpoint responded.");}
  catch(e){$("testResult").textContent="Could not connect: "+e.message+" (The endpoint must support CORS.)";}
}
$("newChatBtn").onclick=newChat;$("settingsBtn").onclick=openSettings;$("topSettingsBtn").onclick=openSettings;$("closeSettings").onclick=()=>$("settingsModal").hidden=true;$("saveSettings").onclick=saveSettings;$("testConnection").onclick=testConnection;
$("chatForm").addEventListener("submit",e=>{e.preventDefault();sendMessage($("messageInput").value);});
$("messageInput").addEventListener("input",e=>{e.target.style.height="auto";e.target.style.height=Math.min(e.target.scrollHeight,150)+"px";});
$("messageInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("chatForm").requestSubmit();}});
$("menuBtn").onclick=()=>$("sidebar").classList.toggle("open");
document.querySelectorAll(".suggestion").forEach(b=>b.onclick=()=>sendMessage(b.dataset.prompt));
if(!activeId&&chats.length)activeId=chats[0].id;if(!activeId)newChat();else renderAll();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
