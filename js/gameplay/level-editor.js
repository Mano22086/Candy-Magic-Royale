/* Optional local level editor. Production reads published-levels.js only. */
(function(){
"use strict";
if(new URLSearchParams(location.search).get("dev")!=="1") return;
const B=window.CMRLevelEditorBridge, key="cmr_editor_drafts_v1";
const clone=x=>JSON.parse(JSON.stringify(x));
let drafts={};try{drafts=JSON.parse(localStorage.getItem(key)||"{}")||{}}catch{}
let n=1,draft=null,tool=null,root=null,bar=null,mode="solid",hp=1,colors=[],blocks=[];
const el=(tag,txt,cls)=>{const x=document.createElement(tag);if(txt!=null)x.textContent=txt;if(cls)x.className=cls;return x};
const btn=(txt,fn)=>{const b=el("button",txt);b.type="button";b.onclick=fn;return b};
const style=document.createElement("style");
style.textContent=`
#cmr-editor,#cmr-testbar{font-family:Cairo,Arial,sans-serif;color:#fff4d5;direction:rtl;box-sizing:border-box;z-index:99990}
#cmr-editor{position:fixed;inset:0;background:linear-gradient(160deg,#30134f,#100c26 60%,#26113e);overflow:auto;overscroll-behavior:contain;padding:12px 10px 30px}
#cmr-editor *{box-sizing:border-box;user-select:auto}
#cmr-editor .panel{max-width:540px;margin:auto}
#cmr-editor h2{color:#ffe29a;margin:8px 0;font-size:21px}
#cmr-editor .sub{color:#d6c2ef;font-size:12px}
#cmr-editor .line{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:9px 0}
#cmr-editor button,#cmr-testbar button{background:#45246b;color:#fff4d5;border:1px solid #b98bda;border-radius:10px;padding:8px 10px;font:700 13px Cairo,Arial,sans-serif;cursor:pointer}
#cmr-editor button.sel,#cmr-editor button.primary,#cmr-testbar button{background:linear-gradient(#ffe39a,#d19a37);color:#321a42;border-color:#ffe8a6}
#cmr-editor input{background:#1c1033;color:#fff;border:1px solid #b98bda;border-radius:8px;padding:8px;width:100px;font-size:16px}
#cmr-editor .board{direction:ltr;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:2px;background:#140d29;padding:5px;border:2px solid #b58bdb;border-radius:12px;touch-action:none}
#cmr-editor .cell{position:relative;aspect-ratio:1;padding:0;border-radius:4px;border:1px solid #72509b;background:#33214f;overflow:hidden;display:grid;place-items:center}
#cmr-editor .cell.off{background:#110c20;border-color:#251a36}
#cmr-editor .cell img,#cmr-editor .tileart{position:absolute;inset:2px;width:calc(100% - 4px);height:calc(100% - 4px);object-fit:contain;pointer-events:none}
#cmr-editor .tileart{background-repeat:no-repeat}
#cmr-editor .cell small{position:absolute;bottom:0;right:1px;background:#211031;color:#fff;font-size:10px;border-radius:3px;z-index:4}
#cmr-editor .palette{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;max-height:230px;overflow:auto}
#cmr-editor .palette button{padding:4px;font-size:11px;display:flex;flex-direction:column;align-items:center;gap:2px}
#cmr-editor .palette img,#cmr-editor .palette .tileart{width:34px;height:34px;object-fit:contain;background-repeat:no-repeat}
#cmr-testbar{position:fixed;top:env(safe-area-inset-top,0);left:50%;transform:translateX(-50%);display:flex;gap:5px;align-items:center;background:#25123e;padding:5px;border:1px solid #e6bb67;border-radius:0 0 12px 12px;white-space:nowrap;font-size:12px}
`;
document.head.append(style);
function persist(){try{localStorage.setItem(key,JSON.stringify(drafts))}catch{alert("تعذر حفظ المسودة على الجهاز")}}
function art(d){const x=el("span",null,"tileart");x.style.backgroundImage='url("'+d.url+'")';x.style.backgroundSize=(d.frames*100)+"% 100%";x.style.backgroundPosition=(d.frames>1?100*d.frame/(d.frames-1):0)+"% center";return x}
function img(url){const x=el("img");x.src=url;x.alt="";return x}
function load(num){n=Math.max(1,Math.min(1000000,Math.floor(Number(num)||1)));draft=clone(drafts[n]||window.CMRPublishedLevels?.[n]||B.snapshot(n));colors=draft.colors||B.snapshot(n).colors;blocks=B.blockers();mode="solid";tool=null;render()}
function save(){drafts[n]=clone(draft);persist()}
function paint(i){if(!tool||!draft.cells[i])return;const c=draft.cells[i];
if(mode==="mask"){c.open=tool.value;if(!c.open){c.floor=c.overlay=c.solid=null;c.special=null}}
else if(c.open){if(mode==="erase"){c.floor=c.overlay=c.solid=null;c.special=null;c.color=colors[0]}
else if(mode==="piece"){if(c.solid)return;c.color=tool.color;c.special=tool.special||null}
else {if(mode==="solid" && tool.id){c.solid={id:tool.id,hp};c.special=null}
else if(mode==="floor"||mode==="overlay")c[mode]={id:tool.id,hp};}}
renderBoard();}
let board,painting=false,last=-1;
function renderBoard(){if(!board)return;board.replaceChildren();
draft.cells.forEach((c,i)=>{const x=el("button",null,"cell"+(c.open?"":" off"));x.dataset.i=i;x.type="button";
if(c.open){if(!c.solid) x.append(img(B.sprite(c.color||colors[0],c.special)));
for(const layer of ["floor","solid","overlay"]){const v=c[layer];if(!v)continue;const d=blocks.find(b=>b.id===v.id);if(d)x.append(art(d));if(layer==="solid"||layer==="overlay"||layer==="floor")x.append(el("small",v.hp))}
}board.append(x)});}
function render(){if(!root)return;root.replaceChildren();const p=el("div",null,"panel");root.append(p);
p.append(el("h2","✦ محرر البيوت الملكي"));
const top=el("div",null,"line"),num=el("input");num.type="number";num.min=1;num.max=1000000;num.value=n;top.append(el("span","رقم البيت"),num,btn("فتح",()=>{save();load(num.value)}),btn("إغلاق",()=>{save();root.remove();root=null}));p.append(top);
const line=el("div",null,"line"),moves=el("input");moves.type="number";moves.min=1;moves.max=999;moves.value=draft.moves;moves.onchange=()=>{draft.moves=Math.max(1,Math.min(999,Number(moves.value)||1));moves.value=draft.moves};line.append(el("span","الحركات"),moves,btn("حفظ مسودة",()=>{save();status("اتحفظت المسودة على الجهاز")}),btn("اختبار",()=>{save();root.style.display="none";testbar();B.test(n,clone(draft)).catch(e=>{alert(String(e));back()})}));p.append(line);
const tabs=el("div",null,"line");const names={solid:"عائق",floor:"أرضية",overlay:"غطاء",piece:"حلوى",erase:"مسح الخانة",mask:"شكل اللوحة"};
Object.entries(names).forEach(([k,v])=>{const b=btn(v,()=>{mode=k;tool=k==="erase"?{}:k==="mask"?{value:true}:null;hp=1;render()});if(k===mode)b.className="sel";tabs.append(b)});p.append(tabs);
const palette=el("div",null,"palette");const add=(label,t,visual)=>{const b=btn("",()=>{tool=t;hp=t.hp||1;render()});if(tool&&JSON.stringify(tool)===JSON.stringify(t))b.className="sel";if(visual)b.append(visual);b.append(el("span",label));palette.append(b)};
if(["solid","floor","overlay"].includes(mode))blocks.filter(d=>d.layer===mode).forEach(d=>add(d.name,d,art(d)));
if(mode==="piece")colors.forEach(c=>[null,"striped_h","striped_v","wrapped","fish","color_bomb"].forEach(sp=>add(({striped_h:"أفقي",striped_v:"رأسي",wrapped:"ملفوفة",fish:"سمكة",color_bomb:"كرة ألوان"})[sp]||c,{color:c,special:sp},img(B.sprite(c,sp)))));
if(mode==="mask"){add("فتح خانة",{value:true});add("إغلاق خانة",{value:false})}
if(["solid","floor","overlay"].includes(mode)&&tool){const h=el("div",null,"line"),v=el("input");v.type="number";v.min=1;v.max=tool.max;v.value=hp;v.onchange=()=>{hp=Math.max(1,Math.min(tool.max,Number(v.value)||1));v.value=hp};h.append(el("span","الطبقات / المتانة"),v);p.append(h)}
if(mode!=="erase")p.append(palette);
p.append(el("div","اختار أداة واضغط أو اسحب على الخانات. الأهداف بتتحسب من العوائق الموضوعة تلقائيًا.","sub"));
board=el("div",null,"board");p.append(board);renderBoard();
board.addEventListener("pointerdown",e=>{const c=e.target.closest("[data-i]");if(!c)return;e.preventDefault();painting=true;last=Number(c.dataset.i);paint(last)});
const move=e=>{if(!painting)return;const c=document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-i]");if(c&&board.contains(c)&&Number(c.dataset.i)!==last){last=Number(c.dataset.i);paint(last)}};
board.onpointermove=move;
const up=()=>{painting=false;last=-1};window.onpointerup=up;window.onpointercancel=up;
const bottom=el("div",null,"line");bottom.append(btn("تصدير بيانات النشر",exportData),btn("استعادة الأصل",()=>{if(confirm("تمسح تعديل البيت ده؟")){delete drafts[n];persist();load(n)}}));p.append(bottom);
p.append(el("div","التصدير بيطلع published-levels.js. استبدل بيه ملف البيانات في GitHub وانشره؛ كده التعديلات هتفضل حتى لو شلت المحرر. المسودات لوحدها مش بتتوزع على اللاعبين.","sub"));
}
function status(t){const s=el("div",t,"sub");root?.firstChild?.append(s)}
function exportData(){save();const all=Object.assign({},window.CMRPublishedLevels||{},drafts);const blob=new Blob(["// Production level overrides.\nwindow.CMRPublishedLevels = "+JSON.stringify(all)+";\n"],{type:"text/javascript"});const u=URL.createObjectURL(blob),a=el("a");a.href=u;a.download="published-levels.js";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function testbar(){bar=el("div",null);bar.id="cmr-testbar";bar.append(el("span","اختبار "+n),btn("رجوع للمحرر",back));document.body.append(bar)}
function back(){B.stop();bar?.remove();bar=null;if(root){root.style.display="block";render()}}
window.CMRLevelEditor={open(){if(root)return;root=el("div");root.id="cmr-editor";document.body.append(root);load(n)},result(t){if(bar)bar.prepend(el("span",t))}};
})();
