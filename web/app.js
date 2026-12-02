{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const B=(en,bn)=>`<span class="en">${en}</span><span class="bn">${bn}</span>`;
const Bd=(en,bn)=>`<div class="en">${en}</div><div class="bn">${bn}</div>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ctl=()=>`<div class="ctl"><button data-act="back">${B('Back','পিছনে')}</button><button data-act="play" class="pri">${B('Play / pause','চালান / থামান')}</button><button data-act="step">${B('Next','পরের ধাপ')}</button><button data-act="reset">${B('Reset','শুরু')}</button></div><p class="cap" aria-live="polite"></p>`;
const mk=(id,cls)=>`<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="${cls}"/></marker>`;

function stepper(root,n,draw,ms){
  let i=0,t=null;const N=()=>typeof n==='function'?n():n;const cap=$('.cap',root);
  const go=k=>{const m=N();i=((k%m)+m)%m;draw(i,cap)};
  const stop=()=>{clearInterval(t);t=null;root.classList.remove('run')};
  root.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a||!root.contains(a))return;
    const act=a.dataset.act;
    if(act==='play'){if(t){stop();return}if(i>=N()-1)go(0);root.classList.add('run');
      t=setInterval(()=>{if(i>=N()-1)stop();else go(i+1)},ms||1300)}
    else{stop();go(act==='step'?i+1:act==='back'?i-1:0)}});
  go(0);return{go,stop,get i(){return i}};
}
const A={};

/* 1 convolution */
A.conv={html:`<div class="anim"><div class="fig"><svg viewBox="0 0 600 290" role="img" aria-label="Convolution kernel sliding over an image"></svg></div>${ctl()}</div>`,
init(r){const svg=$('svg',r);const x=[...Array(6)].map(()=>[0,0,0,1,1,1]);const w=[[-1,0,1],[-1,0,1],[-1,0,1]];
const out=(a,b)=>{let s=0;for(let m=0;m<3;m++)for(let n=0;n<3;n++)s+=w[m][n]*x[a+m][b+n];return s};
stepper(r,16,(i,cap)=>{const rr=Math.floor(i/4),c=i%4;let h=`<text x="20" y="28" font-weight="600">Input 6×6</text><text x="250" y="28" font-weight="600">Kernel 3×3</text><text x="410" y="28" font-weight="600">Output 4×4</text>`;
for(let a=0;a<6;a++)for(let b=0;b<6;b++){const v=x[a][b];h+=`<rect x="${20+b*34}" y="${42+a*34}" width="32" height="32" rx="4" fill="${v?'#dbe4f7':'#1b2a4a'}"/><text x="${36+b*34}" y="${63+a*34}" text-anchor="middle" style="fill:${v?'#0b1f4b':'#dbe4f7'}">${v}</text>`}
h+=`<rect x="${18+c*34}" y="${40+rr*34}" width="104" height="104" rx="6" class="hl"/>`;
for(let a=0;a<3;a++)for(let b=0;b<3;b++){const v=w[a][b];h+=`<rect x="${250+b*34}" y="${76+a*34}" width="32" height="32" rx="4" class="box"/><text x="${266+b*34}" y="${97+a*34}" text-anchor="middle" class="${v<0?'ac':v>0?'ok':'mu'}">${v}</text>`}
h+=`<text x="300" y="200" text-anchor="middle" class="mu" font-size="12">vertical-edge detector</text>`;
for(let k=0;k<16;k++){const a=Math.floor(k/4),b=k%4,v=out(a,b),on=k<=i;h+=`<rect x="${410+b*42}" y="${60+a*42}" width="40" height="40" rx="5" class="${k===i?'cur':'box'}"${on&&v?' style="fill:var(--accs)"':''}/>${on?`<text x="${430+b*42}" y="${85+a*42}" text-anchor="middle">${v}</text>`:''}`}
svg.innerHTML=h;const v=out(rr,c);
cap.innerHTML=B(`Window at row ${rr}, col ${c}: multiply the 9 pairs and add → <b>${v}</b>. ${v?'A large value: the stamp found its pattern, a dark→bright vertical edge.':'Zero: the region is flat, no edge here.'}`,`সারি ${rr}, কলাম ${c}: ৯ জোড়া গুণ করে যোগ → <b>${v}</b>। ${v?'বড় মান: সিল তার প্যাটার্ন পেয়েছে, অন্ধকার→উজ্জ্বল খাড়া কিনারা।':'শূন্য: জায়গাটা সমান, কিনারা নেই।'}`)},900)}};

/* 2 training loop */
A.train={html:`<div class="anim"><div class="opt"><label class="tg"><input type="checkbox" class="of"> ${B('Show overfitting','Overfitting দেখান')}</label></div><div class="fig"><svg viewBox="0 0 620 290" role="img" aria-label="Training loop and loss curves"></svg></div>${ctl()}</div>`,
init(r){const svg=$('svg',r),of=$('.of',r),E=40;
const tr=e=>0.08+0.82*Math.exp(-e/8);
const va=e=>of.checked?tr(e)+0.04+(e>16?(e-16)*0.014:0):tr(e)+0.05+0.012*Math.sin(e*1.3);
const P=[[75,80,'Forward'],[215,80,'Loss'],[215,200,'Backward'],[75,200,'Update']];
const C=[['Forward: a batch of CT patches goes through the network and comes out as a prediction.','Forward: CT patch-এর একটা batch নেটওয়ার্কের মধ্য দিয়ে গিয়ে prediction হয়।'],['Loss: compare the prediction with the label and get one number: how wrong.','Loss: prediction-কে লেবেলের সাথে মিলিয়ে একটা সংখ্যা: কতটা ভুল।'],['Backward: autograd computes the gradient, how each weight should change to lower the loss.','Backward: autograd gradient বের করে — loss কমাতে প্রতিটা weight কীভাবে বদলাবে।'],['Update: the optimizer moves every weight a small step downhill: w ← w − η·grad.','Update: optimizer প্রতিটা weight একটু ঢাল বেয়ে নামায়: w ← w − η·grad।']];
const st=stepper(r,E*4,(k,cap)=>{const e=Math.floor(k/4),p=k%4;let h=`<defs>${mk('trA','mk')}</defs>`;
const ar=[[127,80,163,80],[215,102,215,178],[163,200,127,200],[75,178,75,102]];
ar.forEach(([a,b,c,d],q)=>{h+=`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" class="lnk${q===p?' on':''}" marker-end="url(#trA)"/>`});
P.forEach(([x,y,n],q)=>{h+=`<rect x="${x-52}" y="${y-22}" width="104" height="44" rx="10" class="${q===p?'cur':'box'}"/><text x="${x}" y="${y+5}" text-anchor="middle" font-weight="600">${n}</text>`});
h+=`<text x="145" y="146" text-anchor="middle" class="mu">epoch ${e+1} / ${E}</text>`;
const X0=310,X1=600,Y0=250,Y1=30,sx=v=>X0+v/(E-1)*(X1-X0),sy=v=>Y0-v*(Y0-Y1);
h+=`<line x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}" class="ax"/><line x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y1}" class="ax"/><text x="${X1}" y="${Y0+20}" text-anchor="end" class="mu" font-size="12">epoch</text><text x="${X0+6}" y="${Y1+4}" class="mu" font-size="12">loss</text>`;
const pts=f=>[...Array(e+1)].map((_,q)=>`${sx(q).toFixed(1)},${sy(f(q)).toFixed(1)}`).join(' ');
h+=`<polyline points="${pts(tr)}" class="cv1"/><polyline points="${pts(va)}" class="cv2"/><text x="${X1-4}" y="${Y1+18}" text-anchor="end" font-size="12" class="c1t">training</text><text x="${X1-4}" y="${Y1+36}" text-anchor="end" font-size="12" class="c2t">validation</text>`;
svg.innerHTML=h;let en=C[p][0],bn=C[p][1];
if(of.checked&&e>18){en+=' <b>Validation loss is rising while training loss falls: overfitting. Keep the best checkpoint and stop early.</b>';bn+=' <b>Training loss কমছে কিন্তু validation বাড়ছে: overfitting। সেরা checkpoint রেখে আগেই থামুন।</b>'}
cap.innerHTML=B(en,bn)},260);of.addEventListener('change',()=>st.go(st.i))}};

/* 3 UNet++ */
A.unet={html:`<div class="anim"><div class="opt"><div class="seg" data-g="mode"><button data-v="pp" class="sel">UNet++</button><button data-v="u">U-Net</button></div><div class="seg" data-g="d"><button data-v="1">L1</button><button data-v="2">L2</button><button data-v="3">L3</button><button data-v="4" class="sel">L4</button></div></div><div class="fig tall"><svg viewBox="0 0 640 390" role="img" aria-label="UNet++ forward pass"></svg></div>${ctl()}</div>`,
init(r){const svg=$('svg',r);let mode='pp',d=4;const f=[32,64,128,256,512];
const px=(i,j)=>70+(j+i/2)*112,py=i=>100+i*66;
const inc=(i,j)=>mode==='pp'?i+j<=d:(j===0&&i<=d)||(j>0&&i+j===d);
const order=()=>{const o=[];for(let j=0;j<=4;j++)for(let i=0;i<=4-j;i++)if(inc(i,j))o.push([i,j]);return o};
let ord=order();
const draw=(k,cap)=>{const cur=ord[k],fin=k>=ord.length,K=a=>a.join(','),done=new Set(ord.slice(0,k).map(K));let h=`<defs>${mk('uA','mk')}${mk('uB','mka')}</defs>`;
const E=[];for(let i=0;i<4;i++)E.push([[i,0],[i+1,0],'d']);
for(let i=0;i<=4;i++)for(let j=1;j<=4-i;j++){E.push([[i+1,j-1],[i,j],'u']);E.push([mode==='pp'?[i,j-1]:[i,0],[i,j],'s'])}
for(const [a,b,t] of E){if(!inc(a[0],a[1])||!inc(b[0],b[1]))continue;const on=cur&&K(b)===K(cur);
 const x1=px(a[0],a[1]),y1=py(a[0]),x2=px(b[0],b[1]),y2=py(b[0]),L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/L,uy=(y2-y1)/L;
 h+=`<line x1="${x1+ux*23}" y1="${y1+uy*23}" x2="${x2-ux*26}" y2="${y2-uy*26}" class="lnk${on?' on':''}"${t==='s'?' stroke-dasharray="5 4"':''} marker-end="url(#${on?'uB':'uA'})"/>`}
const outs=mode==='pp'?[...Array(d)].map((_,q)=>q+1):[d];
for(const j of outs){const lit=fin||done.has(K([0,j]));h+=`<line x1="${px(0,j)}" y1="${py(0)-23}" x2="${px(0,j)}" y2="56" class="lnk${fin?' on':''}" marker-end="url(#${fin?'uB':'uA'})"/><rect x="${px(0,j)-34}" y="22" width="68" height="30" rx="7" class="${lit?'outon':'box'}"/><text x="${px(0,j)}" y="42" text-anchor="middle" font-size="12">Out ${j}</text>`}
for(let i=0;i<=4;i++)for(let j=0;j<=4-i;j++){const id=K([i,j]),isin=inc(i,j);const c=!isin?'nd off':cur&&id===K(cur)?'nd cur':(done.has(id)||fin)?'nd done':'nd';
 h+=`<circle cx="${px(i,j)}" cy="${py(i)}" r="22" class="${c}${j===0&&isin?' enc':''}"/><text x="${px(i,j)}" y="${py(i)+4}" text-anchor="middle" font-size="12"${isin?'':' class="mu"'}>X${i},${j}</text>`}
if(cur){const [i,j]=cur;h+=`<text x="${px(i,j)+28}" y="${py(i)-18}" class="ac" font-size="12" font-weight="600">${f[i]}×${128>>i}×${128>>i}</text>`}
svg.innerHTML=h;
if(fin){cap.innerHTML=mode==='pp'?B(`Each top node X0,1…X0,${d} has its own 1×1 output head. Training: loss on all ${d} outputs (deep supervision). Inference: average them, or keep only one (pruning) for speed.`,`উপরের প্রতিটা node X0,1…X0,${d}-এর নিজস্ব 1×1 output head। ট্রেনিং: ${d}টা output-এ loss (deep supervision)। Inference: গড় নিন, বা গতির জন্য একটা রাখুন (pruning)।`):B(`Only X0,${d} produces the mask. One output, no deep supervision, and every skip jumps the whole semantic gap at once.`,`শুধু X0,${d} মাস্ক দেয়। একটা output, deep supervision নেই, আর প্রতিটা skip একবারে পুরো semantic gap পার হয়।`);return}
const [i,j]=cur,s=`${f[i]} channels × ${128>>i}×${128>>i}`;
const en=j===0?(i===0?'X0,0 reads the image and extracts low-level features (edges, textures).':`Encoder: down-sample X${i-1},0 → X${i},0. Smaller map, more channels, more "meaning".`):(mode==='pp'?`Nested block X${i},${j}: concatenate ${j} earlier node${j>1?'s':''} of row ${i} + up-sampled X${i+1},${j-1}, then two 3×3 convs.`:`Decoder X${i},${j}: up-sample X${i+1},${j-1} and join the skip from X${i},0 directly.`);
const bn=j===0?(i===0?'X0,0 ছবি পড়ে প্রাথমিক feature (কিনারা, টেক্সচার) বের করে।':`Encoder: X${i-1},0 ছোট করে X${i},0 — ছোট ম্যাপ, বেশি channel, বেশি "অর্থ"।`):(mode==='pp'?`Nested block X${i},${j}: সারি ${i}-এর আগের ${j}টা node + নিচ থেকে বড় করা X${i+1},${j-1} জোড়া, তারপর দুটো 3×3 conv।`:`Decoder X${i},${j}: X${i+1},${j-1} বড় করে X${i},0 থেকে সরাসরি skip জোড়ে।`);
cap.innerHTML=B(`${en} Output: ${s}.`,`${bn} Output: ${s}।`)};
const st=stepper(r,()=>ord.length+1,draw,1100);
r.addEventListener('click',e=>{const b=e.target.closest('.seg button');if(!b)return;const g=b.parentElement.dataset.g;$$('button',b.parentElement).forEach(x=>x.classList.toggle('sel',x===b));if(g==='mode')mode=b.dataset.v;else d=+b.dataset.v;ord=order();st.stop();st.go(0)})}};

/* 4 SE block */
A.se={html:`<div class="anim"><div class="fig"><svg viewBox="0 0 580 300" role="img" aria-label="Squeeze and excitation block"></svg></div>${ctl()}</div>`,
init(r){const svg=$('svg',r);const base=[.8,.3,.6,.25,.9,.4],W=[.92,.18,.74,.33,.95,.12];
const tile=[...Array(6)].map((_,k)=>[...Array(16)].map((_,q)=>Math.max(.05,Math.min(1,base[k]+(((q+k)%3)-1)*0.15))));
const mean=tile.map(t=>t.reduce((a,b)=>a+b,0)/16);
const C=[['Six channels (feature maps) come out of a conv layer. Brightness = activation.','একটা conv layer থেকে ছয়টা channel (feature map)। উজ্জ্বলতা = activation।'],['Squeeze: global average pooling turns each channel into one number.','Squeeze: global average pooling প্রতিটা channel-কে একটা সংখ্যায় আনে।'],['Excitation: a tiny network (6 → 2 → 6) mixes these numbers to understand the whole image.','Excitation: ছোট্ট নেটওয়ার্ক (6 → 2 → 6) সংখ্যাগুলো মিশিয়ে পুরো ছবি বোঝে।'],['Sigmoid gives each channel a weight between 0 and 1: its importance for this image.','Sigmoid প্রতিটা channel-কে 0–1 weight দেয়: এই ছবির জন্য তার গুরুত্ব।'],['Scale: each channel is multiplied by its weight. Useful channels stay bright, the rest fade.','Scale: প্রতিটা channel তার weight দিয়ে গুণ। দরকারি channel উজ্জ্বল থাকে, বাকিগুলো ফিকে।']];
stepper(r,5,(s,cap)=>{let h='';for(let k=0;k<6;k++){const x0=30+k*90;const a=s===4?W[k]:1;
 for(let q=0;q<16;q++)h+=`<rect x="${x0+(q%4)*16}" y="${30+Math.floor(q/4)*16}" width="15" height="15" fill="rgba(31,111,235,${(tile[k][q]*a).toFixed(2)})"/>`;
 h+=`<text x="${x0+32}" y="${112}" text-anchor="middle" class="mu" font-size="12">ch ${k+1}</text>`;
 if(s>=1)h+=`<circle cx="${x0+32}" cy="140" r="15" class="box"/><text x="${x0+32}" y="144" text-anchor="middle" font-size="11">${mean[k].toFixed(2)}</text>`;
 if(s>=3){const hh=W[k]*60;h+=`<rect x="${x0+20}" y="${280-hh}" width="24" height="${hh}" rx="3" class="${W[k]>.5?'barhi':'barlo'}"/><text x="${x0+32}" y="${272-hh}" text-anchor="middle" font-size="11">${W[k].toFixed(2)}</text>`}}
if(s>=2){const hx=[230,330];for(let k=0;k<6;k++)for(const xx of hx){h+=`<line x1="${62+k*90}" y1="156" x2="${xx}" y2="190" class="lnk${s===2?' on':''}"/>`;h+=`<line x1="${xx}" y1="190" x2="${62+k*90}" y2="${s>=3?214:224}" class="lnk${s===2?' on':''}"/>`}
 for(const xx of hx)h+=`<circle cx="${xx}" cy="190" r="9" class="cur"/>`}
svg.innerHTML=h;cap.innerHTML=B(C[s][0],C[s][1])},1500)}};

/* 5 Dice */
A.dice={html:`<div class="anim"><div class="fig"><svg viewBox="0 0 560 300" role="img" aria-label="Drag the prediction circle to see Dice and IoU" style="touch-action:none"></svg></div><div class="ro"><div><span class="big dv">0</span><span class="mu">Dice</span></div><div><span class="big iv">0</span><span class="mu">IoU</span></div><label class="rng">${B('Prediction size','Prediction-এর আকার')}<input type="range" min="8" max="120" value="70" class="rs"></label></div><div class="ctl"><button data-p="big">${B('Large object','বড় জিনিস')}</button><button data-p="small">${B('Small object','ছোট জিনিস')}</button><button data-p="mis">${B('Same size, shifted','একই আকার, সরানো')}</button></div><p class="cap" aria-live="polite"></p></div>`,
init(r){const svg=$('svg',r),cap=$('.cap',r),rs=$('.rs',r);const G={x:220,y:150,r:70},P={x:260,y:160,r:70};
const inter=(r1,r2,d)=>{if(d>=r1+r2)return 0;if(d<=Math.abs(r1-r2))return Math.PI*Math.min(r1,r2)**2;
 return r1*r1*Math.acos((d*d+r1*r1-r2*r2)/(2*d*r1))+r2*r2*Math.acos((d*d+r2*r2-r1*r1)/(2*d*r2))-0.5*Math.sqrt((r1+r2-d)*(d+r1-r2)*(d-r1+r2)*(d+r1+r2))};
const draw=()=>{const d=Math.hypot(P.x-G.x,P.y-G.y),I=inter(G.r,P.r,d),a=Math.PI*G.r*G.r,b=Math.PI*P.r*P.r,dc=2*I/(a+b),iou=I/(a+b-I);
 svg.innerHTML=`<circle cx="${G.x}" cy="${G.y}" r="${G.r}" class="gt"/><circle cx="${P.x}" cy="${P.y}" r="${P.r}" class="pr" style="cursor:grab"/><text x="${G.x}" y="${G.y-G.r-8}" text-anchor="middle" class="okt" font-size="12">ground truth</text><text x="${P.x}" y="${P.y+P.r+18}" text-anchor="middle" class="ac" font-size="12">prediction (drag me)</text><text x="20" y="286" class="mu" font-size="12">offset ${d.toFixed(0)} px · true radius ${G.r} · predicted radius ${P.r}</text>`;
 $('.dv',r).textContent=dc.toFixed(3);$('.iv',r).textContent=iou.toFixed(3);
 cap.innerHTML=dc>.9?B('Excellent overlap. Note that IoU is always lower than Dice for the same masks.','দারুণ মিল। একই মাস্কে IoU সবসময় Dice-এর চেয়ে কম।'):dc>.7?B('Good but not great. A 10–20 px shift already costs a lot, especially if the object is small.','ভালো, তবে দারুণ না। ১০–২০ px সরে গেলেই অনেক কমে, বিশেষ করে ছোট জিনিসে।'):B('Poor overlap. For tiny objects, even a small shift gives a Dice like this: that is why small structures are hard.','মিল কম। ছোট জিনিসে সামান্য সরলেই এমন Dice — এজন্যই ছোট অঙ্গ কঠিন।')};
let drag=false;const pt=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())};
svg.addEventListener('pointerdown',e=>{if(e.target.classList.contains('pr')){drag=true;svg.setPointerCapture(e.pointerId)}});
svg.addEventListener('pointermove',e=>{if(!drag)return;const p=pt(e);P.x=Math.max(20,Math.min(540,p.x));P.y=Math.max(20,Math.min(280,p.y));draw()});
svg.addEventListener('pointerup',()=>{drag=false});
rs.addEventListener('input',()=>{P.r=+rs.value;draw()});
r.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;const p=b.dataset.p;
 if(p==='big'){G.r=110;P.r=110;P.x=G.x+10;P.y=G.y}else if(p==='small'){G.r=14;P.r=14;P.x=G.x+10;P.y=G.y}else{G.r=70;P.r=70;P.x=G.x+25;P.y=G.y+10}
 rs.value=P.r;draw()});draw()}};

/* 6 HU window */
A.hu={html:`<div class="anim"><div class="fig"><svg viewBox="0 0 600 280" role="img" aria-label="Hounsfield unit window and level"></svg></div><div class="ro"><label class="rng">Level (L) <b class="lv">40</b><input type="range" min="-700" max="800" value="40" class="lr"></label><label class="rng">Width (W) <b class="wv">400</b><input type="range" min="50" max="2500" value="400" class="wr"></label></div><div class="ctl"><button data-w="40,400">Abdomen</button><button data-w="400,1800">Bone</button><button data-w="-600,1500">Lung</button></div><p class="cap" aria-live="polite"></p></div>`,
init(r){const svg=$('svg',r),cap=$('.cap',r),lr=$('.lr',r),wr=$('.wr',r);
const T=[['Air',-1000],['Lung',-700],['Fat',-100],['Water',0],['Liver',60],['Contrast vessel',200],['Spongy bone',400],['Cortical bone',1200]];
const lo=-1000,hi=1500,X=v=>30+(v-lo)/(hi-lo)*540;
const draw=()=>{const L=+lr.value,W=+wr.value;$('.lv',r).textContent=L;$('.wv',r).textContent=W;
 let h=`<defs><linearGradient id="huG"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>`;
 h+=`<rect x="30" y="30" width="540" height="22" class="box"/><rect x="${X(Math.max(lo,L-W/2))}" y="30" width="${Math.max(2,X(Math.min(hi,L+W/2))-X(Math.max(lo,L-W/2)))}" height="22" fill="url(#huG)"/>`;
 [-1000,-500,0,500,1000,1500].forEach(v=>{h+=`<text x="${X(v)}" y="70" text-anchor="middle" class="mu" font-size="11">${v}</text>`});
 h+=`<text x="30" y="20" class="mu" font-size="12">HU axis, the window shown as a grey ramp</text>`;
 T.forEach(([n,hu],k)=>{const g=Math.max(0,Math.min(1,(hu-(L-W/2))/W)),c=Math.round(g*255);const x0=30+(k%4)*140,y0=96+Math.floor(k/4)*90;
  h+=`<rect x="${x0}" y="${y0}" width="120" height="50" rx="8" fill="rgb(${c},${c},${c})" class="sw"/><text x="${x0+60}" y="${y0+68}" text-anchor="middle" font-size="12">${n}</text><text x="${x0+60}" y="${y0+82}" text-anchor="middle" class="mu" font-size="11">${hu} HU</text>`});
 svg.innerHTML=h;
 cap.innerHTML=B(`Window ${L-W/2} to ${L+W/2} HU is stretched over black→white. Tissues below are black, above are white. ${W<600?'Narrow window: high contrast between similar soft tissues.':'Wide window: you see everything, but soft tissues look alike.'}`,`${L-W/2} থেকে ${L+W/2} HU কালো→সাদায় ছড়ানো। নিচের টিস্যু কালো, উপরের সাদা। ${W<600?'সরু window: কাছাকাছি নরম টিস্যুর মধ্যে বেশি কনট্রাস্ট।':'চওড়া window: সব দেখা যায়, কিন্তু নরম টিস্যু একই রকম লাগে।'}`)};
lr.addEventListener('input',draw);wr.addEventListener('input',draw);
r.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;const [l,w]=b.dataset.w.split(',');lr.value=l;wr.value=w;draw()});draw()}};

/* 7 vertebrae */
A.vert={html:`<div class="anim"><div class="fig tall"><svg viewBox="0 0 600 440" role="img" aria-label="Vertebrae post-processing steps"></svg></div>${ctl()}</div>`,
init(r){const svg=$('svg',r);const ORD=['C1','C2','C3','C4','C5','C6','C7','T1','T2','T3','T4','T5','T6','T7','T8','T9','T10','T11','T12','L1','L2','L3','L4','L5'];
const col=l=>`hsl(${(ORD.indexOf(l)*37)%360} 62% 58%)`;
const P=['T9','T10','T11','T12','L2','L3','L4','L5'],T=['T10','T11','T12','L1','L2','L3','L4','L5'];
const C=[['Raw AI prediction. Three error types: a stray blob (right), a fragment on L3 labelled L4, and the top four levels numbered one too high.','কাঁচা AI prediction। তিন রকম ভুল: ডানে আলগা টুকরো, L3-এর গায়ে L4 নামের ভাঙা অংশ, আর উপরের চারটা level এক ঘর ভুল নম্বরে।'],['Step 1, remove islands: connected components show the blob is small and not attached to the spine, so it is deleted.','ধাপ ১, দ্বীপ মোছা: connected components দেখায় টুকরোটা ছোট আর মেরুদণ্ডে লাগানো না — তাই মুছে ফেলা।'],['Step 2, merge fragments: the piece labelled L4 touches L3 and is cut off from L4, so it is given to L3.','ধাপ ২, ভাঙা অংশ জোড়া: L4 নামের টুকরোটা L3-কে ছুঁয়ে আছে আর L4 থেকে বিচ্ছিন্ন — তাই L3-কে দেওয়া।'],['Step 3, sort and anchor: sort bodies by height in world coordinates. The lowest one, just above the sacrum, is L5.','ধাপ ৩, সাজানো ও নোঙর: world coordinate-এ উচ্চতা অনুযায়ী সাজানো। সবচেয়ে নিচেরটা, sacrum-এর ঠিক উপরে, L5।'],['Step 4, renumber upward: L5, L4, L3, L2, L1, T12, T11, T10. The top four labels were off by one and are corrected.','ধাপ ৪, উপরে নতুন নম্বর: L5, L4, L3, L2, L1, T12, T11, T10। উপরের চারটা এক ঘর ভুল ছিল — ঠিক হলো।'],['Done. The dashed pair, T12 and L1, is still the hardest boundary: without ribs or CT, the split between them can be wrong. That is why your L1 and T12 scores were lowest.','শেষ। ড্যাশ দেওয়া জোড়া, T12 আর L1, এখনো সবচেয়ে কঠিন সীমানা: পাঁজর বা CT ছাড়া এদের ভাগ ভুল হতে পারে। তাই আপনার L1 আর T12-এর স্কোর সবচেয়ে কম।']];
stepper(r,6,(s,cap)=>{let h='';const y=k=>28+k*44;
for(let k=0;k<8;k++){const lab=s>=4?T[k]:P[k],chg=s===4&&P[k]!==T[k],hard=s===5&&(k===2||k===3);
 h+=`<rect x="230" y="${y(k)}" width="110" height="36" rx="10" fill="${col(lab)}" stroke="${chg?'var(--acc)':hard?'var(--ink)':'none'}" stroke-width="${chg||hard?3:0}"${hard?' stroke-dasharray="6 4"':''}/><text x="214" y="${y(k)+23}" text-anchor="end" font-weight="600"${chg?' class="ac"':''}>${lab}</text>`;
 if(s>=5)h+=`<text x="356" y="${y(k)+23}" class="okt" font-size="12">✓ ${T[k]}</text>`}
h+=`<path d="M232 390 L338 390 L318 430 L252 430 Z" class="${s===3?'cur':'box'}"/><text x="285" y="415" text-anchor="middle" font-size="12">sacrum</text>`;
if(s===3)h+=`<rect x="226" y="${y(7)-4}" width="118" height="44" rx="12" fill="none" stroke="var(--acc)" stroke-width="3"/><text x="370" y="${y(7)+23}" class="ac" font-weight="600">anchor = L5</text>`;
if(s<2)h+=`<rect x="340" y="${y(5)+8}" width="22" height="20" rx="4" fill="${col('L4')}"/><text x="368" y="${y(5)+23}" font-size="12" class="mu">fragment "L4"</text>`;
else if(s<4)h+=`<rect x="340" y="${y(5)+8}" width="22" height="20" rx="4" fill="${col('L3')}"/>`;
if(s===0)h+=`<ellipse cx="470" cy="120" rx="16" ry="11" fill="${col('T11')}"/><text x="470" y="148" text-anchor="middle" font-size="12" class="mu">stray blob</text>`;
if(s===1)h+=`<ellipse cx="470" cy="120" rx="16" ry="11" fill="${col('T11')}" opacity=".25"/><path d="M455 105 L485 135 M485 105 L455 135" stroke="var(--acc)" stroke-width="3"/>`;
svg.innerHTML=h;cap.innerHTML=B(C[s][0],C[s][1])},1800)}};

/* 8 annotation loop */
A.loop={html:`<div class="anim"><div class="fig"><svg viewBox="0 0 600 300" role="img" aria-label="AI-assisted annotation loop"></svg></div>${ctl()}<p class="note">${B('Round numbers in the centre are illustrative, to show the trend. Real reported figures: about 500× faster for organs, 10× for tumours.','মাঝের রাউন্ডের সংখ্যাগুলো প্রবণতা বোঝানোর জন্য উদাহরণ। আসল প্রকাশিত হিসাব: অঙ্গে প্রায় ৫০০ গুণ, টিউমারে ১০ গুণ দ্রুত।')}</p></div>`,
init(r){const svg=$('svg',r);const S=[[110,60,'3 AI models predict'],[490,60,'Attention map flags'],[490,240,'Radiologists revise'],[110,240,'Retrain models']];
const R=[['1,000','40%','30'],['5,000','22%','12'],['20,000','11%','5'],['45,000+','6%','2']];
const C=[['Three AI models with different architectures predict masks for new CTs.','আলাদা গঠনের তিনটা AI মডেল নতুন CT-র মাস্ক অনুমান করে।'],['Where models disagree or look wrong, an attention map flags the region.','যেখানে মডেলরা একমত না বা ভুল মনে হয়, attention map জায়গাটা চিহ্নিত করে।'],['Radiologists fix only the flagged regions, not the whole scan.','রেডিওলজিস্ট শুধু চিহ্নিত জায়গা ঠিক করেন, পুরো স্ক্যান না।'],['Models retrain on corrected labels and get better, so the next round needs fewer fixes.','মডেল ঠিক করা লেবেলে আবার ট্রেন হয়, ভালো হয় — পরের রাউন্ডে কম ঠিক করতে হয়।']];
stepper(r,16,(k,cap)=>{const rd=Math.floor(k/4),p=k%4;let h=`<defs>${mk('lA','mk')}${mk('lB','mka')}</defs>`;
const ar=[[195,60,405,60],[490,84,490,216],[405,240,195,240],[110,216,110,84]];
ar.forEach(([a,b,c,d],q)=>{h+=`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" class="lnk${q===p?' on':''}" marker-end="url(#${q===p?'lB':'lA'})"/>`});
S.forEach(([x,y,n],q)=>{h+=`<rect x="${x-84}" y="${y-24}" width="168" height="48" rx="10" class="${q===p?'cur':'box'}"/><text x="${x}" y="${y+5}" text-anchor="middle" font-weight="600" font-size="13">${n}</text>`});
const [a,b,c]=R[rd];h+=`<text x="300" y="120" text-anchor="middle" class="mu" font-size="12">round ${rd+1}</text><text x="300" y="146" text-anchor="middle" font-size="18" font-weight="700">${a} scans</text><text x="300" y="170" text-anchor="middle" font-size="12">${b} of regions flagged</text><text x="300" y="190" text-anchor="middle" font-size="12">~${c} min radiologist time / scan</text>`;
svg.innerHTML=h;cap.innerHTML=B(C[p][0],C[p][1])},1100)}};

/* 9 transfer */
A.transfer={html:`<div class="anim"><div class="opt"><div class="seg" data-g="n"><button data-v="20" class="sel">${B('20 training CTs','২০টা ট্রেনিং CT')}</button><button data-v="500">${B('500 training CTs','৫০০টা ট্রেনিং CT')}</button></div></div><div class="fig"><svg viewBox="0 0 600 290" role="img" aria-label="Fine-tuning from scratch versus pretrained"></svg></div>${ctl()}<p class="note">${B('Curves are illustrative of the typical pattern, not numbers from the SuPreM paper.','বক্ররেখাগুলো সাধারণ প্রবণতা দেখানোর উদাহরণ, SuPreM পেপারের সংখ্যা না।')}</p></div>`,
init(r){const svg=$('svg',r);let n=20;const E=30;
const sc=e=>n===20?0.78*(1-Math.exp(-e/10)):0.88*(1-Math.exp(-e/7));
const pt=e=>n===20?0.88-0.33*Math.exp(-e/4):0.9-0.3*Math.exp(-e/3);
const st=stepper(r,E+1,(e,cap)=>{const X0=60,X1=580,Y0=250,Y1=30,sx=v=>X0+v/E*(X1-X0),sy=v=>Y0-v*(Y0-Y1);
let h=`<line x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}" class="ax"/><line x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y1}" class="ax"/>`;
[0,.25,.5,.75,1].forEach(v=>{h+=`<text x="${X0-8}" y="${sy(v)+4}" text-anchor="end" class="mu" font-size="11">${v}</text>`});
h+=`<text x="${X1}" y="${Y0+22}" text-anchor="end" class="mu" font-size="12">fine-tuning epochs</text><text x="${X0+6}" y="${Y1-6}" class="mu" font-size="12">validation Dice</text>`;
const pts=f=>[...Array(e+1)].map((_,q)=>`${sx(q).toFixed(1)},${sy(f(q)).toFixed(1)}`).join(' ');
h+=`<polyline points="${pts(sc)}" class="cv2"/><polyline points="${pts(pt)}" class="cv1"/><text x="${X1-4}" y="${sy(pt(E))-10}" text-anchor="end" class="c1t" font-size="12">pretrained init</text><text x="${X1-4}" y="${sy(sc(E))+18}" text-anchor="end" class="c2t" font-size="12">from scratch</text>`;
svg.innerHTML=h;cap.innerHTML=n===20?B(`Epoch ${e}: with only 20 CTs, the pretrained model starts higher, learns faster and ends higher. This is where pretraining matters most.`,`Epoch ${e}: মাত্র ২০টা CT-তে pretrained মডেল উঁচুতে শুরু করে, দ্রুত শেখে, উঁচুতে শেষ করে। Pretraining এখানেই সবচেয়ে জরুরি।`):B(`Epoch ${e}: with 500 CTs, scratch training catches up much more. Pretraining still helps early, but the gap shrinks with more data.`,`Epoch ${e}: ৫০০টা CT-তে শূন্য থেকে ট্রেনিং অনেকটা ধরে ফেলে। শুরুতে pretraining এখনো সাহায্য করে, কিন্তু ডেটা বাড়লে ফাঁক কমে।`)},200);
r.addEventListener('click',e=>{const b=e.target.closest('.seg button');if(!b)return;$$('button',b.parentElement).forEach(x=>x.classList.toggle('sel',x===b));n=+b.dataset.v;st.stop();st.go(0)})}};

/* 10 leakage */
A.leak={html:`<div class="anim"><div class="ctl"><button data-m="pool">${B('All frames','সব frame')}</button><button data-m="rand" class="pri">${B('Random frame split','Random frame split')}</button><button data-m="subj">${B('Subject split','Subject split')}</button></div><div class="fig lk"><div class="zone ztr"><span>Train</span></div><div class="zone zva"><span>Validation</span></div></div><div class="ro"><div><span class="big lb">–</span><span class="mu">${B('patients on both sides','দুই দিকেই থাকা রোগী')}</span></div><div><span class="big la">–</span><span class="mu">${B('what validation accuracy means','validation accuracy-র মানে')}</span></div></div><p class="cap" aria-live="polite"></p></div>`,
init(r){const fig=$('.fig',r),cap=$('.cap',r);const cols=['#1f6feb','#e0115f','#14a37f','#f59e0b'];const chips=[];
for(let p=0;p<4;p++)for(let f=0;f<6;f++){const d=document.createElement('div');d.className='chip2';d.style.background=cols[p];d.textContent='P'+(p+1);fig.appendChild(d);chips.push({d,p,f,i:p*6+f})}
const RV=[2,7,9,14,19,22];
const place=m=>{fig.classList.toggle('split',m!=='pool');let tr=0,va=0;
 chips.forEach(c=>{let left,top;if(m==='pool'){left=4+(c.i%12)*8;top=30+Math.floor(c.i/12)*22}else{const isV=m==='rand'?RV.includes(c.i):c.p===3;if(isV){left=72+(va%3)*9;top=22+Math.floor(va/3)*20;va++}else{left=4+(tr%6)*10;top=22+Math.floor(tr/6)*20;tr++}}
 c.d.style.left=left+'%';c.d.style.top=top+'%'});
 if(m==='pool'){$('.lb',r).textContent='–';$('.la',r).textContent='–';cap.innerHTML=B('Four patients, six fMRI frames each. Frames of one person are almost identical.','চারজন রোগী, প্রত্যেকের ছয়টা fMRI frame। একজনের frame প্রায় হুবহু এক।')}
 else if(m==='rand'){$('.lb',r).textContent='4 / 4';$('.la',r).textContent='≈100%';cap.innerHTML=B('Random frame split: every patient appears in both train and validation. The model only has to recognize the person, so accuracy looks perfect but means nothing. This is the classic leakage trap.','Random frame split: প্রত্যেক রোগী train আর validation দুই জায়গায়। মডেলকে শুধু মানুষটা চিনতে হয়, তাই accuracy নিখুঁত দেখায় কিন্তু অর্থহীন। এটাই leakage-এর ক্লাসিক ফাঁদ।')}
 else{$('.lb',r).textContent='0 / 4';$('.la',r).innerHTML=B('honest','সৎ');cap.innerHTML=B('Subject split: all frames of patient 4 are in validation, none in training. Now the model must recognize the disease in a new person. The score drops, but it is real.','Subject split: রোগী ৪-এর সব frame validation-এ, ট্রেনিং-এ একটাও না। এখন মডেলকে নতুন মানুষের মধ্যে রোগ চিনতে হবে। স্কোর কমে, কিন্তু সত্যি।')}
 $$('[data-m]',r).forEach(b=>b.classList.toggle('pri',b.dataset.m===m))};
r.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b)place(b.dataset.m)});place('pool')}};

/* 11 model map + zoo player */
const ZMAP={'U-Net':'#unet','V-Net':'#unet','UNet++':'#unet','Attention U-Net':'attgate','SegResNet':'resnet','nnU-Net':'nnunet','UNETR / Swin UNETR':'swin','MedNeXt':'cnn','TotalSegmentator':'nnunet','SAM / MedSAM':'sam','SuPreM':'#transfer','RETFound / UNI':'mae','ResNet':'resnet','DenseNet':'dense','SENet':'#se','EfficientNet / ConvNeXt':'cnn','ViT':'vit','CLAM (MIL)':'mil','Faster / Mask R-CNN':'frcnn','RetinaNet':'yolo','YOLO family':'yolo','nnDetection':'frcnn','VoxelMorph':'vxm','TransMorph':'vxm','GAN / CycleGAN':'gan','Diffusion (DDPM, LDM)':'diff','DiffTumor':'diff','CLIP':'clip','CLIP-Driven Universal Model':'clip','LLaVA-Med / Med-PaLM M':'llm','RadGPT / R-Super':'llm','Models Genesis':'mae','SimCLR / DINO':'simclr','MAE':'mae'};
A.map={html:`<div class="anim wide"><div class="zoo" id="zoo"><div class="zlist"></div><div class="zplay"><div class="zdesc"></div><div class="fig"><svg class="zsvg" viewBox="0 0 640 320" role="img" aria-label="Model animation"></svg></div>${ctl()}<div class="cbox zcode"><button class="cp zcp">${B('Copy','কপি')}</button><pre><code></code></pre></div></div></div>
<h3 class="cardh">${B('All models by task','কাজ অনুযায়ী সব মডেল')}</h3><div class="seg fl"><button data-t="all" class="sel">${B('All','সব')}</button><button data-t="seg">Segmentation</button><button data-t="found">Foundation</button><button data-t="cls">Classification</button><button data-t="det">Detection</button><button data-t="reg">Registration</button><button data-t="gen">Generation</button><button data-t="vl">Vision-language</button><button data-t="ssl">Self-supervised</button></div><div class="cards"></div></div>`,
init(r){const pick=zooInit($('.zoo',r),{B,stepper,esc,$,$$});const box=$('.cards',r);
const show=t=>{box.innerHTML=MODELS.filter(m=>t==='all'||m.t===t).sort((a,b)=>a.y-b.y).map(m=>{const z=ZMAP[m.n];return `<div class="mc"><div class="mh"><b>${esc(m.n)}</b><span class="yr">${m.y}</span></div>${B(esc(m.en),esc(m.bn))}<div class="sx">${esc(m.s)}</div>${z?`<button class="za" data-go="${z}">${B('▶ See it work','▶ কীভাবে কাজ করে দেখুন')}</button>`:''}</div>`}).join('')};
r.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){const z=g.dataset.go;if(z[0]==='#'){const el=document.querySelector(z);if(el)el.scrollIntoView()}else{pick(z);$('.zoo',r).scrollIntoView()}return}
 const b=e.target.closest('[data-t]');if(!b)return;$$('[data-t]',r).forEach(x=>x.classList.toggle('sel',x===b));show(b.dataset.t)});show('all')}};

/* 12 model picker */
A.pick={html:`<div class="anim"><div class="pq"><p>${B('Task','কাজ')}</p><div class="seg" data-q="task"><button data-v="seg" class="sel">Segment</button><button data-v="cls">Classify</button><button data-v="det">Detect</button><button data-v="reg">Register</button><button data-v="gen">Generate</button></div>
<p>${B('Data dimension','ডেটার মাত্রা')}</p><div class="seg" data-q="dim"><button data-v="3" class="sel">3D (CT/MRI)</button><button data-v="2">2D (photo, X-ray, slide)</button></div>
<p>${B('Labeled cases','লেবেলসহ কেস')}</p><div class="seg" data-q="n"><button data-v="s">&lt; 50</button><button data-v="m" class="sel">50–500</button><button data-v="l">&gt; 500</button></div>
<p>${B('Compute','কম্পিউট')}</p><div class="seg" data-q="gpu"><button data-v="s" class="sel">${B('One small GPU','একটা ছোট GPU')}</button><button data-v="l">${B('Cluster','ক্লাস্টার')}</button></div></div><div class="rec"></div></div>`,
init(r){const q={task:'seg',dim:'3',n:'m',gpu:'s'};const rec=$('.rec',r);
const go=()=>{const E=[],N=[];const add=(e,b)=>{E.push(e);N.push(b)};
 if(q.task==='seg'){if(q.dim==='3'){add('<b>Start with nnU-Net (3d_fullres).</b> It configures itself and is the baseline reviewers expect.','<b>nnU-Net (3d_fullres) দিয়ে শুরু।</b> নিজে কনফিগার হয়, reviewer এটাই baseline আশা করেন।')}else add('<b>nnU-Net 2d</b>, or a U-Net with a pretrained ResNet/ConvNeXt encoder (segmentation_models_pytorch).','<b>nnU-Net 2d</b>, বা pretrained ResNet/ConvNeXt encoder-সহ U-Net (segmentation_models_pytorch)।');
  if(q.n==='s')add('Few labels: start from pretrained weights (SuPreM, TotalSegmentator) or prompt MedSAM; use heavy augmentation; report cross-validation.','লেবেল কম: pretrained weight (SuPreM, TotalSegmentator) থেকে শুরু বা MedSAM-এ prompt; প্রচুর augmentation; cross-validation রিপোর্ট।');
  if(q.n==='l'&&q.gpu==='l')add('Lots of data and compute: also try MedNeXt, Swin UNETR or larger nnU-Net variants, and compare on a public benchmark.','অনেক ডেটা ও কম্পিউট: MedNeXt, Swin UNETR বা বড় nnU-Net-ও চেষ্টা করুন, পাবলিক benchmark-এ তুলনা করুন।');
  if(q.gpu==='s'&&q.dim==='3')add('Small GPU: 96³ patches, batch 2, mixed precision; a 2D or 3d_lowres model if memory is tight.','ছোট GPU: 96³ patch, batch 2, mixed precision; মেমরি কম হলে 2D বা 3d_lowres।')}
 else if(q.task==='cls'){if(q.dim==='2')add(q.n==='l'?'<b>ConvNeXt or ViT</b>, ImageNet- or domain-pretrained; consider self-supervised pretraining on your own unlabeled data.':'<b>Fine-tune a pretrained ConvNeXt/EfficientNet</b>, or extract features from a domain foundation model (UNI for pathology, RETFound for retina) and train a small head.',q.n==='l'?'<b>ConvNeXt বা ViT</b>, ImageNet বা domain-pretrained; নিজের লেবেলহীন ডেটায় self-supervised pretraining ভাবুন।':'<b>Pretrained ConvNeXt/EfficientNet fine-tune</b>, বা domain foundation model (প্যাথলজিতে UNI, রেটিনায় RETFound) থেকে feature নিয়ে ছোট head ট্রেন।');
  else add('<b>3D ResNet/DenseNet (MONAI)</b> or a pretrained 3D encoder (SuPreM, Models Genesis) with a classification head.','<b>3D ResNet/DenseNet (MONAI)</b> বা classification head-সহ pretrained 3D encoder (SuPreM, Models Genesis)।');
  add('Use class-balanced sampling or weighted loss, report AUC with confidence intervals and per-class sensitivity.','class-balanced sampling বা weighted loss; confidence interval-সহ AUC আর প্রতি class-এর sensitivity রিপোর্ট।')}
 else if(q.task==='det'){add(q.dim==='3'?'<b>nnDetection</b>, or segment with nnU-Net then turn components into detections.':'<b>YOLO</b> for real-time (endoscopy video), <b>RetinaNet / Faster R-CNN</b> for accuracy.',q.dim==='3'?'<b>nnDetection</b>, বা nnU-Net দিয়ে segment করে component থেকে detection।':'রিয়েল-টাইমে (এন্ডোস্কোপি ভিডিও) <b>YOLO</b>, accuracy-র জন্য <b>RetinaNet / Faster R-CNN</b>।');add('Evaluate with FROC or average precision, matched by distance or IoU.','FROC বা average precision দিয়ে মূল্যায়ন, দূরত্ব বা IoU দিয়ে মেলানো।')}
 else if(q.task==='reg'){add('<b>Classical baseline first</b> (ANTs, elastix), then learning-based <b>VoxelMorph</b> or <b>TransMorph</b> for speed.','<b>আগে ক্লাসিক্যাল baseline</b> (ANTs, elastix), তারপর গতির জন্য <b>VoxelMorph</b> বা <b>TransMorph</b>।');add('Measure Dice of warped labels, landmark error, and folding (negative Jacobian).','warp করা লেবেলের Dice, landmark error আর folding (negative Jacobian) মাপুন।')}
 else{add('<b>Diffusion models</b> (e.g. MONAI Generative) for quality, GANs when speed matters.','গুণমানে <b>diffusion model</b> (যেমন MONAI Generative), গতি দরকার হলে GAN।');add('Judge synthetic data by what it does downstream (does a detector trained on it improve?), not only by how real it looks.','সিনথেটিক ডেটা দেখতে কেমন শুধু তা না, পরের কাজে কী করে (এতে ট্রেন করা detector ভালো হয় কি না) তা দিয়ে বিচার করুন।')}
 add('Always: patient-level split, a strong baseline trained with equal care, ablations, external test if possible.','সবসময়: রোগী-ভিত্তিক ভাগ, সমান যত্নে ট্রেন করা শক্তিশালী baseline, ablation, সম্ভব হলে external test।');
 rec.innerHTML=`<div class="en"><h4>Recommendation</h4><ol>${E.map(x=>`<li>${x}</li>`).join('')}</ol></div><div class="bn"><h4>সুপারিশ</h4><ol>${N.map(x=>`<li>${x}</li>`).join('')}</ol></div>`};
r.addEventListener('click',e=>{const b=e.target.closest('[data-q] button');if(!b)return;const g=b.parentElement;$$('button',g).forEach(x=>x.classList.toggle('sel',x===b));q[g.dataset.q]=b.dataset.v;go()});go()}};

/* 13 k-fold */
A.folds={html:`<div class="anim"><div class="fig"><svg viewBox="0 0 600 280" role="img" aria-label="Five-fold cross-validation"></svg></div>${ctl()}<p class="note">${B('Fold scores are example numbers.','fold-এর স্কোরগুলো উদাহরণ।')}</p></div>`,
init(r){const svg=$('svg',r);const sc=[.912,.897,.921,.884,.905];
stepper(r,6,(k,cap)=>{let h='';for(let f=0;f<5;f++){const y=26+f*44;h+=`<text x="20" y="${y+22}" font-size="12" class="mu">run ${f+1}</text>`;
 const show=k===5||f<=k;
 for(let g=0;g<5;g++){const isV=g===f;h+=`<rect x="${80+g*84}" y="${y}" width="78" height="32" rx="6" class="${show&&isV?'cur':'box'}" opacity="${show?1:.3}"/><text x="${119+g*84}" y="${y+21}" text-anchor="middle" font-size="11"${show?'':' class="mu"'}>${isV?'validate':'train'}</text>`}
 if(show)h+=`<text x="512" y="${y+21}" font-size="12">DSC ${sc[f].toFixed(3)}</text>`}
const done=k===5?sc:sc.slice(0,k+1),m=done.reduce((a,b)=>a+b,0)/done.length,sd=Math.sqrt(done.reduce((a,b)=>a+(b-m)**2,0)/done.length);
h+=`<text x="80" y="266" font-weight="600">mean ${m.toFixed(3)} ± ${sd.toFixed(3)} (${done.length} fold${done.length>1?'s':''})</text>`;svg.innerHTML=h;
cap.innerHTML=k<5?B(`Run ${k+1}: patients are split into 5 groups; group ${k+1} is held out for validation, the other 4 train the model. Every patient is validated exactly once.`,`রান ${k+1}: রোগীদের ৫ ভাগে ভাগ; ভাগ ${k+1} validation-এ, বাকি ৪টা দিয়ে ট্রেন। প্রতিটা রোগী ঠিক একবার validate হয়।`):B('Report the mean and standard deviation across folds. The final test set, if you have one, is still untouched.','fold জুড়ে mean আর standard deviation রিপোর্ট করুন। চূড়ান্ত test set (যদি থাকে) এখনো অছোঁয়া।')},1500)}};

/* 14 deployment */
A.deploy={html:`<div class="anim"><div class="fig"><svg viewBox="0 0 600 300" role="img" aria-label="Deployment pipeline"></svg></div>${ctl()}</div>`,
init(r){const svg=$('svg',r);const S=[['Train','PyTorch, checkpoint'],['Export','ONNX / TorchScript'],['Optimize','FP16, TensorRT'],['Package','Docker, MONAI Deploy'],['Serve','FastAPI / Triton'],['Integrate','DICOM, PACS, FHIR'],['Monitor','drift, overrides'],['Regulate','SaMD, FDA / CE']];
const C=[['Train and validate; save the best checkpoint plus its config and split files.','ট্রেন ও validate; সেরা checkpoint, config আর split ফাইল সেভ।'],['Export the network so it runs without your Python training code.','নেটওয়ার্ক export, যাতে ট্রেনিং-এর Python কোড ছাড়াই চলে।'],['Make it fast and small: half precision, TensorRT/ONNX Runtime, tuned sliding window. Re-check accuracy after!','দ্রুত ও ছোট করা: half precision, TensorRT/ONNX Runtime, sliding window ঠিক করা। পরে accuracy আবার যাচাই!'],['Freeze every version inside a container so it runs the same everywhere.','প্রতিটা version একটা container-এ আটকে রাখা, যাতে সব জায়গায় একইভাবে চলে।'],['Expose it as a service (API or batch job) with logging and health checks.','লগিং আর health check-সহ সার্ভিস (API বা batch job) হিসেবে চালু।'],['Connect to hospital systems: receive DICOM from PACS, send back DICOM-SEG or a report.','হাসপাতালের সিস্টেমে যুক্ত: PACS থেকে DICOM নেওয়া, DICOM-SEG বা রিপোর্ট ফেরত।'],['Watch for drift and radiologist corrections; collect hard cases for the next training round.','drift আর রেডিওলজিস্টের সংশোধন নজরে রাখা; পরের ট্রেনিং-এর জন্য কঠিন কেস জমানো।'],['For clinical use: medical-device regulation, documented validation, change control for every update.','ক্লিনিক্যাল ব্যবহারে: মেডিকেল ডিভাইস নিয়ন্ত্রণ, লিখিত validation, প্রতিটা আপডেটে change control।']];
stepper(r,8,(k,cap)=>{let h=`<defs>${mk('dA','mk')}</defs>`;const pos=q=>[80+(q%4)*146,q<4?70:210];
for(let q=0;q<7;q++){const [a,b]=pos(q),[c,d]=pos(q+1);if(q===3)h+=`<path d="M${a} ${b+30} V140 H${c} V${d-30}" class="lnk${k>q?' on':''}" fill="none" marker-end="url(#dA)"/>`;else h+=`<line x1="${a+62}" y1="${b}" x2="${c-62}" y2="${d}" class="lnk${k>q?' on':''}" marker-end="url(#dA)"/>`}
S.forEach(([n,s],q)=>{const [x,y]=pos(q);h+=`<rect x="${x-62}" y="${y-30}" width="124" height="60" rx="10" class="${q===k?'cur':q<k?'done2':'box'}"/><text x="${x}" y="${y-4}" text-anchor="middle" font-weight="600">${n}</text><text x="${x}" y="${y+14}" text-anchor="middle" class="mu" font-size="11">${s}</text>`});
const [px,py]=pos(k);h+=`<circle cx="${px}" cy="${py-38}" r="6" class="pkt"/>`;svg.innerHTML=h;cap.innerHTML=B(C[k][0],C[k][1])},1600)}};

/* 15 code tracer + kit */
const TR=[['x = torch.randn(1, 1, 128, 128)','# B, C, H, W',[1,128],'A batch of 1 grayscale slice, 128×128.','১টা ধূসর স্লাইসের batch, 128×128।'],
['x = conv1(x)','# Conv2d(1, 32, 3, padding=1)',[32,128],'32 filters → 32 feature maps; size kept by padding.','৩২টা ফিল্টার → ৩২টা feature map; padding-এ সাইজ একই।'],
['x = relu(x)','# max(0, x)',[32,128],'ReLU keeps positives, zeros negatives. Shape unchanged.','ReLU ধনাত্মক রাখে, ঋণাত্মক শূন্য। Shape একই।'],
['x = pool(x)','# MaxPool2d(2)',[32,64],'Max-pool halves height and width.','Max-pool উচ্চতা আর প্রস্থ অর্ধেক করে।'],
['x = conv2(x)','# Conv2d(32, 64, 3, padding=1)',[64,64],'More channels, more abstract features.','বেশি channel, বেশি বিমূর্ত feature।'],
['x = pool(x)','# MaxPool2d(2)',[64,32],'Bottleneck: smallest map, widest view.','Bottleneck: সবচেয়ে ছোট ম্যাপ, সবচেয়ে চওড়া দৃষ্টি।'],
['x = up(x)','# Upsample(scale_factor=2)',[64,64],'Decoder starts growing the map back.','Decoder ম্যাপ আবার বড় করা শুরু করে।'],
['x = conv3(x)','# Conv2d(64, 32, 3, padding=1)',[32,64],'Fewer channels as we return to pixel detail.','পিক্সেলের ডিটেইলে ফিরতে channel কমে।'],
['x = up(x)','# Upsample(scale_factor=2)',[32,128],'Back to full resolution.','পূর্ণ রেজোলিউশনে ফেরা।'],
['x = head(x)','# Conv2d(32, 1, 1)',[1,128],'A 1×1 conv gives one logit per pixel.','1×1 conv প্রতি পিক্সেলে একটা logit দেয়।'],
['p = torch.sigmoid(x)','# 0..1',[1,128],'Probabilities between 0 and 1.','0 থেকে 1-এর মধ্যে সম্ভাবনা।'],
['mask = p > 0.5','# bool',[1,128],'Threshold → binary mask, same size as the input.','Threshold → binary মাস্ক, ইনপুটের সমান সাইজ।']];
A.code={html:`<div class="anim wide"><div class="trroot"><h3 class="cardh" style="margin-top:0">${B('Warm-up: watch a tensor flow through a tiny network','ওয়ার্ম-আপ: ছোট নেটওয়ার্কে tensor-এর যাত্রা')}</h3><div class="trc"><pre class="tl"></pre><div><div class="fig sm"><svg class="trsvg" viewBox="0 0 300 220" role="img" aria-label="Tensor shape"></svg></div></div></div>${ctl()}</div>
<h3 class="cardh">${B('Every code block, animated line by line','প্রতিটা কোড ব্লক, লাইন ধরে অ্যানিমেশন')}</h3><div class="tabs scroll"></div><div class="cwroot"><div class="cwg"><div class="cbox"><button class="cp">${B('Copy','কপি')}</button><pre class="cwcode"></pre></div><div class="fig cwf"><svg class="cwsvg" viewBox="0 0 600 310" role="img" aria-label="What this code does"></svg></div></div>${ctl()}</div></div>`,
init(r){const tr=$('.trroot',r),pre=$('.tl',tr),svg=$('.trsvg',tr);
pre.innerHTML=TR.map((t,k)=>`<span class="ln" data-k="${k}">${esc(t[0])}  <span class="cm">${esc(t[1])}</span></span>`).join('\n');
stepper(tr,TR.length,(k,cap)=>{$$('.ln',pre).forEach(l=>l.classList.toggle('on',+l.dataset.k===k));const [c,s]=TR[k][2];const n=Math.min(8,1+Math.round(Math.log2(c))),sz=36+s*0.9;let h='';
 for(let q=n-1;q>=0;q--)h+=`<rect x="${40+q*7}" y="${20+q*5}" width="${sz}" height="${sz}" rx="4" class="${q===0?'cur':'box'}"/>`;
 h+=`<text x="150" y="210" text-anchor="middle" font-weight="700" class="ac">1 × ${c} × ${s} × ${s}</text>`;svg.innerHTML=h;
 cap.innerHTML=B(`Line ${k+1}: ${TR[k][3]}`,`লাইন ${k+1}: ${TR[k][4]}`)},1400);
const tabs=$('.tabs',r),cw=$('.cwroot',r),code=$('.cwcode',cw),csvg=$('.cwsvg',cw);let cur=0;
tabs.innerHTML=CODE.map((c,k)=>`<button data-c="${k}" class="${k?'':'sel'}">${esc(c.n)}</button>`).join('');
const render=()=>{code.innerHTML=CODE[cur].c.split('\n').map(l=>`<span class="cl2">${esc(l)||' '}</span>`).join('\n')};
const st=stepper(cw,()=>CW[cur].length,(k,cap)=>{const s=CW[cur][k];let first=null;
 $$('.cl2',code).forEach(l=>{const hit=s.m.some(m=>l.textContent.includes(m));l.classList.toggle('on',hit);if(hit&&!first)first=l});
 if(first)code.scrollTop=Math.max(0,first.offsetTop-code.clientHeight/3);
 csvg.innerHTML=`<defs>${mk('cA','mk')}${mk('cB','mka')}</defs>`+s.d();cap.innerHTML=B(`${k+1}/${CW[cur].length} · ${s.en}`,`${k+1}/${CW[cur].length} · ${s.bn}`)},2200);
const show=k=>{cur=k;$$('[data-c]',tabs).forEach(b=>b.classList.toggle('sel',+b.dataset.c===k));render();st.stop();st.go(0)};
tabs.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b)show(+b.dataset.c)});
$('.cp',cw).addEventListener('click',async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(CODE[cur].c);b.classList.add('okd');setTimeout(()=>b.classList.remove('okd'),1500)}catch(_){}});
show(0)}};

/* BodyMaps end to end */
A.bm={html:`<div class="anim wide"><div class="fig bmf"><svg viewBox="0 0 680 340" role="img" aria-label="BodyMaps pipeline from data to clinic"></svg></div>${ctl()}<div class="bmd"></div></div>`,
init(r){const svg=$('svg',r),det=$('.bmd',r);const P=k=>k<5?[80+k*130,80]:[600-(k-5)*130,255];
const st=stepper(r,BM.length,(k,cap)=>{let h=`<defs>${mk('bA','mk')}${mk('bB','mka')}</defs>`;
 h+=``;
 for(let q=0;q<BM.length-1;q++){const [a,b]=P(q),[c,d]=P(q+1),on=k>q;if(q===4)h+=`<line x1="${a}" y1="${b+27}" x2="${c}" y2="${d-29}" class="lnk${on?' on':''}" marker-end="url(#${on?'bB':'bA'})"/>`;else{const dir=q<4?1:-1;h+=`<line x1="${a+dir*57}" y1="${b}" x2="${c-dir*59}" y2="${d}" class="lnk${on?' on':''}" marker-end="url(#${on?'bB':'bA'})"/>`}}
 h+=`<path d="M575 228 Q 470 168 345 107" fill="none" class="lnk${k===5?' on':''}" stroke-dasharray="6 5" marker-end="url(#${k===5?'bB':'bA'})"/><text x="300" y="196" font-size="11.5" class="ac">annotation loop 3 → 4 → 5 → 6 → 3</text><text x="300" y="212" font-size="11" class="mu">repeat until errors are rare</text>`;
 BM.forEach((m,q)=>{const [x,y]=P(q);h+=`<g class="bst" data-k="${q}" style="cursor:pointer"><rect x="${x-56}" y="${y-27}" width="112" height="54" rx="10" class="${q===k?'cur':q<k?'done2':'box'}"/><text x="${x}" y="${y-6}" text-anchor="middle" font-size="11" class="mu">${q+1}</text><text x="${x}" y="${y+12}" text-anchor="middle" font-size="12" font-weight="600">${m.n[0]}</text></g>`});
 const [px,py]=P(k);h+=`<circle cx="${px}" cy="${py-36}" r="6" class="pkt"/>`;
 if(k===6)h+=`<text x="340" y="325" text-anchor="middle" font-size="12" class="ac" font-weight="600">AbdomenAtlas: 45,000+ CTs · 142 structures · 145 hospitals</text>`;
 if(k>=2&&k<=5)h+=`<text x="340" y="325" text-anchor="middle" font-size="12" class="ac" font-weight="600">AbdomenAtlas-8K: 3 weeks instead of an estimated 1,600 weeks of manual work</text>`;
 svg.innerHTML=h;const m=BM[k];
 det.innerHTML=`<h3>${B(`${k+1}. ${m.n[0]}`,`${k+1}. ${m.n[1]}`)}</h3><p>${B(m.w[0],m.w[1])}</p><div class="bmg"><div><h4>${B('Tools','টুল')}</h4><p class="tl2">${esc(m.t)}</p></div><div><h4>${B('Knowledge needed','যে জ্ঞান লাগে')}</h4><p>${B(m.k[0],m.k[1])}</p></div><div><h4>${B('Who does it','কে করে')}</h4><p>${B(m.who[0],m.who[1])}</p></div><div><h4>${B('Output','ফলাফল')}</h4><p>${B(m.o[0],m.o[1])}</p></div></div>${m.y?`<p class="you">${B('<b>Where I fit:</b> '+m.y[0],'<b>আমি কোথায় মানাই:</b> '+m.y[1])}</p>`:''}`;
 cap.innerHTML=B(`Station ${k+1} of ${BM.length}: ${m.n[0]}.`,`স্টেশন ${k+1} / ${BM.length}: ${m.n[1]}।`)},2600);
svg.addEventListener('click',e=>{const g=e.target.closest('.bst');if(g){st.stop();st.go(+g.dataset.k)}})}};

/* Glossary + study path */
A.gloss={html:`<div class="anim wide"><label class="srch">${B('Search a term','শব্দ খুঁজুন')}<input type="search" class="gq" placeholder="e.g. Dice, affine, leakage"></label><div class="gl"></div>
</div>`,
init(r){const box=$('.gl',r),q=$('.gq',r);const show=()=>{const t=q.value.trim().toLowerCase();const L=GL.filter(g=>!t||g.join(' ').toLowerCase().includes(t));
 box.innerHTML=L.length?L.map(g=>`<div class="gi"><b>${esc(g[0])}</b>${B(esc(g[1]),esc(g[2]))}</div>`).join(''):`<p class="mu">${B('No term found.','কোনো শব্দ পাওয়া যায়নি।')}</p>`};
q.addEventListener('input',show);show()}};

/* shared helpers for the private vault */
window.NB={S,A,B,Bd,$,$$,stepper,ctl,mk,esc,BM:window.BM,hero:null,countdown:false};

/* render */
function render(){
const bnd=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
S.forEach((s,k)=>{s.en.t=s.en.t.replace(/^\d+ · /,(k+1)+' · ');s.bn.t=s.bn.t.replace(/^[০-৯]+ · /,bnd(k+1)+' · ')});
if(NB.hero){$('.sub').innerHTML=B(NB.hero.en,NB.hero.bn)}
const main=$('#main');
main.innerHTML=S.map((s,k)=>`<section class="sec" id="${s.id}"><div class="sh"><h2>${B(s.en.t,s.bn.t)}</h2><button class="lt" data-k="${k}" aria-label="Switch language for this section">${B('বাংলা','English')}</button></div>
<div class="${['code','qa','map','bm','gloss','mine','path'].includes(s.anim)||!s.anim?'one':'grid'}"><div class="txt">${Bd(s.en.b,s.bn.b)}${s.basics.length?`<div class="chips"><span class="cl">${B('Basics — tap to open','বেসিক — চাপ দিয়ে খুলুন')}</span>${s.basics.map((b,j)=>`<button class="chip" data-b="${j}">${B(b.en.t,b.bn.t)}</button>`).join('')}</div>`:''}</div>${A[s.anim]?A[s.anim].html:''}</div></section>`).join('');
$$('.sec').forEach((el,k)=>{const a=S[k].anim;if(A[a]){try{A[a].init($('.anim',el))}catch(err){console.error(a,err)}}});
$('#toc').innerHTML=S.map(s=>`<a href="#${s.id}">${B(s.en.t.replace(/^\d+ · /,''),s.bn.t.replace(/^[০-৯]+ · /,''))}</a>`).join('');

/* language */
let pref='en';try{pref=localStorage.getItem('an-lang')||'en'}catch(_){}
const setAll=l=>{pref=l;document.documentElement.lang=l==='bn'?'bn':'en';$$('.sec,header').forEach(x=>x.classList.toggle('L',l==='bn'));$$('#gl button').forEach(b=>b.classList.toggle('sel',b.dataset.l===l));try{localStorage.setItem('an-lang',l)}catch(_){}};
$('#gl').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b)setAll(b.dataset.l)});
setAll(pref);

/* modal + per-section toggle */
const md=$('#modal'),mb=$('.mbody',md);let lastFocus=null;
const close=()=>{md.hidden=true;if(lastFocus)lastFocus.focus()};
main.addEventListener('click',e=>{const t=e.target.closest('.lt');if(t){t.closest('.sec').classList.toggle('L');return}
 const c=e.target.closest('.chip,.mb');if(!c)return;const sec=c.closest('.sec'),k=$$('.sec').indexOf(sec),b=S[k].basics[+c.dataset.b];if(!b)return;
 md.classList.toggle('L',sec.classList.contains('L'));mb.innerHTML=`<h3>${B(b.en.t,b.bn.t)}</h3>${Bd(b.en.s,b.bn.s)}`;lastFocus=c;md.hidden=false;$('.x',md).focus()});
md.addEventListener('click',e=>{if(e.target===md||e.target.closest('.x'))close()});
$('.ml',md).addEventListener('click',()=>md.classList.toggle('L'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!md.hidden)close()});


/* chapter menu button (mobile friendly) */
const fab=document.createElement('button');fab.id='fab';fab.innerHTML=B('Chapters','অধ্যায়');document.body.appendChild(fab);
const sh=document.createElement('div');sh.id='sheet';sh.hidden=true;sh.setAttribute('role','dialog');sh.setAttribute('aria-label','Chapters');
sh.innerHTML=`<div class="shbox"><h3>${B('Jump to a chapter','অধ্যায়ে যান')}</h3>${S.map(s=>`<a href="#${s.id}">${B(s.en.t,s.bn.t)}</a>`).join('')}</div>`;document.body.appendChild(sh);
const syncL=()=>{const l=pref==='bn';fab.classList.toggle('L',l);sh.classList.toggle('L',l)};
fab.addEventListener('click',()=>{syncL();sh.hidden=false;const a=$('a',sh);if(a)a.focus()});
sh.addEventListener('click',e=>{const a=e.target.closest('a');if(a){e.preventDefault();sh.hidden=true;const el=document.getElementById(a.getAttribute('href').slice(1));if(el)el.scrollIntoView({behavior:'instant',block:'start'});return}if(e.target===sh)sh.hidden=true});
document.addEventListener('keydown',e=>{if(e.key==='Escape')sh.hidden=true});
$('#gl').addEventListener('click',syncL);
/* offline support when served from a website (not inside the artifact viewer or the Android app) */
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&!window.Capacitor&&!/claude\.ai|claudeusercontent/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(_){}

/* countdown (target time comes from the private vault) */
const cd=()=>{const ms=(NB.meetingAt||0)-Date.now();const el=$('#cd');if(ms<=0){el.innerHTML=B('Meeting day!','মিটিং-এর দিন!');return}
 const d=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24;el.innerHTML=B(`${d} days ${h} h to the meeting`,`মিটিং-এর বাকি ${d} দিন ${h} ঘণ্টা`)};
if(NB.countdown){$('#cd').hidden=false;cd();setInterval(cd,60000)}

}
/* ---------- private vault: AES-GCM, key from password via PBKDF2 ---------- */
const b64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
async function openVault(pw){
  const r=await fetch('vault.enc.json',{cache:'no-store'});if(!r.ok)throw new Error('missing');
  const v=await r.json();const enc=new TextEncoder();
  const base=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(v.salt),iterations:v.iter,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(v.iv)},key,b64(v.ct));
  new Function('NB',new TextDecoder().decode(plain))(window.NB);
}
const store={get(){try{return sessionStorage.getItem('nbk')||localStorage.getItem('nbk')}catch(_){return null}},
  set(p,keep){try{sessionStorage.setItem('nbk',p);if(keep)localStorage.setItem('nbk',p)}catch(_){}},
  clear(){try{sessionStorage.removeItem('nbk');localStorage.removeItem('nbk')}catch(_){}}};
const gate=$('#gate'),gbtn=$('#gbtn'),gform=$('#gform'),gerr=$('#gerr');
const boot=async()=>{const pw=store.get();let ok=false;
  if(pw){try{await openVault(pw);ok=true}catch(_){store.clear()}}
  gbtn.classList.toggle('open',ok);gbtn.innerHTML=ok?B('Lock','লক করুন'):B('Private','ব্যক্তিগত');
  gbtn.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2"/><rect x="4.5" y="10" width="15" height="11" rx="2.5" fill="currentColor"/></svg>');
  render();
  try{const j=sessionStorage.getItem('nbjump');if(j&&ok){sessionStorage.removeItem('nbjump');const el=document.getElementById(j);if(el)el.scrollIntoView({behavior:'instant'})}}catch(_){}};
gbtn.addEventListener('click',()=>{if(gbtn.classList.contains('open')){store.clear();location.reload();return}
  gate.classList.toggle('L',document.documentElement.lang==='bn');gerr.textContent='';gate.hidden=false;$('#gpw').focus()});
gate.addEventListener('click',e=>{if(e.target===gate||e.target.closest('.gx'))gate.hidden=true});
gform.addEventListener('submit',async e=>{e.preventDefault();const pw=$('#gpw').value;gerr.textContent='…';
  try{await openVault(pw);store.set(pw,$('#gkeep').checked);try{sessionStorage.setItem('nbjump','prep')}catch(_){}location.reload()}
  catch(_){gerr.textContent=document.documentElement.lang==='bn'?'পাসওয়ার্ড ভুল।':'Wrong password.'}});
boot();
}