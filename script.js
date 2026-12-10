(function(){
var $=function(i){return document.getElementById(i)};
var enc=new TextEncoder(),dec=new TextDecoder();
function b64(buf){var s="",a=new Uint8Array(buf);for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function unb64(t){t=t.replace(/\s+/g,"").replace(/-/g,"+").replace(/_/g,"/");while(t.length%4)t+="=";var s=atob(t),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}
async function key(pw,salt){var base=await crypto.subtle.importKey("raw",enc.encode(pw),"PBKDF2",false,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt:salt,iterations:150000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
async function encrypt(msg,pw){var salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));var k=await key(pw,salt);var ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:iv},k,enc.encode(msg)));var all=new Uint8Array(28+ct.length);all.set(salt,0);all.set(iv,16);all.set(ct,28);return b64(all)}
async function decrypt(code,pw){var a=unb64(code);var k=await key(pw,a.slice(0,16));var pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:a.slice(16,28)},k,a.slice(28));return dec.decode(pt)}
function show(id,box,text,err){var o=$(id);o.style.display="block";o.className="out"+(err?" err":"");$(box).textContent=text}
function tab(n){$("p1").className="card"+(n==1?"":" hide");$("p2").className="card"+(n==2?"":" hide");$("t1").className=n==1?"on":"";$("t2").className=n==2?"on":""}
$("t1").onclick=function(){tab(1)};$("t2").onclick=function(){tab(2)};
var eyes=document.querySelectorAll(".eye");
for(var i=0;i<eyes.length;i++)eyes[i].onclick=function(){var f=$(this.getAttribute("data-for"));var h=f.type==="password";f.type=h?"text":"password";this.textContent=h?"छिपाएँ":"दिखाएँ"};
$("b1").onclick=async function(){
var m=$("m1").value,p=$("pw1").value;
if(!m.trim()){show("o1","r1","पहले संदेश लिखिए।",true);return}
if(p.length<4){show("o1","r1","पासवर्ड कम से कम 4 अक्षर का रखिए।",true);return}
try{show("o1","r1",await encrypt(m,p),false)}catch(e){show("o1","r1","कुछ गड़बड़ हो गई, दोबारा कोशिश करें।",true)}
};
$("b2").onclick=async function(){
var c=$("cd").value,p=$("pw2").value;
if(!c.trim()||!p){show("o2","r2","कोड और पासवर्ड दोनों डालिए।",true);return}
try{show("o2","r2",await decrypt(c,p),false)}catch(e){show("o2","r2","पासवर्ड गलत है या कोड सही नहीं है।",true)}
};
$("c1").onclick=function(){
var t=$("r1").textContent,btn=$("c1");
function done(){btn.textContent="कॉपी हो गया ✓";setTimeout(function(){btn.textContent="कोड कॉपी करें"},1500)}
try{navigator.clipboard.writeText(t).then(done,fb)}catch(e){fb()}
function fb(){try{var r=document.createRange();r.selectNodeContents($("r1"));var s=getSelection();s.removeAllRanges();s.addRange(r);document.execCommand("copy");done()}catch(e){}}
};
})();
