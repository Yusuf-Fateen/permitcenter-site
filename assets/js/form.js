// Demo form: cleaned input, basic bot checks and per-browser rate limits, then sent to FormSubmit in the background.
// These checks run in the browser, so they stop casual abuse and simple bots, not a determined attacker.

// Demo requests are emailed to this address by FormSubmit (formsubmit.co).
const EMAIL = "fateen.yusuf@gmail.com";

export function initDemoForm() {
const $=i=>document.getElementById(i);
if(!$("f"))return;
const ok=(msg,good)=>{const o=$("ok");o.style.display="block";o.style.background=good?"#e7f5ec":"#fdecea";o.style.color=good?"#0e5a2f":"#8a1d15";o.textContent=msg;};
const ROLES=["Contractor","Architect or designer","Developer or builder","City or county staff","Homeowner","Other"];
const INVIS=/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g;
// Strip invisible/control characters and anything that could form HTML, and turn links into plain text
const defang=t=>t.replace(/\b(https?|ftp):\/\//gi,"$1[:]//").replace(/\bwww\./gi,"www[.]");
const clean=(v,max,multi)=>{
 let t=String(v||"").normalize("NFKC").replace(/\r\n?/g,"\n").replace(INVIS,"").replace(/[<>]/g,"");
 t=multi?t.replace(/[^\S\n]+/g," ").replace(/\n{3,}/g,"\n\n"):t.replace(/\s+/g," ");
 return defang(t.trim()).slice(0,max);
};
const EMAIL_RE=/^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
const LOADED=Date.now(),KEY="pc_demo_sends",MIN_GAP=60e3,HOUR=36e5,PER_HOUR=3,DUP_WINDOW=6e5;
let mem={t:[],last:""};
const load=()=>{try{const d=JSON.parse(localStorage.getItem(KEY)||"null");if(d&&Array.isArray(d.t))return d;}catch(_){}return mem;};
const save=d=>{mem=d;try{localStorage.setItem(KEY,JSON.stringify(d));}catch(_){}};
const fakeOk=n=>{ok(`Thanks, ${n||"there"}. We got your request and will be in touch soon.`,true);$("f").reset();};
$("f").addEventListener("submit",e=>{
 e.preventDefault();
 const name=clean($("name").value,100),email=String($("email").value||"").trim().slice(0,254),org=clean($("org").value,120),msg=clean($("msg").value,2000,true);
 const role=ROLES.includes($("role").value)?$("role").value:"Other";
 // Bots: filled the hidden field, submitted within 3 s of page load, or pasted lots of links. Pretend it worked.
 const links=(String($("msg").value).match(/https?:\/\/|www\./gi)||[]).length;
 if($("hp").value||Date.now()-LOADED<3000||links>3){fakeOk(name);return;}
 if(name.length<2||!EMAIL_RE.test(email)){ok("Please add your name and a valid work email.",false);return;}
 const now=Date.now(),d=load();d.t=d.t.filter(x=>now-x<HOUR);
 const sig=[name,email,org,role,msg].join("|");
 if(d.last===sig&&d.t.length&&now-d.t[d.t.length-1]<DUP_WINDOW){fakeOk(name);return;}
 if(d.t.length&&now-d.t[d.t.length-1]<MIN_GAP){ok("You just sent a request. Please wait a minute before sending another.",false);return;}
 if(d.t.length>=PER_HOUR){ok("You've sent a few requests already. We'll be in touch soon.",false);return;}
 d.t.push(now);d.last=sig;save(d);
 fetch(`https://formsubmit.co/ajax/${EMAIL}`,{method:"POST",keepalive:true,headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({_subject:`PermitCenter demo request: ${name.slice(0,60)}`,_template:"table",_captcha:"false",name,email,organization:org,role,message:msg})})
  .then(r=>r.json().catch(()=>({})).then(j=>{if(!r.ok||String(j.success)!=="true")console.log("Demo form:",j.message||"HTTP "+r.status);}))
  .catch(err=>console.log("Demo form:",err&&err.message));
 fakeOk(name);
});
}
