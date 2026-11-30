"use strict";

// Account and messaging design preview. No authentication or network transport.
const previewRoles = {client:"고객",designer:"디자이너",studio:"스튜디오"};
const previewMenus = {
  client:[["overview","대시보드"],["projects","내 프로젝트"],["requests","보낸 문의·견적"],["messages","메시지"],["orders","계약·결제"],["settings","내 정보 설정"]],
  designer:[["overview","대시보드"],["profile","프로필 관리"],["services","서비스 관리"],["portfolio","포트폴리오 관리"],["projects","프로젝트 찾기"],["requests","받은 문의·견적"],["messages","메시지"],["orders","작업·계약"],["payouts","정산"],["settings","내 정보 설정"]],
  studio:[["overview","대시보드"],["profile","기업 프로필"],["team","팀원 관리"],["services","서비스 관리"],["portfolio","포트폴리오 관리"],["projects","프로젝트 찾기"],["requests","받은 문의·견적"],["messages","통합 메시지"],["orders","작업·계약"],["payouts","정산 관리"],["settings","내 정보 설정"]]
};
const previewProfiles = {};
const previewTeams = [];
const previewUnread = new Set(["paper"]);
const previewFiles = new Set();
const previewRequests = [
  {id:"brand",person:"morning",type:"견적 요청",title:"카페 로고와 메뉴판 제작",body:"새로 여는 카페의 로고와 메뉴판을 준비하고 싶어요. 원본 파일 제공 여부와 일정을 알려주세요.",budget:"600,000원",period:"일정 협의",replies:[]},
  {id:"web",person:"field",type:"문의",title:"모바일 쇼핑몰 디자인 문의",body:"상품 탐색 화면과 상세 화면을 함께 의뢰할 수 있을까요?",budget:"협의",period:"일정 협의",replies:[{text:"네, 필요한 화면 범위를 먼저 함께 정리해볼 수 있어요.",mine:false}]}
];
function safeRole(role) { return Object.hasOwn(previewRoles,role) ? role : "client"; }
function previewNotice() { return '<p class="notice">디자인 검토용 예시예요. 실제 계정·서버와 연결되지 않으며, 수정·대화·첨부 내용은 새로고침 전까지만 유지돼요.</p>'; }
function profileFor(role) {
  if (!previewProfiles[role]) previewProfiles[role] = {name:role === "studio" ? "잇디 스튜디오" : role === "designer" ? "김디자인" : "김고객",headline:"브랜드의 이야기를 디자인합니다.",bio:"필요한 작업을 함께 살펴보고 어울리는 디자인을 제안해요.",region:"대전",career:"3",tools:"Figma, Illustrator",specialties:["0"],available:true};
  return previewProfiles[role];
}
function accountHref(key,role) {
  return key === "overview" ? "#my/"+role : key === "messages" ? "#messages" : key === "requests" ? "#requests/"+role : key === "projects" ? (role === "client" ? "#my-projects" : "#projects") : "#manage/"+key+"/"+role;
}
function accountShell(role,active,title,content) {
  role = safeRole(role);
  const profile = profileFor(role);
  view.innerHTML = heading("MY ITDI",title,"의뢰와 작업, 대화를 한곳에서 관리하세요.") + previewNotice() +
    '<nav class="role-preview" aria-label="회원 유형 미리보기"><span>회원 유형 미리보기</span>' + Object.entries(previewRoles).map(([key,label])=>'<a href="#my/'+key+'"'+(key===role?' aria-current="page"':'')+'>'+label+'</a>').join("")+'</nav>' +
    '<div class="account-layout"><aside class="account-sidebar"><div class="account-identity"><span class="account-avatar" aria-hidden="true">'+escapeHtml(profile.name.slice(0,1))+'</span><strong>'+escapeHtml(profile.name)+'</strong><small>'+previewRoles[role]+' · 예시 계정</small></div><nav aria-label="마이페이지 메뉴">'+previewMenus[role].map(([key,label])=>'<a href="'+accountHref(key,role)+'"'+(active===key?' aria-current="page"':'')+'>'+label+'</a>').join("")+'</nav></aside><div class="account-body">'+content+'</div></div>';
}
function myPage(role) {
  role=safeRole(role);
  const count=role === "client" ? draftProjects.length : previewRequests.length;
  accountShell(role,"overview","마이페이지",'<section class="account-welcome"><p class="eyebrow">'+previewRoles[role]+' WORKSPACE</p><h2>'+escapeHtml(profileFor(role).name)+'님, 반가워요.</h2><p>'+ (role === "client" ? '필요한 디자인을 의뢰하고 디자이너와 대화를 이어가세요.' : '나의 작업을 소개하고 새로운 프로젝트를 만나보세요.')+'</p>'+action(role === "client" ? "#request" : accountHref("profile",role),role === "client" ? "새 프로젝트 의뢰" : "프로필 관리")+'</section><div class="account-stats"><a href="'+accountHref(role === "client" ? "projects" : "requests",role)+'"><span>'+(role === "client"?'이 탭의 내 프로젝트':'받은 문의 예시')+'</span><strong>'+count+'</strong></a><a href="#messages"><span>새 메시지 예시</span><strong>'+previewUnread.size+'</strong></a><a href="'+accountHref("orders",role)+'"><span>수락한 견적 예시</span><strong>'+demoOrders.size+'</strong></a></div><section><div class="account-section-head"><h2>빠른 관리</h2><span>필요한 메뉴로 바로 이동하세요.</span></div><div class="account-shortcuts">'+previewMenus[role].filter(([key])=>!["overview","settings"].includes(key)).map(([key,label])=>'<a href="'+accountHref(key,role)+'"><span class="shortcut-mark" aria-hidden="true">'+({profile:"◉",messages:"✉",portfolio:"▧",requests:"▤",projects:"▦",services:"◇",orders:"▣",team:"♧",payouts:"₩"}[key]||"○")+'</span><strong>'+label+'</strong><small>'+({profile:"소개와 전문 분야를 정리해요",messages:"진행 중인 대화를 이어가요",portfolio:"대표 작업을 확인해요",requests:"문의 내용과 답변을 확인해요",projects:"프로젝트와 제안을 살펴봐요",services:"등록한 서비스를 확인해요",orders:"견적과 작업 흐름을 확인해요",team:"팀 구성을 관리해요",payouts:"정산 화면을 확인해요"}[key]||"")+'</small></a>').join("")+'</div></section>');
}
function managePage(key,role) {
  role=safeRole(role);
  const titles={profile:role==="studio"?"기업 프로필 관리":"프로필 관리",settings:"내 정보 설정",team:"팀원 관리",services:"서비스 관리",portfolio:"포트폴리오 관리",orders:role==="client"?"계약·결제":"작업·계약",payouts:"정산 관리"};
  if (!Object.hasOwn(titles,key)) return missing();
  const p=profileFor(role);
  let content="";
  if(key==="profile" || key==="settings") {
    content='<form id="profile-preview-form" class="panel form-fields"><h2>'+titles[key]+'</h2><label class="field">'+(role==="studio"?'스튜디오명':'활동명')+'<input name="name" required maxlength="40" value="'+escapeHtml(p.name)+'"></label>'+
      (key==="profile"?'<label class="field">한 줄 소개<input name="headline" maxlength="100" value="'+escapeHtml(p.headline)+'"></label><label class="field">상세 소개<textarea name="bio" rows="4" maxlength="1500">'+escapeHtml(p.bio)+'</textarea></label><fieldset class="specialty-fields"><legend>전문 분야</legend>'+categories.map(([label],i)=>'<label><input type="checkbox" name="specialties" value="'+i+'"'+(p.specialties.includes(String(i))?' checked':'')+'>'+label+'</label>').join("")+'</fieldset><div class="form-row"><label class="field">활동 지역<input name="region" maxlength="50" value="'+escapeHtml(p.region)+'"></label><label class="field">경력 (년)<input type="number" name="career" min="0" max="80" value="'+escapeHtml(p.career)+'"></label></div><label class="field">사용 도구<input name="tools" maxlength="150" value="'+escapeHtml(p.tools)+'"></label><label class="available-check"><input name="available" type="checkbox"'+(p.available?' checked':'')+'> 현재 작업 의뢰를 받을 수 있어요</label>':'<p class="section-note">계정 비밀번호나 실제 개인정보는 이 검토 화면에서 입력받지 않아요.</p>')+
      '<p id="profile-result" role="status"></p><div><button class="button primary" type="submit">예시 정보 저장</button></div></form>';
  } else if(key==="portfolio" || key==="services") {
    content='<section><div class="account-section-head"><h2>'+titles[key]+'</h2><span>기존 예시 데이터</span></div><p class="notice">아래 카드는 관리 화면 검토용이에요. 등록·수정·공개 처리는 베타 서비스 연결 후 사용할 수 있어요.</p><div class="card-grid">'+creatives.map(person=>creativeCard(person,key==="portfolio"?"portfolio":"services")).join("")+'</div></section>';
  } else if(key==="orders") {
    content='<section class="panel"><h2>'+titles[key]+'</h2><p>견적을 수락한 작업을 확인하세요.</p>'+([...demoOrders].length ? [...demoOrders].map(id=>{const person=creatives.find(item=>item.id===id);return '<div class="account-list-row"><div><strong>'+person.service+'</strong><p>'+person.name+' · 작업 대기</p></div>'+action("#order/"+id,"주문 보기","outline")+'</div>';}).join(""):'<div class="account-empty"><p>아직 수락한 예시 견적이 없어요.</p>'+action("#quote/morning","예시 견적서 보기","outline")+'</div>')+'</section>';
  } else if(key==="team") {
    content='<section class="panel"><h2>함께하는 팀원</h2><p class="section-note">실제 초대를 발송하지 않는 팀 구성 미리보기예요.</p><div class="account-list-row"><div><strong>'+escapeHtml(p.name)+'</strong><p>대표 · 관리자</p></div></div>'+previewTeams.map(name=>'<div class="account-list-row"><strong>'+escapeHtml(name)+'</strong><span>예시 팀원</span></div>').join("")+'<form id="team-preview-form" class="form-fields"><label class="field">예시 팀원 이름<input name="name" maxlength="40" required></label><div><button class="button outline" type="submit">예시 팀원 추가</button></div></form></section>';
  } else {
    content='<section class="panel"><h2>정산 내역</h2><div class="account-empty"><span class="empty-symbol" aria-hidden="true">₩</span><h3>아직 정산 내역이 없어요</h3><p>현재 초안에는 실제 결제·매출 데이터가 연결되어 있지 않아요.</p></div></section>';
  }
  accountShell(role,key,titles[key],content);
  view.querySelector("#profile-preview-form")?.addEventListener("submit",event=>{
    event.preventDefault();const f=event.currentTarget;
    if(!f.elements.name.value.trim()) { f.elements.name.setCustomValidity("활동명을 입력해주세요.");f.elements.name.reportValidity();return; }
    p.name=f.elements.name.value.trim();
    if(key==="profile"){for(const field of ["headline","bio","region","career","tools"])p[field]=f.elements[field].value.trim();p.specialties=[...f.querySelectorAll('[name="specialties"]:checked')].map(input=>input.value);p.available=f.elements.available.checked;}
    view.querySelector("#profile-result").textContent="예시 정보를 저장했어요. 새로고침 전까지 유지돼요.";
    view.querySelector(".account-identity strong").textContent=p.name;
    view.querySelector(".account-avatar").textContent=p.name.slice(0,1);
  });
  view.querySelector('#profile-preview-form [name="name"]')?.addEventListener("input",event=>event.target.setCustomValidity(""));
  view.querySelector("#team-preview-form")?.addEventListener("submit",event=>{event.preventDefault();const name=event.currentTarget.elements.name.value.trim();if(!name)return;previewTeams.push(name);managePage("team",role);announce("예시 팀원을 추가했어요.");});
}
function requestInbox(role,filter="all") {
  role=safeRole(role);
  const items=previewRequests.filter(item=>filter!=="waiting" || !item.replies.length);
  accountShell(role,"requests",role==="client"?"보낸 문의·견적":"받은 문의·견적",'<section><div class="account-section-head"><h2>문의함</h2><span>예시 문의 '+previewRequests.length+'건</span></div><nav class="trade-tabs" aria-label="문의 상태"><a href="#requests/'+role+'/all"'+(filter!=="waiting"?' aria-current="page"':'')+'>전체</a><a href="#requests/'+role+'/waiting"'+(filter==="waiting"?' aria-current="page"':'')+'>답변 대기</a></nav>'+(items.length?items.map(item=>'<article class="panel inbox-card"><div><span class="tag">'+item.type+'</span><span class="inbox-status">'+(item.replies.length?"답변 있음":"답변 대기")+'</span><h3>'+item.title+'</h3><p>'+creatives.find(p=>p.id===item.person).name+' · 예시 문의</p><p>'+item.body+'</p></div>'+action("#request-detail/"+item.id+"/"+role,"상세·답변 보기","outline")+'</article>').join(""):'<div class="empty"><h3>답변 대기 중인 문의가 없어요</h3></div>')+'</section>');
}
function requestThread(id,role) {
  role=safeRole(role);const item=previewRequests.find(r=>r.id===id);if(!item)return missing();
  accountShell(role,"requests","문의 상세",'<div class="actions">'+action("#requests/"+role,"문의함으로","outline")+action("#chat/"+item.person,"채팅으로 이어가기","outline")+'</div><section class="panel form-fields"><span class="tag">'+item.type+'</span><h2>'+item.title+'</h2><p>'+item.body+'</p><dl class="summary"><div><dt>예산</dt><dd>'+item.budget+'</dd></div><div><dt>희망 완료일</dt><dd>'+item.period+'</dd></div></dl></section><section class="panel"><h2>답변 내역</h2><ol class="inbox-replies">'+item.replies.map(reply=>'<li><strong>'+(reply.mine?"내 답변":"예시 답변")+'</strong><p>'+escapeHtml(reply.text)+'</p></li>').join("")+'</ol>'+(!item.replies.length?'<p class="section-note">아직 답변이 없어요.</p>':'')+'<form id="inbox-reply-form" class="form-fields"><label class="field">답변 작성<textarea name="message" required maxlength="1500" rows="3"></textarea></label><div><button class="button primary" type="submit">예시 답변 남기기</button></div></form></section>');
  view.querySelector("#inbox-reply-form").addEventListener("submit",event=>{event.preventDefault();const text=event.currentTarget.elements.message.value.trim();if(!text)return;item.replies.push({text,mine:true});requestThread(id,role);announce("예시 답변을 남겼어요. 실제로 전송되지는 않아요.");});
}
function uiConversation(person) {
  const messages=conversation(person);
  for(let i=0;i<messages.length;i++)if(typeof messages[i]==="string")messages[i]={text:messages[i],mine:i>0,time:new Date(),files:[]};
  return messages;
}
function chatAvatar(person) { return '<span class="chat-avatar avatar-'+person.art+'" aria-hidden="true">'+person.name.slice(0,1)+'</span>'; }
function messagesPage(id) {
  const selected=creatives.find(person=>person.id===id);
  if(id && !selected)return missing();
  if(selected)previewUnread.delete(selected.id);
  view.innerHTML=heading("MESSAGES","메시지","의뢰부터 납품까지, 필요한 이야기를 이어가세요.")+previewNotice()+
    '<div class="messenger'+(selected?' has-conversation':'')+'"><aside class="conversation-sidebar"><div class="conversation-sidebar-head"><h2>대화 목록</h2><span>'+creatives.length+'</span></div><label class="field conversation-search"><span class="visually-hidden">대화 상대 검색</span><input type="search" id="conversation-search" placeholder="이름이나 분야 검색"></label><div id="conversation-list">'+creatives.map(person=>{const messages=uiConversation(person),last=messages.at(-1);return '<a class="conversation-item" href="#chat/'+person.id+'" data-conversation="'+person.id+'"'+(selected?.id===person.id?' aria-current="page"':'')+'>'+chatAvatar(person)+'<span><strong>'+person.name+'</strong><small>'+escapeHtml(last.text || "첨부파일")+'</small></span>'+(previewUnread.has(person.id)?'<b class="unread-pill" aria-label="읽지 않은 예시 메시지 1개">1</b>':'')+'</a>';}).join("")+'</div><p id="conversation-empty" class="section-note" hidden>검색 결과가 없어요.</p></aside><section class="conversation-main">'+(selected?
    '<header class="conversation-header"><a class="mobile-conversation-back" href="#messages" aria-label="대화 목록으로">‹ 목록</a>'+chatAvatar(selected)+'<div><h2>'+selected.name+'</h2><p>예시 대화 · 실시간 연결 전</p></div><a class="text-link" href="#designer/'+selected.id+'">프로필</a></header><div class="conversation-context"><span>'+selected.service+'</span><a href="#quote/'+selected.id+'">견적서 보기</a></div><ol class="chat-log" aria-label="대화 내역" aria-live="polite"></ol><form id="chat-form" class="chat-composer"><label class="visually-hidden" for="chat-message">메시지</label><textarea id="chat-message" name="message" rows="2" maxlength="1500" placeholder="메시지를 입력해주세요"></textarea><div class="attachment-pending" id="attachment-pending"></div><p id="attachment-error" class="error" role="alert" hidden></p><div class="composer-actions"><label class="attach-control">＋ 파일 첨부<input id="chat-files" type="file" multiple accept="image/*,.pdf,.ai,.psd,.zip"></label><small>파일당 20MB · 최대 5개</small><button class="button primary" type="submit">보내기</button></div><p class="composer-note">첨부는 이 화면에서만 미리보기·다운로드되며 서버로 업로드되지 않아요.</p></form>':
    '<div class="conversation-placeholder"><span aria-hidden="true">✉</span><h2>대화를 선택해주세요</h2><p>왼쪽 목록에서 디자이너를 선택하면<br>메시지와 견적을 확인할 수 있어요.</p></div>')+'</section></div>';
  view.querySelector("#conversation-search").addEventListener("input",event=>{const query=event.target.value.trim().toLowerCase();let count=0;view.querySelectorAll("[data-conversation]").forEach(link=>{const person=creatives.find(p=>p.id===link.dataset.conversation);link.hidden=!(person.name+categoryName(person.category)).toLowerCase().includes(query);if(!link.hidden)count++;});view.querySelector("#conversation-empty").hidden=count>0;});
  if(!selected)return;
  const messages=uiConversation(selected),log=view.querySelector(".chat-log");let pending=[];
  function renderLog() {
    log.innerHTML='<li class="chat-day">예시 대화</li>'+messages.map(message=>'<li class="chat-message'+(message.mine?' mine':'')+'"><div class="chat-bubble">'+(message.text?'<p>'+escapeHtml(message.text)+'</p>':'')+(message.files||[]).map(file=>'<a class="chat-file" href="'+file.url+'" download="'+escapeHtml(file.name)+'">'+(file.type.startsWith("image/")?'<img src="'+file.url+'" alt="첨부 이미지 미리보기">':'<span aria-hidden="true">▤</span>')+'<span>'+escapeHtml(file.name)+'<small>'+number.format(Math.ceil(file.size/1024))+' KB · 다운로드</small></span></a>').join("")+'</div><small>'+new Intl.DateTimeFormat("ko-KR",{hour:"2-digit",minute:"2-digit"}).format(message.time)+(message.mine?' · 전송 미리보기':' · 예시 메시지')+'</small></li>').join("");
    log.scrollTop=log.scrollHeight;
  }
  function renderPending(){view.querySelector("#attachment-pending").innerHTML=pending.map((file,i)=>'<span>'+escapeHtml(file.name)+'<button type="button" data-remove-file="'+i+'" aria-label="'+escapeHtml(file.name)+' 첨부 취소">×</button></span>').join("");}
  view.querySelector("#chat-files").addEventListener("change",event=>{const error=view.querySelector("#attachment-error");error.hidden=true;for(const file of event.target.files){if(file.size>20*1024*1024 || pending.length>=5){error.textContent="파일당 20MB 이하, 한 번에 최대 5개까지 선택해주세요.";error.hidden=false;continue;}pending.push(file);}event.target.value="";renderPending();});
  view.querySelector("#attachment-pending").addEventListener("click",event=>{const button=event.target.closest("[data-remove-file]");if(button){pending.splice(Number(button.dataset.removeFile),1);renderPending();}});
  view.querySelector("#chat-form").addEventListener("submit",event=>{event.preventDefault();const input=event.currentTarget.elements.message;const text=input.value.trim();if(!text && !pending.length){input.focus();return;}const files=pending.map(file=>{const url=URL.createObjectURL(file);previewFiles.add(url);return {url,name:file.name,type:file.type,size:file.size};});messages.push({text,mine:true,time:new Date(),files});pending=[];input.value="";renderPending();renderLog();const item=view.querySelector('[data-conversation="'+selected.id+'"] small');item.textContent=text||"첨부파일";announce("이 화면에 예시 메시지를 추가했어요.");input.focus();});
  renderLog();
}
window.addEventListener("beforeunload",()=>previewFiles.forEach(url=>URL.revokeObjectURL(url)));
