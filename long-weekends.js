(function(root){
var MS=864e5,WD=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],MO=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function day(y,m,d){return Math.round(Date.UTC(y,m-1,d)/MS)}
function P(n){var x=new Date(n*MS);return{y:x.getUTCFullYear(),m:x.getUTCMonth(),d:x.getUTCDate(),w:x.getUTCDay()}}
function key(n){var p=P(n);return("0"+(p.m+1)).slice(-2)+("0"+p.d).slice(-2)}
function fromKey(k){return day(2027,+k.slice(0,2),+k.slice(2))}
function f(n,yr){var p=P(n);return WD[p.w].slice(0,3)+" "+p.d+" "+MO[p.m]+(yr||p.y!=2027?" "+p.y:"")}
function range(a,b){var p=P(a),q=P(b);return p.m==q.m&&p.y==q.y?p.d+" to "+q.d+" "+MO[q.m]:p.d+" "+MO[p.m]+" to "+q.d+" "+MO[q.m]+(q.y!=2027?" "+q.y:"")}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function pl(n,w){return n+" "+w+(n==1?"":"s")}
function wkOff(n,week){var p=P(n);if(p.w==0)return true;if(p.w!=6)return false;if(week=="5")return true;if(week=="6")return false;var k=Math.floor((p.d+6)/7);return k==2||k==4}
function moon(s){return/Eid|Bakrid|Muharram|Milad|Shab-i|Jumat/.test(s)}
var A=day(2027,1,1),Z=day(2028,1,2);
// hol: {"0126":"Republic Day"}. want "more": most days across all breaks, up to 3 leaves in each. want "longer": favours long breaks (sum of length^1.5), up to 5 leaves in each. Never bridges a gap of 5 or more working days.
function plan(hol,week,leaves,want,from){
  var most=want=="more"?3:5;
  var s=Math.max(A,from||A),off={},n,i,j,l,runs=[];
  for(n=s;n<=Z;n++){var h=n<=day(2027,12,31)&&hol[key(n)];off[n]=h&&!wkOff(n,week)?2:wkOff(n,week)?1:0}
  for(n=s;n<=Z;n++)if(off[n]){var a=n,hh=0;while(n<=Z&&off[n]){if(off[n]==2)hh++;n++}runs.push({a:a,b:n-1,h:hh})}
  var N=runs.length,best=[];
  function better(x,y){return Math.abs(x.v-y.v)>1e-6?x.v>y.v:x.c!=y.c?x.c<y.c:x.k>y.k}
  best[N]=[];for(l=0;l<=leaves;l++)best[N][l]={v:0,c:0,k:0,nx:null};
  for(i=N-1;i>=0;i--){best[i]=[];
    for(l=0;l<=leaves;l++){var b=best[i+1][l],top={v:b.v,c:b.c,k:b.k,nx:b.nx},cost=0,hs=0;
      for(j=i;j<N;j++){if(j>i){var gap=runs[j].a-runs[j-1].b-1;if(gap>4)break;cost+=gap}if(cost>l||cost>most)break;hs+=runs[j].h;
        var len=runs[j].b-runs[i].a+1;if(!hs||len<3)continue;
        var r=best[j+1][l-cost],o={v:r.v+(want=="more"?len:Math.pow(len,1.5)),c:r.c+cost,k:r.k+1,nx:{i:i,j:j,rest:r.nx}};if(better(o,top))top=o}
      best[i][l]=top}}
  var out=[],x=N?best[0][leaves].nx:null;
  while(x){var q={a:runs[x.i].a,b:runs[x.j].b,leave:[],hol:[]};for(n=q.a;n<=q.b;n++){if(!off[n])q.leave.push(n);if(off[n]==2)q.hol.push({n:n,t:hol[key(n)]})}out.push(q);x=x.rest}
  return out}
function sum(p){var d=0,l=0;p.forEach(function(b){d+=b.b-b.a+1;l+=b.leave.length});return{days:d,leaves:l,n:p.length}}
function dates(a){return a.map(function(n){return f(n)}).join(", ")}
function names(b){var o=[];b.hol.forEach(function(h){if(o.indexOf(h.t)<0)o.push(h.t)});return o.join(", ")}
function train(b){return{go:b.a-1,open:b.a-61}}
function row(b,today){var c="",n,t=train(b),len=b.b-b.a+1,mn=b.hol.some(function(h){return moon(h.t)});
  for(n=b.a;n<=b.b;n++){var p=P(n),k=b.leave.indexOf(n)>=0?"l":b.hol.some(function(h){return h.n==n})?"h":"w";c+='<i class="'+k+'"><s>'+WD[p.w].slice(0,3)+"</s>"+p.d+"</i>"}
  return'<li><div class="bh"><h3>'+range(b.a,b.b)+'</h3><p><b>'+len+" days</b> "+esc(names(b))+'</p></div><div class="bd"><div class="cells" aria-hidden="true">'+c+'</div><p class="tk">'+(b.leave.length?"Take "+dates(b.leave)+" off.":"No leave needed.")+"</p>"+(mn?'<p class="small">Eid, Bakrid and Muharram follow the moon, so this can move by a day. Book what you can cancel.</p>':"")+'<p class="small">'+(today&&t.go<today?"":today&&t.open<=today?"Train tickets for "+f(t.go)+" are already on sale.":"Train tickets for "+f(t.go)+" go on sale on "+f(t.open)+" at 8 am.")+"</p></div></li>"}
function answer(p){var s=sum(p);if(!s.n)return"No long breaks left. Add a leave or tick a holiday.";
  return(s.leaves?"Take "+pl(s.leaves,"leave"):"Take no leave")+", get "+s.days+" days away."}
function why(p){var s=sum(p);if(!s.n)return"";var t=p.slice().sort(function(a,b){return(b.b-b.a)-(a.b-a.a)||a.leave.length-b.leave.length})[0];
  return"That’s "+pl(s.n,"break")+", weekends included. The longest runs from "+range(t.a,t.b)+": "+(t.b-t.a+1)+" days for "+(t.leave.length?pl(t.leave.length,"leave"):"no leave")+"."}
root.LWC={day:day,P:P,key:key,fromKey:fromKey,f:f,range:range,esc:esc,pl:pl,wkOff:wkOff,moon:moon,plan:plan,sum:sum,dates:dates,names:names,train:train,row:row,answer:answer,why:why,WD:WD,MO:MO};
if(typeof module!="undefined")module.exports=root.LWC;
})(typeof window!="undefined"?window:globalThis);
(function(){
var C=window.LWC,L=window.LW,$=function(i){return document.getElementById(i)},cur=[],skip={},add={};
var now=new Date(Date.now()+198e5),today=C.day(now.getUTCFullYear(),now.getUTCMonth()+1,now.getUTCDate());
if(today<C.day(2026,12,1))today=C.day(2027,1,1);
var q=new URLSearchParams(location.search);
function setIf(id,v){if(v!==null&&[].some.call($(id).options,function(o){return o.value==v}))$(id).value=v}
setIf("lv",q.get("leave"));setIf("wk",q.get("week"));setIf("mx",q.get("want"));
(q.get("skip")||"").split("-").forEach(function(k){if(L.h[k])skip[k]=1});
(q.get("add")||"").split("-").forEach(function(k){if(/^\d{4}$/.test(k)){var n=C.fromKey(k);if(C.key(n)==k)add[k]=1}});
function hol(){var o={},k;for(k in L.h)if(!skip[k])o[k]=L.h[k];for(k in add)if(!o[k])o[k]=k=="0101"?"New Year’s Day":"Your office’s holiday";return o}
function params(){var p=new URLSearchParams();if($("lv").value!="5")p.set("leave",$("lv").value);if($("wk").value!="5")p.set("week",$("wk").value);if($("mx").value!="longer")p.set("want",$("mx").value);var s=Object.keys(skip).sort().join("-"),a=Object.keys(add).sort().join("-");if(s)p.set("skip",s);if(a)p.set("add",a);return p.toString()}
function link(){var s=params();return"https://www.karanrajpal.com"+L.u+(s?"?"+s:"")}
function list(){var ks=Object.keys(L.h);if(!L.h["0101"])ks.push("0101");Object.keys(add).forEach(function(k){if(ks.indexOf(k)<0)ks.push(k)});ks.sort();
  $("hl").innerHTML=ks.map(function(k){var n=C.fromKey(k),on=L.h[k]?!skip[k]:!!add[k],w=C.wkOff(n,$("wk").value),t=L.h[k]||(k=="0101"?"New Year’s Day":"Your office’s holiday");
    return'<li><label'+(w||n<today?' class="dim"':"")+'><input type="checkbox" data-k="'+k+'"'+(on?" checked":"")+'><span><b>'+C.f(n)+"</b> "+C.esc(t)+(w?" <em>Already your day off</em>":"")+"</span></label></li>"}).join("")}
function draw(){cur=C.plan(hol(),$("wk").value,+$("lv").value,$("mx").value,today);
  $("ans").textContent=C.answer(cur);$("why").textContent=C.why(cur);
  $("brk").innerHTML=cur.map(function(b){return C.row(b,today)}).join("");
  $("acts").hidden=!cur.length;$("cpy").hidden=!C.sum(cur).leaves;$("msg").textContent="";
  if(!window.LWALL)try{history.replaceState(null,"",location.pathname+(params()?"?"+params():"")+location.hash)}catch(e){}}
["lv","wk","mx"].forEach(function(i){$(i).addEventListener("change",function(){if(i=="wk")list();draw()})});
$("hl").addEventListener("change",function(e){var k=e.target.getAttribute("data-k");if(!k)return;if(L.h[k]){if(e.target.checked)delete skip[k];else skip[k]=1}else if(e.target.checked)add[k]=1;else delete add[k];draw()});
$("addb").addEventListener("click",function(){var v=$("addd").value;if(!/^2027-/.test(v)){$("addm").textContent="Pick a date in 2027.";return}
  var k=v.slice(5,7)+v.slice(8);if(L.h[k])delete skip[k];else add[k]=1;$("addm").textContent="Added "+C.f(C.fromKey(k))+".";list();draw()});
$("st").addEventListener("change",function(){var v=this.value;if(window.LWALL){L=window.LW=window.LWALL[v];skip={};add={};$("ttl").textContent=L.t;list();draw();return}
  skip={};add={};var p=params();location.href=this.options[this.selectedIndex].getAttribute("data-u")+(p?"?"+p:"")});
$("st").value=L.c;
function text(){return cur.map(function(b){return C.range(b.a,b.b)+": "+(b.b-b.a+1)+" days"+(b.leave.length?", take "+C.dates(b.leave):", no leave")}).join("\n")}
$("wa").addEventListener("click",function(){this.href="https://wa.me/?text="+encodeURIComponent("Long weekends in 2027 ("+L.n+")\n\n"+text()+"\n\nMake your own: "+link())});
$("cpy").addEventListener("click",function(){var d=[];cur.forEach(function(b){d=d.concat(b.leave)});var t="I’d like to take leave on these days in 2027: "+C.dates(d)+".",m=$("msg");
  function no(){m.textContent=t}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){m.textContent="Copied: "+t},no);else no()});
function ics(){var d=function(n){var p=C.P(n);return""+p.y+("0"+(p.m+1)).slice(-2)+("0"+p.d).slice(-2)},st=new Date().toISOString().replace(/[-:]|\.\d+/g,""),o=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//karanrajpal.com//Long weekend planner//EN","CALSCALE:GREGORIAN"];
  function ev(id,a,b,s,t){o.push("BEGIN:VEVENT","UID:"+id+"-"+a+"@karanrajpal.com","DTSTAMP:"+st,"DTSTART;VALUE=DATE:"+d(a),"DTEND;VALUE=DATE:"+d(b+1),"SUMMARY:"+esc(s),"DESCRIPTION:"+esc(t),"TRANSP:TRANSPARENT","END:VEVENT")}
  function esc(s){return s.replace(/\\/g,"\\\\").replace(/[;,]/g,"\\$&").replace(/\n/g,"\\n")}
  cur.forEach(function(b){var t=C.train(b);ev("break",b.a,b.b,"Long break: "+C.names(b),(b.leave.length?"Take "+C.dates(b.leave)+" off. ":"No leave needed. ")+"Check the dates with your office. "+link());
    if(t.open>=today)ev("train",t.open,t.open,"Train booking opens for "+C.f(t.go),"Opens at 8 am for the break from "+C.range(b.a,b.b)+".")});
  o.push("END:VCALENDAR");
  var enc=new TextEncoder();return o.map(function(l){var r="",n=0;for(var ch of l){var z=enc.encode(ch).length;if(n+z>73){r+="\r\n ";n=1}r+=ch;n+=z}return r}).join("\r\n")+"\r\n"}
window.LWics=ics;
$("cal").addEventListener("click",function(){var u=URL.createObjectURL(new Blob([ics()],{type:"text/calendar;charset=utf-8"})),a=document.createElement("a");a.href=u;a.download="long-weekends-2027.ics";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4e3);$("msg").textContent="Open the downloaded file to add the breaks and train booking dates to your calendar."});
list();draw();
})();
