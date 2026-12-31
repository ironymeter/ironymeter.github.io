/* The email address is put together only when someone clicks, so it never sits in the page for bots to copy. */
document.addEventListener("click",function(e){var a=e.target.closest("[data-mail]");if(!a||a.dataset.done)return;var m=["moc.lapjarnarak","narak"].map(function(s){return s.split("").reverse().join("")}).reverse().join(String.fromCharCode(64));a.href="mailto:"+m+(a.dataset.mail?"?subject="+encodeURIComponent(a.dataset.mail):"");a.removeAttribute("target");a.dataset.done=1;if(a.dataset.mail===""||a.dataset.show!==undefined){e.preventDefault();a.textContent=m}});
/* Visit counter (GoatCounter): no cookies, no personal data. Counts page visits and clicks on share, calendar, copy and outside links. Planner settings in the address are never sent. */
(function(){var ACCOUNT="karanrajpal",G=window.goatcounter={endpoint:"https://"+ACCOUNT+".goatcounter.com/count",no_onload:true,no_events:true};
if(!/(^|\.)karanrajpal\.com$/.test(location.hostname)||navigator.webdriver)return;
var s=document.createElement("script");s.async=true;s.src="/count.js";s.onload=function(){var get=G.get_data;G.get_data=function(v){var d=get(v);if(!/[?&]utm_/.test(d.q||""))d.q="";return d};
function go(){if(document.visibilityState==="visible"){document.removeEventListener("visibilitychange",go);G.count()}}document.addEventListener("visibilitychange",go);go()};document.head.appendChild(s);
var N={cal:"calendar",wa:"whatsapp",cpy:"copy-leave-dates"};
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href],button[id]");if(!a||!G.count)return;var n=N[a.id];
if(!n&&a.hasAttribute("data-mail"))n="show-email";
if(!n&&a.href&&/^https?:$/.test(a.protocol)&&!/(^|\.)karanrajpal\.com$/.test(a.hostname))n=/screen_name=/.test(a.href)?"follow-x":"out-"+a.hostname.replace(/^www\./,"");
if(n)G.count({event:true,path:n,title:"Click: "+n,referrer:location.pathname})})})();
