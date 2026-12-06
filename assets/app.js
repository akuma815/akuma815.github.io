"use strict";
(() => {
  const catalog = window.PATCH_CATALOG;
  const $ = (id) => document.getElementById(id);
  if (!catalog || !Array.isArray(catalog.games)) {
    $("catalog-summary").textContent = "앗, 게임 목록을 못 꺼냈어. 새로고침해 볼래? GitHub 저장소에서도 찾아볼 수 있어.";
    return;
  }
  const games = catalog.games;
  const isWorking = (g) => g.status === "in-progress";
  const isReady = (g) => g.available && !isWorking(g);
  const statusLabel = (g) => isWorking(g) ? "작업 중" : g.available ? "배포 중" : "등록 준비";
  const platformNames = {NES:"패미컴 / NES",PS1:"PlayStation",PSP:"PSP",GBA:"Game Boy Advance",NDS:"Nintendo DS",ARCADE:"아케이드",PC:"Windows",SWITCH:"Nintendo Switch",PCE:"PC Engine",XBOX:"Xbox"};
  const state = {platform:"ALL",query:"",available:false,sort:"available"};
  const esc = (s) => String(s).replace(/[&<>"']/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const normalize = (s) => String(s).normalize("NFKC").toLocaleLowerCase("ko").replace(/[\s_~:·—-]+/g,"");
  const validUrl = (url) => typeof url === "string" && /^https:\/\/github\.com\/akuma815\/[a-zA-Z0-9._/-]+$/.test(url);
  const safeLink = (url,label,className="") => validUrl(url) ? `<a class="${esc(className)}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>` : "";
  const hasImage = (g) => g.screenshot && /^assets\/screenshots\/[A-Za-z0-9-]+\.(png|webp)$/.test(g.screenshot.src);
  const heroImage = $("hero-game-image");
  const heroGames = games.filter(g => g.available && hasImage(g));
  if (heroImage && heroGames.length) {
    const game = heroGames[Math.floor(Math.random() * heroGames.length)];
    heroImage.src = game.screenshot.src;
    heroImage.width = Number(game.screenshot.width);
    heroImage.height = Number(game.screenshot.height);
    heroImage.alt = `${game.title} — ${game.screenshot.caption}`;
  }
  const imageTag = (g) => `<img src="${esc(g.screenshot.src)}" width="${Number(g.screenshot.width)}" height="${Number(g.screenshot.height)}" loading="lazy" decoding="async" alt="${esc(g.title)} — ${esc(g.screenshot.caption)}">`;
  const mediaType = (g) => ({NES:"famicom",GBA:"advance",NDS:"ds",SWITCH:"switch",PS1:"disc",PSP:"umd",PCE:"disc",XBOX:"disc",PC:"box",ARCADE:"arcade"}[g.platform] || "famicom");
  const pack = (g) => `<span class="pack-shell media-${mediaType(g)}"><span class="pack-grip" aria-hidden="true"></span><span class="pack-label"><span class="pack-system">${esc(platformNames[g.platform] || g.platform)} <span>한글 패치</span></span><span class="pack-art">${hasImage(g)?imageTag(g):'<span class="pack-no-image">사진은 조금만 기다려 줘!</span>'}</span><span class="pack-label-title">${esc(g.title)}</span><span class="pack-label-bottom" aria-hidden="true">akuma815 <span>우리들의 작은 게임방</span></span></span><span class="pack-screw screw-left" aria-hidden="true"></span><span class="pack-screw screw-right" aria-hidden="true"></span><span class="pack-contacts" aria-hidden="true"></span></span>`;
  const photo = (g) => `<button type="button" class="pack-pick" data-details="${esc(g.id)}" aria-label="${esc(g.title)} 팩을 게임기에 넣고 소개 보기" aria-haspopup="dialog">${pack(g)}<span class="pack-prompt" aria-hidden="true">이 팩으로 할래? <span>꽂아 보기 ↗</span></span></button>`;
  const availableCount = games.filter(isReady).length;
  const workingCount = games.filter(isWorking).length;
  $("total-count").textContent = String(games.length).padStart(2,"0");
  $("catalog-summary").textContent = `지금 받을 수 있는 패치 ${availableCount}개 · 등록 준비 ${games.length-availableCount-workingCount}개${workingCount?` · 작업 중 ${workingCount}개`:""}`;
  $("updated-at").textContent = `목록은 ${catalog.checkedAt}에 살펴봤어 · KST`;
  const platforms = ["ALL",...Object.keys(platformNames).filter(p=>games.some(g=>g.platform===p))];
  $("filters").innerHTML = platforms.map(p=>`<button type="button" class="filter" data-platform="${p}" aria-pressed="${p==="ALL"}">${p==="ALL"?"전체":platformNames[p]}<span>${p==="ALL"?games.length:games.filter(g=>g.platform===p).length}</span></button>`).join("");
  function render() {
    const q=normalize(state.query);
    const filtered=games.filter(g=>(state.platform==="ALL"||g.platform===state.platform)&&(!state.available||isReady(g))&&(!q||normalize([g.title,g.english,g.platform,platformNames[g.platform],g.description].join(" ")).includes(q)));
    filtered.sort((a,b)=>state.sort==="platform"?a.platform.localeCompare(b.platform)||a.title.localeCompare(b.title,"ko"):state.sort==="title"?a.title.localeCompare(b.title,"ko"):Number(isReady(b))-Number(isReady(a))||a.title.localeCompare(b.title,"ko"));
    $("result-count").textContent = `패치 ${filtered.length}개를 찾았어!${state.platform!=="ALL"?" · "+platformNames[state.platform]:""}`;
    $("reset").hidden = !(state.query||state.platform!=="ALL"||state.available||state.sort!=="available");
    $("empty").hidden=filtered.length>0;
    $("games").innerHTML=filtered.map(g=>`<article class="game-card" data-game="${esc(g.id)}">${photo(g)}<div class="card-body"><div class="card-top"><span class="platform"><span class="platform-mark" aria-hidden="true"></span>${esc(g.platform)}</span><span class="availability${isWorking(g)?" is-working":g.available?"":" is-pending"}"><span class="status-dot${isWorking(g)?" working":g.available?"":" pending"}"></span>${statusLabel(g)}</span></div><h3>${esc(g.title)}</h3><p class="english">${esc(g.english)}</p><p class="card-about">${esc(g.description)}</p><div class="card-footer"><span class="version">${esc(g.version)}</span><div class="card-links"><button class="detail-button" type="button" data-details="${esc(g.id)}" aria-haspopup="dialog" aria-label="${esc(g.title)} 소개 보기">소개 보기</button>${g.available?safeLink(g.repository,"소스 ↗"):""}${g.available?safeLink(g.release,isWorking(g)?"시험판 보기 ↗":"패치 받기 ↗","download"):'<span class="pending-label">곧 올려 둘게</span>'}</div></div></div></article>`).join("");
    document.querySelectorAll("[data-platform]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.platform===state.platform)));
  }
  function reset() {state.platform="ALL";state.query="";state.available=false;state.sort="available";$("search").value="";$("available-only").checked=false;$("sort").value="available";render();}
  $("search").addEventListener("input",e=>{state.query=e.target.value;render();});
  $("available-only").addEventListener("change",e=>{state.available=e.target.checked;render();});
  $("sort").addEventListener("change",e=>{state.sort=e.target.value;render();});
  $("filters").addEventListener("click",e=>{const b=e.target.closest("[data-platform]");if(b){state.platform=b.dataset.platform;render();}});
  $("reset").addEventListener("click",reset);$("empty-reset").addEventListener("click",reset);
  let previousFocus=null;
  let insertionTimer=null;
  let selectedTitle="";
  function finishInsertion() {
    window.clearTimeout(insertionTimer);
    insertionTimer=null;
    if (!$("details").open) return;
    const skipHadFocus=document.activeElement===$("skip-insert");
    $("insert-stage").hidden=true;
    $("skip-insert").hidden=true;
    $("game-introduction").hidden=false;
    $("details").dataset.loading="false";
    $("insert-status").textContent=`${selectedTitle}, 준비됐어! 소개를 같이 읽어 보자.`;
    // A skipped animation must not leave focus on a now-hidden button.
    if (skipHadFocus) $("close-dialog").focus();
  }
  function openGame(g, b=null, instant=false) {
    const wasOpen=$("details").open;
    window.clearTimeout(insertionTimer);
    previousFocus=b||$("search");selectedTitle=g.title;$("dialog-title").textContent=g.title;$("dialog-platform").textContent=platformNames[g.platform];$("dialog-about").textContent=g.description;
    $("dialog-media").hidden=!hasImage(g);
    $("dialog-media").innerHTML=hasImage(g)?imageTag(g):"";
    $("dialog-version").innerHTML=`<span>${statusLabel(g)}</span> · ${esc(g.version)}`;
    $("dialog-notes").innerHTML=g.notes.map(n=>`<li>${esc(n)}</li>`).join("");
    $("dialog-actions").innerHTML=g.available?safeLink(g.release,isWorking(g)?"작업 중인 시험판 보기 ↗":"최종 패치 받기 ↗","primary")+safeLink(g.repository,"적용 방법 · 소스 보기 ↗"):'<p class="pending-label">릴리즈 등록 후에 여기서 패치를 받을 수 있어. 조금만 기다려 줘!</p>';
    window.PATCH_COMMUNITY?.openGame(g);
    $("insert-pack").innerHTML=pack(g);
    $("insert-stage").hidden=false;
    $("skip-insert").hidden=false;
    $("game-introduction").hidden=true;
    $("insert-status").textContent=`${g.title} 팩을 게임기에 넣고 있어.`;
    $("details").dataset.loading="true";
    if (!wasOpen) $("details").showModal();
    $("details").scrollTop=0;
    $("close-dialog").focus();
    if (instant || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) finishInsertion();
    else insertionTimer=window.setTimeout(finishInsertion,1100);
    window.PATCH_LINKS?.opened(g);
  }
  $("games").addEventListener("click",e=>{
    const b=e.target.closest("[data-details]");if(!b)return;
    const g=games.find(g=>g.id===b.dataset.details);if(!g)return;
    if ($("details").open) return;
    openGame(g,b);
  });
  window.PATCH_DETAILS={open(id,{instant=false}={}){
    const g=games.find(game=>game.id===id);if(!g)return false;
    openGame(g,null,instant);return true;
  }};
  $("skip-insert").addEventListener("click",finishInsertion);
  $("close-dialog").addEventListener("click",()=>$("details").close());
  $("details").addEventListener("close",()=>{
    window.PATCH_COMMUNITY?.close();
    window.clearTimeout(insertionTimer);insertionTimer=null;
    $("insert-pack").innerHTML="";
    $("insert-status").textContent="";
    window.PATCH_LINKS?.closed();
    previousFocus?.focus();
  });
  $("details").addEventListener("click",e=>{if(e.target===$("details")){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});
  render();
})();
