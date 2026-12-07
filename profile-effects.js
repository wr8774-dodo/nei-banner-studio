'use strict';
// The same time-based renderer is used for preview and exported frames.
window.ProfileFX=(()=>{
 const settings={patternFrameMode:'solid',patternFrameColor2:'#b3a0ed',patternFrameColor3:'#fff5c7',patternFrameColors:2,patternFrame:'#e7a6b2',ring:'broken',ringColor:'#efb5d1',motion:'pause',pause:.55,spin:true,loopSync:false,speed:1,direction:1,effect:'none',nickname:'네이',font:'Jua',text:'#ffffff',edge:'#9b426f',background:'#efb5d1',accent:'#ffffff',at:2.5,hold:2,size:22};
 const host=document.querySelector('.avatar-controls'),panel=document.createElement('section');
 panel.className='profile-fx';panel.innerHTML=`<details open><summary>회전 테두리</summary><label>틀 모양<select id="fxRing"><option value="none">틀 없음</option><option value="solid">심플 원형</option><option value="broken" selected>두 색 이어진 원형 링</option><option value="double">이중 링</option><option value="dots">점선 링</option><option value="hearts">하트 링</option><option value="stars">별 링</option></select></label><label class="check"><input id="fxSpin" type="checkbox" checked>테두리 회전</label><label>테두리 두 번째 색<input id="fxRingColor" type="color" value="#efb5d1"></label><label>회전 방식<select id="fxMotion"><option value="pause" selected>반 바퀴 회전 후 멈춤</option><option value="continuous">계속 회전</option></select></label><label>멈춤 시간 (초)<input id="fxPause" type="number" min="0" max="3" step="0.05" value="0.55"></label><label>회전 속도<input id="fxSpeed" type="range" min="0" max="3" step="0.1" value="1"></label><label class="check"><input id="fxLoopSync" type="checkbox">링 주기에 GIF 길이 맞춤</label><p class="small muted">속도와 멈춤 시간은 그대로 유지해요. 켜면 링이 온전한 바퀴 수를 돌도록 GIF 길이를 늘리고, 영상이 먼저 끝나면 마지막 장면을 유지해요. 끄면 반복 경계에서 링 위치가 바뀔 수 있어요.</p><p id="fxRotationTiming" class="small muted" aria-live="polite"></p><label>방향<select id="fxDirection"><option value="1">시계 방향</option><option value="-1">반시계 방향</option></select></label><p class="small muted">테두리 색·두께·원 크기는 위에서 조절해요.</p></details><details open><summary>배경 · 닉네임 등장</summary><label>연출<select id="fxEffect"><option value="none">사용 안 함</option><option value="argyle">아가일 하트</option><option value="gingham">깅엄 체크</option></select></label><div id="fxPatternControls" hidden><label>틀 채우기<select id="fxPatternFrameMode"><option value="solid">단색</option><option value="gradient">회전 그라데이션</option></select></label><label>틀 색 1<input id="fxPatternFrame" type="color" value="#e7a6b2"></label><div id="fxFrameGradientControls" hidden><label>그라데이션 색 개수<select id="fxPatternFrameColors"><option value="2">2색</option><option value="3">3색</option></select></label><div class="two"><label>틀 색 2<input id="fxPatternFrameColor2" type="color" value="#b3a0ed"></label><label id="fxFrameColor3Wrap" hidden>틀 색 3<input id="fxPatternFrameColor3" type="color" value="#fff5c7"></label></div><p class="small muted">위쪽 회전 테두리에서 회전 켜기·속도·방향·멈춤 방식을 조절해요.</p></div><p class="small muted">모든 배경 연출에 선택한 틀과 색이 적용돼요.</p></div><label>닉네임<input id="fxNickname" type="text" maxlength="24" value="네이" placeholder="두 줄은 / 로 구분: 구래 / 유노야"></label><label>글꼴<select id="fxFont"></select></label><div class="two"><label>글자색<input id="fxText" type="color" value="#ffffff"></label><label>글자 테두리<input id="fxEdge" type="color" value="#9b426f"></label><label>배경색<input id="fxBackground" type="color" value="#efb5d1"></label><label>장식색<input id="fxAccent" type="color" value="#ffffff"></label></div><label>글자 크기<input id="fxSize" type="range" min="10" max="36" value="22"></label><label>연출 시작 (초)<input id="fxAt" type="number" min="0" max="10" step="0.1" value="2.5"></label><label>닉네임 표시 시간 (초)<input id="fxHold" type="number" min="0.5" max="5" step="0.1" value="2"></label><button id="fxRestart" class="full" type="button">처음부터 미리보기</button><p id="fxLength" class="small muted"></p><p id="fxFontStatus" class="small muted" role="status"></p></details>`;
 host.append(panel);
 const fonts=[['Jua','주아'],['Dongle','동글'],['Cute Font','큐트폰트'],['Gaegu','개구'],['Gamja Flower','감자꽃'],['Hi Melody','하이멜로디'],['Single Day','싱글데이'],['Do Hyeon','도현'],['Black Han Sans','검은고딕'],['Galmuri11','갈무리11']];
 for(const [value,label] of fonts){const o=document.createElement('option');o.value=value;o.textContent=label;document.getElementById('fxFont').append(o);}
 let changed=()=>{},fontJob=Promise.resolve();
 function fontLoad(){fontJob=(async()=>{if(typeof loadBannerFont==='function')await loadBannerFont('"'+settings.font+'"',settings.nickname||'네이');})();fontJob.then(()=>{document.getElementById('fxFontStatus').textContent='';changed(false);}).catch(()=>{document.getElementById('fxFontStatus').textContent='글꼴을 불러오지 못했어요. 다시 선택해주세요.';});return fontJob;}
 for(const key of Object.keys(settings)){const node=document.getElementById('fx'+key[0].toUpperCase()+key.slice(1));node.addEventListener('input',()=>{if(node.type==='checkbox')settings[key]=node.checked;else if(typeof settings[key]==='number'){const n=Number(node.value);if(!Number.isFinite(n))return;settings[key]=Math.max(Number(node.min||-Infinity),Math.min(Number(node.max||Infinity),n));}else settings[key]=node.value;updateRotationTiming();if(key==='font'||key==='nickname')fontLoad();document.getElementById('fxPatternControls').hidden=false;document.getElementById('fxFrameGradientControls').hidden=settings.patternFrameMode!=='gradient';document.getElementById('fxFrameColor3Wrap').hidden=settings.patternFrameColors!==3;changed(true);});}
 document.getElementById('fxRestart').onclick=()=>changed(true);
 function total(clip){
 const base=['none','cleanFrame'].includes(settings.effect)?clip:Math.max(clip,settings.at+.65+settings.hold+.55);
 if(!settings.loopSync||!settings.spin||settings.speed<=0||settings.ring==='none')return base;
 const period=settings.motion==='continuous'?Math.PI*2/(settings.speed*1.4):2*(1.2/settings.speed+settings.pause);
 return Math.max(1,Math.ceil(base/period-1e-10))*period;
 }
 function heart(c,x,y,s){c.beginPath();c.moveTo(x,y+s*.55);c.bezierCurveTo(x-s*1.1,y-s*.12,x-s*.5,y-s*.95,x,y-s*.4);c.bezierCurveTo(x+s*.5,y-s*.95,x+s*1.1,y-s*.12,x,y+s*.55);c.closePath();}
 function star(c,x,y,r,rotation=0){c.beginPath();for(let i=0;i<10;i++){const a=rotation+i*Math.PI/5-Math.PI/2,s=i%2?r*.43:r;i?c.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s):c.moveTo(x+Math.cos(a)*s,y+Math.sin(a)*s);}c.closePath();}
 function rotationTiming(){
 return {moving:1.2/Math.max(.001,settings.speed),pause:settings.pause,turn:Math.PI*2/(Math.max(.001,settings.speed)*1.4)};
 }
 function updateRotationTiming(){
 const node=document.getElementById('fxRotationTiming');if(!node)return;
 const t=rotationTiming();
 node.textContent=!settings.spin||settings.speed<=0?'회전 정지':'속도 유지 · '+(settings.motion==='continuous'?'한 바퀴 '+t.turn.toFixed(2)+'초':'반 바퀴 '+t.moving.toFixed(2)+'초 → 멈춤 '+t.pause.toFixed(2)+'초')+' · GIF '+total(Number(document.getElementById('animDuration').value)||4).toFixed(2)+'초';
 }
 updateRotationTiming();
 document.getElementById('animDuration').addEventListener('input',updateRotationTiming);
 function ringAngle(t){
 if(!settings.spin||settings.speed<=0)return 0;
 if(settings.motion==='continuous')return t*settings.speed*1.4*settings.direction;
 const moving=1.2/settings.speed,cycle=moving+settings.pause;
 const n=Math.floor(t/cycle),u=Math.min(1,Math.max(0,(t-n*cycle)/moving));
 const ramp=.12;const smooth=u<ramp?u*u/(2*ramp*(1-ramp)):u>1-ramp?1-(1-u)*(1-u)/(2*ramp*(1-ramp)):(u-ramp/2)/(1-ramp);
 return (n+smooth)*Math.PI*settings.direction;
 }
 function ring(c,card,d,t){if(card.border<=0||settings.ring==='none')return;const w=d*card.border/100,r=d/2-w*1.5,a=ringAngle(t);c.save();c.rotate(a);c.lineWidth=w;let ink=settings.patternFrame;if(settings.patternFrameMode==='gradient'){const colors=[settings.patternFrame,settings.patternFrameColor2];if(settings.patternFrameColors===3)colors.push(settings.patternFrameColor3);const grad=c.createConicGradient?c.createConicGradient(-Math.PI/2,0,0):c.createLinearGradient(-d/2,0,d/2,0);colors.forEach((v,i)=>grad.addColorStop(i/colors.length,v));grad.addColorStop(1,colors[0]);ink=grad;}c.strokeStyle=ink;c.fillStyle=ink;c.lineCap='round';const arc=(rad,start,end)=>{c.beginPath();c.arc(0,0,Math.max(1,rad),start,end);c.stroke();};switch(settings.ring){case 'solid':arc(r,0,Math.PI*2);break;case 'broken':c.lineCap='butt';c.strokeStyle=settings.ringColor;arc(r,0,Math.PI*2);c.strokeStyle=ink;for(let i=0;i<4;i++)arc(r,i*Math.PI/2+.13,(i+1)*Math.PI/2-.13);break;case 'double':for(let i=0;i<3;i++)arc(r,i*Math.PI*2/3,i*Math.PI*2/3+1.7);c.rotate(-a*2);c.lineWidth=w*.6;for(let i=0;i<3;i++)arc(r-w*1.8,i*Math.PI*2/3+.3,i*Math.PI*2/3+1.9);break;case 'dots':for(let i=0;i<28;i++){const q=i*Math.PI/14;c.beginPath();c.arc(Math.cos(q)*r,Math.sin(q)*r,Math.max(.5,w*.55),0,Math.PI*2);c.fill();}break;default:for(let i=0;i<12;i++){c.save();c.rotate(i*Math.PI/6);settings.ring==='hearts'?heart(c,0,-r,w*1.4):star(c,0,-r,w*1.45);c.fill();c.restore();}}c.restore();}
 const ease=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3);
 function overlay(c,d,t){if(['argyle','gingham'].includes(settings.effect))patternScene(c,d,t);}
 function patternScene(c,d,t){
 const q=t-settings.at,end=.65+settings.hold;
 if(q<0||q>end+.55)return;
 const opacity=ease(q/.4)*(1-ease((q-end)/.55));
 c.save();c.globalAlpha*=opacity;c.fillStyle=settings.background;c.fillRect(-d/2,-d/2,d,d);
 const cell=d/(settings.effect==='argyle'?5:7),drift=(q*cell*.12)%cell;
 c.save();c.translate(drift,drift*.35);c.fillStyle=settings.accent;
 if(settings.effect==='gingham'){
 c.globalAlpha*=.4;
 for(let i=-6;i<=5;i++){c.fillRect(i*cell*2,-d,cell,d*2);c.fillRect(-d,i*cell*2, d*2,cell);}
 }else{
 c.globalAlpha*=.42;
 for(let row=-5;row<=5;row++)for(let col=-5;col<=5;col++){
 const x=col*cell,y=row*cell;
 c.beginPath();c.moveTo(x,y-cell/2);c.lineTo(x+cell/2,y);c.lineTo(x,y+cell/2);c.lineTo(x-cell/2,y);c.closePath();c.fill();
 }
 c.globalAlpha=opacity*.32;c.strokeStyle=settings.accent;c.lineWidth=d*.0025;c.setLineDash([d*.008,d*.009]);
 for(let i=-7;i<=7;i++){c.beginPath();c.moveTo(i*cell-d,-d);c.lineTo(i*cell+d,d);c.stroke();c.beginPath();c.moveTo(i*cell+d,-d);c.lineTo(i*cell-d,d);c.stroke();}
 c.setLineDash([]);c.globalAlpha=opacity*.5;
 for(let i=0;i<13;i++){const x=Math.sin(i*5.2)*d*.43,y=Math.cos(i*3.7)*d*.44;heart(c,x,y,d*.022);c.fill();}
 }
 c.restore();
 const n=ease((q-.48)/.32);if(n>0){
 c.save();c.globalAlpha*=n;c.scale(.92+.08*n,.92+.08*n);
 const lines=(settings.nickname||'네이').split('/').map(x=>x.trim()).filter(Boolean).slice(0,2);if(!lines.length)lines.push('네이');
 let fs=d*settings.size/100;c.font=`${fs}px "${settings.font}", sans-serif`;
 const width=Math.max(...lines.map(x=>c.measureText(x).width));if(width>d*.72)fs*=d*.72/width;
 c.font=`${fs}px "${settings.font}", sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 lines.forEach((line,i)=>{const y=(i-(lines.length-1)/2)*fs*1.08;c.strokeStyle=settings.edge;c.lineWidth=Math.max(1,fs*.12);c.strokeText(line,0,y);c.fillStyle=settings.text;c.fillText(line,0,y);});c.restore();
 }c.restore();
 }
 return {settings,total,ring,ringAngle,overlay,onChange(fn){changed=fn;},ready:()=>fontLoad()};
})();

