const channel=("BroadcastChannel" in window)?new BroadcastChannel("focus-loop-timer"):null;
const $=id=>document.getElementById(id);
let snapshot=null,lastHeartbeat=0,localDeadline=0,localPaused=false,alarmTimer=null,alarmAudio=null,alarmUntil=0;
const fmt=ms=>{let s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),z=s%60;return [h,m,z].map(v=>String(v).padStart(2,"0")).join(":")};
function command(action){if(channel)channel.postMessage({type:"command",action})}
function stopAlarm(){clearInterval(alarmTimer);alarmTimer=null;if(alarmAudio){alarmAudio.close().catch(()=>{});alarmAudio=null}document.body.classList.remove("alarm");$("dismiss").hidden=true}
function beep(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;alarmAudio=alarmAudio||new C();const o=alarmAudio.createOscillator(),g=alarmAudio.createGain();o.frequency.value=880;g.gain.value=.08;o.connect(g);g.connect(alarmAudio.destination);o.start();o.stop(alarmAudio.currentTime+.18)}catch(e){}}
function startAlarm(){if(alarmTimer)return;alarmUntil=Date.now()+30000;document.body.classList.add("alarm");$("dismiss").hidden=false;beep();alarmTimer=setInterval(()=>{if(Date.now()>=alarmUntil){stopAlarm();return}beep()},1100)}
$("dismiss").addEventListener("click",stopAlarm);
$("close").addEventListener("click",()=>{if(window.focusLoopDesktop?.closeFloatingTimer)window.focusLoopDesktop.closeFloatingTimer();else window.close()});
$("pause").addEventListener("click",()=>{if(snapshot&&Date.now()-lastHeartbeat<1600){command(snapshot.paused?"resume":"pause");return}if(!snapshot)return;if(localPaused){localPaused=false;localDeadline=Date.now()+snapshot.remaining;$("pause").textContent="Pause"}else{snapshot.remaining=Math.max(0,localDeadline-Date.now());localPaused=true;$("pause").textContent="Resume"}});
$("skip").addEventListener("click",()=>{if(Date.now()-lastHeartbeat<1600)command("skip")});
$("stop").addEventListener("click",()=>{if(Date.now()-lastHeartbeat<1600)command("stop");else{snapshot={...snapshot,running:false,paused:false,remaining:0};localPaused=false;localDeadline=0;render()}});
if(channel)channel.addEventListener("message",e=>{const m=e.data||{};if(m.type!=="state")return;snapshot=m;lastHeartbeat=Date.now();if(m.running&&!m.paused){localDeadline=m.deadline;localPaused=false}else if(m.paused)localPaused=true;else localPaused=false;render()});
function render(){
 if(!snapshot){$("status").textContent="Waiting for main timer";return}
 const live=Date.now()-lastHeartbeat<1600;
 let left=0;
 if(snapshot.running){if(live)left=snapshot.paused?snapshot.remaining:Math.max(0,snapshot.deadline-Date.now());else if(localPaused)left=snapshot.remaining;else left=Math.max(0,localDeadline-Date.now())}
 $("time").textContent=fmt(left);$("phase").textContent=snapshot.running?(snapshot.phase==="focus"?"FOCUS":"BREAK"):"READY";$("task").textContent=snapshot.task||"No task selected";
 $("session").textContent=snapshot.mode==="plan"?`Session ${Math.min((snapshot.completed||0)+1,snapshot.total||1)} / ${snapshot.total||1}`:"Endless cycle";
 $("status").textContent=!snapshot.running?"Timer stopped":snapshot.paused||localPaused?"Paused":live?"Synced with main app":"Running independently";
 $("pause").textContent=snapshot.paused||localPaused?"Resume":"Pause";$("pause").disabled=!snapshot.running;$("skip").disabled=!snapshot.running||!live;$("stop").disabled=!snapshot.running;
 if(snapshot.running&&left<=0&&!live){startAlarm();snapshot={...snapshot,running:false};$("status").textContent="Session ended"}
}
setInterval(render,250);
