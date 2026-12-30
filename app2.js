// ================= 식단 =================
const slotFilled=(m,k)=>!!(m&&m.slots&&m.slots[k]&&(m.slots[k].photo||(m.slots[k].foods||[]).length));
const LEVELS=['새싹','루키','챌린저','러너','프로','엘리트','마스터','레전드'];
const BADGES=[['🌱','첫 기록',s=>s.records>=1],['🔥','3일 연속',s=>s.longest>=3],['⚡','7일 연속',s=>s.longest>=7],['🏆','14일 연속',s=>s.longest>=14],['👑','30일 연속',s=>s.longest>=30],['💯','완벽한 하루',s=>s.perfect>=1],['🏅','완벽 10일',s=>s.perfect>=10],['👍','칭찬 10개',s=>s.likes>=10],['📸','기록 100회',s=>s.records>=100]];
function mealStats(d){const filled=dt=>{const m=d.meals[dt];return m&&SLOTS.some(s=>slotFilled(m,s[0]))};let streak=0,c=today();if(!filled(c))c=addDays(c,-1);let g=0;while(filled(c)&&g++<999){streak++;c=addDays(c,-1)}
 const days=Object.keys(d.meals).filter(filled).sort();let longest=0,run=0,prev=null;for(const x of days){run=prev&&addDays(prev,1)===x?run+1:1;longest=Math.max(longest,run);prev=x}
 let records=0,perfect=0,likes=0;for(const m of Object.values(d.meals)){records+=SLOTS.filter(s=>slotFilled(m,s[0])).length;if(['breakfast','lunch','dinner'].every(k=>slotFilled(m,k)))perfect++;likes+=Object.values(m.review||{}).filter(r=>r&&r.ok).length}
 const pts=records*10+likes*5+perfect*10+longest*5;const lv=Math.floor(pts/150)+1;return {streak,longest,records,perfect,likes,pts,lv,title:LEVELS[Math.min(LEVELS.length-1,lv-1)],next:150-(pts%150)}}
function guessSlot(){const h=new Date().getHours();return h<10?'breakfast':h<15?'lunch':h<17?'snack':h<21?'dinner':'snack'}
const mealSum=(m,key)=>SLOTS.reduce((a,[k])=>a+((m?.slots?.[k]?.foods)||[]).reduce((x,f)=>x+(+f[key]||0),0),0);
const activePlan=d=>d.diet?.plan||d.diet?.aiPlan||null;
function vDiet(mid,adm){if(adm){const cur=subOf('adiet','plan');return `${seg('adiet',[['plan','식단표 등록'],['today','식단 기록 확인'],['ai','AI 식단']],'plan')}${cur==='today'?dietToday(mid,true):cur==='ai'?dietAI(mid):dietPlanAdmin(mid)}`}
 const cur=subOf('diet','today');return `${seg('diet',[['today','오늘 기록'],['plan','내 식단표'],['search','칼로리 검색'],['ai','AI 식단']],'today')}${cur==='plan'?dietPlanView(mid):cur==='search'?foodSearchSec(mid):cur==='ai'?dietAI(mid):dietToday(mid,false)}`}
function dietToday(mid,adm){const d=md(mid);const date=S.dietDate||today();const meal=d.meals[date];const st=mealStats(d);const plan=activePlan(d);const kcal=Math.round(mealSum(meal,'k'));const tgt=+plan?.kcal||0;const week=[...Array(7)].map((_,i)=>addDays(today(),i-6));
 return `${adm?'':`<div class="card hero sun"><div class="lvl"><div class="lv">${st.lv}</div><div class="grow"><div class="b" style="font-size:17px">Lv.${st.lv} ${st.title}</div><div class="xs muted">${st.pts}P · 다음 레벨까지 ${st.next}P</div><div class="bar" style="background:rgba(255,255,255,.3);margin-top:7px"><i style="width:${(150-st.next)/150*100}%;background:#fff"></i></div></div><div style="text-align:center"><div style="font-size:28px;font-weight:900">🔥${st.streak}</div><div class="xs muted">연속 기록</div></div></div></div>`}
 <div class="card"><div class="row sb"><h3>최근 7일</h3><span class="xs muted">완벽한 하루 ${st.perfect}회 · 칭찬 ${st.likes}개</span></div><div class="week">${week.map(w=>`<div class="tap" data-a="dietGo" data-d="${w}"><div class="d" style="${w===date?'color:var(--pri)':''}">${DOW[parseD(w).getDay()]}</div><div class="ds">${SLOTS.map(([k])=>`<i class="${slotFilled(d.meals[w],k)?'on':''}"></i>`).join('')}</div></div>`).join('')}</div>
 ${adm?'':`<div class="badges">${BADGES.map(([i,n,f])=>`<div class="badge ${f(st)?'on':''}"><div class="bi">${i}</div>${n}</div>`).join('')}</div>`}</div>
 <div class="card"><div class="row sb nw"><button class="ib sm" data-a="dietDay" data-v="-1">${ic('left')}</button><div style="text-align:center"><b>${fmtD(date)}</b>${date===today()?'<div class="xs pc b">오늘</div>':''}</div><button class="ib sm" data-a="dietDay" data-v="1">${ic('right')}</button></div>
 <div class="row sb"><div><span class="big num">${kcal}</span><span class="muted sm"> ${tgt?`/ ${tgt} kcal`:'kcal'}</span></div><div class="xs muted num">탄 ${Math.round(mealSum(meal,'c'))}g · 단 ${Math.round(mealSum(meal,'p'))}g · 지 ${Math.round(mealSum(meal,'f'))}g</div></div>
 ${tgt?`<div class="bar"><i style="width:${Math.min(100,kcal/tgt*100)}%;${kcal>tgt*1.1?'background:var(--hot)':''}"></i></div>`:''}</div>
 ${!adm&&S.aiLeft&&!S.aiLeft.admin&&S.aiLeft.mealLimit?`<p class="xs muted" style="margin:0 4px 8px">${ic('spark',12)} 오늘 사진 AI 분석 <b>${S.aiLeft.meal}</b>/${S.aiLeft.mealLimit}회 남음</p>`:''}<div class="mgrid">${SLOTS.map(s=>mealSlot(mid,date,meal,s,adm)).join('')}</div>`}
function mealSlot(mid,date,meal,[k,l,e],adm){const s=meal?.slots?.[k]||{};const rv=meal?.review?.[k]||{};if(!adm&&rv.at)markSeen(mid,'m_'+date+'_'+k,rv.at);const done=slotFilled(meal,k);const bk=`ml_${mid}_${date}_${k}`;const A2=s.ai||{};const T=A2.total;const busyAI=S.busy['ai'+bk];
 const thumb=S.busy[bk]?`<div class="mth mthe"><span class="spin"></span></div>`:s.photo?`<button class="mth" data-a="mealView" data-m="${mid}" data-d="${date}" data-s="${k}" aria-label="${l} 음식 분석 보기"><img src="${fileUrl(s.photo)}" alt="${l} 사진"></button>`:adm?`<div class="mth mthe">${ic('cam',20)}</div>`:`<label class="mth mthe" aria-label="${l} 사진 올리기">${ic('cam',22)}<input type="file" accept="image/*" hidden data-file="mealPhoto" data-m="${mid}" data-d="${date}" data-s="${k}"></label>`;
 const sub=busyAI?'<span class="xs muted"><span class="spin sm"></span> 음식 분석 중…</span>':T?`<span class="xs num"><b>${Math.round(T.kcal||0)}</b>kcal · 탄${Math.round(T.carbs||0)} 단${Math.round(T.protein||0)} 지${Math.round(T.fat||0)}g${A2.score?` · ${'★'.repeat(Math.max(0,Math.min(5,+A2.score)))}`:''}</span>`:s.photo?'<span class="xs pc b">눌러서 음식 분석 보기</span>':`<span class="xs muted">${adm?'기록 없음':'사진을 올리면 AI가 분석해요'}</span>`;
 return `<div class="mslot ${done?'done':''}"><div class="mrow">${thumb}<div class="grow" style="min-width:0">${s.photo?`<button class="mtt" data-a="mealView" data-m="${mid}" data-d="${date}" data-s="${k}">${e} ${l} ${ic('right',14)}</button>`:`<b class="mtt0">${e} ${l}</b>`}<div>${sub}</div></div>${rv.ok?'<span class="chip g">👍</span>':s.at?`<span class="xs muted">${ago(s.at)}</span>`:''}</div>
 ${(()=>{const fs=s.foods||[];if(!fs.length)return '';const open=(S.mfOpen||{})[bk];const tk=Math.round(fs.reduce((a,f)=>a+(+f.k||0)*(+f.q||1),0));
  const head=`<button class="mftog" data-a="mfTog" data-k="${bk}" aria-expanded="${open?'true':'false'}"><span class="grow">음식 ${fs.length}개 · <b class="num">${tk}kcal</b></span><span class="xs pc b">${open?'접기':'펼치기'}</span><span style="display:inline-flex;transform:rotate(${open?-90:90}deg)">${ic('right',14)}</span></button>`;
  return head+(open?fs.map((f,i)=>`<div class="food"><span class="grow">${esc(f.n)} <span class="xs muted">${f.q&&f.q!=1?`×${f.q}`:''}${f.ai?' · AI추정':''}</span></span><span class="num sm b">${Math.round(f.k)}kcal</span>${adm?'':`<button class="x" data-a="foodDel" data-m="${mid}" data-d="${date}" data-s="${k}" data-i="${i}" aria-label="삭제">×</button>`}</div>`).join(''):'')})()}
 ${rv.comment?`<div class="cmt adm"><b class="xs pc">트레이너</b><div class="sm">${esc(rv.comment)}</div></div>`:''}
 ${adm?`<div class="row nw"><button class="btn sm ${rv.ok?'pri':''}" data-a="mealLike" data-m="${mid}" data-d="${date}" data-s="${k}" aria-label="칭찬">👍</button><input class="inp" style="padding:8px 10px;font-size:14px" placeholder="코멘트" data-f="rv_${bk}" value="${esc(fv('rv_'+bk,rv.comment||''))}"><button class="btn sm" data-a="mealCmt" data-m="${mid}" data-d="${date}" data-s="${k}">저장</button></div>`
 :`<div class="row"><button class="btn sm soft" data-a="foodPick" data-m="${mid}" data-d="${date}" data-s="${k}">${ic('plus',14)} 음식</button>${s.photo?`<label class="btn sm ghost">${ic('cam',14)} 사진 변경<input type="file" accept="image/*" hidden data-file="mealPhoto" data-m="${mid}" data-d="${date}" data-s="${k}"></label>`:''}</div>`}</div>`}
// ---- 식단 사진 AI 분석 ----
const NUTRI_PROMPT=(label,plan,hint)=>`이 사진은 한국에 사는 회원의 ${label} 식사다. 음식을 정확히 알아보는 것이 가장 중요하다.
${hint?`★ 회원이 직접 알려준 실제 음식: "${hint}". 이 정보가 사진 판단보다 우선한다. 이 음식 이름을 그대로 쓰고, 사진에서는 양만 추정하라. 회원이 말하지 않은 음식이 사진에 분명히 더 보이면 추가하라.
`:''}음식을 알아볼 때 지킬 것:
1) 먼저 사진을 자세히 관찰한다: 색, 질감, 모양, 국물 유무, 소스·양념 색, 그릇·포장 용기, 수저, 포장지·라벨의 글씨.
2) 겉모양이 비슷한 음식을 서로 비교해서 가장 그럴듯한 것을 고른다. 예: 잡곡밥/현미밥/흑미밥, 김치찌개/부대찌개/순두부찌개, 닭가슴살/두부/생선살, 고구마/단호박, 제육볶음/불고기/닭갈비, 떡볶이/라볶이, 요거트/두유/우유, 오트밀/죽, 샐러드 드레싱 종류.
3) 확실하지 않으면 지어내지 말고, 일반적인 이름(예: "찌개(김치찌개 추정)")으로 쓰고 confidence를 낮춘다. 사진에 보이지 않는 음식은 절대 추가하지 않는다.
4) 양은 그릇 크기와 수저·손 크기를 기준으로 추정한다. 한국 음식은 한국 영양 성분 기준으로 계산한다.${plan?`
회원의 하루 목표는 ${plan.kcal||'?'}kcal${plan.rules&&plan.rules.length?`, 식단 규칙: ${plan.rules.slice(0,5).join(' / ')}`:''}.`:''}
모든 숫자는 숫자형. 탄수화물·단백질·지방·당류·식이섬유는 g, 나트륨은 mg, 칼로리는 kcal.
score(1~5)는 균형과 목표 적합도. good는 잘한 점 1~3개, improve는 개선 제안 1~3개(구체적으로, 대체 음식 포함), feedback은 칭찬을 섞은 1~2문장. confidence는 "높음"|"보통"|"낮음"(음식 종류나 양이 헷갈리면 낮음). alt는 헷갈린 음식의 다른 후보 이름(없으면 빈 배열). 음식이 아니면 foods는 빈 배열.
JSON: {"foods":[{"n":string,"amount":string,"k":number,"c":number,"p":number,"f":number,"sugar":number,"fiber":number,"na":number}],"total":{"kcal":number,"carbs":number,"protein":number,"fat":number,"sugar":number,"fiber":number,"sodium":number},"gl":"낮음"|"보통"|"높음","score":number,"good":[string],"improve":[string],"feedback":string,"confidence":string,"alt":[string]}`;
async function runMealAI(mid,date,k){const s=md(mid).meals[date]?.slots?.[k];if(!s?.photo)return;const plan=activePlan(md(mid));const label=SLOTS.find(x=>x[0]===k)[1];
 const r=await ai(NUTRI_PROMPT(label,plan,s.hint||''),{files:[s.photo],kind:'meal'});if(!r||typeof r!=='object')throw new Error('분석 결과를 받지 못했어요. 다시 시도해주세요.');
 const foods=(Array.isArray(r.foods)?r.foods:[]).map(f=>({n:String(f.n||'음식'),amount:String(f.amount||''),k:+f.k||0,c:+f.c||0,p:+f.p||0,f:+f.f||0,sugar:+f.sugar||0,fiber:+f.fiber||0,na:+f.na||0}));
 const sum=key=>foods.reduce((a,f)=>a+(+f[key]||0),0);const t=r.total||{};
 const total={kcal:+t.kcal||sum('k'),carbs:+t.carbs||sum('c'),protein:+t.protein||sum('p'),fat:+t.fat||sum('f'),sugar:+t.sugar||sum('sugar'),fiber:+t.fiber||sum('fiber'),sodium:+t.sodium||sum('na')};
 const patch={ai:{v:2,foods,total,gl:r.gl||'',score:+r.score||0,good:(r.good||[]).slice(0,3),improve:(r.improve||[]).slice(0,3),feedback:String(r.feedback||''),confidence:String(r.confidence||''),alt:(Array.isArray(r.alt)?r.alt:[]).slice(0,4).map(String),hint:s.hint||'',at:Date.now(),photo:s.photo}};
 const cur=md(mid).meals[date]?.slots?.[k]||{};if(!(cur.foods||[]).length||(cur.foods||[]).every(f=>f.ai))patch.foods=foods.map(f=>({n:f.n,sv:f.amount||'AI 추정',k:f.k,c:f.c,p:f.p,f:f.f,q:1,ai:1}));
 await saveSlot(mid,date,k,patch)}
function mealAIModal(){const {m:mid,d:date,s:k}=S.mv||{};const s=md(mid).meals[date]?.slots?.[k]||{};const A2=s.ai||{};const T=A2.total;const l=SLOTS.find(x=>x[0]===k)?.[1]||'';const bk=`ml_${mid}_${date}_${k}`;const running=S.busy['ai'+bk];
 const stale=A2.photo&&A2.photo!==s.photo;
 if(!T||A2.v!==2||stale)return `${mh(`${l} 음식 분석`)}${s.photo?`<img class="mvph" src="${fileUrl(s.photo)}" alt="${l} 사진">`:''}<div class="phe" style="aspect-ratio:auto;padding:26px">${running?'<span class="spin"></span>사진 속 음식을 분석하고 있어요…':S.mvErr?`<span class="err">${esc(S.mvErr)}</span><button class="btn sm pri" data-a="mealReAI">다시 분석</button>`:'<span class="spin"></span>분석을 준비하고 있어요…'}</div>`;
 const kc=[['탄수화물',T.carbs,4,'#4F5BFF'],['단백질',T.protein,4,'#16A37A'],['지방',T.fat,9,'#E07A2F']];const ks=kc.reduce((a,[,g,m])=>a+g*m,0)||1;
 const lvl=(v,lo,hi)=>v>=hi?'<span class="chip r xs">높음</span>':v<=lo?'<span class="chip g xs">낮음</span>':'<span class="chip xs">보통</span>';
 return `${mh(`${l} 음식 분석`)}<img class="mvph" src="${fileUrl(s.photo)}" alt="${l} 사진">
 <div class="row sb"><div><span class="big num">${Math.round(T.kcal)}</span><span class="muted"> kcal</span></div><div style="text-align:right">${A2.score?`<div style="color:#F5A524;font-size:18px">${'★'.repeat(Math.max(0,Math.min(5,A2.score)))}<span style="opacity:.25">${'★'.repeat(5-Math.max(0,Math.min(5,A2.score)))}</span></div>`:''}<div class="xs muted">사진 기반 추정 · 정확도 ${esc(A2.confidence||'보통')}</div></div></div>
 <div class="card flat mfix"><b class="sm">🤔 음식이 다르게 나왔나요?</b>${A2.alt&&A2.alt.length?`<div class="xs muted" style="margin-top:2px">다른 후보: ${A2.alt.slice(0,4).map(esc).join(', ')}</div>`:''}<div class="row nw" style="margin-top:8px"><input class="inp" style="padding:9px 11px" placeholder="실제 음식 (예: 김치볶음밥, 계란후라이 1개)" data-f="mvfix" value="${esc(fv('mvfix',s.hint||''))}"><button class="btn sm pri" data-a="mealFix" ${running?'disabled':''}>다시 분석</button></div><div class="xs muted" style="margin-top:4px">알려주신 음식 이름으로 다시 계산해요. (하루 분석 횟수에 포함돼요)</div></div>
 <div class="mbar" aria-hidden="true">${kc.map(([,g,m,c])=>`<i style="width:${g*m/ks*100}%;background:${c}"></i>`).join('')}</div>
 <div class="g3">${kc.map(([n,g,m,c])=>`<div class="stat"><div class="l"><span class="dot" style="background:${c}"></span>${n}</div><div class="v num">${Math.round(g)}<small class="xs">g</small></div><div class="xs muted num">${Math.round(g*m)}kcal · ${Math.round(g*m/ks*100)}%</div></div>`).join('')}</div>
 <div class="g3">${[['당류',T.sugar,'g',lvl(T.sugar,10,25)],['식이섬유',T.fiber,'g',T.fiber>=8?'<span class="chip g xs">충분</span>':T.fiber<3?'<span class="chip r xs">부족</span>':'<span class="chip xs">보통</span>'],['나트륨',T.sodium,'mg',lvl(T.sodium,600,1500)]].map(([n,v,u,c])=>`<div class="stat"><div class="l">${n}</div><div class="v num">${Math.round(v||0)}<small class="xs">${u}</small></div><div>${c}</div></div>`).join('')}</div>
 ${A2.gl?`<p class="sm">혈당 부담 예상: <b>${esc(A2.gl)}</b></p>`:''}
 <div class="card flat"><h3 class="sm">음식별 분석</h3><table class="tbl"><tr><th>음식</th><th>kcal</th><th>탄</th><th>단</th><th>지</th><th>당</th></tr>${(A2.foods||[]).map(f=>`<tr><td>${esc(f.n)}${f.amount?`<div class="xs muted">${esc(f.amount)}</div>`:''}</td><td class="num">${Math.round(f.k)}</td><td class="num">${Math.round(f.c)}</td><td class="num">${Math.round(f.p)}</td><td class="num">${Math.round(f.f)}</td><td class="num">${Math.round(f.sugar)}</td></tr>`).join('')||'<tr><td colspan="6" class="muted">음식을 찾지 못했어요</td></tr>'}</table></div>
 ${A2.feedback?`<div class="note">${esc(A2.feedback)}</div>`:''}
 ${(A2.good||[]).length?`<div><b class="sm">잘한 점</b><ul class="ul">${A2.good.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}
 ${(A2.improve||[]).length?`<div><b class="sm">이렇게 바꿔보세요</b><ul class="ul">${A2.improve.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}
 <p class="xs muted">사진으로 추정한 값이라 실제와 다를 수 있어요. 질환이 있거나 약을 복용 중이면 전문가와 상의하세요.</p>
 <button class="btn ghost full" data-a="mealReAI" ${dis('ai'+bk)}>${bz('ai'+bk,ic('refresh',15)+' 다시 분석','분석 중…')}</button>`}
mealAIModal.live=true;
A.mealView=d=>{S.mv={m:d.m,d:d.d,s:d.s};S.mvErr='';openModal(mealAIModal);const s=md(d.m).meals[d.d]?.slots?.[d.s]||{};const A2=s.ai||{};if(!A2.total||A2.v!==2||(A2.photo&&A2.photo!==s.photo))A.mealReAI()};
A.mealFix=async()=>{const {m,d,s:k}=S.mv||{};if(!m)return;const h=(S.f.mvfix||'').trim();if(!h)return toast('실제 음식 이름을 적어주세요');await saveSlot(m,d,k,{hint:h.slice(0,120)});return A.mealReAI()};
A.mealReAI=()=>{const {m,d,s}=S.mv||{};if(!m)return;const bk=`ml_${m}_${d}_${s}`;S.mvErr='';return busy('ai'+bk,async()=>{try{await runMealAI(m,d,s)}catch(e){S.mvErr=e.message||'분석하지 못했어요.';throw e}finally{if(S.modal)renderModal()}})};
A.dietDay=({v})=>{S.dietDate=addDays(S.dietDate||today(),+v);render()};A.dietGo=({d})=>{S.dietDate=d;render()};
async function saveSlot(mid,date,k,patch,log){const cur=md(mid).meals[date];const slots={...(cur?.slots||{})};slots[k]={...(slots[k]||{}),...patch,at:Date.now()};await put('meals',`${mid}_${date}`,{...cur,memberId:mid,date,slots},log)}
A.mealPhoto=(d,files)=>busy(`ml_${d.m}_${d.d}_${d.s}`,async()=>{const r=await upload(files[0]);if(!r.type.startsWith('image'))throw new Error('사진 파일을 올려주세요.');const l=SLOTS.find(x=>x[0]===d.s)[1];await saveSlot(d.m,d.d,d.s,{photo:r.id,hint:''},logo('meal',`${nm(d.m)} ${l} 식단 사진 업로드`));toast(`${l} 기록 완료! +10P 🎉`);const bk=`ml_${d.m}_${d.d}_${d.s}`;if(!(S.aiLeft&&!S.aiLeft.admin&&S.aiLeft.meal<=0))busy('ai'+bk,()=>runMealAI(d.m,d.d,d.s)).catch(()=>{})});
A.mealAI=d=>busy(`aiml_${d.m}_${d.d}_${d.s}`,async()=>{const s=md(d.m).meals[d.d]?.slots?.[d.s];if(!s?.photo)return;const plan=activePlan(md(d.m));
 const r=await ai(`이 사진은 회원의 ${SLOTS.find(x=>x[0]===d.s)[1]} 식사다. 음식을 알아보고 1인분 기준 칼로리를 추정하라.${plan?` 회원 목표: 하루 ${plan.kcal||'?'}kcal, 규칙: ${(plan.rules||[]).slice(0,5).join(' / ')}`:''} score(1~5)는 목표에 얼마나 맞는지, feedback은 칭찬 위주 1~2문장 한국어.
JSON: {"foods":[{"n":string,"k":number,"c":number,"p":number,"f":number}],"score":number,"feedback":string}`,{files:[s.photo]});
 const patch={ai:{score:r.score,feedback:r.feedback}};if(!(s.foods||[]).length&&Array.isArray(r.foods))patch.foods=r.foods.map(f=>({n:String(f.n||'음식'),sv:'AI 추정',k:+f.k||0,c:+f.c||0,p:+f.p||0,f:+f.f||0,q:1,ai:1}));await saveSlot(d.m,d.d,d.s,patch)});
const _bz=bz;
A.foodDel=async d=>{const s=md(d.m).meals[d.d]?.slots?.[d.s]||{};const foods=[...(s.foods||[])];foods.splice(+d.i,1);await saveSlot(d.m,d.d,d.s,{foods})};
A.mealLike=async d=>{const cur=md(d.m).meals[d.d];if(!cur)return;const review={...(cur.review||{})};review[d.s]={...(review[d.s]||{}),ok:!review[d.s]?.ok,at:Date.now()};await put('meals',cur.id,{...cur,review})};
A.mealCmt=async d=>{const cur=md(d.m).meals[d.d];if(!cur)return toast('기록이 있는 식사에만 코멘트할 수 있어요');const bk=`ml_${d.m}_${d.d}_${d.s}`;const review={...(cur.review||{})};review[d.s]={...(review[d.s]||{}),comment:S.f['rv_'+bk]||'',at:Date.now()};await put('meals',cur.id,{...cur,review});toast('코멘트를 남겼어요')};
// ---- 칼로리 검색 ----
const allFoods=()=>[...S.foods.map(f=>({...f,custom:1})),...FOODS];
const recentFoods=mid=>{const seen=new Set(),o=[];Object.values(md(mid).meals).sort((a,b)=>b.date.localeCompare(a.date)).forEach(m=>SLOTS.forEach(([k])=>(m.slots?.[k]?.foods||[]).forEach(f=>{if(!seen.has(f.n)&&!f.ai&&o.length<8){seen.add(f.n);o.push(f.n)}})));return o};
const fnorm=s=>String(s||'').toLowerCase().replace(/[\s()·,.\-]/g,'');
function foodMatch(q){const nq=fnorm(q);if(!nq)return [];const sc=[];for(const f of allFoods()){const n=fnorm(f.n);let s=n===nq?0:n.startsWith(nq)?1:n.includes(nq)?2:fnorm(f.g).includes(nq)?4:-1;if(s<0){const toks=q.trim().toLowerCase().split(/\s+/).filter(Boolean);if(toks.length>1&&toks.every(t=>n.includes(fnorm(t))))s=3}if(s>=0)sc.push([s,n.length,f])}return sc.sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]).slice(0,60)}
A.fcat=({v,ctx})=>{S.f.fcat=S.f.fcat===v?'':v;if(ctx==='modal')renderModal();else render()};
function foodResults(q,ctx){q=q.trim();const all=allFoods();const fc=S.f.fcat||'';const cats=[...(S.foods.length?['추가 음식']:[]),...FOODCATS];
 const r=q?foodMatch(q):fc?all.filter(f=>fc==='추가 음식'?f.custom:f.g===fc):[];
 const catRow=q?'':`<p class="xs muted" style="margin:8px 0 4px">음식 ${all.length}개 · 분류로 찾아보기</p><div class="pills wrap">${cats.map(c=>`<button class="pill ${fc===c?'on':''}" data-a="fcat" data-v="${esc(c)}" data-ctx="${ctx}">${esc(c)}</button>`).join('')}</div>`;
 if(!q&&!fc)return catRow;
 return catRow+(r.length?r.map(f=>`<div class="frow"><div><b>${esc(f.n)}</b> ${f.custom?'<span class="chip p xs">추가 음식</span>':''}<div class="xs muted">${esc(f.sv)} · 탄 ${f.c}g · 단 ${f.p}g · 지 ${f.f}g</div></div><div class="kc num">${Math.round(f.k)}<small>kcal</small></div><button class="btn sm soft" data-a="foodAdd" data-n="${esc(f.n)}" data-ctx="${ctx}">추가</button></div>`).join(''):'<p class="empty">검색 결과가 없어요.</p>')
 +(q?`<div class="row" style="margin-top:10px"><button class="btn ghost" style="flex:1" data-a="foodAI" data-q="${esc(q)}" data-ctx="${ctx}" ${dis('fai')}>${bz('fai',ic('spark',16)+' AI로 칼로리 추정','AI 추정 중…')}</button><button class="btn ghost" style="flex:1" data-a="foodManual" data-q="${esc(q)}">직접 입력</button></div>`:'')}
PART.foodPage=()=>foodResults(S.f.fq||'','page');PART.foodModal=()=>foodResults(S.f.fqm||'','modal');
const qtySeg=()=>`<div class="row nw"><span class="sm muted b">양</span><div class="seg" style="flex:1">${['0.5','1','1.5','2'].map(q=>`<button class="${(S.f.fqty||'1')===q?'on':''}" data-a="fqty" data-v="${q}">${q}인분</button>`).join('')}</div></div>`;
A.fqty=({v})=>{S.f.fqty=v;render();renderModal()};
function foodSearchSec(mid){const sl=S.f.fslot||guessSlot();const rc=recentFoods(mid);return `<div class="card"><div class="row nw"><input class="inp" placeholder="음식 검색 (예: 닭가슴살, 김치찌개)" data-f="fq" data-live="foodPage" value="${esc(fv('fq'))}"></div>
 ${rc.length?`<div class="pills">${rc.map(n=>`<button class="pill" data-a="foodAdd" data-n="${esc(n)}" data-ctx="page">+ ${esc(n)}</button>`).join('')}</div>`:''}
 <div class="seg">${SLOTS.map(([k,l])=>`<button class="${sl===k?'on':''}" data-a="fslot" data-v="${k}">${l}</button>`).join('')}</div>${qtySeg()}<p class="xs muted">'추가'를 누르면 오늘 ${SLOTS.find(x=>x[0]===sl)[1]}에 담겨요. 칼로리는 일반적인 1인분 기준 대략치예요.</p><div id="p-foodPage">${PART.foodPage()}</div></div>`}
A.fslot=({v})=>{S.f.fslot=v;render()};
A.foodPick=d=>{S.foodCtx={m:d.m,d:d.d,s:d.s};S.f.fqm='';S.f.fqty='1';openModal(()=>`${mh(`${SLOTS.find(x=>x[0]===S.foodCtx.s)[1]}에 음식 추가`)}<input class="inp" placeholder="음식 검색" data-f="fqm" data-live="foodModal" value="${esc(fv('fqm'))}">${qtySeg()}<div id="p-foodModal">${PART.foodModal()}</div>`)};
A.foodAdd=async({n,ctx})=>{const f=allFoods().find(x=>x.n===n);if(!f)return;const q=+(S.f.fqty||1);const c=ctx==='modal'?S.foodCtx:{m:me().id,d:today(),s:S.f.fslot||guessSlot()};const s=md(c.m).meals[c.d]?.slots?.[c.s]||{};
 await saveSlot(c.m,c.d,c.s,{foods:[...(s.foods||[]),{n:f.n,sv:f.sv,k:f.k*q,c:n1(f.c*q),p:n1(f.p*q),f:n1(f.f*q),q}]},!(s.foods||[]).length&&!s.photo?logo('meal',`${nm(c.m)} ${SLOTS.find(x=>x[0]===c.s)[1]} 식단 기록`):null);toast(`${f.n} 추가 (${Math.round(f.k*q)}kcal)`);if(ctx==='modal')closeModal()};
A.foodAI=({q,ctx})=>busy('fai',async()=>{const r=await ai(`음식 "${q}" 1인분(한국 일반 제공량)의 영양 정보를 추정하라. JSON: {"n":"정확한 음식 이름","sv":"제공량 예: 1그릇(400g)","k":kcal숫자,"c":탄수화물g,"p":단백질g,"f":지방g}`,{tier:'quick'});if(!r||!r.n)throw new Error('추정하지 못했어요.');
 const f={n:String(r.n),sv:String(r.sv||'1인분')+' · AI추정',k:Math.round(+r.k||0),c:n1(r.c),p:n1(r.p),f:n1(r.f),createdAt:Date.now()};if(!allFoods().some(x=>x.n===f.n))await put('foods',uid(),f);if(ctx==='modal')S.f.fqm=f.n;else S.f.fq=f.n;toast(`'${f.n}' ${f.k}kcal — 음식 목록에 추가했어요`)});
A.foodManual=({q})=>{clearF('fm_');S.f.fm_n=q;const back=S.modal;openModal(()=>`${mh('음식 직접 입력')}<div><label class="fl">음식 이름</label><input class="inp" data-f="fm_n" value="${esc(fv('fm_n'))}"></div><div><label class="fl">제공량</label><input class="inp" data-f="fm_sv" placeholder="예: 1그릇(300g)" value="${esc(fv('fm_sv'))}"></div><div class="fg">${[['k','칼로리(kcal)'],['c','탄수화물(g)'],['p','단백질(g)'],['f','지방(g)']].map(([k,l])=>`<div><label class="fl">${l}</label><input class="inp" type="number" inputmode="decimal" data-f="fm_${k}" value="${esc(fv('fm_'+k))}"></div>`).join('')}</div><button class="btn pri lg full" data-a="foodManualSave">음식 목록에 추가</button><p class="xs muted">추가한 음식은 모든 회원이 검색할 수 있어요.</p>`)};
A.foodManualSave=async()=>{const n=(S.f.fm_n||'').trim();if(!n||!S.f.fm_k)return toast('이름과 칼로리를 입력해주세요');await put('foods',uid(),{n,sv:S.f.fm_sv||'1인분',k:+S.f.fm_k||0,c:+S.f.fm_c||0,p:+S.f.fm_p||0,f:+S.f.fm_f||0,createdAt:Date.now()});S.f.fq=n;clearF('fm_');closeModal();toast('음식을 추가했어요. 이제 검색해서 담을 수 있어요')};
// ---- 식단표 ----
function planMeals(meals,times,pk){const mk=(k,l,e)=>{const a=meals?.[k]||[];if(!a.length)return '';const tot=a.reduce((x,y)=>x+(+y.kcal||0),0);
 return `<div class="sec"><div class="row sb"><h4>${e} ${l}${times?.[k]?` <span class="xs muted">${esc(times[k])}</span>`:''}</h4>${tot?`<span class="xs b num">${Math.round(tot)} kcal</span>`:''}</div><div class="plist">${a.map(x=>`<div class="pit"><div class="grow"><b>${esc(x.food||x.n||x)}</b>${x.amount?` <span class="sm">· ${esc(x.amount)}</span>`:''}${x.note?`<div class="xs muted">${esc(x.note)}</div>`:''}</div>${+x.kcal?`<span class="xs num muted">${x.est?'약 ':''}${Math.round(x.kcal)}kcal</span>`:''}</div>`).join('')}</div></div>`};
 return SLOTS.map(([k,l,e])=>mk(k,l,e)).join('')}
function planHTML(p,label,pk){if(!p)return '';const days=Array.isArray(p.days)?p.days.filter(d=>d&&d.meals):[];const di=Math.min(days.length-1,Math.max(0,+(S.f['pday_'+(pk||label)]||0)));
 return `<div class="card"><div class="row sb"><h2>${esc(p.title||label)}</h2><span class="chip p">${label}</span></div>
 ${p.summary?`<p class="sm">${esc(p.summary)}</p>`:''}
 ${p.kcal||p.carbs||p.protein?`<div class="kv">${p.kcal?`<div><span>하루 목표</span><b>${esc(p.kcal)}<small class="xs"> kcal</small></b></div>`:''}${p.carbs?`<div><span>탄수화물</span><b>${esc(p.carbs)}</b></div>`:''}${p.protein?`<div><span>단백질</span><b>${esc(p.protein)}</b></div>`:''}${p.fat?`<div><span>지방</span><b>${esc(p.fat)}</b></div>`:''}${p.water?`<div><span>물</span><b>${esc(p.water)}</b></div>`:''}</div>`:''}
 ${p.rationale?`<p class="sm">${esc(p.rationale)}</p>`:''}
 ${days.length>1?`<div class="pills">${days.map((d,i)=>`<button class="pill ${i===di?'on':''}" data-a="pDay" data-k="${esc(pk||label)}" data-v="${i}">${esc(d.label||`${i+1}일차`)}</button>`).join('')}</div>${planMeals(days[di].meals,days[di].times||p.times)}${days[di].note?`<p class="xs muted">${esc(days[di].note)}</p>`:''}`:planMeals(days.length===1?days[0].meals:p.meals,p.times)}
 ${(p.sections||[]).filter(x=>x&&(x.items||[]).length).map(x=>`<div class="sec"><h4>📌 ${esc(x.title||'')}</h4>${ul(x.items)}</div>`).join('')}
 ${p.rules?.length?`<div class="sec"><h4>✅ 지켜야 할 규칙</h4>${ul(p.rules)}</div>`:''}${p.avoid?.length?`<div class="sec"><h4>🚫 피해야 할 음식</h4>${ul(p.avoid)}</div>`:''}${p.swaps?.length?`<div class="sec"><h4>🔁 바꿔 먹어도 돼요</h4>${ul(p.swaps)}</div>`:''}${p.tips?.length?`<div class="sec"><h4>💡 팁</h4>${ul(p.tips)}</div>`:''}${p.memo?`<div class="note" style="white-space:pre-wrap">📝 트레이너 메모 · ${esc(p.memo)}</div>`:''}</div>`}
A.pDay=({k,v})=>{S.f['pday_'+k]=v;render();renderModal()};
function dietPlanView(mid){const D=md(mid).diet||{};if(!D.plan&&!D.aiPlan)return '<div class="card"><p class="empty">아직 식단표가 없어요.<br>트레이너가 식단표를 올리거나, AI 식단 탭에서 만들 수 있어요.</p></div>';
 return `${planHTML(D.plan,'트레이너 식단')}${srcBox(D)}${planHTML(D.aiPlan,'AI 추천 식단')}`}
function dietPlanAdmin(mid){const D=md(mid).diet||{};return `<div class="card"><h3>식단표 업로드</h3><p class="sm muted">Word 파일을 고르거나 Word 앱에서 복사해 붙여넣으면 AI가 아침·점심·저녁·간식, 목표 칼로리, 규칙으로 깔끔하게 정리해서 회원과 함께 볼 수 있어요.</p>
 ${S.busy.dietup?`<div class="btn grad lg full"><span class="spin"></span> 문서를 읽고 정리하는 중… (최대 1분)</div>`:`<label class="btn grad lg full">${ic('file',18)} Word 파일에서 고르기<input type="file" hidden accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" data-file="dietUp" data-m="${mid}"></label>
 <button class="btn ghost full" style="margin-top:8px" data-a="dpOpen" data-m="${mid}">📋 Word 앱에서 복사해 붙여넣기</button>
 ${S.f['dpopen_'+mid]?`<div class="col" style="margin-top:8px"><p class="xs muted">Word 앱에서 식단표 문서를 열고 → 화면을 길게 눌러 <b>모두 선택</b> → <b>복사</b> → 아래 칸을 길게 눌러 <b>붙여넣기</b> 하세요.</p><textarea class="inp" rows="7" placeholder="여기에 붙여넣기" data-f="dpaste_${mid}">${esc(fv('dpaste_'+mid,''))}</textarea><button class="btn pri full" data-a="dietPaste" data-m="${mid}">붙여넣은 내용으로 정리하기</button></div>`:''}
 <label class="xs muted" style="display:block;text-align:center;margin-top:10px;text-decoration:underline">PDF·사진으로 올리기<input type="file" hidden accept=".pdf,.txt,.docx,image/*" data-file="dietUp" data-m="${mid}"></label>`}</div>
 ${D.plan?`${planHTML(D.plan,'트레이너 식단')}${srcBox(D)}<div class="card"><h3>트레이너 메모 (회원에게 표시)</h3><textarea class="inp" data-f="dmemo_${mid}">${esc(fv('dmemo_'+mid,D.plan.memo||''))}</textarea><div class="row"><button class="btn pri" style="flex:1" data-a="dietMemo" data-m="${mid}">메모 저장</button><button class="btn ghost dng" data-a="dietClear" data-m="${mid}">식단표 삭제</button></div></div>`:''}`}
A.dietUp=(d,files)=>busy('dietup',async()=>{const f=files[0];const mid=d.m;const n=(f.name||'').toLowerCase();let text='',fileId=null;
 if(n.endsWith('.docx'))text=await docxText(f);else if(n.endsWith('.doc'))throw new Error('구버전 .doc 파일은 Word에서 .docx로 저장 후 올려주세요.');else if(n.endsWith('.txt'))text=await f.text();
 else if(n.endsWith('.pdf')||(f.type||'').startsWith('image/')){fileId=(await upload(f,2200)).id}else throw new Error('Word(.docx), PDF, 이미지, 텍스트 파일만 올릴 수 있어요.');
 await dietProc(mid,text,fileId,f.name)});
async function dietProc(mid,text,fileId,fname){
 const plan=await ai(`다음은 트레이너가 회원에게 준 식단 문서${fileId?'(첨부 파일)':''}다. 회원이 휴대폰에서 한눈에 보기 쉽게 정리하라.
규칙: 문서에 있는 음식·양·시간·규칙만 옮기고 새 음식을 지어내지 마라. 표가 '|'로 나뉘어 있으면 표로 읽어라. 요일·일차별로 식단이 다르면 days에 나눠 담고(label 예: "월요일","1일차"), 매일 같으면 meals만 채워라. 끼니 이름이 다르면 가장 가까운 끼니로(아침/점심/저녁/간식, 운동 전후 식사는 간식). 각 음식의 kcal은 문서에 있으면 그 값(est:false), 없으면 일반적인 1인분 기준으로 추정(est:true). times는 끼니 시간이 문서에 있을 때만. 끼니에 안 맞는 내용(보충제, 물, 주의사항 등)은 sections로. summary는 이 식단의 핵심을 2문장으로. 없는 값은 null 또는 빈 배열. 한국어.
${text?`[문서 내용]\n${text.slice(0,30000)}`:''}
JSON: {"title":string,"summary":string,"kcal":number|null,"carbs":string|null,"protein":string|null,"fat":string|null,"water":string|null,"times":{"breakfast":string|null,"lunch":string|null,"dinner":string|null,"snack":string|null},"meals":{"breakfast":[{"food":string,"amount":string,"note":string,"kcal":number|null,"est":boolean}],"lunch":[],"dinner":[],"snack":[]},"days":[{"label":string,"meals":{"breakfast":[],"lunch":[],"dinner":[],"snack":[]},"note":string}],"sections":[{"title":string,"items":[string]}],"rules":[string],"avoid":[string],"swaps":[string],"tips":[string]}`,{files:fileId?[fileId]:[]});
 if(!plan||(!plan.meals&&!(plan.days||[]).length))throw new Error('식단 내용을 정리하지 못했어요. 더 선명한 파일로 시도해주세요.');const cur=md(mid).diet||{};
 await put('diets',mid,{...cur,memberId:mid,plan:{...plan,memo:cur.plan?.memo||''},source:{name:fname,fileId,text:text?text.slice(0,20000):''},planAt:Date.now()},logo('diet',`${nm(mid)} 식단표 등록 (${fname})`));toast('식단표를 정리해서 등록했어요')}
A.dpOpen=({m})=>{S.f['dpopen_'+m]=!S.f['dpopen_'+m];render()};
A.dietPaste=({m:mid})=>busy('dietup',async()=>{const t=String(S.f['dpaste_'+mid]||'').trim();if(t.length<10)throw new Error('Word 앱에서 식단표 내용을 복사해 붙여넣어 주세요.');await dietProc(mid,t,null,'Word 붙여넣기');S.f['dpaste_'+mid]='';S.f['dpopen_'+mid]=false});
A.dietMemo=async({m:mid})=>{const D=md(mid).diet;await put('diets',mid,{...D,plan:{...D.plan,memo:S.f['dmemo_'+mid]??D.plan.memo}});toast('메모를 저장했어요')};
A.dietClear=async({m:mid})=>{if(!await ask('트레이너 식단표를 삭제할까요?','','삭제',true))return;const D=md(mid).diet;await put('diets',mid,{...D,plan:null,source:null})};
// ---- 신체 정보 & AI 식단 ----
const PFK=['sex','age','h','w','fat','mus','bmr','act','goal','nmeal','disease','allergy','pref'];
function profileForm(mid){const p=S.members[mid]?.profile||{};const i=(k,l,u='',t='number',ph='')=>`<div><label class="fl">${l}${u?` (${u})`:''}</label><input class="inp" type="${t}" ${t==='number'?'inputmode="decimal"':''} placeholder="${ph}" data-f="${fk(mid,'pf_'+k)}" value="${esc(fv(fk(mid,'pf_'+k),p[k]??''))}"></div>`;const s=(k,l,a)=>`<div><label class="fl">${l}</label><select class="inp" data-f="${fk(mid,'pf_'+k)}">${a.map(o=>`<option ${fv(fk(mid,'pf_'+k),p[k]||a[0])===o?'selected':''}>${o}</option>`).join('')}</select></div>`;
 return `<div class="fg">${s('sex','성별',['남','여'])}${i('age','나이','세')}${i('h','키','cm')}${i('w','몸무게','kg')}${i('fat','체지방률','%')}${i('mus','골격근량','kg')}${i('bmr','기초대사량','kcal')}${s('act','활동량',['적음(앉아서 일함)','보통','많음(서서/움직이는 일)'])}${s('goal','목표',['체지방 감량','근육량 증가','체중 유지·건강','체중 증가'])}${s('nmeal','하루 끼니',['3끼+간식','3끼','2끼','5~6끼 소분'])}</div>
 ${i('disease','질환·복용약','','text','예: 고혈압, 당뇨, 없음')}${i('allergy','알레르기·못 먹는 음식','','text')}${i('pref','좋아하는 음식 / 생활 패턴','','text','예: 점심은 회사 구내식당')}<p class="xs muted">인바디를 올리면 몸무게·체지방률·골격근량·기초대사량이 자동으로 채워져요.</p>`}
function readProfile(mid){const p=S.members[mid]?.profile||{};const o={};PFK.forEach(k=>o[k]=fv(fk(mid,'pf_'+k),p[k]??''));return o}
A.saveProfile=async({m:mid})=>{await act('profile',{memberId:mid,profile:readProfile(mid)});toast('신체 정보를 저장했어요')};
function dietAI(mid){const D=md(mid).diet||{};return `<div class="card"><h3>내 신체 정보</h3>${profileForm(mid)}<div class="row"><button class="btn" data-a="saveProfile" data-m="${mid}">정보 저장</button><button class="btn grad" style="flex:1" data-a="genDiet" data-m="${mid}" ${dis('gd'+mid)}>${bz('gd'+mid,ic('spark',16)+' AI 식단 만들기'+aiLeftTxt('diet'),'AI가 식단을 구성 중…')}</button></div></div>
 ${D.aiPlan?planHTML(D.aiPlan,'AI 추천 식단'):''}<p class="xs muted">AI 식단은 일반적인 참고용이에요. 질환이 있거나 약을 복용 중이면 의사·트레이너와 상의해주세요.</p>`}
A.genDiet=({m:mid})=>busy('gd'+mid,async()=>{const p=readProfile(mid);await act('profile',{memberId:mid,profile:p});const ib=md(mid).inbody[0];const tp=md(mid).diet?.plan;
 const r=await ai(`너는 스포츠 영양사다. 아래 회원 정보로 한국에서 쉽게 구할 수 있는 음식으로 하루 식단을 구성하라.
[회원] 성별:${p.sex} 나이:${p.age||'-'} 키:${p.h||'-'}cm 체중:${p.w||'-'}kg 체지방률:${p.fat||'-'}% 골격근량:${p.mus||'-'}kg 기초대사량:${p.bmr||'-'}kcal 활동량:${p.act} 목표:${p.goal} 끼니:${p.nmeal}
질환/약:${p.disease||'없음'} 알레르기/못 먹는 음식:${p.allergy||'없음'} 생활/선호:${p.pref||'-'}
${ib?`[최근 인바디 ${ib.date}] ${JSON.stringify(ib.metrics||{})}`:''}${tp?`\n[트레이너 식단 규칙 — 반드시 존중] ${(tp.rules||[]).join(' / ')}`:''}
기초대사량·활동량·목표로 하루 칼로리와 탄단지(g)를 계산하고 근거(rationale) 2문장. 질환이 있으면 맞게 조절. 각 음식에 양(g/개). 한국어.
JSON: {"title":string,"kcal":number,"carbs":"000g","protein":"000g","fat":"00g","rationale":string,"meals":{"breakfast":[{"food":string,"amount":string,"note":string}],"lunch":[],"dinner":[],"snack":[]},"rules":[string],"avoid":[string],"tips":[string]}`,{kind:'diet'});
 if(!r||!r.meals)throw new Error('식단을 만들지 못했어요. 다시 시도해주세요.');await put('diets',mid,{...(md(mid).diet||{}),memberId:mid,aiPlan:r,aiAt:Date.now()},logo('diet',`${nm(mid)} AI 식단 생성 (${r.kcal||'?'}kcal)`));toast('AI 식단이 준비됐어요')});

// ================= 예약 =================
function slotsFor(){const st=S.settings||{};const [oh,om]=(st.open||'06:00').split(':').map(Number);const [ch,cm]=(st.close||'22:00').split(':').map(Number);const step=Math.max(10,+st.slotMin||60);const o=[];for(let t=oh*60+om;t+step<=ch*60+cm;t+=step)o.push(`${pad(Math.floor(t/60))}:${pad(t%60)}`);return o}
const dayClosed=date=>(S.settings?.closedDays||[]).includes(parseD(date).getDay())||!!S.blocks[date+'_all'];
function slotState(date,time,mid){const id=sid(date,time);const b=S.bookingMap[id];if(b)return {s:b.memberId===mid?'mine':'taken',b};if(S.blocks[id]||dayClosed(date))return {s:'blocked'};if(slotDT(date,time)<=new Date())return {s:'past'};return {s:'open'}}
const cancelH=()=>+(S.settings?.cancelHours??6);
const canModify=b=>slotDT(b.date,b.time)-Date.now()>=cancelH()*3600000;
function calHTML(act,sel,mark,disFn){if(!S.cal){const n=new Date();S.cal={y:n.getFullYear(),m:n.getMonth()}}const {y,m}=S.cal;const f=new Date(y,m,1).getDay(),n=new Date(y,m+1,0).getDate();let c='';for(let i=0;i<f;i++)c+='<span></span>';
 for(let d=1;d<=n;d++){const dt=`${y}-${pad(m+1)}-${pad(d)}`;const di=disFn?disFn(dt):false;const w=new Date(y,m,d).getDay();c+=`<button class="cd ${dt===sel?'sel':''} ${dt===today()?'td':''} ${di?'dis':''} ${w===0?'sun':w===6?'sat':''}" ${di?'disabled':''} data-a="${act}" data-d="${dt}"><span>${d}</span>${mark?mark(dt):''}</button>`}
 return `<div class="cal"><div class="calh"><button class="ib sm" data-a="calMove" data-v="-1">${ic('left')}</button><b class="num">${y}년 ${m+1}월</b><button class="ib sm" data-a="calMove" data-v="1">${ic('right')}</button></div><div class="calw">${DOW.map(x=>`<span>${x}</span>`).join('')}</div><div class="calg">${c}</div></div>`}
A.calMove=({v})=>{const c=S.cal;const d=new Date(c.y,c.m+(+v),1);S.cal={y:d.getFullYear(),m:d.getMonth()};render()};
const MBOOK=()=>S.settings.memberBook===true;
function vMBook(){const m=me();if(!MBOOK())return `<div class="note">📅 예약은 트레이너가 등록해 드려요. 예약·변경·취소가 필요하면 트레이너에게 말씀해 주세요.</div>${myBookings(m)}`;const cur=subOf('book','new');const fut=futureOf(m.id);return `${seg('book',[['new','예약하기'],['mine',`내 예약${fut.length?` ${fut.length}`:''}`]],'new')}${cur==='mine'?myBookings(m):newBooking(m)}`}
function newBooking(m){const bk=S.bk;const chg=bk.changeFrom&&S.bookingMap[bk.changeFrom];const maxD=addDays(today(),60);const rv=reservable(m);const type=chg?chg.type:(bk.type||'lesson');
 return `${chg?`<div class="note w">🔁 <b>예약 변경 중</b> · 기존 ${fmtD(chg.date)} ${chg.time} ${typeName(chg.type)} → 새 날짜와 시간을 골라주세요. <button class="btn sm" data-a="bkChangeCancel">변경 취소</button></div>`:`<div class="seg">${[['lesson','🏋️ PT 수업'],['consult','💬 PT 상담']].map(([v,l])=>`<button class="${type===v?'on':''}" data-a="bkType" data-v="${v}">${l}</button>`).join('')}</div>`}
 <div class="card"><div class="xs muted b">1. 날짜 선택</div>${calHTML('bkDate',bk.date,dt=>{const mine=S.bookings.some(b=>b.memberId===m.id&&b.date===dt);return `<span class="mk">${mine?'<i></i>':''}</span>`},dt=>dt<today()||dt>maxD||dayClosed(dt))}</div>
 ${bk.date?`<div class="card"><div class="row sb"><div class="xs muted b">2. 시간 선택 · ${fmtD(bk.date)}</div><span class="xs muted">${S.settings.slotMin||60}분</span></div><div class="slots">${slotsFor().map(t=>{const st=slotState(bk.date,t,m.id);const lab={open:'예약 가능',taken:'마감',mine:'내 예약',blocked:'불가',past:'지남'}[st.s];return `<button class="slot ${bk.time===t?'on':''} ${st.s==='mine'?'mine':''}" ${st.s!=='open'?'disabled':''} data-a="bkTime" data-t="${t}">${t}<small>${lab}</small></button>`}).join('')}</div></div>`:''}
 ${bk.date&&bk.time?`<div class="card" id="bkconfirm"><div class="xs muted b">3. 예약 확인</div><div class="bk"><div class="t num">${bk.time}</div><div class="grow"><b>${fmtD(bk.date)}</b><div class="xs muted">${typeName(type)} · ${S.settings.slotMin||60}분</div></div></div>
 <input class="inp" placeholder="요청사항 (선택)" data-f="bk_memo" value="${esc(fv('bk_memo'))}">
 ${!chg&&type==='lesson'&&rv<=0?`<div class="note w">예약 가능한 잔여 수업이 없어요 (잔여 ${remaining(m)}회 중 ${remaining(m)-rv}회 예약됨). 트레이너에게 재등록을 문의하거나 상담을 예약해주세요.</div>`:''}
 <p class="xs muted">· 예약 시간 기준 ${cancelH()}시간 전부터는 변경·취소할 수 없어요.</p>
 <button class="btn grad lg full" data-a="bkConfirm" ${dis('bk')} ${!chg&&type==='lesson'&&rv<=0?'disabled':''}>${bz('bk',chg?'이 시간으로 변경하기':`${typeName(type)} 예약하기`)}</button></div>`:''}`}
A.bkDate=({d})=>{S.bk={...S.bk,date:d,time:null};render()};
A.bkTime=({t})=>{S.bk={...S.bk,time:t};render();setTimeout(()=>$('#bkconfirm')?.scrollIntoView({behavior:'smooth',block:'center'}),60)};
A.bkType=({v})=>{S.bk={...S.bk,type:v};render()};A.bkChangeCancel=()=>{S.bk={};render()};
A.bkConfirm=()=>busy('bk',async()=>{const {date,time,changeFrom}=S.bk;if(!date||!time)return;await act('book',{date,time,type:S.bk.type||'lesson',memo:S.f.bk_memo||'',changeFrom:changeFrom||undefined});toast(changeFrom?'예약을 변경했어요':'예약이 완료됐어요! 🎉');S.bk={};delete S.f.bk_memo;S.sub.book='mine'});
function myBookings(m){const fut=futureOf(m.id);const past=S.bookings.filter(b=>b.memberId===m.id&&!fut.includes(b)).sort(byDT).reverse().slice(0,10);const h=cancelH();
 return `<div class="card"><h3>다가오는 예약</h3>${fut.length?fut.map(b=>{const ok=canModify(b);const dd=Math.round((parseD(b.date)-parseD(today()))/864e5);return `<div class="bk"><div class="t num">${b.time}</div><div class="grow"><div class="row"><b>${fmtD(b.date)}</b><span class="dday">${dd?'D-'+dd:'D-DAY'}</span></div><span class="tag ${b.type==='consult'?'c':''}">${typeName(b.type)}</span>${b.memo?`<div class="xs muted">${esc(b.memo)}</div>`:''}${ok||!MBOOK()?'':`<div class="xs warn b">${h}시간 이내라 변경·취소 불가</div>`}</div>${MBOOK()?`<div class="col" style="gap:5px"><button class="btn sm soft" data-a="bkChange" data-id="${b.id}" ${ok?'':'disabled'}>변경</button><button class="btn sm ghost dng" data-a="bkCancel" data-id="${b.id}" ${ok?'':'disabled'}>취소</button></div>`:''}</div>`}).join('<div style="height:8px"></div>'):'<p class="empty">다가오는 예약이 없어요.</p>'}
 <p class="xs muted">${MBOOK()?`예약 ${h}시간 전부터는 앱에서 변경·취소가 막혀요. 급한 사정은 트레이너에게 직접 연락해주세요.`:'예약 취소·변경은 트레이너에게 말씀해 주세요.'}</p></div>
 <div class="card"><h3>📅 내 휴대폰 캘린더에 연동</h3><p class="sm muted">아래 주소를 구독하면 예약·변경·취소가 휴대폰 캘린더에 자동으로 반영돼요.</p>${icsBox(m.icsToken)}</div>
 ${past.length?`<div class="card"><h3>지난 예약</h3><div class="list">${past.map(b=>`<div class="li"><div class="grow"><b class="num">${fmtD(b.date)} ${b.time}</b> <span class="xs muted">${typeName(b.type)}</span></div>${b.status==='done'?'<span class="tag d">완료</span>':b.status==='noshow'?'<span class="tag n">노쇼</span>':'<span class="xs muted">지남</span>'}</div>`).join('')}</div></div>`:''}`}
function icsBox(tok){if(!tok)return '';const url=`${API}/cal/${tok}.ics`;const wc=url.replace(/^https?:/,'webcal:');return `<div class="row nw"><input class="inp xs" readonly value="${esc(url)}"><button class="btn sm soft" data-a="copy" data-v="${esc(url)}">${ic('copy',14)} 복사</button></div><div class="row"><a class="btn sm" href="${esc(wc)}">아이폰·맥 캘린더에 추가</a><a class="btn sm" href="https://calendar.google.com/calendar/r?cid=${encodeURIComponent(wc)}" target="_blank" rel="noopener">구글 캘린더에 추가</a></div><p class="xs muted">네이버 캘린더: 캘린더 설정 → 구독 캘린더 추가 → 위 주소 붙여넣기. (구글은 반영까지 몇 시간 걸릴 수 있어요)</p>`}
A.copy=async({v})=>{try{await navigator.clipboard.writeText(v);toast('복사했어요')}catch(e){toast('주소를 길게 눌러 복사해주세요')}};
A.bkChange=({id})=>{const b=S.bookingMap[id];if(!b||!canModify(b))return toast('변경할 수 없는 예약이에요');S.bk={changeFrom:id};S.sub.book='new';const d=parseD(b.date);S.cal={y:d.getFullYear(),m:d.getMonth()};window.scrollTo(0,0);render()};
A.bkCancel=async({id})=>{if(!MBOOK()&&!(me()||{}).admin)return toast('취소·변경은 트레이너에게 말씀해 주세요');const b=S.bookingMap[id];if(!b)return;if(!canModify(b))return toast(`예약 ${cancelH()}시간 전부터는 취소할 수 없어요`);if(!await ask('예약을 취소할까요?',`${fmtD(b.date)} ${b.time} ${typeName(b.type)}`,'예약 취소',true))return;await act('book/cancel',{id});toast('예약을 취소했어요')};

// ================= 영상 =================
function vcard(v,adm){const id=ytId(v.url);if(S.playV===v.id&&id)return `<div class="vcard">${ytEmbed(id)}<div class="vb row sb nw"><b class="sm">${esc(v.title)}</b><button class="btn sm ghost" data-a="vStop">닫기</button></div></div>`;
 return `<div class="vrow"><div class="vths" data-a="${id?'vPlay':'vOpen'}" data-id="${v.id}" data-u="${esc(v.url)}" style="background-image:${id?`url(https://i.ytimg.com/vi/${id}/mqdefault.jpg)`:VCOL[v.cat]}"><div class="pl">${ic('play',14)}</div></div><div class="grow" data-a="${id?'vPlay':'vOpen'}" data-id="${v.id}" data-u="${esc(v.url)}"><div class="sm b vtt">${esc(v.title)}</div>${v.desc?`<div class="xs muted ell">${esc(v.desc)}</div>`:''}</div>${adm?`<button class="btn sm ghost dng" data-a="vidDel" data-id="${v.id}">삭제</button>`:''}</div>`}
const VPP=10;
function vList(l,key,adm){if(!l.length)return '<p class="empty">아직 등록된 영상이 없어요.</p>';const pages=Math.ceil(l.length/VPP);const pg=Math.min(Math.max(1,S.vpage?.[key]||1),pages);
 const nums=[];for(let i=1;i<=pages;i++)if(i===1||i===pages||Math.abs(i-pg)<=2)nums.push(i);else if(nums[nums.length-1]!=='…')nums.push('…');
 return `<div class="vlist">${l.slice((pg-1)*VPP,pg*VPP).map(v=>vcard(v,adm)).join('')}</div>${pages>1?`<div class="pager"><button class="pgb" data-a="vPage" data-k="${key}" data-v="${pg-1}" ${pg<=1?'disabled':''}>‹</button>${nums.map(n=>n==='…'?'<span class="pgd">…</span>':`<button class="pgb ${n===pg?'on':''}" data-a="vPage" data-k="${key}" data-v="${n}">${n}</button>`).join('')}<button class="pgb" data-a="vPage" data-k="${key}" data-v="${pg+1}" ${pg>=pages?'disabled':''}>›</button></div><p class="xs muted" style="text-align:center">${l.length}편 중 ${(pg-1)*VPP+1}–${Math.min(pg*VPP,l.length)}</p>`:''}`}
A.vPage=({k,v})=>{S.vpage={...(S.vpage||{}),[k]:+v};S.playV=null;render();const el=document.querySelector('.vlist');if(el)el.scrollIntoView({block:'start',behavior:'smooth'})};
A.vStop=()=>{S.playV=null;render()};
A.vPlay=({id})=>{S.playV=id;render()};A.vOpen=({u})=>window.open(u,'_blank');
function vMVideo(){const cur=subOf('video','exercise');const opts=[...Object.entries(VC).map(([k,l])=>k==='stretch'?[k,'스트레칭 영상']:[k,l]),['a_stretch','🧘 스트레칭'],['a_foam','🟦 폼롤러'],['mine','📹 내 자세 피드백']];
 return `<div class="pills">${opts.map(([k,l])=>`<button class="pill ${cur===k?'on':''}" data-a="sub" data-k="video" data-v="${k}">${l}</button>`).join('')}</div>
 ${cur==='a_stretch'?albumSec('stretch'):cur==='a_foam'?albumSec('foam'):cur==='mine'?formVidSec(me().id,false):vList(S.videos.filter(v=>v.cat===cur),'m_'+cur)}`}
function formVidSec(mid,adm){const l=S.formvids.filter(v=>!mid||v.memberId===mid);
 return `${!adm?`<div class="card tint1"><h3>📹 운동 영상 올리고 피드백 받기</h3><p class="sm muted">혼자 운동하는 모습을 찍어 올리면 트레이너가 자세를 보고 코멘트해 드려요. (최대 50MB · 15~30초 권장)</p>
 <input class="inp" placeholder="제목 (예: 스쿼트 60kg 자세 봐주세요)" data-f="fv_title" value="${esc(fv('fv_title'))}"><input class="inp" placeholder="궁금한 점 (선택)" data-f="fv_note" value="${esc(fv('fv_note'))}">
 <label class="btn grad lg full">${S.busy.fv?'<span class="spin"></span> 업로드 중… 잠시만요':ic('up',18)+' 영상 선택해서 올리기'}<input type="file" hidden accept="video/*" data-file="fvUp" ${dis('fv')}></label></div>`:''}
 ${l.length?l.map(v=>fvCard(v,adm)).join(''):'<p class="empty">올라온 영상이 없어요.</p>'}`}
function fvCard(v,adm){if(!adm){const c=(v.comments||[]).filter(c=>c.by==='admin').pop();if(c)markSeen(v.memberId,'v_'+v.id,c.at)}const st=v.status==='reviewed'?'<span class="chip g">코멘트 완료</span>':'<span class="chip y">확인 대기</span>';const k='fc_'+v.id;
 return `<div class="card"><div class="row sb"><div><b>${esc(v.title||'운동 영상')}</b><div class="xs muted">${adm?esc(nm(v.memberId))+' · ':''}${ago(v.createdAt)}</div></div>${st}</div>
 <video src="${fileUrl(v.fileId)}" controls playsinline preload="metadata"></video>${v.note?`<div class="cmt"><b class="xs">회원</b><div class="sm">${esc(v.note)}</div></div>`:''}
 ${(v.comments||[]).map(c=>`<div class="cmt ${c.by==='admin'?'adm':''}"><div class="row sb"><b class="xs ${c.by==='admin'?'pc':''}">${c.by==='admin'?'트레이너':'회원'}</b><span class="xs muted">${ago(c.at)}</span></div><div class="sm" style="white-space:pre-wrap">${esc(c.text)}</div></div>`).join('')}
 <div class="row nw"><input class="inp" placeholder="${adm?'자세 피드백을 남겨주세요':'답글 남기기'}" data-f="${k}" value="${esc(fv(k))}"><button class="btn pri" data-a="fvCmt" data-id="${v.id}">등록</button></div>
 <button class="btn sm ghost dng" data-a="fvDel" data-id="${v.id}">영상 삭제</button></div>`}
A.fvUp=(d,files)=>busy('fv',async()=>{const r=await upload(files[0]);if(!r.type.startsWith('video'))throw new Error('영상 파일을 올려주세요.');const m=me();await put('formvids',uid(),{memberId:m.id,fileId:r.id,title:S.f.fv_title||'운동 영상',note:S.f.fv_note||'',comments:[],status:'new',createdAt:Date.now(),lastAt:Date.now()},logo('video',`${m.name} 자세 피드백 영상 업로드: ${S.f.fv_title||'운동 영상'}`));clearF('fv_');toast('영상을 올렸어요. 트레이너가 확인 후 코멘트해 드릴게요!')});
A.fvCmt=async({id})=>{const v=S.formvids.find(x=>x.id===id);const t=(S.f['fc_'+id]||'').trim();if(!v||!t)return;await put('formvids',id,{...v,comments:[...(v.comments||[]),{by:S.role,text:t,at:Date.now()}],status:admin()?'reviewed':'new',lastAt:Date.now()},admin()?logo('video',`${nm(v.memberId)} 영상에 피드백 등록`):logo('video',`${nm(v.memberId)} 영상에 답글`));delete S.f['fc_'+id]};
A.fvDel=async({id})=>{if(!await ask('영상을 삭제할까요?','','삭제',true))return;await delDoc('formvids',id)};

// ================= 내 정보 =================
function vMe(){const m=me();const sub=subOf('me','info');
 return `<div class="card hero mint"><div class="row nw" style="position:relative;z-index:1"><div style="width:56px;height:56px;border-radius:19px;background:rgba(255,255,255,.25);display:grid;place-items:center;font-weight:900;font-size:22px">${esc((m.name||'?').slice(0,1))}</div><div class="grow"><h2 style="color:#fff">${esc(m.name)}</h2><div class="xs muted">아이디 ${esc(m.loginId)}${m.endDate?` · 이용기한 ${esc(m.endDate)}`:''}</div></div></div>
 <div class="g3" style="position:relative;z-index:1">${[['총 회차',m.total||0,totSplit(m)],['진행',m.used||0,''],['총 잔여',remaining(m),remSplit(m)]].map(([l,v,x])=>`<div style="background:rgba(255,255,255,.18);border-radius:16px;padding:10px 12px"><div class="xs muted b">${l}</div><div class="big num" style="font-size:26px;color:#fff">${v}</div>${x?`<div class="xs onw">${x}</div>`:''}</div>`).join('')}</div><div class="bar" style="background:rgba(255,255,255,.3);position:relative;z-index:1"><i style="width:${m.total?Math.min(100,(m.used||0)/m.total*100):0}%;background:#fff"></i></div></div>
 ${seg('me',[['info','인바디'],['body','신체 정보'],['acct','계정 설정']],'info')}
 ${sub==='body'?`<div class="card">${profileForm(m.id)}<button class="btn pri full" data-a="saveProfile" data-m="${m.id}">저장</button></div>`:sub==='acct'?mPushCard()+acctSec(m):inbodySec(m.id,false)}`}
function acctSec(m){return `<div class="card"><h3>아이디 / 비밀번호 변경</h3><div><label class="fl">아이디</label><input class="inp" data-f="ac_id" value="${esc(fv('ac_id',m.loginId))}" autocapitalize="off"></div><div><label class="fl">새 비밀번호 (바꿀 때만)</label><input class="inp" type="password" data-f="ac_pw1" value="${esc(fv('ac_pw1'))}"></div><div><label class="fl">새 비밀번호 확인</label><input class="inp" type="password" data-f="ac_pw2" value="${esc(fv('ac_pw2'))}"></div><div><label class="fl">현재 비밀번호 *</label><input class="inp" type="password" data-f="ac_pw0" value="${esc(fv('ac_pw0'))}"></div><button class="btn pri full" data-a="chgAcct">변경 저장</button></div>
 <div class="card"><h3>📅 예약을 휴대폰 캘린더에</h3>${icsBox(m.icsToken)}</div>
 <div class="card"><div class="row sb"><h3>화면 모드</h3><button class="btn soft" data-a="theme">${S.theme==='dark'?'☀️ 라이트 모드':'🌙 다크 모드'}</button></div></div><button class="btn ghost full" data-a="logout">${ic('out',16)} 로그아웃</button>`}
A.chgAcct=async()=>{const m=me();if(S.f.ac_pw1&&S.f.ac_pw1!==S.f.ac_pw2)return toast('새 비밀번호가 서로 달라요');const id=(S.f.ac_id||m.loginId).trim().toLowerCase();await act('account',{pw0:S.f.ac_pw0||'',loginId:id!==m.loginId?id:undefined,pw1:S.f.ac_pw1||undefined});clearF('ac_');toast('계정 정보를 변경했어요')};
const MET=[['weight','체중','kg'],['muscle','골격근량','kg'],['fatMass','체지방량','kg'],['fatPct','체지방률','%'],['bmi','BMI',''],['bmr','기초대사량','kcal'],['visceral','내장지방','레벨'],['score','인바디 점수','점']];
function inbodySec(mid,adm){const l=md(mid).inbody;const tr=[...l].reverse().slice(-8);const met=fv('ib_met','weight');const tv=tr.filter(x=>+x.metrics?.[met]);
 return `<div class="card"><h3>인바디 업로드</h3><p class="sm muted">인바디 결과지를 찍거나 스캔해서 올리면 AI가 수치를 읽고, 운동·식단·생활습관 방향을 자세히 알려드려요. 올린 결과지는 계속 다시 볼 수 있어요.</p>
 <label class="btn grad lg full">${S.busy['ib'+mid]?'<span class="spin"></span> 인바디를 분석하는 중… (최대 1분)':ic('cam',18)+' 인바디 결과지 올리기'}<input type="file" hidden accept="image/*,application/pdf" data-file="ibUp" data-m="${mid}" ${dis('ib'+mid)}></label>${!adm&&S.aiLeft&&!S.aiLeft.admin&&S.aiLeft.inbodyLimit?`<p class="xs muted" style="text-align:center">이번 달 인바디 AI 분석 <b>${S.aiLeft.inbody}</b>/${S.aiLeft.inbodyLimit}회 남음</p>`:''}</div>
 ${tr.length>1?`<div class="card"><div class="row sb"><h3>변화 추이</h3><select class="inp" style="width:auto" data-f="ib_met" data-rr>${MET.slice(0,6).map(([k,n])=>`<option value="${k}" ${met===k?'selected':''}>${n}</option>`).join('')}</select></div>${spark(tv.map(x=>n1(x.metrics[met])),tv.map(x=>(x.date||'').slice(5)))}</div>`:''}
 ${l.length?l.map(x=>`<div class="card tap" data-a="ibOpen" data-id="${x.id}" data-m="${mid}"><div class="row sb"><b>${fmtD(x.date)}</b><span class="xs pc b">분석 보기 →</span></div><div class="kv">${MET.slice(0,4).map(([k,n,u])=>x.metrics?.[k]!=null&&x.metrics[k]!==''?`<div><span>${n}</span><b>${esc(x.metrics[k])}<small class="xs"> ${u}</small></b></div>`:'').join('')}</div>${x.analysis?.summary?`<p class="sm muted ell">${esc(x.analysis.summary)}</p>`:''}</div>`).join(''):'<p class="empty">아직 올린 인바디가 없어요.</p>'}`}
const IB_PROMPT=(p,prev)=>`첨부는 인바디(체성분 분석) 결과지다. 결과지에 인쇄된 수치와 표준 범위를 빠짐없이 정확히 읽고, 전문 트레이너 관점에서 근거 수치를 들어 전문적으로 분석하되, 문장은 이해하기 쉽게 써라.
[회원 참고] 성별:${p.sex||'-'} 나이:${p.age||'-'} 키:${p.h||'-'} 목표:${p.goal||'-'} 질환:${p.disease||'없음'}${prev?`\n[이전 인바디 ${prev.date}] ${JSON.stringify(prev.metrics||{})} — 변화를 change에 구체적으로 적어라.`:''}
규칙: 결과지에 없는 값은 null(지어내지 말 것). ranges는 결과지에 표시된 표준 범위 [하한,상한]. 부위별(segLean, segFat)은 결과지의 부위별 근육/체지방 분석에서 kg와 %(표준 대비)와 판정(표준이하|표준|표준이상)을 읽는다. control은 결과지의 체중조절 항목(적정체중, 체중조절, 지방조절, 근육조절, + 또는 - 부호 포함).
type은 체형 판정(예: 표준, 근육형, 마른 비만, 경도 비만, 근육형 비만 등)과 쉬운 한 줄 이유. 글은 어르신도 바로 이해하도록 아주 쉬운 우리말로 짧게 쓴다: 골격근량·체지방률·내장지방·기초대사량 같은 인바디 전문용어는 그대로 쓰고 문장만 쉽게, 각 항목은 1~2문장으로, 반드시 결과지 수치와 표준 범위(또는 표준 대비 %)를 근거로 들고 그 수치가 몸에 어떤 의미인지(원인·위험·영향)까지 짚는다. concerns는 문제점(중요한 순서), strengths는 좋은 점, exercise는 주당 횟수·종목·세트×반복·유산소 시간·강도까지, diet는 하루 목표 kcal·단백질 g·탄수화물/지방 비율 등 숫자로, lifestyle은 수면·수분·걸음 수 등 구체적으로. change는 이전 측정과 비교 1~3개(이전이 없으면 빈 배열).
JSON: {"date":string|null,"metrics":{"weight":number|null,"muscle":number|null,"fatMass":number|null,"fatPct":number|null,"bmi":number|null,"bmr":number|null,"visceral":number|null,"score":number|null,"tbw":number|null,"ecwRatio":number|null,"protein":number|null,"mineral":number|null,"ffm":number|null,"whr":number|null},
"ranges":{"weight":[number,number]|null,"muscle":[number,number]|null,"fatMass":[number,number]|null,"fatPct":[number,number]|null,"bmi":[number,number]|null,"tbw":[number,number]|null,"protein":[number,number]|null,"mineral":[number,number]|null},
"segLean":{"rArm":{"kg":number|null,"pct":number|null,"level":string|null},"lArm":{...},"trunk":{...},"rLeg":{...},"lLeg":{...}},"segFat":{"rArm":{...},"lArm":{...},"trunk":{...},"rLeg":{...},"lLeg":{...}},
"control":{"target":number|null,"weight":number|null,"fat":number|null,"muscle":number|null},
"type":{"name":string,"why":string},"summary":"핵심 수치를 넣은 2~3문장 종합 평가","concerns":["문제점 3~4개"],"strengths":["좋은 점 2~3개"],"change":[string],
"exercise":["운동 방향 3~4개"],"diet":["식단 방향 3개"],"lifestyle":["생활습관 2개"]}`;
async function ibAnalyze(mid,fileId,prevOf){const p=S.members[mid]?.profile||{};if(S.aiLeft&&!S.aiLeft.admin&&S.aiLeft.inbody<=0)throw new Error(`인바디 분석은 한 달에 ${S.aiLeft.inbodyLimit||2}번까지 할 수 있어요. 더 필요하면 트레이너에게 문의해주세요.`);const a=await ai(IB_PROMPT(p,prevOf),{files:[fileId],kind:'inbody'});if(!a||!a.metrics)throw new Error('인바디를 읽지 못했어요. 결과지 전체가 선명하게 나오게 다시 찍어주세요.');a.v=2;return a}
A.ibUp=(d,files)=>busy('ib'+d.m,async()=>{const mid=d.m;if(S.aiLeft&&!S.aiLeft.admin&&S.aiLeft.inbody<=0)throw new Error(`인바디 분석은 한 달에 ${S.aiLeft.inbodyLimit||2}번까지 할 수 있어요. 더 필요하면 트레이너에게 문의해주세요.`);const f=files[0];const r=await upload(f,2400);const prev=md(mid).inbody[0];
 const a=await ibAnalyze(mid,r.id,prev);
 await put('inbody',uid(),{memberId:mid,fileId:r.id,ctype:r.type,date:/^\d{4}-\d{2}-\d{2}$/.test(a.date||'')?a.date:today(),metrics:a.metrics,analysis:a,createdAt:Date.now()},logo('inbody',`${nm(mid)} 인바디 업로드·AI 분석`));
 const mt=a.metrics,np={};if(mt.weight)np.w=mt.weight;if(mt.fatPct)np.fat=mt.fatPct;if(mt.muscle)np.mus=mt.muscle;if(mt.bmr)np.bmr=mt.bmr;if(Object.keys(np).length)await act('profile',{memberId:mid,profile:np});toast('인바디 분석이 완료됐어요')});
A.ibRe=({id,m:mid})=>busy('ibr'+id,async()=>{const l=md(mid).inbody;const i=l.findIndex(x=>x.id===id);const x=l[i];if(!x)return;const a=await ibAnalyze(mid,x.fileId,l[i+1]);
 await put('inbody',id,{...x,metrics:{...(x.metrics||{}),...Object.fromEntries(Object.entries(a.metrics).filter(([,v])=>v!=null))},analysis:a});toast('상세 분석을 다시 했어요');renderModal()});
const IBX=[['weight','체중','kg'],['muscle','골격근량','kg'],['fatMass','체지방량','kg'],['fatPct','체지방률','%'],['bmi','BMI',''],['tbw','체수분','L'],['protein','단백질','kg'],['mineral','무기질','kg']];
function ibGauge(v,r){v=+v;if(!r||r.length!==2||!(+r[1]>+r[0]))return '';const lo=+r[0],hi=+r[1];const min=lo-(hi-lo)*.9,max=hi+(hi-lo)*1.6;const pos=Math.max(2,Math.min(98,(v-min)/(max-min)*100));const st=v<lo?['표준이하','#E07A2F']:v>hi?['표준이상','#D9466A']:['표준','#16A37A'];
 return `<div class="ibg"><div class="ibgt"><i style="left:${(lo-min)/(max-min)*100}%;width:${(hi-lo)/(max-min)*100}%"></i><b style="left:${pos}%;background:${st[1]}"></b></div><div class="row sb xs muted"><span>표준 ${lo}~${hi}</span><span style="color:${st[1]};font-weight:800">${st[0]}</span></div></div>`}
function ibSeg(seg,title,unit){if(!seg)return '';const c=k=>{const x=seg[k]||{};const lv=x.level||'';const col=/이하/.test(lv)?'#E07A2F':/이상/.test(lv)?'#D9466A':lv?'#16A37A':'var(--mu)';return `<div class="sg" style="border-color:${col}"><div class="xs muted">${{lArm:'왼팔',rArm:'오른팔',trunk:'몸통',lLeg:'왼다리',rLeg:'오른다리'}[k]}</div><b class="num">${x.kg!=null?x.kg+'kg':'-'}</b>${x.pct!=null?`<div class="xs muted num">${x.pct}%</div>`:''}${lv?`<div class="xs b" style="color:${col}">${esc(lv)}</div>`:''}</div>`};
 return `<div class="sec"><h4>${title}</h4><div class="segw"><div class="segg">${c('rArm')}${c('trunk')}${c('lArm')}${c('rLeg')}<div></div>${c('lLeg')}</div></div></div>`}
A.ibOpen=({id,m:mid})=>{openModal(()=>{const x=md(mid).inbody.find(i=>i.id===id);if(!x)return mh('인바디');const a=x.analysis||{};const m=x.metrics||{};const R=a.ranges||{};const C=a.control||{};const B=a.balance||{};
 return `${mh(`인바디 · ${fmtD(x.date)}`)}${x.ctype?.startsWith('image')?`<div class="media"><img src="${fileUrl(x.fileId)}" alt="인바디 결과지"></div>`:`<a class="btn full" href="${fileUrl(x.fileId)}" target="_blank" rel="noopener">${ic('file',16)} 원본 PDF 보기</a>`}
 ${a.v!==2?`<div class="note">더 자세한 분석(표준 범위 · 부위별 균형 · 체수분 · 체중 조절)을 볼 수 있어요.</div><button class="btn grad full" data-a="ibRe" data-id="${x.id}" data-m="${mid}" ${dis('ibr'+x.id)}>${bz('ibr'+x.id,ic('spark',16)+' 상세 분석하기','분석 중… (최대 1분)')}</button>`:''}
 ${a.type?.name?`<div class="card tint1"><div class="xs muted b">체형 판정</div><div style="font-size:22px;font-weight:900;margin:4px 0">${esc(a.type.name)}</div><p class="sm">${esc(a.type.why||'')}</p></div>`:''}
 ${a.summary?`<div class="card"><div class="sec"><h4>한 줄 요약</h4><p class="sm">${esc(a.summary)}</p></div></div>`:''}
 ${a.concerns?.length||a.strengths?.length||a.exercise?.length?`<div class="card col ibez">${a.concerns?.length?`<div class="ibz bad"><h4>😟 이런 점이 문제예요</h4>${ul(a.concerns)}</div>`:''}${a.strengths?.length?`<div class="ibz good"><h4>👍 이런 점은 좋아요</h4>${ul(a.strengths)}</div>`:''}${(a.exercise||[]).length+(a.diet||[]).length+(a.lifestyle||[]).length?`<div class="ibz go"><h4>👉 앞으로 이렇게 해요</h4>${[['🏋️ 운동',a.exercise],['🥗 식사',a.diet],['🌙 생활',a.lifestyle]].filter(([,l])=>l?.length).map(([t,l])=>`<div class="xs b muted" style="margin-top:6px">${t}</div>${ul(l)}`).join('')}</div>`:''}</div>`:''}
 <div class="card col"><h4 style="margin:0">체성분 · 표준 범위 비교</h4>${IBX.filter(([k])=>m[k]!=null&&m[k]!=='').map(([k,n,u])=>`<div><div class="row sb"><span class="sm b">${n}</span><b class="num">${esc(m[k])}<small class="xs muted"> ${u}</small></b></div>${ibGauge(m[k],R[k])}</div>`).join('')}
 <div class="kv">${[['bmr','기초대사량','kcal'],['visceral','내장지방','레벨'],['ecwRatio','세포외수분비',''],['ffm','제지방량','kg'],['whr','복부지방률',''],['score','인바디 점수','점']].map(([k,n,u])=>m[k]!=null&&m[k]!==''?`<div><span>${n}</span><b>${esc(m[k])}<small class="xs"> ${u}</small></b></div>`:'').join('')}</div>
 ${m.ecwRatio?`<p class="xs muted">세포외수분비 ${m.ecwRatio>0.39?'<b style="color:#D9466A">0.39 초과 — 부기(부종) 가능성</b>':'0.36~0.39 정상 범위'}</p>`:''}</div>
 ${a.segLean||a.segFat?`<div class="card col">${ibSeg(a.segLean,'부위별 근육량','kg')}${ibSeg(a.segFat,'부위별 체지방량','kg')}</div>`:''}
 ${C.target!=null||C.fat!=null?`<div class="card"><div class="sec"><h4>체중 조절 목표</h4><div class="kv">${C.target!=null?`<div><span>적정 체중</span><b>${esc(C.target)}<small class="xs"> kg</small></b></div>`:''}${C.weight!=null?`<div><span>체중 조절</span><b>${C.weight>0?'+':''}${esc(C.weight)}<small class="xs"> kg</small></b></div>`:''}${C.fat!=null?`<div><span>지방 조절</span><b>${C.fat>0?'+':''}${esc(C.fat)}<small class="xs"> kg</small></b></div>`:''}${C.muscle!=null?`<div><span>근육 조절</span><b>${C.muscle>0?'+':''}${esc(C.muscle)}<small class="xs"> kg</small></b></div>`:''}</div></div></div>`:''}
 ${a.change?.length?`<div class="card"><div class="sec"><h4>📈 지난 측정과 비교</h4>${ul(a.change)}</div></div>`:''}
 ${a.v===2?`<button class="btn ghost full" data-a="ibRe" data-id="${x.id}" data-m="${mid}" ${dis('ibr'+x.id)}>${bz('ibr'+x.id,ic('refresh',15)+' 다시 분석','분석 중…')}</button>`:''}
 <p class="xs muted">AI 분석은 참고용이며 의학적 진단이 아니에요.</p><button class="btn ghost dng full" data-a="ibDel" data-id="${x.id}">이 인바디 삭제</button>`})};
A.ibDel=async({id})=>{if(!await ask('인바디 기록을 삭제할까요?','','삭제',true))return;await delDoc('inbody',id);closeModal()};

// ================= 관리자 =================
function vAdmin(){const nav=[['home','대시보드','home'],['members','회원','users'],['book','예약','cal'],['content','콘텐츠','grid'],['settings','설정','gear']];
 const b={home:vAHome,members:vAMembers,book:vABook,content:vAContent,settings:vASettings}[S.tab]||vAHome;return shell(nav,b())}
const members=()=>Object.values(S.members).filter(m=>m.role!=='admin'&&!m.self);
const AICON={book:'📅',cancel:'✖️',change:'🔁',done:'✅',noshow:'⚠️',workout:'🏋️',meal:'🍽️',video:'🎬',inbody:'📊',routine:'✨',diet:'🥗',member:'👤',login:'🔐'};
function vAHome(){const ms=members();const act_=ms.filter(m=>mstate(m)==='active');const exp=ms.filter(m=>mstate(m)==='expired');const tb=S.bookings.filter(b=>b.date===today()).sort(byDT);const wk=S.bookings.filter(b=>b.status==='booked'&&b.date>=today()&&b.date<=addDays(today(),7)).length;const nv=S.formvids.filter(v=>v.status!=='reviewed').length;const low=act_.filter(m=>remaining(m)<=2&&(+m.total||0)>0);
 const af=S.sub.afeed||'all';const feed=S.activity.filter(a=>af==='all'||(af==='bk'?['book','cancel','change','done','noshow'].includes(a.kind):af==='wk'?['workout','routine'].includes(a.kind):['meal','diet','inbody','video'].includes(a.kind)));
 const tcnt=tb.filter(b=>b.status!=='noshow').length;
 return `<div class="hband"><div class="hdate">${fmtD(today())}</div><h1>${esc(me().name||'트레이너')}님,<br>오늘 수업 ${tcnt}건이에요</h1></div>
 <div class="card hcard hstat">${[['활성 회원',act_.length,'members','active','pc'],['만료 회원',exp.length,'members','expired',''],['7일 내 예약',wk,'book','',''],['확인 대기',nv,'content','fv',nv?'org':'']].map(([l,v,t,sv,c])=>`<button class="hs" data-a="${t==='members'?'memFilterGo':'go'}" data-t="${t}" data-v="${sv}" data-s="${t==='content'?sv:''}"><b class="${c}">${v}</b><span>${l}</span></button>`).join('')}</div>
 <button class="vacard" data-a="viewAs"><span class="vaic">👀</span><span class="grow" style="text-align:left"><b>회원 화면으로 전환</b><span class="xs">회원이 보는 앱 화면을 그대로 확인해요</span></span>${ic('right',18)}</button>
 <div class="card"><div class="row sb"><h3>오늘 일정</h3><button class="btn sm soft" data-a="go" data-t="book">캘린더</button></div>${tb.length?tb.map(b=>adminBk(b)).join('<div style="height:8px"></div>'):'<p class="empty">오늘 예약이 없어요.</p>'}</div>
 <div class="card"><h3>빠른 메뉴</h3><div class="qgrid" style="margin-top:12px">${AMENU.map(([l,ico,bg,fg,act,t,sb])=>`<button class="qi" data-a="${act}" data-t="${t||''}" data-s="${sb||''}"><span class="qic" style="background:${bg};color:${fg}">${QI(ico)}</span>${l}</button>`).join('')}</div></div>
 <div class="card"><div class="row sb"><h3>오늘 회원 식단 현황</h3><span class="xs muted">탭하면 확인·코멘트</span></div>${act_.length?`<div class="list">${act_.sort((a,b)=>a.name.localeCompare(b.name)).map(m=>{const ml=md(m.id).meals[today()];const rv=Object.values(ml?.review||{}).filter(r=>r?.ok||r?.comment).length;const n=SLOTS.filter(s=>slotFilled(ml,s[0])).length;return `<div class="li tap" data-a="memOpen" data-id="${m.id}" data-tab="diet"><b class="grow">${esc(m.name)}</b><span>${SLOTS.map(([k,,e])=>`<span style="opacity:${slotFilled(ml,k)?1:.2}">${e}</span>`).join(' ')}</span>${n&&rv<n?'<span class="chip y xs">확인 필요</span>':n?'<span class="chip g xs">확인 완료</span>':''}</div>`}).join('')}</div>`:'<p class="empty">등록된 회원이 없어요.</p>'}</div>
 ${low.length?`<div class="card"><h3>재등록 안내가 필요한 회원</h3><div class="list">${low.map(m=>`<div class="li tap" data-a="memOpen" data-id="${m.id}"><b class="grow">${esc(m.name)}</b><span class="chip y">잔여 ${remaining(m)}회</span></div>`).join('')}</div></div>`:''}
 <div class="card"><h3>회원 업데이트 내역</h3>${seg('afeed',[['all','전체'],['bk','예약'],['wk','운동'],['dt','식단·인바디·영상']],'all')}${feed.length?(()=>{const P=paged(feed,'feed_'+af,7);return `<div class="list" id="pg-feed_${af}">${P.items.map(a=>`<div class="act ${a.memberId?'tap':''}" ${a.memberId&&S.members[a.memberId]?`data-a="memOpen" data-id="${a.memberId}"`:''}><div class="e">${AICON[a.kind]||'•'}</div><div class="grow"><div>${esc(a.text)}</div><div class="xs muted">${ago(a.at)}${a.by==='member'?' · 회원':a.by==='admin'?' · 관리자':''}</div></div></div>`).join('')}</div>${pagerHTML('feed_'+af,P.pg,P.pages,feed.length,7)}`})():'<p class="empty">아직 내역이 없어요.</p>'}</div>`}
A.memFilterGo=({v})=>{S.memFilter=v;S.tab='members';S.selMember=null;render()};
function adminBk(b){const past=slotDT(b.date,b.time)<new Date();return `<div class="bk"><div class="t num">${b.time}</div><div class="grow"><b class="tap" data-a="memOpen" data-id="${b.memberId}">${esc(nm(b.memberId)||b.memberName)}</b> <span class="tag ${b.type==='consult'?'c':''}">${typeName(b.type)}</span> ${b.status==='done'?'<span class="tag d">완료</span>':b.status==='noshow'?'<span class="tag n">노쇼</span>':''}${b.memo?`<div class="xs muted">💬 ${esc(b.memo)}</div>`:''}${b.changedFrom?`<div class="xs muted">🔁 ${esc(b.changedFrom)}에서 변경</div>`:''}</div>
 <div class="row" style="gap:4px;justify-content:flex-end">${b.status==='booked'?`<button class="btn sm pri" data-a="bkSt" data-id="${b.id}" data-v="done">완료</button>${past&&b.type==='lesson'?`<button class="btn sm" data-a="bkNoShow" data-id="${b.id}">노쇼</button>`:''}<button class="btn sm ghost dng" data-a="bkAdminCancel" data-id="${b.id}">취소</button>`:`<button class="btn sm ghost" data-a="bkSt" data-id="${b.id}" data-v="booked">되돌리기</button>`}</div></div>`}
A.bkSt=async({id,v})=>{const b=S.bookingMap[id];await act('book/status',{id,status:v});if(v==='done'){const m=S.members[b.memberId];toast(`${m?.name} ${typeName(b.type)} 완료${b.type==='lesson'?` · ${m?.used||0}/${m?.total||0}회`:''}`)}else toast('되돌렸어요')};
A.bkNoShow=async({id})=>{const ded=await ask('노쇼 처리','회차를 1회 차감할까요? (취소를 누르면 차감 없이 노쇼만 기록)','차감');await act('book/status',{id,status:'noshow',deduct:ded})};
A.bkAdminCancel=async({id})=>{const b=S.bookingMap[id];if(!await ask('예약을 취소할까요?',`${nm(b.memberId)} · ${fmtD(b.date)} ${b.time} (관리자는 시간 제한 없이 취소할 수 있어요)`,'예약 취소',true))return;await act('book/cancel',{id});toast('취소했어요')};
// ---- 회원 관리 ----
function vAMembers(){if(S.selMember&&S.members[S.selMember])return memberDetail(S.selMember);const f=S.memFilter;const fm=(m,k)=>k==='all'||(k==='rereg'?needReReg(m):k==='regd'?reRegCount(m)>0:mstate(m)===k);const cnt=k=>members().filter(m=>fm(m,k)).length;
 return `<div class="row sb"><h1>회원 관리</h1><button class="btn grad" data-a="memNew">${ic('plus',16)} 회원 등록</button></div>
 <div class="pills">${[['active','이용중'],['rereg','재등록 필요'],['regd','재등록 회원'],['expired','만료'],['blocked','차단'],['all','전체']].map(([k,l])=>`<button class="pill ${f===k?'on':''}" data-a="memFilter" data-v="${k}">${l} ${cnt(k)}</button>`).join('')}</div>
 <input class="inp" placeholder="이름·아이디 검색" data-f="memQ" data-live="mem" value="${esc(fv('memQ'))}">
 ${f==='expired'&&cnt('expired')?`<button class="btn soft full" data-a="blockExpired">만료 회원 ${cnt('expired')}명 모두 로그인 차단</button>`:''}<div id="p-mem">${PART.mem()}</div>`}
PART.mem=()=>{const q=(S.f.memQ||'').trim().toLowerCase();const k0=S.memFilter;const l=members().filter(m=>(k0==='all'||(k0==='rereg'?needReReg(m):k0==='regd'?reRegCount(m)>0:mstate(m)===k0))&&(!q||(m.name||'').toLowerCase().includes(q)||(m.loginId||'').includes(q))).sort((a,b)=>(a.name||'').localeCompare(b.name||''));
 return l.length?`<div class="col">${l.map(m=>{const nb=futureOf(m.id)[0];return `<div class="card tap" data-a="memOpen" data-id="${m.id}" style="padding:15px"><div class="row sb nw"><div class="ell"><b>${esc(m.name)}</b> <span class="xs muted">${esc(m.loginId)}</span></div><span class="row nw" style="gap:4px">${regBadges(m)}${stChip(m)}</span></div><div class="row sb"><span class="sm num">등록 <b>${m.total||0}</b>회 · 진행 <b>${m.used||0}</b>회 · 총 잔여 <b class="pc">${remaining(m)}</b>회${remSplit(m)}</span><span class="xs muted">${nb?`다음 ${nb.date.slice(5)} ${nb.time}`:'예약 없음'}</span></div><div class="bar"><i style="width:${m.total?Math.min(100,(m.used||0)/m.total*100):0}%"></i></div></div>`}).join('')}</div>`:'<p class="empty">해당하는 회원이 없어요.</p>'};
A.memFilter=({v})=>{S.memFilter=v;render()};
const reRegCount=m=>(m.history||[]).filter(h=>String(h.text||'').startsWith('재등록')).length;
const needReReg=m=>m.role!=='admin'&&!m.blocked&&(+m.total||0)>0&&(remaining(m)<=2||isExpired(m));
const regBadges=m=>`${needReReg(m)?'<span class="chip y">재등록 필요</span>':''}${reRegCount(m)?`<span class="chip p">재등록 회원${reRegCount(m)>1?` · ${reRegCount(m)}회`:''}</span>`:''}`;
A.blockExpired=async()=>{const n=members().filter(m=>mstate(m)==='expired').length;if(!await ask(`${n}명을 차단할까요?`,'차단된 회원은 로그인할 수 없어요. 재등록하면 자동으로 해제돼요.','차단',true))return;await act('admin/blockExpired',{});toast('차단했어요')};
A.memNew=()=>{clearF('nm_');S.f.nm_start=today();openModal(()=>{const i=(k,l,t='text',ph='')=>`<div><label class="fl">${l}</label><input class="inp" type="${t}" data-f="${k}" value="${esc(fv(k))}" placeholder="${ph}" ${t==='number'?'inputmode="numeric"':''} autocapitalize="off"></div>`;
 return `${mh('회원 등록')}<div class="fg">${i('nm_name','이름 *')}${i('nm_phone','연락처','tel')}${i('nm_id','로그인 아이디 *','text','영문·숫자')}${i('nm_pw','임시 비밀번호 *','text','4자 이상')}${i('nm_total','결제 회차 *','number','예: 20')}${i('nm_bonus','서비스 회차','number','이벤트 등 (선택)')}${i('nm_used','이미 진행한 회차','number','0')}${i('nm_start','시작일','date')}${i('nm_end','종료일 (선택)','date')}</div>${i('nm_memo','메모','text','목표, 특이사항 등')}
 <p class="xs muted">회원에게 앱 주소, 아이디, 임시 비밀번호, 회원 전용코드를 알려주세요. 회원은 '내 정보'에서 아이디와 비밀번호를 바꿀 수 있어요.</p><button class="btn grad lg full" data-a="memCreate">등록하기</button>`})};
A.memCreate=async()=>{const g=k=>(S.f[k]||'').toString().trim();if(!g('nm_name')||!g('nm_id')||!g('nm_pw')||!g('nm_total'))return toast('* 표시 항목을 입력해주세요');
 const bn=Math.max(0,parseInt(g('nm_bonus'))||0);const r=await api('POST','/api/admin/member',{name:g('nm_name'),phone:g('nm_phone'),loginId:g('nm_id'),pw:g('nm_pw'),total:(parseInt(g('nm_total'))||0)+bn,used:g('nm_used')||0,startDate:g('nm_start')||today(),endDate:g('nm_end'),memo:g('nm_memo')});if(bn&&r&&r.id)await api('POST','/api/profile',{memberId:r.id,profile:{bonus:bn,bonusAll:bn}});await sync();render();clearF('nm_');closeModal();toast('회원을 등록했어요');S.memFilter='active'};
A.memOpen=({id,tab})=>{if(!S.members[id])return;clearF('ed_');S.selMember=id;S.tab='members';S.sub.mem=tab||'info';S.wlDate=null;S.dietDate=null;if(tab==='diet')S.sub.adiet='today';window.scrollTo(0,0);render()};
A.memBack=()=>{S.selMember=null;render()};
function memberDetail(mid){const m=S.members[mid];const cur=subOf('mem','info');
 return `<div class="row nw"><button class="ib" data-a="memBack">${ic('left')}</button><div class="grow"><h2 class="ell">${esc(m.name)}</h2><div class="xs muted">${esc(m.loginId)} · 등록 ${m.total||0}회 · 진행 ${m.used||0}회 · 총 잔여 ${remaining(m)}회${remSplit(m)}</div>${regBadges(m)?`<div class="row" style="gap:4px;margin-top:4px">${regBadges(m)}</div>`:''}</div>${stChip(m)}</div>
 <button class="btn soft full" data-a="viewAs" data-id="${mid}">👀 ${esc(m.name)}님이 보는 화면으로 보기</button>
 <div class="pills">${[['info','기본 정보'],['work','운동'],['diet','식단'],['inbody','인바디'],['video','영상'],['book','예약']].map(([k,l])=>`<button class="pill ${cur===k?'on':''}" data-a="sub" data-k="mem" data-v="${k}">${l}</button>`).join('')}</div>
 ${cur==='work'?vWorkout(mid,true):cur==='diet'?vDiet(mid,true):cur==='inbody'?`${inbodySec(mid,true)}<div class="card"><h3>신체 정보</h3>${profileForm(mid)}<button class="btn full" data-a="saveProfile" data-m="${mid}">저장</button></div>`:cur==='video'?formVidSec(mid,true):cur==='book'?memBookings(mid):memInfo(m)}`}
function memInfo(m){const i=(k,l,v,t='text')=>`<div><label class="fl">${l}</label><input class="inp" type="${t}" data-f="ed_${k}" value="${esc(fv('ed_'+k,v??''))}"></div>`;
 return `<div class="card"><h3>수업 회차</h3><div class="g3">${[['등록',m.total||0,totSplit(m)],['진행',m.used||0,''],['총 잔여',remaining(m),remSplit(m)]].map(([l,v,x],j)=>`<div class="stat"><div class="l">${l}</div><div class="v ${j===2?'pc':''}">${v}<small class="xs">회</small></div>${x?`<div class="xs">${x}</div>`:''}</div>`).join('')}</div>${svcLeft(m)||svcAll(m)?`<p class="xs muted"><span class="svc">보라색</span>은 서비스 세션이에요. 결제한 회차를 먼저 쓰고, 서비스 회차는 마지막에 차감돼요.</p>`:''}
 <div class="row"><span class="sm muted grow">진행 회차 수동 조정</span><button class="btn sm" data-a="usedAdj" data-id="${m.id}" data-v="-1">−1</button><button class="btn sm" data-a="usedAdj" data-id="${m.id}" data-v="1">+1</button></div>
 <div class="row nw"><input class="inp" type="number" inputmode="numeric" placeholder="결제 회차" data-f="ed_add" value="${esc(fv('ed_add'))}"><input class="inp" type="number" inputmode="numeric" placeholder="서비스 (선택)" data-f="ed_bonus" value="${esc(fv('ed_bonus'))}" style="max-width:120px"><button class="btn pri" data-a="reReg" data-id="${m.id}">재등록</button></div><div class="row nw"><input class="inp" type="number" inputmode="numeric" placeholder="서비스 세션만 추가" data-f="ed_svc" value="${esc(fv('ed_svc'))}"><button class="btn soft" data-a="svcAdd" data-id="${m.id}">서비스 부여</button></div>
 <p class="xs muted">예약에서 '완료'를 누르면 진행 회차가 즉시 1 올라가요. 재등록하면 차단도 자동 해제돼요.</p>
 ${(m.history||[]).length?`<details><summary class="sm muted">등록 이력 ${m.history.length}건</summary><div class="list">${[...m.history].reverse().map(h=>`<div class="li sm"><span class="grow">${esc(h.text)}</span><span class="xs muted">${new Date(h.at).toLocaleDateString('ko-KR')}</span></div>`).join('')}</div></details>`:''}</div>
 <div class="card"><div class="row sb"><h3>✨ AI 생성 횟수</h3><button class="btn sm soft" data-a="aiReset" data-id="${m.id}">다시 3회로</button></div><div class="g2"><div class="stat"><div class="l">AI 운동 루틴</div><div class="v">${(m.aiUse||{}).routine||0}<small class="xs muted"> / 3회 사용</small></div></div><div class="stat"><div class="l">AI 식단</div><div class="v">${(m.aiUse||{}).diet||0}<small class="xs muted"> / 3회 사용</small></div></div></div><p class="xs muted">회원은 등록 기간 동안 각각 3번까지 만들 수 있어요. 재등록하면 자동으로 다시 3회가 돼요. 트레이너가 대신 만들어 주는 건 횟수에 포함되지 않아요.</p></div>
 <div class="card"><div class="row sb"><h3>로그인 차단</h3><button class="btn ${m.blocked?'pri':'soft dng'}" data-a="toggleBlock" data-id="${m.id}">${m.blocked?'차단 해제':'로그인 차단'}</button></div><p class="xs muted">${m.blocked?'현재 이 회원은 로그인할 수 없어요.':isExpired(m)?(S.settings.autoBlock!==false?'만료 상태라 자동으로 로그인이 막혀 있어요.':'만료 상태지만 로그인은 가능해요.'):'정상 이용 중이에요.'}</p></div>
 <div class="card"><h3>회원 정보</h3><div class="fg">${i('name','이름',m.name)}${i('phone','연락처',m.phone,'tel')}${i('start','시작일',m.startDate,'date')}${i('end','종료일',m.endDate,'date')}${i('loginId','아이디',m.loginId)}${i('pw','비밀번호 초기화','')}</div>${i('memo','메모',m.memo)}<button class="btn pri full" data-a="memSave" data-id="${m.id}">정보 저장</button>
 <div class="xs muted">마지막 로그인 ${m.lastLogin?ago(m.lastLogin):'없음'}</div></div>
 <button class="btn ghost dng full" data-a="memDel" data-id="${m.id}">회원 삭제</button>`}
function memBookings(mid){const l=S.bookings.filter(b=>b.memberId===mid).sort(byDT).reverse();const acts0=S.activity.filter(a=>a.memberId===mid);const AP=paged(acts0,'ma_'+mid,7);const acts=AP.items;
 return `<div class="row nw"><button class="btn grad" style="flex:1" data-a="wkOpen" data-mem="${mid}">${ic('cal',16)} 주간 일정 한 번에</button><button class="btn soft" style="flex:1" data-a="abAdd" data-mem="${mid}">${ic('plus',16)} 1건 추가</button></div><div class="card"><h3>예약 내역</h3>${l.length?l.map(b=>adminBk(b)).join('<div style="height:8px"></div>'):'<p class="empty">예약이 없어요.</p>'}</div>${acts.length?`<div class="card"><h3>업데이트 내역 <span class="muted sm">최근 7일</span></h3><div class="list" id="pg-ma_${mid}">${acts.map(a=>`<div class="act"><div class="e">${AICON[a.kind]||'•'}</div><div class="grow"><div class="sm">${esc(a.text)}</div><div class="xs muted">${ago(a.at)}</div></div></div>`).join('')}</div>${pagerHTML('ma_'+mid,AP.pg,AP.pages,acts0.length,7)}</div>`:''}`}
A.usedAdj=async({id,v})=>{await act('admin/member',{id,usedDelta:+v})};
A.reReg=async({id})=>{const n=parseInt(S.f.ed_add)||0,b=Math.max(0,parseInt(S.f.ed_bonus)||0);if(n<1)return toast('결제한 회차를 입력해주세요');const m=S.members[id];const carry=svcLeft(m),all=svcAll(m);
 await api('POST','/api/admin/member',{id,addSessions:n+b});await api('POST','/api/profile',{memberId:id,profile:{bonus:carry+b,bonusAll:all+b}});await sync();render();delete S.f.ed_add;delete S.f.ed_bonus;toast(b?`결제 ${n}회 + 서비스 ${b}회 추가했어요`:`${n}회 추가했어요`)};
A.svcAdd=async({id})=>{const b=parseInt(S.f.ed_svc)||0;if(b<1)return toast('서비스 회차를 입력해주세요');const m=S.members[id];
 if(!await ask(`${m.name}님에게 서비스 ${b}회를 줄까요?`,'총 잔여 회차에 더해지고, 보라색으로 구분돼요.','부여하기'))return;
 const carry=svcLeft(m),all=svcAll(m);await api('POST','/api/admin/member',{id,total:(+m.total||0)+b,blocked:false});await api('POST','/api/profile',{memberId:id,profile:{bonus:carry+b,bonusAll:all+b}});await sync();render();delete S.f.ed_svc;toast(`서비스 ${b}회를 부여했어요`)};
A.aiReset=async({id})=>{const m=S.members[id];if(!await ask(`${m.name}님의 AI 생성 횟수를 다시 3회로 채울까요?`,'','다시 채우기'))return;await act('admin/member',{id,resetAi:true});toast('AI 생성 횟수를 다시 채웠어요')};
A.toggleBlock=async({id})=>{const m=S.members[id];await act('admin/member',{id,blocked:!m.blocked});toast(m.blocked?'차단을 해제했어요':'로그인을 차단했어요')};
A.memSave=async({id})=>{const m=S.members[id];const g=(k,d)=>fv('ed_'+k,d??'');const b={id,name:g('name',m.name).trim()||m.name,phone:g('phone',m.phone),startDate:g('start',m.startDate),endDate:g('end',m.endDate),memo:g('memo',m.memo)};const lid=g('loginId',m.loginId).trim();if(lid!==m.loginId)b.loginId=lid;if(S.f.ed_pw)b.pw=S.f.ed_pw;await act('admin/member',b);clearF('ed_');toast(b.pw?'저장했어요. 새 비밀번호를 회원에게 알려주세요.':'저장했어요')};
A.memDel=async({id})=>{const m=S.members[id];if(!await ask(`${m.name} 회원을 삭제할까요?`,'계정이 삭제되어 로그인할 수 없게 돼요.','삭제',true))return;await act('admin/member/delete',{id});C('members').delete(id);derive();S.selMember=null;render()};
// ---- 예약 관리 ----
function vABook(){const sel=S.abDate||today();const cnt=dt=>S.bookings.filter(b=>b.date===dt).length;const up=S.bookings.filter(b=>b.status==='booked'&&slotDT(b.date,b.time)>new Date()).sort(byDT).slice(0,15);
 const cs=calS();return `<h1>예약 관리</h1>${(cs.removed||[]).length||cs.ok===false?`<div class="note w tap" data-a="goCal" style="margin-bottom:10px">📅 ${cs.ok===false?'캘린더를 읽지 못했어요':`캘린더에서 지워진 일정 ${cs.removed.length}건 — 예약을 취소할지 확인해주세요`} ›</div>`:''}<button class="btn grad full" data-a="wkOpen" style="margin-bottom:12px">${ic('cal',17)} 회원 다음주 일정 한 번에 예약</button><div class="card">${calHTML('abDate',sel,dt=>{const c=cnt(dt);return c?`<span class="cnt">${c}건</span>`:dayClosed(dt)?'<span class="cnt" style="color:var(--hot)">휴무</span>':'<span class="mk"></span>'})}</div>
 <div class="card"><div class="row sb"><h3>${fmtD(sel)}</h3><button class="btn sm ${S.blocks[sel+'_all']?'pri':'ghost'}" data-a="blockDay" data-d="${sel}">${S.blocks[sel+'_all']?'휴무 해제':'이 날 휴무'}</button></div>
 ${(()=>{const ts=[...new Set([...slotsFor(),...S.bookings.filter(b=>b.date===sel).map(b=>b.time)])].sort();const bm=!!S.slotBlock;const allOff=!!S.blocks[sel+'_all'];
  const bks=ts.map(t=>S.bookingMap[sid(sel,t)]).filter(Boolean);
  const free=ts.filter(t=>!S.bookingMap[sid(sel,t)]);
  const tile=t=>{const id=sid(sel,t);const blk=!!S.blocks[id]||dayClosed(sel);const past=slotDT(sel,t)<new Date();
   const cls=past?'past':blk?'blk':'free';const act=past||allOff?'':bm?`data-a="blockSlot" data-id="${id}" data-d="${sel}" data-t="${t}"`:blk?'':`data-a="abAdd" data-d="${sel}" data-t="${t}"`;
   return `<button class="slt ${cls}${bm&&!past&&!allOff?' bm':''}" ${act} ${act?'':'disabled'}><b class="num">${t}</b><small>${past?'지남':blk?'막힘':bm?'막기':'+ 예약'}</small></button>`};
  return `${bks.length?`<div class="col" style="gap:6px;margin:6px 0 12px">${bks.map(adminBk).join('')}</div>`:`<p class="xs muted" style="margin:4px 0 10px">이 날 예약이 아직 없어요.</p>`}
  ${free.length?`<div class="row sb" style="margin-bottom:6px"><span class="xs muted b">${bm?'눌러서 시간 막기·열기':'빈 시간을 누르면 예약 추가'}</span>${allOff?'':`<button class="btn sm ${bm?'pri':'ghost'}" data-a="slotBlockMode">${bm?'완료':'시간 막기'}</button>`}</div><div class="slg">${free.map(tile).join('')}</div>`:''}`})()}</div>
 <div class="card"><h3>다가오는 예약</h3>${up.length?`<div class="list">${up.map(b=>`<div class="li tap" data-a="abDate" data-d="${b.date}"><span class="num b" style="width:96px">${b.date.slice(5)} ${b.time}</span><span class="grow">${esc(nm(b.memberId))}</span><span class="tag ${b.type==='consult'?'c':''}">${typeName(b.type)}</span></div>`).join('')}</div>`:'<p class="empty">다가오는 예약이 없어요.</p>'}</div>
 <div class="card"><h3>📅 내 캘린더와 연동</h3><p class="sm muted">모든 예약·변경·취소가 구글/아이폰/네이버 캘린더에 자동 반영돼요.</p>${icsBox(S.settings.icsToken)}</div>`}
A.abDate=({d})=>{S.abDate=d;const x=parseD(d);S.cal={y:x.getFullYear(),m:x.getMonth()};render()};
A.blockDay=async({d})=>{const id=d+'_all';if(S.blocks[id])await delDoc('blocks',id);else{const n=S.bookings.filter(b=>b.date===d&&b.status==='booked').length;if(n&&!await ask('휴무로 지정할까요?',`이미 예약 ${n}건이 있어요. 기존 예약은 유지되니 따로 취소해주세요.`,'휴무 지정'))return;await put('blocks',id,{date:d,all:true,at:Date.now()})}};
A.slotBlockMode=()=>{S.slotBlock=!S.slotBlock;render()};
A.blockSlot=async({id,d,t})=>{if(S.blocks[id])await delDoc('blocks',id);else await put('blocks',id,{date:d,time:t,at:Date.now()})};
A.abAdd=({d,t,mem})=>{clearF('ab_');S.f.ab_type='lesson';if(mem)S.f.ab_mem=mem;S.f.ab_d=d||today();S.f.ab_t=t||'';openModal(()=>{const ms=members().filter(m=>mstate(m)==='active').sort((a,b)=>a.name.localeCompare(b.name));return `${mh('예약 추가')}<div class="fg"><div><label class="fl">날짜</label><input class="inp" type="date" data-f="ab_d" value="${esc(fv('ab_d'))}"></div><div><label class="fl">시간</label><select class="inp" data-f="ab_t"><option value="">선택</option>${slotsFor().map(x=>`<option ${fv('ab_t')===x?'selected':''}>${x}</option>`).join('')}</select></div></div><div><label class="fl">회원</label><select class="inp" data-f="ab_mem"><option value="">선택</option>${ms.map(m=>`<option value="${m.id}" ${fv('ab_mem')===m.id?'selected':''}>${esc(m.name)} (예약 가능 ${reservable(m)}회)</option>`).join('')}</select></div>
 <div class="seg">${[['lesson','PT 수업'],['consult','PT 상담']].map(([v,l])=>`<button class="${fv('ab_type')===v?'on':''}" data-a="abType" data-v="${v}">${l}</button>`).join('')}</div><input class="inp" placeholder="메모" data-f="ab_memo" value="${esc(fv('ab_memo'))}"><button class="btn grad lg full" data-a="abSave">예약 추가</button>`})};
A.abType=({v})=>{S.f.ab_type=v;renderModal()};
A.abSave=async()=>{if(!S.f.ab_mem||!S.f.ab_t||!S.f.ab_d)return toast('날짜, 시간, 회원을 선택해주세요');await act('book',{memberId:S.f.ab_mem,date:S.f.ab_d,time:S.f.ab_t,type:S.f.ab_type||'lesson',memo:S.f.ab_memo||''});clearF('ab_');closeModal();toast('예약을 추가했어요')};
// ---- 콘텐츠 ----
function vAContent(){const cur=subOf('content','video');const nv=S.formvids.filter(v=>v.status!=='reviewed').length;
 return `<h1>콘텐츠</h1>${seg('content',[['video','정보 영상'],['stretch','스트레칭'],['foam','폼롤러'],['lib','운동 사전'],['fv',`회원 영상${nv?` ${nv}`:''}`],['notice','공지']],'video')}${cur==='stretch'||cur==='foam'?albumSec(cur):cur==='lib'?libSec(true):cur==='fv'?formVidSec(null,true):cur==='notice'?noticeAdmin():videoAdmin()}`}
function videoAdmin(){const vc=S.f.vf_cat||'exercise';const Y=S.yt||{};const added=new Set(S.videos.filter(v=>v.cat===vc).map(v=>ytId(v.url)).filter(Boolean));
 const vrow=v=>`<div class="ytv"><img src="${esc(v.thumb)}" alt="" loading="lazy"><div class="grow"><div class="sm b ytt">${esc(v.title)}</div><div class="xs muted">${v.channel?esc(v.channel)+' · ':''}${v.at?String(v.at).slice(0,10):''}</div></div>${added.has(v.id)?'<span class="chip g xs">추가됨</span>':`<button class="btn sm pri" data-a="ytAdd" data-id="${v.id}" ${dis('yta'+v.id)}>${bz('yta'+v.id,'추가','…')}</button>`}</div>`;
 const fmtN=n=>n==null?'':n>=10000?(n/10000).toFixed(n>=100000?0:1)+'만':n.toLocaleString();
 return `<div class="card col"><h3>유튜브 영상 추가</h3>
 <div><label class="fl">어느 카테고리에 넣을까요?</label><div class="seg">${Object.entries(VC).map(([k,l])=>`<button class="${vc===k?'on':''}" data-a="vfCat" data-v="${k}">${l}</button>`).join('')}</div></div>
 <div class="row nw"><input class="inp" placeholder="유튜브 채널 이름 (예: 피지컬갤러리)" data-f="yt_q" value="${esc(fv('yt_q'))}" enterkeyhint="search"><button class="btn pri" data-a="ytSearch" ${dis('yts')}>${bz('yts',ic('search',16)+' 검색','…')}</button></div>
 ${Y.nokey?`<div class="note w"><b>유튜브 검색 키 등록이 필요해요 (무료, 한 번만)</b><br>① console.cloud.google.com → 새 프로젝트 만들기<br>② "API 및 서비스 → 라이브러리"에서 <b>YouTube Data API v3</b> 사용 설정<br>③ "사용자 인증 정보 → API 키 만들기"로 키 복사<br>④ Supabase → Edge Functions → Secrets에 이름 <b>YOUTUBE_API_KEY</b>로 저장<br>그동안은 아래 '링크로 직접 추가'를 써주세요.</div>`:''}
 ${Y.err?`<div class="err">${esc(Y.err)}</div>`:''}
 ${Y.ch?`<div class="row sb nw ytch on"><div class="row nw" style="gap:10px"><img src="${esc(Y.ch.thumb)}" alt=""><div><b>${esc(Y.ch.title)}</b><div class="xs muted">${Y.ch.info?esc(Y.ch.info)+' · ':''}${Y.ch.subs?'구독자 '+fmtN(Y.ch.subs)+' · ':''}${Y.ch.videos?'영상 '+fmtN(Y.ch.videos)+'개':''}</div></div></div><button class="btn sm ghost" data-a="ytBack">다른 채널</button></div>
  <div class="row nw"><input class="inp" placeholder="이 채널에서 검색 (예: 스쿼트)" data-f="yt_in" value="${esc(fv('yt_in'))}"><button class="btn" data-a="ytInSearch" ${dis('yti')}>${bz('yti','찾기','…')}</button></div>
  ${Y.inq?`<div class="row sb"><span class="xs muted">'${esc(Y.inq)}' 검색 결과</span><button class="btn sm ghost" data-a="ytChOpen" data-id="${Y.ch.id}">최신 영상 보기</button></div>`:'<div class="xs muted">최신 영상</div>'}
  ${S.busy.ytv&&!(Y.videos||[]).length?'<p class="sm"><span class="spin"></span> 영상을 불러오는 중…</p>':''}
  <div class="col" style="gap:8px">${(Y.videos||[]).map(vrow).join('')||(S.busy.ytv?'':'<p class="empty">영상이 없어요.</p>')}</div>
  ${Y.next?`<button class="btn ghost full" data-a="ytMore" ${dis('ytv')}>${bz('ytv','영상 더 보기','불러오는 중…')}</button>`:''}`
 :(Y.channels||[]).length?`<div class="col" style="gap:8px">${Y.channels.map(c=>`<div class="ytch tap" data-a="ytChOpen" data-id="${c.id}"><img src="${esc(c.thumb)}" alt=""><div class="grow"><b>${esc(c.title)}</b><div class="xs muted">${c.info?esc(c.info)+' · ':''}${c.subs?'구독자 '+fmtN(c.subs)+' · ':''}${c.videos?'영상 '+fmtN(c.videos)+'개':''}</div>${c.desc?`<div class="xs muted ell">${esc(c.desc)}</div>`:''}</div>${ic('right',18)}</div>`).join('')}</div>`:''}
 <details ${fv('vf_url')?'open':''}><summary class="sm muted">링크로 직접 추가</summary><div class="col" style="margin-top:8px"><input class="inp" placeholder="유튜브 링크 (https://youtu.be/...)" data-f="vf_url" value="${esc(fv('vf_url'))}"><input class="inp" placeholder="제목" data-f="vf_title" value="${esc(fv('vf_title'))}"><input class="inp" placeholder="한 줄 설명 (선택)" data-f="vf_desc" value="${esc(fv('vf_desc'))}"><button class="btn pri full" data-a="vidAdd">추가</button></div></details></div>
 <div class="card col"><div class="row sb"><h3>${VC[vc]} 영상 <span class="muted sm">${S.videos.filter(v=>v.cat===vc).length}편</span></h3><span class="xs muted">위에서 카테고리를 바꾸면 해당 영상만 보여요</span></div>${vList(S.videos.filter(v=>v.cat===vc),'a_'+vc,true)}</div>}`}
async function ytCall(qs){try{return await api('GET','/api/yt?'+new URLSearchParams(qs))}catch(e){throw e}}
function ytErr(e){S.yt={...(S.yt||{}),err:e.message,nokey:/키가 아직/.test(e.message)}}
A.ytSearch=()=>busy('yts',async()=>{const q=(S.f.yt_q||'').trim();if(!q)throw new Error('채널 이름을 입력해주세요.');S.yt={};try{const r=await ytCall({mode:'channels',q});S.yt={channels:r.channels||[]};if(!r.channels?.length)S.yt.err='채널을 찾지 못했어요. 이름을 다시 확인해주세요.'}catch(e){ytErr(e)}});
A.ytChOpen=({id})=>busy('ytv',async()=>{const Y=S.yt||{};const ch=(Y.channels||[]).find(c=>c.id===id)||Y.ch;S.yt={...Y,ch,videos:[],next:null,inq:'',err:''};delete S.f.yt_in;try{const r=await ytCall({mode:'videos',ch:id});S.yt={...S.yt,videos:r.videos||[],next:r.next,more:'videos'}}catch(e){ytErr(e)}});
A.ytInSearch=()=>busy('yti',async()=>{const Y=S.yt;const q=(S.f.yt_in||'').trim();if(!q)throw new Error('검색어를 입력해주세요.');try{const r=await ytCall({mode:'search',q,ch:Y.ch.id});S.yt={...Y,videos:r.videos||[],next:r.next,inq:q,more:'search',err:''}}catch(e){ytErr(e)}});
A.ytMore=()=>busy('ytv',async()=>{const Y=S.yt;try{const r=Y.more==='search'?await ytCall({mode:'search',q:Y.inq,ch:Y.ch.id,page:Y.next}):await ytCall({mode:'videos',ch:Y.ch.id,page:Y.next});S.yt={...Y,videos:[...(Y.videos||[]),...(r.videos||[])],next:r.next}}catch(e){ytErr(e)}});
A.ytBack=()=>{S.yt={...(S.yt||{}),ch:null,videos:[],next:null,inq:''};render()};
A.ytAdd=({id})=>busy('yta'+id,async()=>{const v=(S.yt?.videos||[]).find(x=>x.id===id);if(!v)return;const cat=S.f.vf_cat||'exercise';await put('videos',uid(),{cat,url:'https://youtu.be/'+id,title:v.title,desc:S.yt?.ch?.title||v.channel||'',createdAt:Date.now()});toast(`'${VC[cat]}'에 추가했어요`)});
A.vfCat=({v})=>{S.f.vf_cat=v;render()};
A.vidAdd=async()=>{const url=(S.f.vf_url||'').trim(),title=(S.f.vf_title||'').trim();if(!ytId(url)&&!/^https?:\/\//.test(url))return toast('올바른 링크를 입력해주세요');if(!title)return toast('제목을 입력해주세요');await put('videos',uid(),{cat:S.f.vf_cat||'exercise',url,title,desc:S.f.vf_desc||'',createdAt:Date.now()});['vf_url','vf_title','vf_desc'].forEach(k=>delete S.f[k]);toast('영상을 추가했어요')};
A.vidDel=async({id})=>{if(!await ask('영상을 삭제할까요?','','삭제',true))return;await delDoc('videos',id)};
function noticeAdmin(){return `<div class="card"><h3>${S.f.nt_edit?'공지 수정':'공지 작성'}</h3><input class="inp" placeholder="제목" data-f="nt_title" value="${esc(fv('nt_title'))}"><textarea class="inp" placeholder="내용" data-f="nt_body">${esc(fv('nt_body'))}</textarea><label class="row sm"><input type="checkbox" data-f="nt_pin" ${fv('nt_pin')?'checked':''}> 상단 고정</label><div class="row">${S.f.nt_edit?'<button class="btn" data-a="ntCancel">취소</button>':''}<button class="btn pri" style="flex:1" data-a="ntSave">${S.f.nt_edit?'수정':'등록'}</button></div></div>
 ${S.notices.map(n=>`<div class="card"><div class="row sb"><b>${n.pinned?'📌 ':''}${esc(n.title)}</b><span class="xs muted">${ago(n.createdAt)}</span></div><p class="sm" style="white-space:pre-wrap">${esc(n.body)}</p><div class="row"><button class="btn sm" data-a="ntEdit" data-id="${n.id}">수정</button><button class="btn sm ghost dng" data-a="ntDel" data-id="${n.id}">삭제</button></div></div>`).join('')}`}
A.ntSave=async()=>{const t=(S.f.nt_title||'').trim();if(!t)return toast('제목을 입력해주세요');const id=S.f.nt_edit||uid();const cur=S.notices.find(n=>n.id===id);await put('notices',id,{title:t,body:S.f.nt_body||'',pinned:!!S.f.nt_pin,createdAt:cur?.createdAt||Date.now()});clearF('nt_');toast('공지를 저장했어요')};
A.ntEdit=({id})=>{const n=S.notices.find(x=>x.id===id);Object.assign(S.f,{nt_edit:id,nt_title:n.title,nt_body:n.body,nt_pin:!!n.pinned});window.scrollTo(0,0);render()};
A.ntCancel=()=>{clearF('nt_');render()};A.ntDel=async({id})=>{if(!await ask('공지를 삭제할까요?','','삭제',true))return;await delDoc('notices',id)};
// ---- 설정 ----
function vASettings(){const st=S.settings;const a=me();return `<h1>설정</h1>${pushCard()}${calCard()}
 <div class="card"><h3>🔑 전용코드 변경</h3><p class="xs muted">보안을 위해 현재 코드는 표시되지 않아요. 바꾸면 즉시 적용되고, 이미 로그인한 사람은 그대로 유지돼요.</p>
 <div class="row nw"><input class="inp" placeholder="새 회원 전용코드" data-f="cd_m" value="${esc(fv('cd_m'))}" autocapitalize="off"><button class="btn pri" data-a="codeSave" data-k="m">변경</button></div>
 <div class="row nw"><input class="inp" placeholder="새 관리자 전용코드" data-f="cd_a" value="${esc(fv('cd_a'))}" autocapitalize="off"><button class="btn pri" data-a="codeSave" data-k="a">변경</button></div>${st.codeAt?`<div class="xs muted">마지막 변경 ${ago(st.codeAt)}</div>`:''}</div>
 <div class="card"><h3>📅 예약 설정</h3><div class="fg"><div><label class="fl">영업 시작</label><input class="inp" type="time" data-f="st_open" value="${esc(fv('st_open',st.open||'06:00'))}"></div><div><label class="fl">영업 종료</label><input class="inp" type="time" data-f="st_close" value="${esc(fv('st_close',st.close||'22:00'))}"></div>
 <div><label class="fl">예약 단위(분)</label><select class="inp" data-f="st_slot">${[30,50,60,90].map(x=>`<option ${+fv('st_slot',st.slotMin||60)===x?'selected':''}>${x}</option>`).join('')}</select></div><div><label class="fl">변경·취소 마감(시간 전)</label><input class="inp" type="number" inputmode="numeric" data-f="st_cancel" value="${esc(fv('st_cancel',st.cancelHours??6))}"></div></div>
 <div><label class="fl">정기 휴무 요일</label><div class="daychk">${DOW.map((x,i)=>`<label><input type="checkbox" data-f="st_cd${i}" ${fv('st_cd'+i,(st.closedDays||[]).includes(i))?'checked':''}><span>${x}</span></label>`).join('')}</div></div>
 <label class="row sm"><input type="checkbox" data-f="st_mbook" ${fv('st_mbook',st.memberBook===true)?'checked':''}> 회원이 앱에서 직접 예약(PT 수업·상담) 가능 <span class="xs muted">(끄면 관리자만 예약)</span></label>
 <label class="row sm"><input type="checkbox" data-f="st_auto" ${fv('st_auto',st.autoBlock!==false)?'checked':''}> 회차를 모두 쓰거나 종료일이 지난 회원은 자동으로 로그인 차단</label><button class="btn pri full" data-a="stSave">예약 설정 저장</button></div>
 <div class="card"><h3>📅 캘린더 연동 주소</h3>${icsBox(st.icsToken)}<button class="btn sm ghost" data-a="icsReset">주소 새로 만들기 (기존 주소 무효)</button></div>
 <div class="card"><h3>👤 관리자 계정</h3><div><label class="fl">아이디</label><input class="inp" data-f="ac_id" value="${esc(fv('ac_id',a.loginId))}" autocapitalize="off"></div><div><label class="fl">새 비밀번호 (바꿀 때만)</label><input class="inp" type="password" data-f="ac_pw1" value="${esc(fv('ac_pw1'))}"></div><div><label class="fl">새 비밀번호 확인</label><input class="inp" type="password" data-f="ac_pw2" value="${esc(fv('ac_pw2'))}"></div><div><label class="fl">현재 비밀번호 *</label><input class="inp" type="password" data-f="ac_pw0" value="${esc(fv('ac_pw0'))}"></div><button class="btn full" data-a="chgAcct">계정 정보 변경</button></div>
 <div class="card"><div class="row sb"><div><h3>👀 회원 화면으로 보기</h3><p class="xs muted">회원이 보는 화면 그대로 확인할 수 있어요. (미리보기라 저장은 안 돼요)</p></div><button class="btn soft" data-a="viewAs">전환</button></div></div>
 <div class="card"><div class="row sb"><h3>🎨 화면 모드</h3><button class="btn soft" data-a="theme">${S.theme==='dark'?'☀️ 라이트 모드':'🌙 다크 모드'}</button></div></div>
 <div class="card"><h3>✨ AI 기능</h3><p class="sm ${S.ai?'ok':'warn'} b">${S.ai?'AI 연결됨 — 루틴·식단·인바디·사진 분석 사용 가능':'AI 키가 아직 연결되지 않았어요'}</p>${S.ai?'':'<p class="xs muted">Supabase 대시보드 → Edge Functions → Secrets에 ANTHROPIC_API_KEY를 추가하면 AI 기능이 켜져요.</p>'}</div>
 <div class="card"><h3>로고</h3><div class="row">${LOGO(60)}<span class="word" style="font-size:34px">Core</span></div><p class="xs muted">Core = 몸의 중심(코어) + 우리 센터의 중심. 'C' 모양의 원판 안에 중심점을 담았어요.</p></div>
 <button class="btn ghost full" data-a="logout">${ic('out',16)} 로그아웃</button>`}
// ---- 아이폰 알림 (웹 푸시) ----
const NCATS=[['video','🎬 회원 영상 (업로드·답글)'],['book','📅 예약'],['cancel','✖️ 예약 취소'],['change','🔁 예약 변경'],['rereg','👤 재등록'],['workout','🏋️ 운동 기록·루틴'],['meal','🍽️ 식단 사진·기록'],['inbody','📊 인바디 업로드'],['login','🔐 다른 기기 로그인']];
const pushSupported=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
async function pushState(){const o={sup:pushSupported(),perm:'Notification' in window?Notification.permission:'unsupported',on:false};try{if(o.sup){const r=await navigator.serviceWorker.getRegistration();const s=r&&await r.pushManager.getSubscription();o.on=!!s}const c=await api('GET','/api/push/count');o.n=c.n}catch(e){}S.push=o;schedule()}
function pushCard(){if(!S.push){pushState();}const p=S.push||{};const st=S.settings.notify||{};
 const guide=isIOS()&&!isStandalone()?`<div class="note w">아이폰은 <b>홈 화면에 추가한 Core 앱</b>에서만 알림을 받을 수 있어요 (iOS 16.4 이상).<br>① 사파리 아래 <b>공유</b> 버튼 → <b>홈 화면에 추가</b><br>② 홈 화면의 <b>Core</b> 아이콘으로 열고 로그인<br>③ 설정에서 다시 이 버튼을 눌러주세요</div>`:!p.sup?`<div class="note w">이 브라우저는 알림을 지원하지 않아요. 아이폰은 홈 화면에 추가한 Core 앱에서 켜주세요.</div>`:'';
 return `<div class="card"><h3>🔔 내 휴대폰으로 회원 소식 알림</h3><p class="xs muted">회원이 예약·취소·변경하거나 운동 기록·식단 사진·영상을 올리면 바로 알려드려요.</p>
 ${guide}
 ${p.sup&&(!isIOS()||isStandalone())?(p.on?`<div class="row sb"><span class="sm ok b">✅ 이 기기에서 알림 켜짐</span><button class="btn sm ghost" data-a="pushOff">끄기</button></div><button class="btn soft full" data-a="pushTest" ${dis('ptest')}>${bz('ptest','테스트 알림 보내기')}</button>`
  :p.perm==='denied'?`<div class="note w">알림이 차단돼 있어요. 아이폰 <b>설정 → 알림 → Core</b>에서 알림 허용을 켠 뒤 다시 눌러주세요.</div><button class="btn grad full" data-a="pushOn" ${dis('pon')}>${bz('pon','이 기기에서 알림 켜기')}</button>`
  :`<button class="btn grad lg full" data-a="pushOn" ${dis('pon')}>${bz('pon','🔔 이 기기에서 알림 켜기')}</button>`):''}
 ${p.n?`<p class="xs muted">알림 받는 기기 ${p.n}대</p>`:''}
 <div class="sec"><h4>받을 알림</h4><div class="list">${NCATS.map(([k,l])=>`<label class="li" style="cursor:pointer"><span class="grow sm">${l}</span><input type="checkbox" data-a="pushCat" data-k="${k}" ${st[k]!==false?'checked':''}></label>`).join('')}</div></div></div>`}
const b64uToU8=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
A.pushOn=()=>busy('pon',async()=>{if(!pushSupported())throw new Error('이 브라우저는 알림을 지원하지 않아요.');
 const perm=await Notification.requestPermission();if(perm!=='granted'){await pushState();throw new Error('알림 허용이 필요해요. 설정 → 알림 → Core에서 허용해주세요.')}
 const reg=await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;const {key}=await api('GET','/api/push/key');
 let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64uToU8(key)});
 await api('POST','/api/push/sub',{sub:sub.toJSON(),ua:navigator.userAgent});await pushState();toast('알림을 켰어요! 테스트 알림을 보내볼까요?')});
A.pushOff=async()=>{try{const r=await navigator.serviceWorker.getRegistration();const s=r&&await r.pushManager.getSubscription();if(s){await api('POST','/api/push/unsub',{endpoint:s.endpoint});await s.unsubscribe()}}catch(e){}await pushState();toast('이 기기 알림을 껐어요')};
A.pushTest=()=>busy('ptest',async()=>{const r=await api('POST','/api/push/test');toast(`테스트 알림을 보냈어요 (${r.n}대)`)});
A.pushCat=async({k},el)=>{const cur={...(S.settings.notify||{})};cur[k]=el.checked;try{await act('admin/settings',{notify:cur});toast(el.checked?'알림을 켰어요':'이 알림은 받지 않아요')}catch(e){el.checked=!el.checked;throw e}};
A.codeSave=async({k})=>{const v=(S.f['cd_'+k]||'').trim();if(v.length<4)return toast('코드는 4자 이상으로 해주세요');await act('admin/codes',{[k==='m'?'member':'admin']:v});delete S.f['cd_'+k];toast(`${k==='m'?'회원':'관리자'} 전용코드를 '${v}'(으)로 바꿨어요`)};
A.stSave=async()=>{const st=S.settings;await act('admin/settings',{open:fv('st_open',st.open||'06:00'),close:fv('st_close',st.close||'22:00'),slotMin:+fv('st_slot',st.slotMin||60),cancelHours:+fv('st_cancel',st.cancelHours??6),closedDays:DOW.map((_,i)=>i).filter(i=>fv('st_cd'+i,(st.closedDays||[]).includes(i))),autoBlock:!!fv('st_auto',st.autoBlock!==false),memberBook:!!fv('st_mbook',st.memberBook===true)});clearF('st_');toast('예약 설정을 저장했어요')};
A.icsReset=async()=>{if(!await ask('캘린더 주소를 새로 만들까요?','기존에 구독한 캘린더는 더 이상 갱신되지 않아요.','새로 만들기'))return;await act('admin/settings',{resetIcs:true})};

// ================= 시작 =================
async function boot(){applyTheme();S.boot=true;render();try{const st=await api('GET','/api/status');S.needSetup=st.setup;S.ai=st.ai;if(!st.setup)await loadMe().catch(()=>{})}catch(e){S.loginMsg=e.message}S.boot=false;render();hideSplash();
 setInterval(()=>{if(S.user&&document.visibilityState==='visible')sync().catch(()=>{})},20000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&S.user)sync().catch(()=>{})});
 const s=ls.get('core_ses');if(s&&S.user&&s.date===today()&&s.mid===S.user.id){S.ses=s;openModal(()=>sesView(),true)}}
boot();
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const f=e.target.dataset&&e.target.dataset.f;if(f==='yt_q'){e.preventDefault();e.target.blur();A.ytSearch()}else if(f==='yt_in'){e.preventDefault();e.target.blur();A.ytInSearch()}});
// ---- 주간 일정 한 번에 예약 (관리자) ----
const monOf=s=>{const d=parseD(s);return addDays(s,-((d.getDay()+6)%7))};
A.wkOpen=({mem})=>{S.wk={mem:mem||'',start:addDays(monOf(today()),7),sel:[],type:'lesson'};openModal(wkModal)};
function wkModal(){const W=S.wk;const ms=members().filter(m=>mstate(m)==='active').sort((a,b)=>a.name.localeCompare(b.name));const m=W.mem&&S.members[W.mem];
 const days=[...Array(7)].map((_,i)=>addDays(W.start,i));const now=new Date();
 const fut=m?S.bookings.filter(b=>b.memberId===m.id&&b.status==='booked'&&b.type==='lesson'&&slotDT(b.date,b.time)>now).length:0;const left=m?remaining(m)-fut:0;
 const lessons=W.type==='lesson'?W.sel.length:0;
 const prev=m?S.bookings.filter(b=>b.memberId===m.id&&b.date>=addDays(W.start,-7)&&b.date<W.start&&b.status!=='noshow'):[];
 return `${mh('주간 일정 한 번에 예약')}
 <div><label class="fl">회원</label><select class="inp" data-f="wk_mem" onchange="A.wkMem({v:this.value})"><option value="">회원 선택</option>${ms.map(x=>`<option value="${x.id}" ${W.mem===x.id?'selected':''}>${esc(x.name)} (잔여 ${remaining(x)}회)</option>`).join('')}</select></div>
 <div class="row sb nw"><button class="ib" data-a="wkWeek" data-v="-7">${ic('left',18)}</button><b>${fmtD(days[0]).replace(/ \(.\)/,'')} ~ ${fmtD(days[6]).replace(/ \(.\)/,'')}</b><button class="ib" data-a="wkWeek" data-v="7">${ic('right',18)}</button></div>
 <div class="seg"><button class="${W.type==='lesson'?'on':''}" data-a="wkType" data-v="lesson">PT 수업</button><button class="${W.type==='consult'?'on':''}" data-a="wkType" data-v="consult">PT 상담</button></div>
 ${m&&prev.length?`<button class="btn soft full" data-a="wkCopy">${ic('refresh',15)} 지난주와 같은 요일·시간으로 (${prev.map(b=>'일월화수목금토'[parseD(b.date).getDay()]+' '+b.time).join(', ')})</button>`:''}
 ${m?'':'<p class="sm muted">회원을 먼저 선택해주세요.</p>'}
 <div class="col wkdays" style="gap:10px;${m?'':'opacity:.4;pointer-events:none'}">${days.map(dt=>{const closed=dayClosed(dt);const sl=slotsFor();
  return `<div><div class="xs b" style="margin-bottom:5px">${fmtD(dt)}${closed?' <span style="color:var(--hot)">휴무</span>':''}</div>${closed?'':`<div class="wkts">${sl.map(t=>{const id=sid(dt,t);const b=S.bookingMap[id];const k=dt+'|'+t;const on=W.sel.includes(k);const mine=b&&b.memberId===W.mem;const dis=(!!b&&b.status!=='cancel')||S.blocks[id]||slotDT(dt,t)<now;
   return `<button class="wkt ${on?'on':''} ${mine?'mine':''}" ${dis?'disabled':''} data-a="wkTog" data-k="${k}" title="${b?esc(nm(b.memberId)):''}">${t}${mine?' ✓':b?'<small>'+esc(nm(b.memberId)).slice(0,3)+'</small>':''}</button>`}).join('')}</div>`}</div>`}).join('')}</div>
 ${m?`<p class="xs muted">✓ 표시는 이미 잡힌 이 회원 예약, 회색은 다른 회원 예약이나 막힌 시간이에요. 남은 예약 가능 수업: <b>${left}회</b>${lessons>left?` <span style="color:var(--hot)">· 선택한 수업이 잔여보다 많아요</span>`:''}</p>`:''}
 <button class="btn grad full wksave" data-a="wkSave" ${!m||!W.sel.length?'disabled':''} ${dis('wks')}>${bz('wks',`${W.sel.length?W.sel.length+'건 ':''}예약하기`,'예약하는 중…')}</button>`}
A.wkMem=({v})=>{S.wk.mem=v;S.wk.sel=[];renderModal()};
A.wkWeek=({v})=>{S.wk.start=addDays(S.wk.start,+v);S.wk.sel=[];renderModal()};
A.wkType=({v})=>{S.wk.type=v;renderModal()};
A.wkTog=({k})=>{const s=S.wk.sel;S.wk.sel=s.includes(k)?s.filter(x=>x!==k):[...s,k].sort();renderModal()};
A.wkCopy=()=>{const W=S.wk;const now=new Date();const prev=S.bookings.filter(b=>b.memberId===W.mem&&b.date>=addDays(W.start,-7)&&b.date<W.start&&b.status!=='noshow');const add=[];
 for(const b of prev){const dt=addDays(b.date,7);const id=sid(dt,b.time);if(!S.bookingMap[id]&&!S.blocks[id]&&!dayClosed(dt)&&slotDT(dt,b.time)>now)add.push(dt+'|'+b.time)}
 S.wk.sel=[...new Set([...W.sel,...add])].sort();if(add.length<prev.length)toast(`${prev.length-add.length}건은 이미 찼거나 막힌 시간이라 빼고 골랐어요`);renderModal()};
A.wkSave=()=>busy('wks',async()=>{const W=S.wk;const ok=[],bad=[];
 for(const k of W.sel){const [date,time]=k.split('|');try{await api('POST','/api/book',{memberId:W.mem,date,time,type:W.type});ok.push(k)}catch(e){bad.push(`${fmtD(date)} ${time}: ${e.message}`)}}
 await sync();render();S.wk.sel=W.sel.filter(k=>!ok.includes(k));
 if(!bad.length){closeModal();toast(`${nm(W.mem)}님 ${ok.length}건 예약했어요`)}else{renderModal();await ask(`${ok.length}건 예약, ${bad.length}건 실패`,bad.join('\n'),'확인')}});
// ---- 캘린더 자동 예약 (관리자) ----
const calS=()=>C('calsync').get('main')||{};
function calCard(){const c=calS();const on=c.connected;const ago2=c.at?ago(c.at):'';
 return `<div class="card col" id="calcard"><div class="row sb"><h3>📅 캘린더로 자동 예약</h3>${on?`<span class="chip ${c.ok===false?'r':'g'} xs">${c.ok===false?'확인 필요':'연결됨'}</span>`:''}</div>
 <p class="sm muted">평소 쓰는 캘린더에 <b>"PT 홍길동"</b>, <b>"그룹 PT 김명숙/김은서"</b>처럼 적으면 몇 분 안에 그 회원 예약이 자동으로 잡혀요. 앱에 등록되지 않은 이름은 넣지 않아요.</p>
 ${on?`<div class="sm">연결된 캘린더: <b>${esc(c.hint||'')}</b>${ago2?` · 마지막 확인 ${ago2}`:''}</div>
  ${c.ok===false?`<div class="err">${esc(c.err||'')}</div>`:c.at?`<div class="xs muted">다가오는 PT 일정 ${c.events||0}개 · 새로 예약 ${c.added||0} · 시간 변경 ${c.moved||0} · 앱 미등록 이름 ${c.skipped||0}개 건너뜀</div>`:''}
  ${(c.removed||[]).length?`<div class="note w"><b>캘린더에서 지워진 일정이 있어요</b><br>예약은 그대로 두었어요. 취소할지 정해주세요.</div>${c.removed.map(r=>`<div class="bk"><div class="t num">${r.date.slice(5).replace('-','/')}<br>${r.time}</div><div class="grow sm b">${esc(r.name)}</div><button class="btn sm ghost dng" data-a="calCancel" data-h="${r.hid}" ${dis('cc'+r.hid)}>예약 취소</button><button class="btn sm soft" data-a="calKeep" data-h="${r.hid}">유지</button></div>`).join('')}`:''}
  ${(c.issues||[]).length?`<details><summary class="sm b" style="color:var(--hot)">확인이 필요한 일정 ${c.issues.length}개</summary>${c.issues.map(i=>`<div class="sm" style="margin-top:6px">• ${i.date.slice(5).replace('-','/')} ${i.time} "${esc(i.title)}" — ${esc(i.msg)}</div>`).join('')}</details>`:''}
  <div class="row nw"><button class="btn pri" style="flex:1" data-a="calRun" ${dis('calr')}>${bz('calr',ic('refresh',15)+' 지금 확인','확인 중…')}</button><button class="btn ghost" data-a="calEdit">링크 변경</button><button class="btn ghost dng" data-a="calOff">끊기</button></div>`:''}
 ${!on||S.f.cal_edit?`<input class="inp" placeholder="webcal://p00-caldav.icloud.com/published/…" data-f="cal_url" value="${esc(fv('cal_url'))}" autocapitalize="off" autocorrect="off"><button class="btn grad full" data-a="calSave" ${dis('cals')}>${bz('cals','연결하고 바로 확인','연결 중…')}</button>
  <details ${on?'':'open'}><summary class="sm b">공개 링크 복사하는 법 (iCloud '중요일정')</summary><div class="sm" style="line-height:1.7;margin-top:6px">① 아이폰 기본 <b>캘린더</b> 앱 실행<br>② 아래쪽 <b>캘린더</b> 버튼 → <b>중요일정</b> 옆 <b>ⓘ</b><br>③ 맨 아래 <b>공개 캘린더</b> 켜기<br>④ 나타난 <b>링크 공유…</b> → <b>복사</b><br>⑤ 여기 칸에 붙여넣고 '연결하고 바로 확인'<br><span class="xs muted">링크를 아는 사람은 이 캘린더 일정을 볼 수 있으니 다른 곳에 공유하지 마세요.</span></div></details>`:''}
 </div>`}
A.calEdit=()=>{S.f.cal_edit=1;render()};
A.calSave=()=>busy('cals',async()=>{const u=(S.f.cal_url||'').trim();if(!u)return toast('캘린더 공개 링크를 붙여넣어 주세요');try{const r=await act('admin/cal',{url:u});delete S.f.cal_url;delete S.f.cal_edit;toast(`연결했어요 · 새 예약 ${r.added||0}건`)}catch(e){await sync();render();toast(e.message)}});
A.calRun=()=>busy('calr',async()=>{try{const r=await act('admin/cal',{});toast(r.added||r.moved?`새 예약 ${r.added}건 · 변경 ${r.moved}건`:'새로 바뀐 일정이 없어요')}catch(e){await sync();render();toast(e.message)}});
A.calOff=async()=>{if(!await ask('캘린더 연결을 끊을까요?','이미 잡힌 예약은 그대로 남아요.','끊기',true))return;await act('admin/cal',{off:true});toast('연결을 끊었어요')};
A.calKeep=async({h})=>{await act('admin/cal',{keep:h});toast('예약을 유지했어요')};
A.calCancel=({h})=>busy('cc'+h,async()=>{await act('admin/cal',{cancel:h});toast('예약을 취소했어요')});
A.goCal=()=>{S.tab='settings';render();setTimeout(()=>document.getElementById('calcard')?.scrollIntoView({behavior:'smooth'}),80)};

// ---- 시작 로고 화면 ----
function hideSplash(){const el=document.getElementById('splash');if(!el||el.dataset.h)return;el.dataset.h=1;const wait=Math.max(0,380-(Date.now()-(window.__t0||0)));setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),260)},wait)}
setTimeout(hideSplash,7000);

function srcBox(D){const sr=D.source||{};if(sr.fileId)return `<a class="btn full" href="${fileUrl(sr.fileId)}" target="_blank" rel="noopener">${ic('file',16)} 원본 파일 보기 (${esc(sr.name||'')})</a>`;if(sr.text)return `<details class="card"><summary class="sm b">${ic('file',14)} 원본 문서 내용 보기 (${esc(sr.name||'')})</summary><div class="sm" style="white-space:pre-wrap;margin-top:8px">${esc(sr.text)}</div></details>`;return ''}

A.mfTog=({k})=>{S.mfOpen={...(S.mfOpen||{}),[k]:!(S.mfOpen||{})[k]};render()};

// ---------- 앱 설치 안내 ----------
const isApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const UA=navigator.userAgent;
const DEV={ios:/iphone|ipad|ipod/i.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),kakao:/KAKAOTALK/i.test(UA),inapp:/KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line\/|DaumApps|everytimeApp/i.test(UA),samsung:/SamsungBrowser/i.test(UA),crios:/CriOS|FxiOS|EdgiOS|Whale/i.test(UA)};
let instEvt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEvt=e;if(S.modal&&S.modal===vInstall)renderModal()});
window.addEventListener('appinstalled',()=>{ls.set('core_inst',1);instEvt=null;if(S.modal===vInstall)closeModal();toast('Core 앱이 설치됐어요! 홈 화면에서 열어주세요')});
try{if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
const iStep=(n,html)=>`<div class="istep"><span class="in">${n}</span><div>${html}</div></div>`;
const SHARE_I=`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>`;
function vInstall(){
 let body;
 if(DEV.inapp){
  const ext=DEV.kakao?`kakaotalk://web/openExternal?url=${encodeURIComponent(location.href)}`:null;
  body=`<div class="note">지금은 ${DEV.kakao?'카카오톡':'앱 안의'} 브라우저로 열려 있어서 바로 설치할 수 없어요. 먼저 <b>${DEV.ios?'Safari':'인터넷 브라우저'}</b>로 열어 주세요.</div>
  ${ext?`<a class="btn blk" href="${ext}">🌐 ${DEV.ios?'Safari':'브라우저'}로 열기</a>`:''}
  ${iStep(1,`오른쪽 ${DEV.kakao?(DEV.ios?'아래 <b>공유(↗) 또는 ⋯</b>':'위 <b>⋮</b>'):'위·아래 <b>⋯ 메뉴</b>'} 누르기`)}
  ${iStep(2,`<b>${DEV.ios?'Safari로 열기':'다른 브라우저로 열기'}</b> 선택`)}
  ${iStep(3,'열린 화면에서 이 안내가 다시 뜨면 그대로 따라 하기')}`;
 }else if(DEV.ios){
  body=`${DEV.crios?`<div class="note">Safari에서 여는 게 가장 확실해요. 지금 브라우저에서도 공유 버튼이 있으면 같은 방법으로 돼요.</div>`:''}
  ${iStep(1,`화면 아래(또는 주소창 옆) <b>공유 버튼 ${SHARE_I}</b> 누르기`)}
  ${iStep(2,`메뉴를 아래로 내려 <b>‘홈 화면에 추가’</b> 누르기`)}
  ${iStep(3,`오른쪽 위 <b>‘추가’</b> 누르기 → 홈 화면에 <b>Core</b> 아이콘 완성!`)}`;
 }else{
  body=`${instEvt?`<button class="btn blk" data-a="instNow">📲 지금 바로 설치하기</button><p class="xs muted" style="text-align:center">버튼이 안 되면 아래 방법으로 해 주세요.</p>`:''}
  ${DEV.samsung?`${iStep(1,`주소창의 <b>설치 아이콘(⬇)</b>이 보이면 누르기<br><span class="xs muted">없으면 아래 <b>≡ 메뉴</b> → <b>‘현재 페이지 추가’</b> → <b>‘홈 화면’</b></span>`)}${iStep(2,`<b>‘추가’</b> 또는 <b>‘설치’</b> 누르기`)}`
  :`${iStep(1,`크롬 오른쪽 위 <b>⋮</b> 누르기`)}${iStep(2,`<b>‘앱 설치’</b> 또는 <b>‘홈 화면에 추가’</b> → <b>‘설치’</b> 누르기`)}`}
  ${iStep(3,`홈 화면(앱 목록)에 생긴 <b>Core</b> 아이콘으로 열기`)}`;
 }
 return `<div class="row"><div class="grow"><h2 style="margin:0">📲 Core 앱 설치하기</h2><p class="sm muted" style="margin:4px 0 0">${DEV.ios?'아이폰':'갤럭시·안드로이드'} 기준 · 1분이면 돼요</p></div><button class="x" data-a="instLater">×</button></div>
 <div class="card flat iapp">${LOGO(52)}<div><b>홈 화면에 Core 아이콘</b><div class="xs muted">주소창 없이 전체 화면 · 다음부터 링크 없이 바로 열기</div></div></div>
 ${body}
 <p class="xs muted">※ 설치한 앱에서 처음 한 번은 다시 로그인해 주세요.</p>
 <div class="row" style="gap:8px"><button class="btn soft grow" data-a="instLater">나중에</button><button class="btn ghost grow" data-a="instDone">이미 설치했어요</button></div>`;
}
A.instOpen=()=>openModal(vInstall);
A.instNow=async()=>{if(!instEvt)return;const e=instEvt;e.prompt();const r=await e.userChoice.catch(()=>({}));instEvt=null;if(r&&r.outcome==='accepted'){ls.set('core_inst',1);closeModal()}else renderModal()};
A.instLater=()=>{ls.set('core_inst_later',Date.now());closeModal()};
A.instDone=()=>{ls.set('core_inst',1);closeModal()};
(function instAuto(){if(isApp()||ls.get('core_inst'))return;if(S.boot||S.modal||($('#dlg')&&$('#dlg').children.length))return setTimeout(instAuto,1500);if(Date.now()-(+ls.get('core_inst_later')||0)<3*864e5)return;setTimeout(()=>{if(!S.modal&&!isApp())openModal(vInstall)},1200)})();


// ---------- 회원: 트레이너 코멘트 알림 · 새 코멘트 표시 ----------
function mPushCard(){if(!S.push)pushState();const p=S.push||{};
 const guide=isIOS()&&!isStandalone()?`<div class="note w">아이폰은 <b>홈 화면에 설치한 Core 앱</b>에서만 알림을 받을 수 있어요.<br><button class="btn sm soft" data-a="instOpen" style="margin-top:6px">📲 앱 설치 방법 보기</button></div>`:!p.sup?`<div class="note w">이 브라우저는 알림을 지원하지 않아요. 홈 화면에 설치한 Core 앱에서 켜주세요.</div>`:'';
 return `<div class="card"><h3>🔔 트레이너 코멘트 알림</h3><p class="xs muted">트레이너가 식단이나 운동 영상에 코멘트를 남기면 휴대폰으로 바로 알려드려요.</p>${guide}
 ${p.sup&&(!isIOS()||isStandalone())?(p.on?`<div class="row sb"><span class="sm ok b">✅ 이 휴대폰에서 알림 켜짐</span><button class="btn sm ghost" data-a="pushOff">끄기</button></div><button class="btn soft full" data-a="pushTest" ${dis('ptest')}>${bz('ptest','테스트 알림 받아보기')}</button>`
  :p.perm==='denied'?`<div class="note w">알림이 차단돼 있어요. 휴대폰 <b>설정 → 알림 → Core</b>(갤럭시는 <b>설정 → 애플리케이션 → Core → 알림</b>)에서 허용한 뒤 다시 눌러주세요.</div><button class="btn grad full" data-a="pushOn" ${dis('pon')}>${bz('pon','알림 켜기')}</button>`
  :`<button class="btn grad lg full" data-a="pushOn" ${dis('pon')}>${bz('pon','🔔 코멘트 알림 켜기')}</button>`):''}</div>`}
function mPushPrompt(){if(S.viewAs)return'';if(!S.push){pushState();return''}const p=S.push;if(!p.sup||p.on||p.perm==='denied'||(isIOS()&&!isStandalone())||ls.get('core_mpush_x'))return'';
 return `<div class="card tint1"><div class="row nw"><div class="grow"><b>🔔 코멘트 알림 받기</b><div class="xs muted">트레이너가 식단·영상에 코멘트하면 바로 알려드려요.</div></div><button class="btn sm grad" data-a="pushOn" ${dis('pon')}>${bz('pon','켜기')}</button><button class="x" data-a="mPushX">×</button></div></div>`}
A.mPushX=()=>{ls.set('core_mpush_x',1);render()};
const SEENK=mid=>'core_seen_'+mid;
function seenMap(mid){let m=ls.get(SEENK(mid));if(!m||typeof m!=='object'){m={_base:Date.now()-7*864e5};ls.set(SEENK(mid),m)}return m}
function markSeen(mid,key,at){const m=seenMap(mid);if((m[key]||0)>=at)return;m[key]=at;ls.set(SEENK(mid),m)}
function newCmts(mid){const m=seenMap(mid);const base=m._base||0;const out=[];
 for(const ml of Object.values(md(mid).meals||{}))for(const [k,l] of SLOTS){const rv=(ml.review||{})[k];if(!rv||!(rv.comment||rv.ok)||!rv.at)continue;if(rv.at>base&&rv.at>(m['m_'+ml.date+'_'+k]||0))out.push({t:'meal',d:ml.date,k,at:rv.at,txt:rv.comment?`${l}: “${rv.comment}”`:`${l}에 👍를 받았어요`})}
 for(const v of S.formvids.filter(v=>v.memberId===mid)){const c=(v.comments||[]).filter(c=>c.by==='admin').pop();if(c&&c.at>base&&c.at>(m['v_'+v.id]||0))out.push({t:'vid',id:v.id,at:c.at,txt:`영상 “${v.title||'운동 영상'}”: ${c.text}`})}
 return out.sort((a,b)=>b.at-a.at)}
function cmtBadge(){const m=me();if(!m||admin()&&!S.viewAs)return'';const td=new Date().toDateString();const l=newCmts(m.id).filter(x=>new Date(x.at).toDateString()===td);if(!l.length)return'';
 return `<div class="card cmtnew"><div class="row sb"><h3>💬 새 코멘트 <span class="cnt">${l.length}</span></h3><button class="btn sm ghost" data-a="cmtAll">모두 읽음</button></div><div class="list">${l.slice(0,4).map(x=>`<div class="li tap" data-a="cmtGo" data-t="${x.t}" data-d="${x.d||''}" data-k="${x.k||''}" data-id="${x.id||''}" data-at="${x.at}"><span class="grow sm">${x.t==='meal'?`<b>${fmtD(x.d)}</b> `:''}${esc(x.txt).slice(0,90)}</span>${ic('right',16)}</div>`).join('')}</div>${l.length>4?`<p class="xs muted">외 ${l.length-4}개</p>`:''}</div>`}
A.cmtGo=d=>{const mid=me().id;if(d.t==='meal'){markSeen(mid,'m_'+d.d+'_'+d.k,+d.at);S.dietDate=d.d;S.sub.diet='today';A.go({t:'diet'})}else{markSeen(mid,'v_'+d.id,+d.at);S.sub.video='mine';A.go({t:'video'})}};
A.cmtAll=()=>{const mid=me().id;for(const x of newCmts(mid))markSeen(mid,x.t==='meal'?'m_'+x.d+'_'+x.k:'v_'+x.id,x.at);render()};

// ---------- 스트레칭 · 폼롤러 앨범 ----------
const albSrc=n=>'album/'+n+'.webp?v='+(window.CORE_V||'');
const QIP={cal:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',dumb:'M3 10v4M6 8v8M18 8v8M21 10v4M6 12h12',bowl:'M3 11h18a9 9 0 0 1-18 0zM8 7c0-1 1-2 1-3M12 7c0-1 1-2 1-3',chart:'M4 20V10M10 20V4M16 20v-7M22 20H2',book:'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5',flex:'M7 20l3-7 4 2 3 5M10 13l-2-4 5-1 3 3M11 4.5a1.5 1.5 0 1 0 0 .1',roll:'M3 9h14a3 3 0 0 1 0 6H3a3 3 0 0 1 0-6zM17 9a3 3 0 0 1 0 6',play:'M4 5h16v14H4zM10 9l5 3-5 3z',users:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 3a4 4 0 0 1 0 8M22 21a6 6 0 0 0-4-5.6',bell:'M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 21a2 2 0 0 0 4 0',plus:'M12 5v14M5 12h14',gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1'};
const QI=k=>`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${QIP[k]}"/></svg>`;
const QMENU=[['예약','cal','#E8EEFF','#2F6BFF','book'],['운동 기록','dumb','#FFF1E8','#E8590C','work','routine'],['식단','bowl','#E7F8F1','#0E9F6E','diet'],['인바디','chart','#F1EBFF','#7C3AED','me','info'],['운동 사전','book','#E6F6FB','#0284C7','work','lib'],['스트레칭','flex','#FFF6DB','#B7791F','video','a_stretch'],['폼롤러','roll','#FDECF3','#DB2777','video','a_foam'],['영상','play','#EEF1F5','#4B5563','video','exercise']];
const AMENU=[['예약','cal','#E8EEFF','#2F6BFF','go','book'],['회원','users','#F1EBFF','#7C3AED','go','members'],['회원 등록','plus','#FFF1E8','#E8590C','memNew'],['내 운동·식단','dumb','#E7F8F1','#0E7A55','mySelf'],['회원 영상','play','#FDECF3','#DB2777','go','content','fv'],['운동 사전','book','#E6F6FB','#0284C7','go','content','lib'],['스트레칭','flex','#FFF6DB','#B7791F','go','content','stretch'],['공지','bell','#E7F8F1','#0E9F6E','go','content','notice'],['설정','gear','#EEF1F5','#4B5563','go','settings']];
function albCol(a){const k=a.id.slice(0,2);return k==='fr'?['폼롤러','#2F6BFF','#E8EEFF','#2F6BFF']:k==='bd'||k==='sb'?['밴드','#B45309','#FFF3DB','#F59E0B']:['스트레칭','#0E7A55','#E7F8F1','#10B981']}
function albTag(a){const [l,fg,bg]=albCol(a);return `<span class="atag" style="color:${fg};background:${bg}">${l}</span>`}
const albBd=a=>`--bc:${albCol(a)[3]}`;
function albumSec(tab){const ck='alb_'+tab;const chs=ALB_CH.filter(([k])=>ALBUMS.some(a=>a.tab===tab&&a.ch===k));const CH=chs.length?chs:ALB_CH;const ch=CH.some(x=>x[0]===S.sub[ck])?S.sub[ck]:(CH.find(x=>x[0]==='lower')||CH[0])[0];const l=ALBUMS.filter(a=>a.tab===tab&&a.ch===ch);
 return `<div class="pills">${CH.map(([k,n])=>`<button class="pill ${ch===k?'on':''}" data-a="sub" data-k="${ck}" data-v="${k}">${n}</button>`).join('')}</div>
 ${l.length?l.map(a=>`<button class="card alb2" style="${albBd(a)}" data-a="albOpen" data-id="${a.id}"><div class="aimg"><img src="${albSrc(a.imgs[0])}" alt="" loading="lazy"><span class="acnt">${a.imgs.length}장</span></div><div class="abody">${albTag(a)}<div class="atitle">${esc(a.title)}</div><div class="sm muted">${esc(a.sub||'')}</div><div class="row sb" style="margin-top:10px"><span class="xs muted">그림 ${a.imgs.length}장</span><span class="abtn">보기</span></div></div></button>`).join('')
  :`<p class="empty">${ALB_CH.find(x=>x[0]===ch)[1]} ${tab==='foam'?'폼롤러':'스트레칭'} 자료는 준비 중이에요.</p>`}`}
A.albOpen=({id})=>{const a=ALBUMS.find(x=>x.id===id);if(!a)return;openModal(()=>`${mh(a.title)}<div class="zguide">🔍 그림을 누르면 크게 확대해서 볼 수 있어요</div><div class="albview">${a.imgs.map((n,i)=>`<img src="${albSrc(n)}" alt="${esc(a.title)} ${i+1}" loading="${i<2?'eager':'lazy'}" data-a="zoomImg" data-src="${albSrc(n)}">`).join('')}</div><button class="xfix" data-a="closeModal" aria-label="닫기">${ic('x',22)}</button>`,true)};


// ---------- 그림 확대 보기 (두 손가락 확대 · 끌어서 이동 · 두 번 눌러 확대) ----------
A.zoomImg=({src})=>openZoom(src);
function openZoom(src){closeZoom();const z=document.createElement('div');z.id='zoomer';z.setAttribute('data-noswipe','1');
 z.innerHTML=`<img alt="" draggable="false"><button class="xfix zx" aria-label="닫기">${ic('x',22)}</button><div class="zhint">👆 두 손가락으로 벌리면 확대<br>두 번 톡톡 누르면 2.5배</div>`;
 document.body.appendChild(z);const im=z.querySelector('img');im.src=src;
 let s=1,x=0,y=0,st=null,lastTap=0;
 const apply=()=>{im.style.transform=`translate(${x}px,${y}px) scale(${s})`};
 const clamp=()=>{const r=z.getBoundingClientRect(),w=im.offsetWidth*s,h=im.offsetHeight*s;const mx=Math.max(0,(w-r.width)/2),my=Math.max(0,(h-r.height)/2);x=Math.min(mx,Math.max(-mx,x));y=Math.min(my,Math.max(-my,y))};
 const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 const mid=t=>({x:(t[0].clientX+t[1].clientX)/2,y:(t[0].clientY+t[1].clientY)/2});
 z.addEventListener('touchstart',e=>{if(e.target.closest('.zx'))return;e.preventDefault();const t=e.touches;
  if(t.length===2){st={d:dist(t),s,x,y,m:mid(t)}}
  else if(t.length===1){const now=Date.now();if(now-lastTap<300){const r=z.getBoundingClientRect();if(s>1.05){s=1;x=0;y=0}else{const cx=t[0].clientX-r.left-r.width/2,cy=t[0].clientY-r.top-r.height/2;s=2.5;x=-cx*1.5;y=-cy*1.5;clamp()}im.style.transition='transform .2s';apply();setTimeout(()=>im.style.transition='',220);lastTap=0;st=null;return}lastTap=now;st={px:t[0].clientX,py:t[0].clientY,x,y}}},{passive:false});
 z.addEventListener('touchmove',e=>{e.preventDefault();if(!st)return;const t=e.touches;
  if(t.length===2&&st.d){const k=dist(t)/st.d;const ns=Math.min(5,Math.max(1,st.s*k));const r=z.getBoundingClientRect();const m=mid(t);const cx=st.m.x-r.left-r.width/2,cy=st.m.y-r.top-r.height/2;x=cx-(cx-st.x)*(ns/st.s)+(m.x-st.m.x);y=cy-(cy-st.y)*(ns/st.s)+(m.y-st.m.y);s=ns;clamp();apply()}
  else if(t.length===1&&st.px!=null&&s>1){x=st.x+t[0].clientX-st.px;y=st.y+t[0].clientY-st.py;clamp();apply()}},{passive:false});
 z.addEventListener('touchend',e=>{if(e.touches.length===0){if(s<1.02){s=1;x=0;y=0;apply()}st=null}else if(e.touches.length===1){const t=e.touches[0];st={px:t.clientX,py:t.clientY,x,y}}});
 z.addEventListener('wheel',e=>{e.preventDefault();s=Math.min(5,Math.max(1,s*(e.deltaY<0?1.15:1/1.15)));if(s===1){x=0;y=0}clamp();apply()},{passive:false});
 z.querySelector('.zx').addEventListener('click',closeZoom);
 setTimeout(()=>{const h=z.querySelector('.zhint');if(h)h.style.opacity='0'},4000)}
function closeZoom(){const z=document.getElementById('zoomer');if(z)z.remove()}
{const _b=window.coreBack;window.coreBack=function(){if(document.getElementById('zoomer')){closeZoom();return true}return _b()}}

// ---------- 관리자 본인용: 내 운동·식단 (AI 루틴·식단 분석을 직접 써보기) ----------
A.mySelf=()=>busy('myself',async()=>{let id='me_'+S.user.id;if(!S.members[id]){const r=await api('POST','/api/admin/self',{});id=r.id||id;await sync()}if(!S.members[id])throw new Error('잠시 후 다시 시도해주세요.');startView(id);setTimeout(()=>toast('내 운동·식단 공간이에요. 여기서 만든 루틴·식단은 나만 봐요'),50)});
