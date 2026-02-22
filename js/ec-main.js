/* ═══════════════════════════════════════════════════════════
   EC-MAIN.JS — Ekantik Capital "The Doubling Engine"
   All logic: nav, ladder, proof table, calculators,
   ECharts charts, SVG diagrams, case cards, FAQ, share modal
═══════════════════════════════════════════════════════════ */

// ── GLOBAL STATE ─────────────────────────────────────────
const GR = { multiple:null, doublings:null, cagr:null, ypd:null, edgeScore:null, low:null, high:null, horizon:40 };

// ── UTILITY FUNCTIONS ────────────────────────────────────
function fCur(n, compact=false){
  if(isNaN(n)||n===null)return'—';
  if(compact){
    if(n>=1e9)return'$'+(n/1e9).toFixed(2)+'B';
    if(n>=1e6)return'$'+(n/1e6).toFixed(2)+'M';
    if(n>=1e3)return'$'+(n/1e3).toFixed(0)+'k';
    return'$'+Math.round(n);
  }
  return'$'+n.toLocaleString('en-US',{maximumFractionDigits:0});
}
function fPct(n){return isNaN(n)?'—':(n*100).toFixed(1)+'%';}
function fMult(n){return(isNaN(n)||!isFinite(n))?'—':n.toFixed(1)+'×';}
function fDbl(n){return(isNaN(n)||!isFinite(n))?'—':n.toFixed(2);}
function parseCur(s){return parseFloat(String(s).replace(/[$,\s]/g,''))||0;}
function fmtInput(el){const v=parseCur(el.value);if(v>0)el.value=v.toLocaleString('en-US',{maximumFractionDigits:0});}

// ── RESULTS PANEL ─────────────────────────────────────────
function updatePanel(source){
  const r=GR;
  const sv=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v;};

  // Update source label
  const srcMap={1:'Calculator 01 — Income Range',2:'Calculator 02 — Edge Scorecard',3:'Calculator 03 — Choice Simulator',4:'Calculator 04 — Skill ROI'};
  const sl=document.getElementById('res-source-label');
  if(sl&&source)sl.textContent=srcMap[source]||'Calculator';

  // Income metrics (from Calc 1 or 3)
  sv('res-multiple',  r.multiple!==null?fMult(r.multiple):'—');
  sv('res-doublings', r.doublings!==null?fDbl(r.doublings):'—');
  sv('res-cagr',      r.cagr!==null?fPct(r.cagr):'—');
  sv('res-ypd',       r.ypd!==null?(isFinite(r.ypd)?r.ypd.toFixed(1)+' yrs':'∞'):'—');

  // When on Calc 2: show projected range in the doublings slot instead of field doublings
  const incSec=document.getElementById('res-income-section');
  if(source===2 && r.edgeScore!==null && typeof EDGE_TYPES!=='undefined'){
    const et=EDGE_TYPES.find(t=>r.edgeScore>=t.min&&r.edgeScore<t.max)||EDGE_TYPES[0];
    const proj=et.projectedDoublings;
    // Override the doublings display to show projected range
    sv('res-doublings', `${proj.low.toFixed(1)}–${proj.high.toFixed(1)}`);
    const dblEl=document.getElementById('res-doublings');
    if(dblEl){dblEl.style.fontSize='1.25rem';}
    // Add sub-label to doublings
    const dblRow=dblEl&&dblEl.closest('div');
    let subEl=document.getElementById('res-doublings-sub');
    if(!subEl&&dblRow){subEl=document.createElement('p');subEl.id='res-doublings-sub';subEl.className='text-[9px] text-[#d4af37]/60 mt-0.5';dblRow.appendChild(subEl);}
    if(subEl)subEl.textContent='projected (Edge Score)';
    if(incSec)incSec.style.opacity='1';
  } else {
    // Restore normal display
    const dblEl=document.getElementById('res-doublings');
    if(dblEl){dblEl.style.fontSize='';}
    const subEl=document.getElementById('res-doublings-sub');
    if(subEl)subEl.remove();
    if(incSec)incSec.style.opacity='1';
  }

  // Edge score row (from Calc 2)
  const er=document.getElementById('res-edge-row');
  if(r.edgeScore!==null&&er){
    er.style.display='';
    sv('res-edge',Math.round(r.edgeScore)+' / 100');
    const fill=document.getElementById('res-edge-fill');
    if(fill){fill.style.width=Math.round(r.edgeScore)+'%';fill.style.background=et_color(r.edgeScore);}
  }

  // Verdict text — context-aware
  const vd=document.getElementById('results-verdict');
  if(!vd) return;

  if(source===2){
    const s=r.edgeScore;
    if(s===null){vd.textContent='Rate the 10 dimensions to see your projected doubling range.';return;}
    const et=EDGE_TYPES.find(t=>s>=t.min&&s<t.max)||EDGE_TYPES[0];
    const proj=et.projectedDoublings;
    // Show the core message: score → projected doublings → what it means
    let gap='';
    if(r.doublings!==null&&isFinite(r.doublings)&&r.doublings>0){
      const diff=proj.high-r.doublings;
      if(diff>0.3)gap=` Your field shows ${r.doublings.toFixed(2)} dbl (BLS) — your edge projects ${diff.toFixed(1)} more doublings are available above that ceiling via mechanism.`;
      else if(diff<-0.3)gap=` Your field shows ${r.doublings.toFixed(2)} dbl — but your current edge (${s}/100) only projects ${proj.low.toFixed(1)}–${proj.high.toFixed(1)}. Upgrade mechanisms to capture the full range.`;
    }
    vd.textContent=`Score ${s}/100 → "${et.label}" track → projects ${proj.low.toFixed(1)}–${proj.high.toFixed(1)} doublings over 40 yrs.${gap}`;
  } else if(r.doublings!==null&&isFinite(r.doublings)&&r.doublings>0){
    const d=r.doublings;
    if(d<1)      vd.textContent='⚠️ Less than 1 doubling in this range. The ceiling is close to the floor — look for a path with a step-change mechanism.';
    else if(d<2) vd.textContent='📊 1–2 doublings. Solid baseline. One equity or ownership mechanism could add a full extra doubling.';
    else if(d<3) vd.textContent='🚀 2–3 doublings. Strong profile. Equity or ownership layers can push further toward 4+ doublings.';
    else if(d<4) vd.textContent='⚙️ 3–4 doublings. High structural edge. Compounding is dominant here — protect the mechanism.';
    else         vd.textContent='🌟 4+ doublings. Top-tier profile. Ownership economics or equity likely present at the high end.';
  } else {
    vd.textContent='Enter low and high values in Calculator 01 to see your doubling potential.';
  }
}

// ═══════════════════════════════════════════════════════════
// HERO LADDER
// ═══════════════════════════════════════════════════════════
function buildHeroLadder(){
  const el=document.getElementById('hero-ladder');
  if(!el)return;
  const rungs=[
    {label:'8×',pct:100,meta:'3 doublings',color:'#d4af37',bg:'rgba(212,175,55,0.15)'},
    {label:'4×',pct:70, meta:'2 doublings',color:'#00d4aa',bg:'rgba(0,212,170,0.12)'},
    {label:'2×',pct:45, meta:'1 doubling', color:'#60a5fa',bg:'rgba(96,165,250,0.12)'},
    {label:'1×',pct:25, meta:'baseline',   color:'#4b5563',bg:'rgba(255,255,255,0.05)'},
  ];
  el.innerHTML=rungs.map(r=>`
    <div class="flex items-center gap-4">
      <div class="font-mono text-sm font-bold w-8 text-right flex-shrink-0" style="color:${r.color}">${r.label}</div>
      <div class="flex-1 rounded-full overflow-hidden" style="background:rgba(255,255,255,0.04);height:10px">
        <div class="rung-bar h-full rounded-full" style="width:${r.pct}%;background:${r.bg};border-right:2px solid ${r.color}"></div>
      </div>
      <div class="text-[11px] text-gray-400 w-20 flex-shrink-0">${r.meta}</div>
    </div>
  `).join('');
}

// ═══════════════════════════════════════════════════════════
// PROOF TABLE
// ═══════════════════════════════════════════════════════════
function buildProofTable(){
  const tbody=document.getElementById('proof-table-body');
  const mcards=document.getElementById('proof-mobile-cards');
  if(!tbody||typeof PROFILES==='undefined')return;

  const rowColors=['text-[#d4af37]','text-emerald-400','text-blue-400','text-purple-400','text-rose-400'];

  tbody.innerHTML=PROFILES.map((p,i)=>`
    <tr class="border-b border-[#d4af37]/8 hover:bg-[#d4af37]/3 transition-colors">
      <td class="px-3 py-3 ${rowColors[i]} font-bold text-[10px]">${p.rank}</td>
      <td class="px-3 py-3">
        <div class="text-white font-semibold text-xs">${p.title}</div>
        <div class="text-gray-400 text-[10px]">${p.subtitle}</div>
      </td>
      <td class="px-3 py-3 text-right font-mono text-xs text-gray-300">${fCur(p.low,true)} → ${fCur(p.high,true)}</td>
      <td class="px-3 py-3 text-right font-mono text-sm font-bold text-white">${fMult(p.multiple)}</td>
      <td class="px-3 py-3 text-right font-mono text-sm font-bold text-[#d4af37]">${fDbl(p.doublings)}</td>
      <td class="px-3 py-3 text-right font-mono text-xs text-blue-400">${fPct(p.cagr)}</td>
      <td class="px-3 py-3 text-right font-mono text-xs text-gray-300">${p.ypd.toFixed(1)} yrs</td>
      <td class="px-3 py-3 text-center">
        <button onclick="loadExample('${p.id}')" class="px-2 py-1 gradient-gold text-[#0a1628] text-[9px] font-bold rounded transition-all hover:shadow-lg hover:shadow-[#d4af37]/30">Use →</button>
      </td>
    </tr>
    <tr class="border-b border-[#d4af37]/5">
      <td colspan="8" class="px-3 pb-2">
        <p class="text-[9px] text-gray-400 italic">${p.note}</p>
      </td>
    </tr>
  `).join('');

  if(mcards){
    mcards.innerHTML=PROFILES.map((p,i)=>`
      <div class="ec-card p-4">
        <div class="flex items-start justify-between mb-2">
          <div>
            <div class="${rowColors[i]} text-[10px] font-bold">${p.rank}</div>
            <div class="text-white font-bold text-sm">${p.title}</div>
            <div class="text-gray-400 text-[10px]">${p.subtitle}</div>
          </div>
          <button onclick="loadExample('${p.id}')" class="btn-gold text-[10px] px-3 py-1.5 ml-2">Use →</button>
        </div>
        <div class="font-mono text-xs text-gray-400 mb-3">${fCur(p.low,true)} → ${fCur(p.high,true)}</div>
        <div class="grid grid-cols-4 gap-2">
          <div class="text-center"><div class="font-mono font-bold text-white text-sm">${fMult(p.multiple)}</div><div class="text-[9px] text-gray-400">Multiple</div></div>
          <div class="text-center"><div class="font-mono font-bold text-[#d4af37] text-sm">${fDbl(p.doublings)}</div><div class="text-[9px] text-gray-400">Doublings</div></div>
          <div class="text-center"><div class="font-mono font-bold text-blue-400 text-sm">${fPct(p.cagr)}</div><div class="text-[9px] text-gray-400">CAGR</div></div>
          <div class="text-center"><div class="font-mono font-bold text-gray-300 text-sm">${p.ypd.toFixed(1)}y</div><div class="text-[9px] text-gray-400">Yrs/Dbl</div></div>
        </div>
      </div>
    `).join('');
  }
}

// ═══════════════════════════════════════════════════════════
// CALCULATOR 1: DOUBLING POTENTIAL
// ═══════════════════════════════════════════════════════════
let c1Chart=null;
function initCalc1(){
  const lowI=document.getElementById('c1-low');
  const hiI=document.getElementById('c1-high');
  const horS=document.getElementById('c1-horizon');
  const horV=document.getElementById('c1-horizon-val');
  const stT=document.getElementById('c1-step-toggle');
  const stIn=document.getElementById('c1-step-inputs');

  if(!lowI)return;
  horS.addEventListener('input',()=>{horV.textContent=horS.value;runC1();});
  stT.addEventListener('change',()=>{stIn.hidden=!stT.checked;runC1();});
  [lowI,hiI].forEach(el=>{
    el.addEventListener('blur',()=>fmtInput(el));
    el.addEventListener('input',()=>{el.classList.remove('invalid');runC1();});
  });
  document.getElementById('c1-step-year').addEventListener('input',runC1);
  document.getElementById('c1-step-mult').addEventListener('input',runC1);

  window._setCalc1=(low,high)=>{
    lowI.value=low.toLocaleString('en-US');hiI.value=high.toLocaleString('en-US');runC1();
  };
}

function runC1(){
  const low=parseCur(document.getElementById('c1-low').value);
  const high=parseCur(document.getElementById('c1-high').value);
  if(!low||!high||high<=low)return;
  const horizon=parseInt(document.getElementById('c1-horizon').value)||40;
  const useStep=document.getElementById('c1-step-toggle').checked;
  const sYear=parseInt(document.getElementById('c1-step-year').value)||10;
  const sMult=parseFloat(document.getElementById('c1-step-mult').value)||2;

  GR.multiple=DoublingMath.multiple(high,low);
  GR.doublings=DoublingMath.doublings(high,low);
  GR.cagr=DoublingMath.cagr(high,low,horizon);
  GR.ypd=DoublingMath.yrsPerDoubling(high,low,horizon);
  GR.low=low; GR.high=high; GR.horizon=horizon;
  updatePanel(1);

  // Build chart data
  const cagr=GR.cagr;
  const years=Array.from({length:horizon+1},(_,i)=>i===0?'Start':(i%10===0||i===horizon?`Yr ${i}`:''));
  const baseData=Array.from({length:horizon+1},(_,i)=>+(low*Math.pow(1+cagr,i)).toFixed(0));
  let stepData=null;
  if(useStep){
    stepData=Array.from({length:horizon+1},(_,i)=>{
      if(i<sYear)return+(low*Math.pow(1+cagr,i)).toFixed(0);
      const pre=low*Math.pow(1+cagr,sYear);
      return+(pre*sMult*Math.pow(1+cagr,i-sYear)).toFixed(0);
    });
  }

  // Doubling rungs
  const markLines=[];
  for(let d=1;d<=Math.ceil(GR.doublings)+1;d++){
    const val=low*Math.pow(2,d);
    if(val<=high*1.5)markLines.push({yAxis:val,name:`${d}× = ${fCur(val,true)}`});
  }

  drawC1Chart(years,baseData,stepData,markLines,high);

  // Legend
  const leg=document.getElementById('c1-legend');
  if(leg)leg.innerHTML=`
    <span class="flex items-center gap-1.5"><span style="width:16px;height:2px;background:#555;display:inline-block;border-radius:1px"></span>Base CAGR-implied</span>
    ${useStep?`<span class="flex items-center gap-1.5"><span style="width:16px;height:2px;background:#d4af37;display:inline-block;border-radius:1px"></span>Step-change path</span>`:''}
    <span class="flex items-center gap-1.5"><span style="width:16px;height:1px;background:#6c63ff;display:inline-block;border-top:1px dashed #6c63ff"></span>Doubling rungs</span>
  `;
}

function drawC1Chart(years,baseData,stepData,markLines,high){
  const el=document.getElementById('c1-chart');
  if(!el)return;
  if(!c1Chart){c1Chart=echarts.init(el,'dark',{renderer:'canvas'});}

  const series=[{
    name:'Base Curve',
    type:'line',
    data:baseData,
    smooth:true,
    lineStyle:{color:'#555',width:2,type:'dashed'},
    itemStyle:{color:'#555'},
    symbol:'none',
    areaStyle:{color:{type:'linear',x:0,y:0,x2:0,y2:1,colorStops:[{offset:0,color:'rgba(85,85,85,0.1)'},{offset:1,color:'rgba(85,85,85,0.01)'}]}},
    markLine:{
      silent:true,
      lineStyle:{type:'dashed',color:'rgba(108,99,255,0.4)',width:1},
      label:{show:true,fontSize:9,color:'#6c63ff',position:'start'},
      data:markLines
    }
  }];
  if(stepData){
    series.push({
      name:'Step-Change Path',
      type:'line',
      data:stepData,
      smooth:false,
      lineStyle:{color:'#d4af37',width:2.5},
      itemStyle:{color:'#d4af37'},
      symbol:'none',
      areaStyle:{color:{type:'linear',x:0,y:0,x2:0,y2:1,colorStops:[{offset:0,color:'rgba(212,175,55,0.12)'},{offset:1,color:'rgba(212,175,55,0.01)'}]}}
    });
  }

  c1Chart.setOption({
    backgroundColor:'transparent',
    tooltip:{trigger:'axis',backgroundColor:'rgba(10,22,40,0.95)',borderColor:'rgba(212,175,55,0.3)',textStyle:{color:'#e5e7eb',fontSize:11},formatter:params=>{
      const yr=params[0].dataIndex;
      let s=`<div style="font-size:10px;color:#9ca3af;margin-bottom:4px">${years[yr]||'Yr '+yr}</div>`;
      params.forEach(p=>{s+=`<div style="display:flex;justify-content:space-between;gap:16px"><span style="color:${p.color}">${p.seriesName}</span><strong style="color:#f0d060">${fCur(p.value,true)}</strong></div>`;});
      return s;
    }},
    grid:{top:12,right:20,bottom:36,left:70,containLabel:false},
    xAxis:{type:'category',data:years,axisLine:{lineStyle:{color:'rgba(255,255,255,0.12)'}},axisLabel:{color:'#9ca3af',fontSize:10},splitLine:{show:false}},
    yAxis:{type:'log',logBase:2,axisLine:{lineStyle:{color:'rgba(255,255,255,0.12)'}},axisLabel:{color:'#9ca3af',fontSize:10,formatter:v=>fCur(v,true)},splitLine:{lineStyle:{color:'rgba(255,255,255,0.07)'}}},
    series,
    legend:{show:stepData!==null,bottom:0,textStyle:{color:'#d1d5db',fontSize:10},itemStyle:{}}
  },{notMerge:true});
}

// ═══════════════════════════════════════════════════════════
// CALCULATOR 2: STRUCTURAL EDGE SCORECARD
// ═══════════════════════════════════════════════════════════
function initCalc2(){
  const cont=document.getElementById('edge-sliders');
  if(!cont||typeof EDGE_DIMENSIONS==='undefined')return;
  const vals={};
  EDGE_DIMENSIONS.forEach(dim=>{
    vals[dim.id]=0;
    const row=document.createElement('div');
    row.className='space-y-1.5';
    row.innerHTML=`
      <div class="flex items-center justify-between">
        <label class="text-xs font-semibold text-gray-300" for="es-${dim.id}">
          ${dim.label}
          <span class="text-gray-400 font-normal ml-1">${dim.sublabel}</span>
        </label>
        <div class="flex items-center gap-2">
          <span class="text-[10px] text-[#d4af37]/60 cursor-help ec-tooltip" tabindex="0" title="${dim.tip}">ℹ<span class="tip-box">${dim.tip}</span></span>
          <span class="font-mono text-sm font-bold text-[#d4af37] w-4 text-right" id="esv-${dim.id}">0</span>
        </div>
      </div>
      <input type="range" class="ec-slider" id="es-${dim.id}" min="0" max="5" step="1" value="0" aria-label="${dim.label} (0-5)"/>
    `;
    cont.appendChild(row);
    const sl=row.querySelector('input');
    sl.addEventListener('input',()=>{
      vals[dim.id]=parseInt(sl.value);
      document.getElementById('esv-'+dim.id).textContent=sl.value;
      runC2(vals);
    });
  });
  runC2(vals);
  window._runCalc2=()=>runC2(vals);
}

function runC2(vals){
  const total=Object.values(vals).reduce((a,b)=>a+b,0);
  const score=Math.round((total/(EDGE_DIMENSIONS.length*5))*100);
  GR.edgeScore=score;
  updatePanel(2);

  // ── Ring + arc ──
  const arc=document.getElementById('edge-arc');
  const valEl=document.getElementById('edge-score-val');
  if(arc){arc.style.strokeDashoffset=314-(score/100)*314;}
  if(valEl)valEl.textContent=score;

  // ── Edge track fill bar ──
  const trackFill=document.getElementById('edge-track-fill');
  if(trackFill){trackFill.style.width=score+'%';trackFill.style.background=et_color(score);}

  // ── Edge type ──
  const et=EDGE_TYPES.find(t=>score>=t.min&&score<t.max)||EDGE_TYPES[0];
  const tl=document.getElementById('edge-type-label');
  const tq=document.getElementById('edge-quadrant-label');
  const td=document.getElementById('edge-type-desc');
  const msg=document.getElementById('edge-message');
  const act=document.getElementById('edge-action');
  if(tl){tl.textContent=et.label;tl.style.color=et.color;}
  if(tq){tq.textContent=et.quadrant;tq.style.color=et.color+'cc';}
  if(td)td.textContent=et.desc;
  if(msg)msg.textContent=et.message;
  if(act)act.textContent=et.action;
  if(arc)arc.style.stroke=et.color;

  // ── Projected doubling range ──
  const proj=et.projectedDoublings;
  const pl=document.getElementById('edge-proj-low');
  const ph=document.getElementById('edge-proj-high');
  if(pl)pl.textContent=proj.low.toFixed(1);
  if(ph)ph.textContent=proj.high.toFixed(1);

  // ── Gap analysis: compare field doublings (GR.doublings) vs projected ──
  const gb=document.getElementById('edge-gap-block');
  if(gb){
    if(GR.doublings!==null&&isFinite(GR.doublings)&&GR.doublings>0){
      const fieldDbl=GR.doublings;
      const gap=proj.high-fieldDbl;
      gb.classList.remove('hidden');
      if(gap>0.3){
        // Edge score projects MORE doublings than the chosen field shows
        gb.className='rounded-xl p-3 border text-xs leading-relaxed bg-emerald-500/8 border-emerald-500/25';
        gb.innerHTML=`<p class="font-bold text-emerald-400 mb-1">✅ Mechanism gap: +${gap.toFixed(1)} doublings available</p>
          <p class="text-emerald-300/80">Your field currently shows <strong>${fieldDbl.toFixed(2)} doublings</strong> (BLS range). Your Edge Score of <strong>${score}/100</strong> projects up to <strong>${proj.high.toFixed(1)} doublings</strong> potential. The gap is <strong>unrealised mechanism value</strong> — you have the engine, but the vehicle ceiling (BLS wages) doesn't capture it. Equity, carry, practice ownership, and performance pay are likely excluded from that range.</p>`;
      } else if(gap<-0.3){
        // Field shows more doublings than edge score would project — edge is the bottleneck
        gb.className='rounded-xl p-3 border text-xs leading-relaxed bg-amber-500/8 border-amber-500/25';
        gb.innerHTML=`<p class="font-bold text-amber-400 mb-1">⚠️ Mechanism gap: ${Math.abs(gap).toFixed(1)} doublings at risk</p>
          <p class="text-amber-300/80">Your field shows <strong>${fieldDbl.toFixed(2)} doublings</strong> in the range, but your Edge Score of <strong>${score}/100</strong> projects only <strong>${proj.low.toFixed(1)}–${proj.high.toFixed(1)} doublings</strong>. Without stronger mechanisms, you are unlikely to reach the top of your field's range. Upgrade your 3 lowest-scoring dimensions first.</p>`;
      } else {
        // Roughly aligned
        gb.className='rounded-xl p-3 border text-xs leading-relaxed bg-blue-500/8 border-blue-500/20';
        gb.innerHTML=`<p class="font-bold text-blue-400 mb-1">✓ Score and field are aligned</p>
          <p class="text-blue-300/80">Your Edge Score (<strong>${score}/100</strong>, projecting <strong>${proj.low.toFixed(1)}–${proj.high.toFixed(1)} dbl</strong>) is well-matched to your field's observed range (<strong>${fieldDbl.toFixed(2)} dbl</strong>). You are on track. The next step is to add a mechanism layer that pushes above the published BLS ceiling.</p>`;
      }
    } else {
      gb.classList.add('hidden');
    }
  }

  // ── Top 3 Upgrades ──
  const sorted=EDGE_DIMENSIONS.map(d=>({d,s:vals[d.id]})).sort((a,b)=>a.s-b.s).slice(0,3);
  const ul=document.getElementById('upgrades-list');
  if(ul)ul.innerHTML=sorted.map(({d,s})=>`
    <li class="bg-[#0a1628]/60 border-l-2 border-[#d4af37] rounded-r-lg p-2.5">
      <div class="text-xs font-bold text-white mb-0.5">${d.label} <span class="text-gray-400 font-normal">(${s}/5)</span></div>
      <div class="text-[10px] text-gray-400">${d.upgrade}</div>
    </li>
  `).join('');
}

function et_color(score){
  if(score<20)return'#9ca3af';
  if(score<40)return'#ffb800';
  if(score<60)return'#6c63ff';
  if(score<80)return'#00d4aa';
  return'#d4af37';
}

// ═══════════════════════════════════════════════════════════
// CALCULATOR 3: CHOICE AWARENESS SIMULATOR
// ═══════════════════════════════════════════════════════════
let c3Chart=null;
function initCalc3(){
  const si=document.getElementById('c3-start');
  if(!si)return;
  si.addEventListener('blur',()=>fmtInput(si));
  ['c3-start','c3-base-growth','c3-event-year','c3-jump','c3-post-growth','c3-savings-rate','c3-invest-return'].forEach(id=>{
    const el=document.getElementById(id);
    if(el)el.addEventListener('input',runC3);
  });
  const sT=document.getElementById('c3-savings-toggle');
  const sIn=document.getElementById('c3-savings-inputs');
  if(sT)sT.addEventListener('change',()=>{
    sIn.hidden=!sT.checked;
    // resize chart after the savings panel shows/hides (layout reflow)
    setTimeout(()=>{
      if(c3Chart){c3Chart.resize();}
      runC3();
    },50);
  });
  runC3();
}
function runC3(){
  const start=parseCur(document.getElementById('c3-start').value)||75000;
  const bg=(parseFloat(document.getElementById('c3-base-growth').value)||3)/100;
  const ey=parseInt(document.getElementById('c3-event-year').value)||8;
  const jm=parseFloat(document.getElementById('c3-jump').value)||2.5;
  const pg=(parseFloat(document.getElementById('c3-post-growth').value)||5)/100;
  const sr=(parseFloat(document.getElementById('c3-savings-rate').value)||20)/100;
  const ir=(parseFloat(document.getElementById('c3-invest-return').value)||7)/100;
  const H=40;
  const useSav=document.getElementById('c3-savings-toggle').checked;

  const xData=[],defInc=[],desInc=[],defPort=[],desPort=[];
  let dp=0,dsp=0;
  for(let y=0;y<=H;y++){
    xData.push(y===0?'Start':(y%5===0||y===H?`Yr ${y}`:''));
    const di=start*Math.pow(1+bg,y); defInc.push(+di.toFixed(0));
    let dsi;
    if(y<ey)dsi=start*Math.pow(1+bg,y);
    else{const pre=start*Math.pow(1+bg,ey);dsi=pre*jm*Math.pow(1+pg,y-ey);}
    desInc.push(+dsi.toFixed(0));
    if(y>0){dp=(dp+defInc[y]*sr)*(1+ir);dsp=(dsp+desInc[y]*sr)*(1+ir);}
    defPort.push(+dp.toFixed(0)); desPort.push(+dsp.toFixed(0));
  }

  const defTotal=defInc.reduce((a,b)=>a+b,0);
  const desTotal=desInc.reduce((a,b)=>a+b,0);
  const defDbl=Math.max(0,DoublingMath.doublings(defInc[H],start));
  const desDbl=Math.max(0,DoublingMath.doublings(desInc[H],start));

  GR.multiple=DoublingMath.multiple(desInc[H],start);
  GR.doublings=desDbl;
  GR.cagr=DoublingMath.cagr(desInc[H],start,H);
  GR.ypd=DoublingMath.yrsPerDoubling(desInc[H],start,H);
  updatePanel(3);

  // Draw ECharts
  const el=document.getElementById('c3-chart');
  if(!el)return;
  if(!c3Chart){c3Chart=echarts.init(el,'dark',{renderer:'canvas'});}
  else{c3Chart.resize();}

  const series=[
    {name:'Default Track',type:'line',data:defInc,smooth:true,lineStyle:{color:'#4b5563',width:2},itemStyle:{color:'#4b5563'},symbol:'none',areaStyle:{color:{type:'linear',x:0,y:0,x2:0,y2:1,colorStops:[{offset:0,color:'rgba(75,85,99,0.12)'},{offset:1,color:'rgba(75,85,99,0.01)'}]}}},
    {name:'Designed Track',type:'line',data:desInc,smooth:false,lineStyle:{color:'#d4af37',width:2.5},itemStyle:{color:'#d4af37'},symbol:'none',areaStyle:{color:{type:'linear',x:0,y:0,x2:0,y2:1,colorStops:[{offset:0,color:'rgba(212,175,55,0.15)'},{offset:1,color:'rgba(212,175,55,0.01)'}]}}},
  ];
  if(useSav){
    series.push({name:'Default Portfolio',type:'line',data:defPort,smooth:true,lineStyle:{color:'#6b7280',width:1.5,type:'dashed'},itemStyle:{color:'#6b7280'},symbol:'none'});
    series.push({name:'Designed Portfolio',type:'line',data:desPort,smooth:true,lineStyle:{color:'#00d4aa',width:1.5,type:'dashed'},itemStyle:{color:'#00d4aa'},symbol:'none'});
  }

  // Step jump marker — use markPoint on the Designed Track series instead
  series[1].markPoint={
    data:[{coord:[ey, desInc[ey]],symbol:'pin',symbolSize:28,itemStyle:{color:'#d4af37'},
      label:{show:true,formatter:`Yr ${ey}\n${jm}×`,color:'#0a1628',fontSize:8,fontWeight:'bold'}}]
  };

  // Portfolio series start at 0 which breaks log scale — use dual y-axes:
  // yAxis[0] = log2 for income lines, yAxis[1] = linear for portfolio lines
  const incSeries = series.filter(s=>s.name==='Default Track'||s.name==='Designed Track');
  const portSeries = series.filter(s=>s.name==='Default Portfolio'||s.name==='Designed Portfolio');
  portSeries.forEach(s=>{ s.yAxisIndex=1; });
  const allSeries=[...incSeries,...portSeries];

  // Also assign yAxisIndex=0 explicitly to income series
  incSeries.forEach(s=>{ s.yAxisIndex=0; });

  const yAxes=[
    {type:'log',logBase:2,axisLabel:{color:'#9ca3af',fontSize:10,formatter:v=>fCur(v,true)},axisLine:{lineStyle:{color:'rgba(255,255,255,0.12)'}},splitLine:{lineStyle:{color:'rgba(255,255,255,0.06)'}},name:'Income',nameTextStyle:{color:'#6b7280',fontSize:9}},
  ];
  if(useSav){
    yAxes.push({type:'value',axisLabel:{color:'#00d4aa',fontSize:9,formatter:v=>fCur(v,true)},axisLine:{lineStyle:{color:'rgba(0,212,170,0.2)'}},splitLine:{show:false},name:'Portfolio',nameTextStyle:{color:'#00d4aa',fontSize:9},position:'right'});
  }

  c3Chart.setOption({
    backgroundColor:'transparent',
    tooltip:{trigger:'axis',backgroundColor:'rgba(10,22,40,0.95)',borderColor:'rgba(212,175,55,0.3)',textStyle:{color:'#e5e7eb',fontSize:11},formatter:params=>{
      let s=`<div style="font-size:10px;color:#9ca3af;margin-bottom:4px">${xData[params[0].dataIndex]||'Yr '+params[0].dataIndex}</div>`;
      params.filter(p=>p.seriesName).forEach(p=>{if(p.value!=null&&p.seriesName)s+=`<div style="display:flex;justify-content:space-between;gap:16px"><span style="color:${p.color}">${p.seriesName}</span><strong style="color:#f0d060">${fCur(typeof p.value==='number'?p.value:p.value[1],true)}</strong></div>`;});
      return s;
    }},
    grid:{top:16,right:useSav?80:20,bottom:48,left:72,containLabel:false},
    xAxis:{type:'category',data:xData,axisLabel:{color:'#9ca3af',fontSize:10},axisLine:{lineStyle:{color:'rgba(255,255,255,0.12)'}},splitLine:{show:false}},
    yAxis:yAxes,
    legend:{bottom:4,textStyle:{color:'#d1d5db',fontSize:10}},
    series:allSeries
  },{notMerge:true});

  // Stats table
  const st=document.getElementById('c3-stats');
  if(st){
    const gap=desTotal-defTotal;
    const dblDelta=desDbl-defDbl;
    const yr40Gap=desInc[H]-defInc[H];

    // Explanation row helper
    const explain=(label,tip)=>`<span class="ec-tooltip cursor-help" tabindex="0">${label}<span class="tip-box">${tip}</span></span>`;

    const rows=[
      {
        m:explain('Year 40 income','Annual income at the end of the 40-year horizon for each track.'),
        d:fCur(defInc[H],true),
        ds:fCur(desInc[H],true),
        delta:`+${fCur(yr40Gap,true)}/yr advantage`,
        good:true
      },
      {
        m:explain('Lifetime earnings','Sum of all annual income across 40 years.'),
        d:fCur(defTotal,true),
        ds:fCur(desTotal,true),
        delta:`+${fCur(gap,true)} total`,
        good:true
      },
      {
        m:explain('Doublings achieved','How many times income doubled from starting point to year 40. log₂(Yr40 ÷ Start)'),
        d:defDbl.toFixed(2)+' dbl',
        ds:desDbl.toFixed(2)+' dbl',
        delta:dblDelta>=0?`+${dblDelta.toFixed(2)} extra doublings`:`${dblDelta.toFixed(2)} dbl`,
        good:dblDelta>=0
      },
      {
        m:explain('40-yr CAGR (designed)','Compound Annual Growth Rate of the Designed Track from start to year 40.'),
        d:'—',
        ds:fPct(DoublingMath.cagr(desInc[H],start,H)),
        delta:'vs '+fPct(DoublingMath.cagr(defInc[H],start,H))+' default',
        good:true
      },
      ...(useSav?[{
        m:explain('Portfolio at year 40','Investment portfolio balance, built by saving '+Math.round(sr*100)+'% of each year\'s income and compounding at '+Math.round(ir*100)+'%/yr.'),
        d:fCur(defPort[H],true),
        ds:fCur(desPort[H],true),
        delta:`+${fCur(desPort[H]-defPort[H],true)} wealth gap`,
        good:true
      }]:[]),
    ];

    const lifetimeGapLabel=gap>=0
      ?`<span class="text-emerald-400 font-bold">+${fCur(gap,true)}</span> more earned over 40 years by taking the Designed Track.`
      :`<span class="text-red-400 font-bold">${fCur(gap,true)}</span> difference — the Default Track outperforms in this scenario.`;

    st.innerHTML=`
      <!-- Gap summary banner -->
      <div class="rounded-xl border ${gap>=0?'border-emerald-500/25 bg-emerald-500/6':'border-red-500/20 bg-red-500/5'} p-3 flex items-start gap-3">
        <i class="fas ${gap>=0?'fa-arrow-trend-up text-emerald-400':'fa-arrow-trend-down text-red-400'} text-sm mt-0.5 flex-shrink-0"></i>
        <div class="text-xs leading-relaxed text-gray-300">
          <strong class="block text-white mb-0.5">Lifetime gap summary</strong>
          ${lifetimeGapLabel}
          ${dblDelta>0?`<span class="ml-1 text-gray-400">The step-change adds <strong class="text-[#d4af37]">${dblDelta.toFixed(2)} extra doublings</strong> to your 40-year trajectory.</span>`:''}
        </div>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto">
        <table class="w-full text-xs border-collapse">
          <thead>
            <tr class="bg-[#d4af37]/6">
              <th class="text-left text-gray-400 font-bold px-3 py-2 border-b border-[#d4af37]/15 text-[10px] uppercase tracking-widest">Metric</th>
              <th class="text-right px-3 py-2 border-b border-[#d4af37]/15 text-[10px] uppercase tracking-widest">
                <span class="flex items-center justify-end gap-1.5">
                  <span class="w-2.5 h-2.5 rounded-full bg-[#4b5563]"></span>
                  <span class="text-gray-400 font-bold">Default</span>
                </span>
              </th>
              <th class="text-right px-3 py-2 border-b border-[#d4af37]/15 text-[10px] uppercase tracking-widest">
                <span class="flex items-center justify-end gap-1.5">
                  <span class="w-2.5 h-2.5 rounded-full bg-[#d4af37]"></span>
                  <span class="text-[#d4af37] font-bold">Designed</span>
                </span>
              </th>
              <th class="text-right text-gray-500 font-bold px-3 py-2 border-b border-[#d4af37]/15 text-[10px] uppercase tracking-widest">Gap</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(r=>`
            <tr class="border-b border-[#d4af37]/5 hover:bg-[#d4af37]/3 transition-colors">
              <td class="px-3 py-2.5 text-gray-400 font-medium">${r.m}</td>
              <td class="px-3 py-2.5 text-right font-mono text-gray-400">${r.d}</td>
              <td class="px-3 py-2.5 text-right font-mono font-bold text-[#d4af37]">${r.ds}</td>
              <td class="px-3 py-2.5 text-right font-mono text-[10px] ${r.good?'text-emerald-400':'text-red-400'}">${r.delta}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>

      <!-- How to act on this -->
      <div class="rounded-xl border border-white/8 bg-[#0a1628]/40 p-3 text-xs text-gray-400 leading-relaxed">
        <strong class="text-gray-300 block mb-1">💡 How to use this result</strong>
        The Designed Track assumes a single, deliberate structural move at <strong class="text-white">Year ${ey}</strong> that multiplies income by <strong class="text-[#d4af37]">${jm}×</strong>.
        That move could be: switching into an equity-based role, launching a business, moving from salaried to performance-pay, or acquiring an income-producing asset.
        The gap shown above is not guaranteed — it's the <em>potential cost of staying on the default path</em>.
      </div>
    `;
  }
}

// ── Preset loader for Calc 3 ──
function loadC3Preset(name){
  const presets={
    'career-switch':{start:'75,000',bg:3,ey:5,jm:2,pg:4},
    'equity-role':  {start:'120,000',bg:3,ey:8,jm:2.5,pg:5},
    'business':     {start:'80,000',bg:3,ey:10,jm:3,pg:7},
    'late':         {start:'100,000',bg:3,ey:20,jm:2,pg:4},
  };
  const p=presets[name];if(!p)return;
  const v=(id,val)=>{const el=document.getElementById(id);if(el){el.value=val;}};
  v('c3-start',p.start);v('c3-base-growth',p.bg);v('c3-event-year',p.ey);v('c3-jump',p.jm);v('c3-post-growth',p.pg);
  runC3();
}

// ═══════════════════════════════════════════════════════════
// CALCULATOR 4: SKILL ROI
// ═══════════════════════════════════════════════════════════
function initCalc4(){
  ['c4-cost','c4-hours','c4-prob','c4-delta','c4-years','c4-current'].forEach(id=>{
    const el=document.getElementById(id);
    if(el){
      if(id==='c4-cost'||id==='c4-delta'||id==='c4-current')el.addEventListener('blur',()=>fmtInput(el));
      el.addEventListener('input',runC4);
    }
  });
  runC4();
}
function runC4(){
  const cost=parseCur(document.getElementById('c4-cost').value)||0;
  const hrs=parseFloat(document.getElementById('c4-hours').value)||0;
  const prob=(parseFloat(document.getElementById('c4-prob').value)||0)/100;
  const delta=parseCur(document.getElementById('c4-delta').value)||0;
  const yrs=parseFloat(document.getElementById('c4-years').value)||1;
  const cur=parseCur(document.getElementById('c4-current').value)||1;

  const ev=prob*(delta*yrs)-(1-prob)*cost;
  const payback=(cost>0&&delta>0)?cost/(prob*delta):Infinity;
  const roi=cost>0?(ev/cost)*100:0;
  const hourlyEV=hrs>0?ev/hrs:0;
  const addsDoubling=(cur+delta)>=cur*2;

  const out=document.getElementById('c4-output');
  if(!out)return;

  const color=(v,good,warn)=>v>=good?'text-emerald-400':v>=warn?'text-amber-400':'text-red-400';

  out.innerHTML=`
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <div class="ec-card-soft p-3 text-center">
        <p class="text-[9px] text-gray-400 font-bold uppercase tracking-widest mb-1">Expected Value</p>
        <p class="font-mono text-lg font-bold ${ev>0?'text-[#d4af37]':'text-red-400'}">${fCur(ev,true)}</p>
      </div>
      <div class="ec-card-soft p-3 text-center">
        <p class="text-[9px] text-gray-400 font-bold uppercase tracking-widest mb-1">EV per Hour</p>
        <p class="font-mono text-lg font-bold ${color(hourlyEV,50,20)}">${fCur(hourlyEV,true)}/hr</p>
      </div>
      <div class="ec-card-soft p-3 text-center">
        <p class="text-[9px] text-gray-400 font-bold uppercase tracking-widest mb-1">Payback Period</p>
        <p class="font-mono text-lg font-bold ${color(1/Math.max(payback,0.01),0.33,0.14)}">${isFinite(payback)?payback.toFixed(1)+' yrs':'∞'}</p>
      </div>
      <div class="ec-card-soft p-3 text-center">
        <p class="text-[9px] text-gray-400 font-bold uppercase tracking-widest mb-1">Expected ROI</p>
        <p class="font-mono text-lg font-bold ${color(roi,0,-50)}">${roi.toFixed(0)}%</p>
      </div>
    </div>
    <div class="rounded-xl p-4 text-center text-sm font-bold ${addsDoubling?'bg-emerald-500/10 border border-emerald-500/25 text-emerald-400':'bg-[#0a1628]/60 border border-[#d4af37]/15 text-gray-400'}">
      ${addsDoubling
        ?`✅ Adds a doubling rung — income delta (${fCur(delta,true)}/yr) crosses the 2× threshold from current income (${fCur(cur,true)})`
        :`— Does not add a full doubling rung yet. Delta of ${fCur(delta,true)}/yr from ${fCur(cur,true)} = ${fPct(delta/cur)} lift. Need ${fCur(cur,'compact')} more delta to double.`}
    </div>
  `;
}

// ═══════════════════════════════════════════════════════════
// LOAD EXAMPLE
// ═══════════════════════════════════════════════════════════
function loadExample(id){
  const p=PROFILES.find(x=>x.id===id);
  if(!p||!window._setCalc1)return;
  window._setCalc1(p.low,p.high);
  document.getElementById('calc1').scrollIntoView({behavior:'smooth',block:'start'});
  // Button flash
  document.querySelectorAll('.try-btns button,[onclick*="loadExample"]').forEach(b=>{
    if(b.getAttribute('onclick')&&b.getAttribute('onclick').includes(`'${id}'`)){
      b.style.background='rgba(212,175,55,0.2)';b.style.color='#d4af37';b.style.borderColor='rgba(212,175,55,0.5)';
      setTimeout(()=>{b.style.background='';b.style.color='';b.style.borderColor='';},1500);
    }
  });
}

// ═══════════════════════════════════════════════════════════
// SVG DIAGRAMS
// ═══════════════════════════════════════════════════════════
function renderDiagrams(){
  const d1=document.getElementById('diag1');
  if(d1)d1.innerHTML=`
<svg viewBox="0 0 480 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Wage curve vs step-change curve">
  <defs>
    <linearGradient id="sg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6c63ff" stop-opacity="0.2"/><stop offset="100%" stop-color="#6c63ff" stop-opacity="0.01"/></linearGradient>
    <linearGradient id="wg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#aaa" stop-opacity="0.08"/><stop offset="100%" stop-color="#aaa" stop-opacity="0.01"/></linearGradient>
  </defs>
  <line x1="55" y1="18" x2="55" y2="215" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/>
  <line x1="55" y1="215" x2="460" y2="215" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/>
  <line x1="55" y1="170" x2="460" y2="170" stroke="rgba(255,255,255,0.08)" stroke-width="0.5" stroke-dasharray="3,3"/>
  <line x1="55" y1="120" x2="460" y2="120" stroke="rgba(255,255,255,0.08)" stroke-width="0.5" stroke-dasharray="3,3"/>
  <line x1="55" y1="70"  x2="460" y2="70"  stroke="rgba(255,255,255,0.08)" stroke-width="0.5" stroke-dasharray="3,3"/>
  <text x="50" y="219" fill="#9ca3af" font-size="9" text-anchor="end" font-family="monospace">1×</text>
  <text x="50" y="174" fill="#9ca3af" font-size="9" text-anchor="end" font-family="monospace">2×</text>
  <text x="50" y="124" fill="#9ca3af" font-size="9" text-anchor="end" font-family="monospace">4×</text>
  <text x="50" y="74"  fill="#9ca3af" font-size="9" text-anchor="end" font-family="monospace">8×</text>
  <text x="55"  y="230" fill="#9ca3af" font-size="9" text-anchor="middle" font-family="sans-serif">Yr 0</text>
  <text x="157" y="230" fill="#9ca3af" font-size="9" text-anchor="middle" font-family="sans-serif">Yr 10</text>
  <text x="258" y="230" fill="#9ca3af" font-size="9" text-anchor="middle" font-family="sans-serif">Yr 20</text>
  <text x="360" y="230" fill="#9ca3af" font-size="9" text-anchor="middle" font-family="sans-serif">Yr 30</text>
  <text x="450" y="230" fill="#9ca3af" font-size="9" text-anchor="middle" font-family="sans-serif">Yr 40</text>
  <path d="M55,215 C155,208 280,195 450,172" stroke="#9ca3af" stroke-width="2" fill="none" stroke-dasharray="6,3"/>
  <path d="M55,215 C155,208 280,195 450,172 L450,215 L55,215 Z" fill="url(#wg1)"/>
  <text x="445" y="167" fill="#9ca3af" font-size="9" text-anchor="end" font-family="sans-serif">+3%/yr linear</text>
  <path d="M55,215 L157,210 L157,158 C210,148 235,142 258,140 L258,88 C315,72 375,62 450,55" stroke="#6c63ff" stroke-width="2.5" fill="none" stroke-linejoin="round"/>
  <path d="M55,215 L157,210 L157,158 C210,148 235,142 258,140 L258,88 C315,72 375,62 450,55 L450,215 L55,215Z" fill="url(#sg1)"/>
  <circle cx="157" cy="158" r="5" fill="#d4af37"/>
  <text x="165" y="153" fill="#d4af37" font-size="8.5" font-family="sans-serif">Credential / Equity</text>
  <circle cx="258" cy="88" r="5" fill="#00d4aa"/>
  <text x="266" y="83" fill="#00d4aa" font-size="8.5" font-family="sans-serif">Ownership</text>
  <text x="445" y="49" fill="#6c63ff" font-size="10" font-weight="700" text-anchor="end" font-family="sans-serif">8.5×</text>
  <text x="258" y="248" fill="#9ca3af" font-size="9" text-anchor="middle" font-family="sans-serif">Career Timeline (40 Years)</text>
</svg>`;

  const d2=document.getElementById('diag2');
  if(d2)d2.innerHTML=`
<svg viewBox="0 0 480 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Four step-change mechanisms">
  <circle cx="240" cy="135" r="46" fill="#1a2d4a" stroke="#6c63ff" stroke-width="1.5"/>
  <text x="240" y="129" fill="#e5e7eb" font-size="10" font-weight="700" text-anchor="middle" font-family="sans-serif">Step-Change</text>
  <text x="240" y="145" fill="#e5e7eb" font-size="10" font-weight="700" text-anchor="middle" font-family="sans-serif">Mechanisms</text>
  <line x1="196" y1="104" x2="122" y2="66" stroke="rgba(255,255,255,0.2)" stroke-width="1.2"/>
  <line x1="284" y1="104" x2="358" y2="66" stroke="rgba(255,255,255,0.2)" stroke-width="1.2"/>
  <line x1="196" y1="166" x2="122" y2="204" stroke="rgba(255,255,255,0.2)" stroke-width="1.2"/>
  <line x1="284" y1="166" x2="358" y2="204" stroke="rgba(255,255,255,0.2)" stroke-width="1.2"/>
  <rect x="14" y="18" width="148" height="82" rx="10" fill="#0d1d35" stroke="#ffb800" stroke-width="1.5"/>
  <text x="22" y="38" fill="#f0d060" font-size="9.5" font-weight="700" font-family="sans-serif">🎓  CREDENTIAL GATE</text>
  <text x="22" y="54" fill="#d1d5db" font-size="9" font-family="sans-serif">License / certification</text>
  <text x="22" y="67" fill="#d1d5db" font-size="9" font-family="sans-serif">restricts supply, raises</text>
  <text x="22" y="80" fill="#d1d5db" font-size="9" font-family="sans-serif">pay floor durably.</text>
  <text x="22" y="93" fill="#f0d060" font-size="8.5" font-family="monospace">MD · JD · CPA · PE Lic.</text>
  <rect x="318" y="18" width="148" height="82" rx="10" fill="#0d1d35" stroke="#00a87a" stroke-width="1.5"/>
  <text x="326" y="38" fill="#00d4aa" font-size="9.5" font-weight="700" font-family="sans-serif">🏢  OWNERSHIP ECON.</text>
  <text x="326" y="54" fill="#d1d5db" font-size="9" font-family="sans-serif">Profit distributions scale</text>
  <text x="326" y="67" fill="#d1d5db" font-size="9" font-family="sans-serif">with enterprise value,</text>
  <text x="326" y="80" fill="#d1d5db" font-size="9" font-family="sans-serif">not personal hours.</text>
  <text x="326" y="93" fill="#00d4aa" font-size="8.5" font-family="monospace">Practice · LLC · DSO</text>
  <rect x="14" y="170" width="148" height="82" rx="10" fill="#0d1d35" stroke="#5b54e0" stroke-width="1.5"/>
  <text x="22" y="190" fill="#a5b4fc" font-size="9.5" font-weight="700" font-family="sans-serif">📈  EQUITY PARTIC.</text>
  <text x="22" y="206" fill="#d1d5db" font-size="9" font-family="sans-serif">Claim on future enterprise</text>
  <text x="22" y="219" fill="#d1d5db" font-size="9" font-family="sans-serif">value. Often excluded</text>
  <text x="22" y="232" fill="#d1d5db" font-size="9" font-family="sans-serif">from BLS wage data.</text>
  <text x="22" y="245" fill="#a5b4fc" font-size="8.5" font-family="monospace">RSU · Option · Carry</text>
  <rect x="318" y="170" width="148" height="82" rx="10" fill="#0d1d35" stroke="#e85555" stroke-width="1.5"/>
  <text x="326" y="190" fill="#fca5a5" font-size="9.5" font-weight="700" font-family="sans-serif">💰  PERFORMANCE PAY</text>
  <text x="326" y="206" fill="#d1d5db" font-size="9" font-family="sans-serif">Output → income formula.</text>
  <text x="326" y="219" fill="#d1d5db" font-size="9" font-family="sans-serif">Breaks hours-for-pay</text>
  <text x="326" y="232" fill="#d1d5db" font-size="9" font-family="sans-serif">ceiling entirely.</text>
  <text x="326" y="245" fill="#fca5a5" font-size="8.5" font-family="monospace">Commission · Bonus · %</text>
</svg>`;

  // Diagram 3: Flywheel
  const d3=document.getElementById('diag3');
  if(d3){
    const steps=[
      {label:'First\nPrinciples',color:'#6c63ff',a:-90},
      {label:'Build\nProof',color:'#8c7eff',a:-38},
      {label:'Systemize',color:'#00d4aa',a:13},
      {label:'Distribute',color:'#00c4a0',a:64},
      {label:'Negotiate\n/ Own',color:'#d4af37',a:115},
      {label:'Reinvest',color:'#f59e0b',a:166},
      {label:'Repeat',color:'#ef4444',a:217},
    ];
    const cx=240,cy=160,r=110;
    const nodes=steps.map(s=>({...s,x:cx+r*Math.cos(s.a*Math.PI/180),y:cy+r*Math.sin(s.a*Math.PI/180)}));
    const arrs=nodes.map((n,i)=>{
      const nx=nodes[(i+1)%nodes.length];
      const dx=nx.x-n.x,dy=nx.y-n.y,len=Math.sqrt(dx*dx+dy*dy);
      return{x1:n.x+dx/len*34,y1:n.y+dy/len*34,x2:nx.x-dx/len*34,y2:nx.y-dy/len*34,c:n.color,id:`a${i}`};
    });
    const svgNS='http://www.w3.org/2000/svg';
    const defs=arrs.map(a=>`<marker id="${a.id}" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3z" fill="${a.c}" opacity="0.7"/></marker>`).join('');
    const arrLines=arrs.map(a=>`<line x1="${a.x1.toFixed(1)}" y1="${a.y1.toFixed(1)}" x2="${a.x2.toFixed(1)}" y2="${a.y2.toFixed(1)}" stroke="${a.c}" stroke-width="1.5" marker-end="url(#${a.id})" opacity="0.65"/>`).join('');
    const nodesSvg=nodes.map(n=>{
      const ls=n.label.split('\n');
      return`<circle cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="30" fill="#0d1d35" stroke="${n.color}" stroke-width="1.8"/>
      ${ls.map((l,i)=>`<text x="${n.x.toFixed(1)}" y="${(n.y-4+(i)*13+(ls.length===1?4:0)).toFixed(1)}" fill="${n.color}" font-size="9" font-weight="700" text-anchor="middle" font-family="sans-serif">${l}</text>`).join('')}`;
    }).join('');
    d3.innerHTML=`<svg viewBox="0 0 480 320" xmlns="${svgNS}" role="img" aria-label="Structural edge flywheel">
      <defs>${defs}</defs>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="54"/>
      ${arrLines}${nodesSvg}
      <circle cx="${cx}" cy="${cy}" r="38" fill="#0d1d35" stroke="rgba(108,99,255,0.4)" stroke-width="1"/>
      <text x="${cx}" y="${cy-6}" fill="#a5b4fc" font-size="10" font-weight="700" text-anchor="middle" font-family="sans-serif">STRUCTURAL</text>
      <text x="${cx}" y="${cy+8}" fill="#a5b4fc" font-size="10" font-weight="700" text-anchor="middle" font-family="sans-serif">EDGE</text>
      <text x="${cx}" y="${cy+20}" fill="#6b7280" font-size="8" text-anchor="middle" font-family="sans-serif">flywheel</text>
    </svg>`;
  }

  // Diagram 4: Choice Map
  const d4=document.getElementById('diag4');
  if(d4)d4.innerHTML=`
<svg viewBox="0 0 480 310" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Conscious choice map">
  <text x="125" y="18" fill="#9ca3af" font-size="10" font-weight="700" text-anchor="middle" font-family="sans-serif">DEFAULT DRIFT</text>
  <text x="355" y="18" fill="#a5b4fc" font-size="10" font-weight="700" text-anchor="middle" font-family="sans-serif">DESIGNED PATH</text>
  <line x1="240" y1="8" x2="240" y2="302" stroke="rgba(255,255,255,0.12)" stroke-width="0.8" stroke-dasharray="4,4"/>
  ${[50,108,166,224,282].map((y,i)=>`
    <line x1="30" y1="${y}" x2="465" y2="${y}" stroke="rgba(255,255,255,0.06)" stroke-width="0.5"/>
    <text x="26" y="${y+4}" fill="#6b7280" font-size="8" text-anchor="end" font-family="monospace">Yr ${[0,8,16,25,40][i]}</text>
  `).join('')}
  ${[['📋 Take first available job','#9ca3af','rgba(255,255,255,0.04)'],[' 🔄 Hope for promotion cycle','#9ca3af','rgba(255,255,255,0.04)'],['⏳ "Waiting my turn" mentality','#9ca3af','rgba(255,255,255,0.04)'],['😐 No ownership, marginal raises','#9ca3af','rgba(255,255,255,0.04)'],['≈ 1.5–2× income over 40 years','#6b7280','rgba(255,255,255,0.02)']].map(([t,c,bg],i)=>`
    <rect x="30" y="${38+i*58}" width="195" height="22" rx="6" fill="${bg}" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
    <text x="128" y="${53+i*58}" fill="${c}" font-size="8.5" text-anchor="middle" font-family="sans-serif">${t}</text>
  `).join('')}
  ${[['🎯 Choose metric + mechanism','#6c63ff','rgba(108,99,255,0.08)','#6c63ff'],['📜 Credential / equity install','#d4af37','rgba(212,175,55,0.08)','#d4af37'],['🏢 Ownership / practice stake','#00d4aa','rgba(0,212,170,0.08)','#00d4aa'],['📈 Reinvest + systemize layer','#6c63ff','rgba(108,99,255,0.08)','#6c63ff'],['≈ 4–10× income + portfolio','#6c63ff','rgba(108,99,255,0.12)','#6c63ff']].map(([t,tc,bg,bc],i)=>`
    <rect x="255" y="${38+i*58}" width="195" height="22" rx="6" fill="${bg}" stroke="${bc}" stroke-width="1.5"/>
    <text x="352" y="${53+i*58}" fill="${tc}" font-size="8.5" font-weight="600" text-anchor="middle" font-family="sans-serif">${t}</text>
    ${i>0&&i<4?`<circle cx="352" cy="${38+i*58}" r="4" fill="${bc}"/>`:''}`).join('')}
</svg>`;
}

// ═══════════════════════════════════════════════════════════
// CASE CARDS — Matrix-aligned (High Prob / High Payoff)
// ═══════════════════════════════════════════════════════════

// Map matrix click IDs → CASE_CARDS array index
const MATRIX_ID_MAP = {
  'employee-arb':0, 'software':1, 'edge':2, 'sales':3,
  'realestate':4, 'assistedliving':5, 'leadgen':6, 'digitalagency':7
};

function loadMatrixExample(id){
  const idx = MATRIX_ID_MAP[id];
  if(idx === undefined) return;
  const target = document.getElementById('case-grid');
  if(target){
    target.scrollIntoView({behavior:'smooth', block:'start'});
    // Highlight the card after scroll
    setTimeout(()=>{
      const cards = target.querySelectorAll('article');
      if(cards[idx]){
        cards[idx].style.borderColor = '#d4af37';
        cards[idx].style.boxShadow = '0 0 0 2px rgba(212,175,55,0.4)';
        setTimeout(()=>{ cards[idx].style.borderColor=''; cards[idx].style.boxShadow=''; }, 2000);
      }
    }, 600);
  }
}

function buildCaseCards(){
  const grid = document.getElementById('case-grid');
  if(!grid || typeof CASE_CARDS === 'undefined') return;
  grid.innerHTML = CASE_CARDS.map((c, i) => `
    <article class="ec-card p-4 flex flex-col gap-3 hover:border-[#d4af37]/50 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#d4af37]/5" id="matrix-card-${i}">
      <!-- Header -->
      <div class="flex items-start gap-3">
        <div class="text-2xl flex-shrink-0 mt-0.5">${c.icon}</div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap mb-0.5">
            <span class="text-[8px] font-bold uppercase tracking-wider text-[#d4af37]/60 bg-[#d4af37]/8 px-1.5 py-0.5 rounded">${c.quadrant}</span>
            <span class="text-[9px] font-mono font-bold text-emerald-400">${c.payoff}</span>
          </div>
          <h3 class="text-white font-bold text-sm leading-tight">${c.title}</h3>
        </div>
      </div>
      <!-- Path steps -->
      <ul class="space-y-1.5 flex-1">
        ${c.path.map(line => `<li class="text-[11px] text-gray-400 flex items-start gap-1.5 leading-snug">
          <i class="fas fa-chevron-right text-[#d4af37]/50 text-[8px] mt-1 flex-shrink-0"></i>${line}
        </li>`).join('')}
      </ul>
      <!-- Why it works -->
      <div class="bg-emerald-500/5 border-l-2 border-emerald-500/40 rounded-r-lg px-3 py-2">
        <p class="text-[9px] font-bold text-emerald-400/80 uppercase tracking-wider mb-1">Why it works</p>
        <p class="text-[10px] text-gray-400 leading-relaxed">${c.why}</p>
      </div>
      <!-- Mechanism tag -->
      <div class="bg-[#d4af37]/6 border-l-2 border-[#d4af37]/50 rounded-r-lg px-3 py-2">
        <p class="text-[9px] font-bold text-[#d4af37]/70 uppercase tracking-wider mb-0.5">Mechanism</p>
        <p class="text-[10px] font-semibold text-white">${c.mechanism}</p>
      </div>
    </article>
  `).join('');
}


// ═══════════════════════════════════════════════════════════
// FAQ
// ═══════════════════════════════════════════════════════════
function buildFAQ(){
  const list=document.getElementById('faq-list');
  if(!list||typeof FAQ_DATA==='undefined')return;
  list.innerHTML=FAQ_DATA.map((f,i)=>`
    <details class="faq-item ec-card overflow-hidden" ${i===0?'open':''}>
      <summary class="px-5 py-4 text-sm font-semibold text-white hover:bg-[#d4af37]/5 transition-colors">${f.q}</summary>
      <div class="px-5 pb-5 pt-1 text-sm text-gray-400 leading-relaxed border-t border-[#d4af37]/10">${f.a}</div>
    </details>
  `).join('');
}

// ═══════════════════════════════════════════════════════════
// SHARE MODAL
// ═══════════════════════════════════════════════════════════
function openShareModal(){
  const m=document.getElementById('share-modal');
  if(!m)return;
  m.style.display='flex'; m.removeAttribute('hidden');
  document.body.style.overflow='hidden';
  setTimeout(drawShareCard,60);
}
function closeShareModal(){
  const m=document.getElementById('share-modal');
  if(!m)return;
  m.style.display='none'; m.setAttribute('hidden','');
  document.body.style.overflow='';
}
function drawShareCard(){
  const c=document.getElementById('share-canvas');
  if(!c)return;
  const ctx=c.getContext('2d');
  const w=c.width,h=c.height;
  // BG
  const bg=ctx.createLinearGradient(0,0,w,h);
  bg.addColorStop(0,'#0a1628'); bg.addColorStop(1,'#0d1d35');
  ctx.fillStyle=bg; ctx.fillRect(0,0,w,h);
  // Gold border
  ctx.strokeStyle='#d4af37'; ctx.lineWidth=2;
  ctx.strokeRect(2,2,w-4,h-4);
  // Logo
  ctx.fillStyle='#d4af37'; ctx.font='bold 16px serif'; ctx.fillText('Ekantik Capital — The Doubling Engine',28,36);
  ctx.fillStyle='#9ca3af'; ctx.font='11px sans-serif'; ctx.fillText('Stop picking jobs. Pick mechanisms.',28,54);
  // Divider
  ctx.strokeStyle='rgba(212,175,55,0.15)'; ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(28,66);ctx.lineTo(w-28,66);ctx.stroke();
  // Stats
  const r=GR;
  const stats=[
    {l:'MULTIPLE',v:r.multiple!==null?fMult(r.multiple):'—',c:'#d4af37'},
    {l:'DOUBLINGS',v:r.doublings!==null?fDbl(r.doublings):'—',c:'#00d4aa'},
    {l:'CAGR (40yr)',v:r.cagr!==null?fPct(r.cagr):'—',c:'#60a5fa'},
    {l:'YRS/DOUBLING',v:r.ypd!==null?(isFinite(r.ypd)?r.ypd.toFixed(1)+'y':'∞'):'—',c:'#e5e7eb'},
  ];
  const bw=(w-56-24)/4;
  stats.forEach(({l,v,c},i)=>{
    const bx=28+i*(bw+8),by=80;
    ctx.fillStyle='rgba(212,175,55,0.06)';
    ctx.beginPath();ctx.roundRect(bx,by,bw,76,6);ctx.fill();
    ctx.strokeStyle='rgba(212,175,55,0.15)';ctx.lineWidth=1;
    ctx.beginPath();ctx.roundRect(bx,by,bw,76,6);ctx.stroke();
    ctx.fillStyle='#6b7280';ctx.font='bold 9px sans-serif';ctx.textAlign='center';
    ctx.fillText(l,bx+bw/2,by+18);
    ctx.fillStyle=c;ctx.font='bold 20px monospace';
    ctx.fillText(v,bx+bw/2,by+50);
    ctx.textAlign='left';
  });
  if(r.edgeScore!==null){
    ctx.fillStyle='rgba(212,175,55,0.06)';ctx.beginPath();ctx.roundRect(28,168,w-56,36,6);ctx.fill();
    ctx.fillStyle='#6b7280';ctx.font='bold 9px sans-serif';ctx.fillText('EDGE SCORE',42,191);
    ctx.fillStyle='#d4af37';ctx.font='bold 16px monospace';ctx.fillText(Math.round(r.edgeScore)+' / 100',160,191);
  }
  if(r.low&&r.high){ctx.fillStyle='#374151';ctx.font='10px monospace';ctx.fillText(`${fCur(r.low,true)} → ${fCur(r.high,true)}`,28,h-34);}
  ctx.fillStyle='#374151';ctx.font='8.5px sans-serif';ctx.fillText('Educational use only · Percentiles ≠ guarantees · Not investment advice · dashboard.ekantikcapital.com',28,h-14);
}
function downloadShareCard(){
  drawShareCard();
  const c=document.getElementById('share-canvas');
  if(!c)return;
  const a=document.createElement('a');a.download='doubling-engine-result.png';a.href=c.toDataURL();a.click();
}
function copyShareLink(){
  const url=window.location.href.split('#')[0]+'#calculators';
  navigator.clipboard.writeText(url).then(()=>{
    const b=document.querySelector('#share-modal .btn-outline-gold');
    if(b){const o=b.textContent;b.textContent='✓ Copied!';setTimeout(()=>b.textContent=o,2000);}
  }).catch(()=>prompt('Copy this link:',url));
}

// ═══════════════════════════════════════════════════════════
// NAV + SCROLL
// ═══════════════════════════════════════════════════════════
function initNav(){
  const tog=document.getElementById('nav-toggle');
  const nav=document.getElementById('mobile-nav');
  const icon=document.getElementById('nav-icon');
  if(tog&&nav){
    tog.addEventListener('click',()=>{
      const open=nav.classList.toggle('open');
      icon.className=open?'fas fa-times text-lg':'fas fa-bars text-lg';
    });
    nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');icon.className='fas fa-bars text-lg';}));
    document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!tog.contains(e.target)){nav.classList.remove('open');icon.className='fas fa-bars text-lg';}});
  }
  // Smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click',e=>{
      const t=document.querySelector(a.getAttribute('href'));
      if(t){e.preventDefault();const hH=80;window.scrollTo({top:t.getBoundingClientRect().top+window.scrollY-hH-8,behavior:'smooth'});}
    });
  });
  // Scroll progress + header shadow
  window.addEventListener('scroll',()=>{
    const s=window.scrollY;const tot=document.body.scrollHeight-window.innerHeight;
    const bar=document.getElementById('scroll-bar');
    if(bar)bar.style.width=(tot>0?s/tot*100:0)+'%';
    const hdr=document.getElementById('site-header');
    if(hdr)hdr.style.boxShadow=s>10?'0 4px 32px rgba(0,0,0,0.5)':'';
  },{passive:true});
}

// Blueprint form
function initBlueprintForm(){
  const form=document.getElementById('blueprint-form');
  const msg=document.getElementById('blueprint-msg');
  if(!form)return;
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const em=document.getElementById('blueprint-email').value;
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){msg.className='text-red-400 text-sm font-semibold';msg.textContent='Please enter a valid email address.';return;}
    msg.className='text-emerald-400 text-sm font-semibold';
    msg.textContent='✓ Blueprint sent! Check your inbox. (Demo mode — replace with your ESP endpoint.)';
    form.reset();
  });
}

// Entrance animations
function initAnimations(){
  if(!('IntersectionObserver' in window))return;
  const obs=new IntersectionObserver(entries=>{
    entries.forEach(e=>{if(e.isIntersecting){e.target.style.opacity='1';e.target.style.transform='translateY(0)';obs.unobserve(e.target);}});
  },{threshold:0.08,rootMargin:'0px 0px -30px 0px'});
  document.querySelectorAll('.ec-card,.ec-card-soft,article').forEach((el,i)=>{
    el.style.opacity='0';el.style.transform='translateY(18px)';el.style.transition=`opacity 0.45s ease ${(i%4)*0.06}s,transform 0.45s ease ${(i%4)*0.06}s`;
    obs.observe(el);
  });
}

// Modal close on overlay / Escape
document.addEventListener('click',e=>{const m=document.getElementById('share-modal');if(m&&m.style.display!=='none'&&e.target===m)closeShareModal();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeShareModal();});

// Resize: redraw charts
let resizeT;
window.addEventListener('resize',()=>{
  clearTimeout(resizeT);resizeT=setTimeout(()=>{
    if(c1Chart)c1Chart.resize();if(c3Chart)c3Chart.resize();
  },200);
});

// ── BOOT ────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded',()=>{
  initNav();
  buildHeroLadder();
  buildProofTable();
  initCalc1();
  initCalc2();
  initCalc3();
  initCalc4();
  renderDiagrams();
  buildCaseCards();
  buildFAQ();
  initBlueprintForm();
  setTimeout(initAnimations, 200);
  // Pre-load physician example
  setTimeout(()=>{
    if(window._setCalc1){
      const ph=PROFILES.find(p=>p.id==='physician');
      if(ph)window._setCalc1(ph.low,ph.high);
    }
  },300);
  console.log('⚙ The Doubling Engine (Ekantik Capital) — loaded. Edit js/data.js to customize examples.');
});
