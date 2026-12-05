// Read-only browser diagnostic. Run only in an authorized isolated QA browser.
// No localStorage, network, navigation, actions or fixture insertion.
export function inspectLayout(root = document) {
  const width = root.documentElement.clientWidth, height = root.documentElement.clientHeight;
  const nodes = [...root.querySelectorAll('body *')];
  const rect = el => el.getBoundingClientRect();
  const shown = el => { const s=getComputedStyle(el),r=rect(el);return s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)!==0&&r.width>0&&r.height>0; };
  const visible = el => {
    const r=rect(el);
    if (!shown(el)||r.right<=0||r.left>=width||r.bottom<=0||r.top>=height) return false;
    for(let p=el.parentElement;p&&p!==root.body;p=p.parentElement){
      const s=getComputedStyle(p),b=rect(p);
      if (/(auto|scroll|hidden|clip)/.test(s.overflowY)&&(r.bottom<=b.top||r.top>=b.bottom)) return false;
      if (/(auto|scroll|hidden|clip)/.test(s.overflowX)&&(r.right<=b.left||r.left>=b.right)) return false;
    }
    return true;
  };
  const label = el => ({tag:el.tagName,id:el.id||undefined,classes:el.className?.toString().slice(0,120),action:el.dataset?.action,label:(el.getAttribute('aria-label')||el.innerText||el.getAttribute('title')||'').trim().slice(0,120)});
  const entry = el => ({...label(el),rect:{x:Math.round(rect(el).x),y:Math.round(rect(el).y),width:Math.round(rect(el).width),height:Math.round(rect(el).height)}});
  const out = nodes.filter(el=>visible(el)&&(rect(el).left < -1||rect(el).right>width+1));
  const activeScope=root.querySelector('dialog[open]')||root.querySelector('.window-open #content')||root.body;
  const controls=nodes.filter(el=>activeScope.contains(el)&&visible(el)&&el.matches('button,input:not([type=hidden]),select,a[href],[tabindex="0"]'));
  const tiny=controls.filter(el=>rect(el).width<28||rect(el).height<28);
  const textClipping=controls.filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+2);
  const overlaps=[];
  const collide=(a,b)=>{const x=rect(a),y=rect(b);return x.left<y.right&&x.right>y.left&&x.top<y.bottom&&x.bottom>y.top;};
  for(const a of root.querySelectorAll('.hotspot'))for(const b of root.querySelectorAll('.interior-dialogue'))if(visible(a)&&visible(b)&&collide(a,b))overlaps.push({a:entry(a),b:entry(b)});
  const event=root.querySelector('#event-banner'),log=root.querySelector('#world-log');
  if(event&&log&&visible(event)&&visible(log)&&collide(event,log))overlaps.push({a:entry(event),b:entry(log)});
  const win=root.querySelector('.window-open #content');
  const windowBounds=win?entry(win).rect:null;
  return {method:'DOM geometry in real browser; read-only',at:new Date().toISOString(),viewport:{width,height},language:root.documentElement.lang,documentWidth:root.documentElement.scrollWidth,documentHeight:root.documentElement.scrollHeight,horizontalOverflow:out.map(entry),smallTargetsUnder28px:tiny.map(entry),clippedControlText:textClipping.map(entry),overlaps,windowBounds,visibleControls:controls.length,notes:['Clipped text and offscreen content require human review; no automatic art approval.','Virtual viewport is not a physical device test.']};
}
