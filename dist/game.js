const $ = (id) => document.getElementById(id);
const canvas = $("cake");
const ctx = canvas.getContext("2d");
const CENTER = { x: 400, y: 218, rx: 184, ry: 97 };
const sheets = [
  ["바닐라", "#fde2a8", "#ab6535"], ["초콜릿", "#ab6b4c", "#5e2e28"],
  ["말차", "#c7d285", "#69703b"], ["딸기", "#f6b3b1", "#b05f65"],
  ["얼그레이", "#d9b5a2", "#8f6558"], ["흑임자", "#aaa2ae", "#605463"]
];
const creams = [
  ["생크림", "#fff9e8", "#e8ceac"], ["딸기 크림", "#ffd6db", "#d78598"],
  ["초코 크림", "#b4775d", "#734032"], ["말차 크림", "#e1e8b1", "#9fa46c"],
  ["라벤더 크림", "#e9d8fa", "#ae90c7"], ["레몬 크림", "#fff0ad", "#d8af5f"]
];
const toppings = ["딸기", "블루베리", "체리", "휘핑크림", "하트 초콜릿", "스프링클", "마카롱", "민트", "초"];
const orders = [
  {name:"딸기 생일 케이크", customer:"하나", sheet:0, cream:1, items:[[0,3],[8,1]]},
  {name:"숲속의 베리 케이크", customer:"나래", sheet:2, cream:0, items:[[1,4],[7,2]]},
  {name:"더블 초콜릿 케이크", customer:"유진", sheet:1, cream:2, items:[[4,3],[3,3]]},
  {name:"라벤더 티타임", customer:"소라", sheet:4, cream:4, items:[[6,2],[5,2]]},
  {name:"레몬 체리 파티", customer:"다온", sheet:3, cream:5, items:[[2,4],[8,2]]}
];
const fresh = (orderMode) => ({sheet:0, cream:orderMode ? 0 : 1, piping:true, items:[]});
const sessions = {
  free:{cake:fresh(false), step:0, tool:0, past:[], future:[]},
  orders:{cake:fresh(true), step:0, tool:0, past:[], future:[]}
};
let mode = "free";
let orderIndex = 0;
let scores = [];
let audioContext;
let sound = false;
let pointer = null;
let keyboardPoint = {x:0,y:0};
let pop = null;
const active = () => sessions[mode];

function gradient(g, x, y, xx, yy, stops) {
  const fill = g.createLinearGradient(x,y,xx,yy);
  stops.forEach(([offset,color]) => fill.addColorStop(offset,color));
  return fill;
}
function oval(g,x,y,rx,ry,fill) {
  g.beginPath(); g.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  g.fillStyle=fill; g.fill();
}
function path(g, fill, draw) {
  g.beginPath(); draw(g); g.fillStyle=fill; g.fill();
}
function stroke(g,color,width,draw) {
  g.beginPath(); draw(g); g.lineWidth=width; g.lineCap="round"; g.strokeStyle=color; g.stroke();
}
function noise(index) {
  const value = Math.sin(index * 131.73 + 17.12) * 49232.41;
  return value - Math.floor(value);
}
function dollop(g, color, shade) {
  for(let i=0;i<8;i++){
    const angle=i*Math.PI/4;
    oval(g,Math.cos(angle)*9,Math.sin(angle)*6+1,8,7,shade);
  }
  oval(g,0,0,16,10,gradient(g,0,-10,5,11,[[0,"#fffdf7"],[.35,color],[1,shade]]));
  stroke(g,"#ffffffa6",1.8,p=>{p.moveTo(-11,2);p.quadraticCurveTo(-4,-6,6,-4);p.quadraticCurveTo(13,-2,5,4);});
  oval(g,-1,-5,4,3,color);
}

function ingredient(g, type, x, y, scale=1, angle=0) {
  g.save(); g.translate(x,y); g.scale(scale,scale); g.rotate(angle);
  const fill=(a,b)=>gradient(g,-12,-19,13,19,[[0,a],[1,b]]);
  if(type===0){
    path(g,fill("#ff6c72","#a91c39"),p=>{p.moveTo(0,22);p.bezierCurveTo(-32,-1,-23,-21,0,-16);p.bezierCurveTo(23,-21,32,-1,0,22);});
    for(let i=0;i<18;i++){
      const yy=-10+noise(i+22)*24;
      oval(g,(noise(i)-.5)*(yy>4?22:32),yy,.85,1.3,"#ffe49b");
    }
    for(let i=-2;i<=2;i++){
      g.save();g.rotate(i*.55);
      path(g,fill("#a4c969","#3d783d"),p=>{p.moveTo(0,-9);p.quadraticCurveTo(-13,-18,0,-24);p.quadraticCurveTo(8,-16,0,-9);});
      g.restore();
    }
    oval(g,-9,-6,2,5,"#ffb0a494");
  } else if(type===1){
    for(const [xx,yy] of [[-11,5],[11,6],[0,-11]]){
      oval(g,xx,yy,12,11,gradient(g,xx-8,yy-9,xx+8,yy+9,[[0,"#8795e0"],[.55,"#4e5da8"],[1,"#2f3f72"]]));
      oval(g,xx-2,yy-3,3.6,2.8,"#29375e");
      oval(g,xx-5,yy-5,2,1.3,"#b1bdf18d");
    }
  } else if(type===2){
    stroke(g,"#557c42",2.6,p=>{p.moveTo(-11,5);p.quadraticCurveTo(-5,-4,4,-21);p.quadraticCurveTo(9,-2,12,7);});
    for(const [xx,yy] of [[-11,6],[11,10]]){
      oval(g,xx,yy,12,11,gradient(g,xx-7,yy-7,xx+7,yy+8,[[0,"#ff7680"],[.42,"#e03254"],[1,"#8d153b"]]));
      oval(g,xx-4,yy-4,3,1.6,"#ffbfc6");
    }
    path(g,"#6a9c52",p=>{p.moveTo(4,-20);p.quadraticCurveTo(13,-27,21,-20);p.quadraticCurveTo(12,-13,4,-20);});
  } else if(type===3){
    g.scale(1.18,1.16);g.translate(0,4);
    dollop(g,"#fff2d9","#dec1a4");g.scale(.75,.85);g.translate(0,-7);
    dollop(g,"#fff9e5","#e7cbb1");g.scale(.55,.75);g.translate(0,-7);
    dollop(g,"#fff9e5","#f0d9bf");
  } else if(type===4){
    const heart = p=>{p.moveTo(0,19);p.bezierCurveTo(-5,15,-24,3,-24,-7);p.bezierCurveTo(-24,-22,-6,-22,0,-11);p.bezierCurveTo(6,-22,24,-22,24,-7);p.bezierCurveTo(24,3,5,15,0,19);};
    g.translate(0,3);path(g,"#63352d",heart);g.translate(0,-5);path(g,fill("#b77465","#813b35"),heart);
    stroke(g,"#e9aca194",2,p=>{p.moveTo(-18,-6);p.quadraticCurveTo(-18,-15,-9,-13);});
  } else if(type===5){
    const colors=["#d34b75","#5c9b8b","#ef9e3d","#8680cb","#f6de74"];
    for(let i=0;i<23;i++){
      const xx=(noise(i+7)-.5)*48,yy=(noise(i+92)-.5)*39;
      g.save();g.translate(xx,yy);g.rotate(noise(i+5)*6);
      stroke(g,colors[i%5],3.5,p=>{p.moveTo(-2,0);p.lineTo(3,0);});
      g.restore();
    }
  } else if(type===6){
    oval(g,0,10,24,10,fill("#f7a7c2","#bc648a"));
    oval(g,0,4,23,9,"#fff0db");oval(g,0,0,24,9,"#b95e87");
    oval(g,0,-6,24,13,fill("#ffcee2","#dc7ba4"));
    stroke(g,"#ffe7ef",2,p=>{p.moveTo(-17,-9);p.quadraticCurveTo(-9,-16,6,-14);});
    for(let i=0;i<19;i++)oval(g,(noise(i)-.5)*45,1+noise(i+4)*3,1,.68,"#783d6355");
  } else if(type===7){
    for(const a of [-.78,.68]){
      g.save();g.rotate(a);
      path(g,fill("#accc77","#3c8b56"),p=>{p.moveTo(0,13);p.bezierCurveTo(-26,1,-13,-12,0,-24);p.bezierCurveTo(14,-12,23,3,0,13);});
      stroke(g,"#d6e9a1b3",1.3,p=>{p.moveTo(0,10);p.lineTo(0,-18);});
      for(let i=0;i<4;i++)stroke(g,"#d6e9a180",.8,p=>{p.moveTo(-7,i*5-8);p.lineTo(0,i*5-3);p.lineTo(7,i*5-8);});
      g.restore();
    }
  } else {
    g.fillStyle=gradient(g,-5,0,6,0,[[0,"#e589ac"],[.48,"#fac3d8"],[1,"#c96693"]]);
    g.beginPath();g.roundRect(-6,-9,12,30,3);g.fill();
    for(let i=0;i<4;i++)stroke(g,"#fff2e6",2.2,p=>{p.moveTo(-5,i*7-3);p.lineTo(5,i*7-7);});
    path(g,fill("#ffe583","#e78335"),p=>{p.moveTo(0,-31);p.bezierCurveTo(15,-12,3,-7,-3,-13);p.quadraticCurveTo(-8,-18,0,-31);});
    oval(g,1,-17,2.4,3.6,"#fff5b9");
  }
  g.restore();
}

function ribbon(g, y, height, fill) {
  const {x,rx,ry} = CENTER;
  path(g,fill,p=>{
    p.moveTo(x-rx,y);p.bezierCurveTo(x-rx,y+ry*.55,x-rx*.55,y+ry,x,y+ry);
    p.bezierCurveTo(x+rx*.55,y+ry,x+rx,y+ry*.55,x+rx,y);
    p.lineTo(x+rx,y+height);
    p.bezierCurveTo(x+rx,y+height+ry*.55,x+rx*.55,y+height+ry,x,y+height+ry);
    p.bezierCurveTo(x-rx*.55,y+height+ry,x-rx,y+height+ry*.55,x-rx,y+height);
    p.closePath();
  });
}

function renderCake(g, cake, ghost=null, pulse=null) {
  const {x,y,rx,ry}=CENTER;
  const [,crumb,crust]=sheets[cake.sheet];
  const [,cream,shade]=creams[cake.cream];
  g.clearRect(0,0,800,520);
  const shadow=g.createRadialGradient(410,457,15,410,457,260);
  shadow.addColorStop(0,"#53426c6d");shadow.addColorStop(1,"#53426c00");
  g.save();g.translate(0,457);g.scale(1,.20);g.translate(0,-457);oval(g,410,457,260,260,shadow);g.restore();
  oval(g,x,426,104,35,"#a491bc");
  oval(g,x,419,105,34,gradient(g,308,400,482,448,[[0,"#c0add7"],[.44,"#f4e7fc"],[1,"#a48dbd"]]));
  g.fillStyle=gradient(g,359,0,441,0,[[0,"#ae9bc8"],[.48,"#f4e5fa"],[1,"#9b84b7"]]);
  g.beginPath();g.roundRect(358,371,84,52,17);g.fill();
  oval(g,x,365,242,101,"#ad99c8");
  oval(g,x,357,242,101,gradient(g,172,352,564,445,[[0,"#dfd0ef"],[.54,"#f8efff"],[1,"#c6b5de"]]));
  oval(g,x,353,222,86,"#eee4f7");oval(g,x,345,205,76,"#d2bedf");
  oval(g,x,348,189,70,"#75598f55");
  const side=(light,dark)=>gradient(g,x-rx,y-5,x+rx,y+40,[[0,dark],[.29,light],[.53,light],[.85,dark],[1,dark]]);
  ribbon(g,y,130,side(crumb,crust));
  for(let i=0;i<480;i++){
    const t=noise(i+140)*Math.PI;
    const xx=x+Math.cos(t)*rx*.995;
    const yy=y+Math.sin(t)*ry+noise(i+380)*128;
    oval(g,xx,yy,.4+noise(i+12)*1.9,.55+noise(i+2)*.85,i%3===0?"#fff4d370":"#622f2a3b");
  }
  ribbon(g,y+55,11,side(cream,shade));
  ribbon(g,y+95,9,side(cream,shade));
  ribbon(g,y+8,41,side(cream,shade));
  for(let i=0;i<680;i++){
    const t=noise(i+522)*Math.PI;
    const xx=x+Math.cos(t)*rx*.996;
    const yy=y+Math.sin(t)*ry+11+noise(i+72)*37;
    oval(g,xx,yy,.55+noise(i+3)*.85,.45+noise(i+6)*.7,i%2?"#fff8f255":"#a66d691c");
  }
  oval(g,x,y,rx,ry,gradient(g,260,129,519,302,[[0,"#fff9e9"],[.31,cream],[.79,cream],[1,shade]]));
  for(let i=0;i<24;i++){
    const f=.97-i*.032;
    g.beginPath();g.ellipse(x,y,rx*f,ry*f,0,.27+i*.25,2.81+i*.29);
    g.strokeStyle=i%2?"#fff8ed40":"#a7757b25";g.lineWidth=1.4;g.stroke();
  }
  if(cake.piping){
    for(let i=0;i<29;i++){
      const t=(i/29)*Math.PI*2+Math.PI;
      g.save();g.translate(x+Math.cos(t)*166,y+Math.sin(t)*86-1);g.rotate(Math.cos(t)*-.54);g.scale(.81,.82);
      oval(g,1,6,16,7,"#84465125");dollop(g,cream,shade);g.restore();
    }
  }
  const placements=ghost?[...cake.items,ghost]:cake.items;
  [...placements].sort((a,b)=>a.y-b.y).forEach(item=>{
    const xx=x+item.x*rx, yy=y+item.y*ry;
    const scale=pulse?.item===item ? pulse.scale : 1;
    g.save();
    if(item===ghost)g.globalAlpha=.53;
    oval(g,xx+3,yy+2,item.type===8?8:18,5,"#783e4930");
    ingredient(g,item.type,xx,yy-(item.type===8?18:9),.91*scale,item.angle);
    g.restore();
  });
}

const icons={
  undo:'<path d="M9 6 4 11l5 5M4 11h10a5 5 0 0 1 0 10h-2"/>',
  redo:'<path d="m15 6 5 5-5 5m5-5H10a5 5 0 0 0 0 10h2"/>',
  off:'<path d="M11 5 6 9H3v6h3l5 4V5m5 4 5 6m0-6-5 6"/>',
  on:'<path d="M11 5 6 9H3v6h3l5 4V5m4 4a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
  gift:'<path d="M3 9h18v4H3zm2 4v8h14v-8M12 9v12m0-12C2 9 6 1 10 5l2 4Zm0 0c10 0 6-8 2-4l-2 4Z"/>'
};
function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
}
$("undo").innerHTML=icon("undo");
$("redo").innerHTML=icon("redo");
$("sound").innerHTML=icon("off");

function chime(tones, length=.12) {
  if(!sound)return;
  try{
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
    audioContext.resume().catch(()=>{});
    tones.forEach((note,index)=>{
      const start=audioContext.currentTime+index*.075;
      const tone=audioContext.createOscillator();
      const level=audioContext.createGain();
      tone.type="sine";tone.frequency.value=note;
      level.gain.setValueAtTime(.0001,start);
      level.gain.exponentialRampToValueAtTime(.09,start+.017);
      level.gain.exponentialRampToValueAtTime(.0001,start+length);
      tone.connect(level).connect(audioContext.destination);tone.start(start);tone.stop(start+length);
    });
  }catch{}
}
$("sound").onclick=()=>{
  sound=!sound;
  const label=sound?"소리 끄기":"소리 켜기";
  $("sound").innerHTML=icon(sound?"on":"off");
  $("sound").setAttribute("aria-pressed",sound);
  $("sound").setAttribute("aria-label",label);
  $("sound").title=label;
  chime([540,720]);
};

function thumb(g,step,index){
  g.save();g.scale(2,2);
  if(step===2)ingredient(g,index,24,22,.72);
  else if(step===1){
    g.translate(24,28);g.scale(1.02,1.03);
    const [,color,shade]=creams[index];
    dollop(g,color,shade);g.translate(0,-5);g.scale(.77,.85);dollop(g,color,shade);
    g.translate(0,-7);g.scale(.69,.72);dollop(g,color,shade);
  }else{
    const [,color,shade]=sheets[index];
    g.fillStyle=gradient(g,5,12,43,32,[[0,color],[1,shade]]);
    g.beginPath();g.roundRect(5,16,38,19,5);g.fill();
    oval(g,24,17,19,9,color);
    for(let i=0;i<48;i++){
      const t=noise(i)*Math.PI*2;
      const r=Math.sqrt(noise(i+82));
      oval(g,24+Math.cos(t)*17*r,17+Math.sin(t)*7*r+(i%2===0?9:0),.65,.48,shade+"80");
    }
  }
  g.restore();
}

function draw() {
  const {cake,step,tool}=active();
  const ghost=step===2&&pointer?{...pointer,type:tool,angle:0}:null;
  renderCake(ctx,cake,ghost,pop);
}
function animateDrop(item) {
  const pulse={item,scale:1.23};
  pop=pulse;
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){pop=null;draw();return;}
  const start=performance.now();
  function frame(now){
    if(pop!==pulse)return;
    const time=Math.min((now-start)/280,1);
    pulse.scale=1+Math.cos(time*9)*(.27*(1-time));
    if(time<1)requestAnimationFrame(frame);else pop=null;
    draw();
  }
  requestAnimationFrame(frame);
}
function commit(cake){
  const session=active();
  session.past.push(session.cake);session.cake=cake;session.future=[];
  if(session.past.length>160)session.past.shift();
  refresh();
}
function travel(reverse){
  const session=active();
  const from=reverse?session.past:session.future;
  const to=reverse?session.future:session.past;
  if(!from.length)return;
  to.push(session.cake);session.cake=from.pop();pop=null;refresh();chime([422]);
}
$("undo").onclick=()=>travel(true);
$("redo").onclick=()=>travel(false);
document.addEventListener("keydown",(event)=>{
  if($("result").open||!(event.metaKey||event.ctrlKey)||event.altKey||event.key.toLowerCase()!=="z")return;
  event.preventDefault();travel(!event.shiftKey);
});

function count(cake,type){return cake.items.filter(item=>item.type===type).length;}
function requirements(cake){
  const order=orders[orderIndex];
  return [
    {label:sheets[order.sheet][0]+" 시트",done:cake.sheet===order.sheet,points:cake.sheet===order.sheet?25:0},
    {label:creams[order.cream][0],done:cake.cream===order.cream,points:cake.cream===order.cream?25:0},
    ...order.items.map(([type,needed])=>{
      const actual=count(cake,type);
      return {label:toppings[type]+" "+actual+"/"+needed,done:actual===needed,points:Math.round(25*Math.max(0,1-Math.abs(actual-needed)/needed))};
    })
  ];
}
function chips(items){
  const container=document.createElement("div");container.className="ticket-items";
  items.forEach(({label,done})=>{
    const chip=document.createElement("span");
    chip.textContent=(done?"✓ ":"")+label;chip.classList.toggle("done",done);container.append(chip);
  });
  return container;
}

const steps=[...document.querySelectorAll("[data-step]")];
const stageNames=["시트 고르기","아이싱 고르기","토핑 고르기"];
const stageHints=["케이크 속에 들어갈 시트 맛을 골라요.","크림 색과 가장자리 장식을 골라요.","토핑을 고르고 작업대에서 눌러 올려요."];
const stageTips=["시트를 고르면 케이크 단면이 바뀌어요","크림 색과 짤주머니 장식을 바꿔보세요","토핑을 고르고 케이크 위를 눌러보세요"];

function makePalette(step){
  const names=step===0?sheets.map(item=>item[0]):step===1?creams.map(item=>item[0]):toppings;
  const buttons=names.map((name,index)=>{
    const button=document.createElement("button");button.className="ingredient";
    const image=document.createElement("canvas");image.width=96;image.height=88;image.setAttribute("aria-hidden","true");
    thumb(image.getContext("2d"),step,index);
    button.append(image,document.createTextNode(name));
    button.onclick=()=>{
      const session=active();
      if(step===2){session.tool=index;refresh();}
      else{
        const key=step===0?"sheet":"cream";
        if(session.cake[key]!==index)commit({...session.cake,[key]:index});
      }
      chime([490+index*28]);
    };
    return button;
  });
  $("palette").replaceChildren(...buttons);
  $("palette").dataset.step=String(step);
}

function refresh(){
  const isOrder=mode==="orders";
  const {cake,step,tool,past,future}=active();
  for(const name of ["free","orders"]){
    $(name).classList.toggle("active",mode===name);
    $(name).setAttribute("aria-pressed",mode===name);
  }
  $("heading").innerHTML=(isOrder?"오늘의 주문":"오늘의 케이크")+"<span>.</span>";
  $("subheading").textContent=isOrder?"손님의 주문에 맞춰 케이크를 완성해 보세요.":"시트부터 토핑까지, 내 취향대로.";
  $("score").hidden=!isOrder;
  $("score").textContent="주문 "+(orderIndex+1)+" / "+orders.length;
  $("ticket").hidden=!isOrder;
  if(isOrder){
    const label=document.createElement("strong");
    label.textContent=orders[orderIndex].customer+" 님의 "+orders[orderIndex].name;
    $("ticket").replaceChildren(label,chips(requirements(cake)));
  }
  steps.forEach((button,index)=>{
    button.classList.toggle("active",step===index);
    if(step===index)button.setAttribute("aria-current","step");else button.removeAttribute("aria-current");
  });
  $("undo").disabled=!past.length;
  $("redo").disabled=!future.length;
  $("panel-heading").textContent=stageNames[step];
  $("panel-tip").textContent=stageHints[step];
  $("tip").innerHTML='<span aria-hidden="true">✧</span> '+stageTips[step];
  canvas.style.cursor=step===2?"crosshair":"default";
  if($("palette").dataset.step!==String(step))makePalette(step);
  const selected=step===0?cake.sheet:step===1?cake.cream:tool;
  [...$("palette").children].forEach((button,index)=>{
    button.classList.toggle("selected",index===selected);
    button.setAttribute("aria-pressed",index===selected);
  });
  const extras=$("extra-controls");
  if(step===1){
    if(!extras.firstChild){
      const pill=document.createElement("button");pill.className="option-pill";pill.textContent="가장자리 크림";
      pill.onclick=()=>commit({...active().cake,piping:!active().cake.piping});extras.append(pill);
    }
    extras.firstChild.classList.toggle("active",cake.piping);
    extras.firstChild.setAttribute("aria-pressed",cake.piping);
  }else extras.replaceChildren();
  $("advance").innerHTML=step===0?"아이싱 하러 가기":step===1?"토핑 올리러 가기":icon("gift")+(isOrder?"주문 제출하기":"케이크 완성하기");
  draw();
}
function setStep(step){
  active().step=step;pointer=null;refresh();
}
steps.forEach((button,index)=>button.onclick=()=>setStep(index));
for(const name of ["free","orders"]){
  $(name).onclick=()=>{mode=name;pointer=null;pop=null;refresh();};
}
$("reset").onclick=()=>{
  commit(fresh(mode==="orders"));setStep(0);
};
$("advance").onclick=()=>{
  if(active().step<2)setStep(active().step+1);else finish();
};
function surface(event){
  const rect=canvas.getBoundingClientRect();
  const fit=Math.min(rect.width/800,rect.height/520);
  const imageX=(event.clientX-rect.left-(rect.width-800*fit)/2)/fit;
  const imageY=(event.clientY-rect.top-(rect.height-520*fit)/2)/fit;
  const x=(imageX-CENTER.x)/CENTER.rx,y=(imageY-CENTER.y)/CENTER.ry;
  return x*x+y*y<=.83?{x,y}:null;
}
function place(point){
  if(!point||active().step!==2||active().cake.items.length>=90)return;
  const {cake,tool}=active();
  const item={...point,type:tool,angle:tool===8?0:(Math.random()-.5)*1.1};
  pointer=null;commit({...cake,items:[...cake.items,item]});animateDrop(item);
  chime([592+tool*35]);
}
canvas.addEventListener("pointermove",event=>{
  if(event.pointerType!=="mouse"||active().step!==2)return;
  pointer=surface(event);draw();
});
canvas.addEventListener("pointerleave",()=>{pointer=null;draw();});
canvas.addEventListener("click",event=>place(surface(event)));
canvas.addEventListener("focus",()=>{if(active().step===2){pointer=keyboardPoint;draw();}});
canvas.addEventListener("blur",()=>{pointer=null;draw();});
canvas.addEventListener("keydown",event=>{
  if(active().step!==2)return;
  const moves={ArrowLeft:[-.09,0],ArrowRight:[.09,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]};
  if(event.key==="Enter"||event.key===" "){
    event.preventDefault();place(keyboardPoint);pointer=keyboardPoint;draw();
  }else if(moves[event.key]){
    event.preventDefault();
    const [dx,dy]=moves[event.key];
    const point={x:keyboardPoint.x+dx,y:keyboardPoint.y+dy};
    if(point.x*point.x+point.y*point.y<=.83)keyboardPoint=point;
    pointer=keyboardPoint;draw();
  }
});

function resultCanvas(){
  const art=document.createElement("canvas");art.width=800;art.height=440;art.setAttribute("role","img");
  art.setAttribute("aria-label","완성한 케이크");
  const painter=art.getContext("2d");
  painter.translate(0,-63);renderCake(painter,active().cake);
  return art;
}
function pictureURL(cake){
  const art=document.createElement("canvas");
  art.width=1200;art.height=810;
  const brush=art.getContext("2d");
  brush.fillStyle=gradient(brush,0,0,1200,810,[[0,"#fff3ea"],[1,"#e6dcfa"]]);
  brush.fillRect(0,0,1200,810);
  brush.drawImage(cake,32,54,1136,625);
  brush.fillStyle="#874c62";brush.textAlign="center";brush.font="bold 42px Georgia";
  brush.fillText("Sugar Studio",600,744);
  return art.toDataURL("image/png");
}
function celebrate(){
  const colors=["#ee7c9f","#cbabe8","#f4af52","#6fa779","#f6cb78"];
  $("sparkles").replaceChildren(...Array.from({length:25},(_,index)=>{
    const piece=document.createElement("i");piece.className="sparkle";
    Object.assign(piece.style,{left:noise(index)*100+"%",top:-10+"px",width:5+noise(index+71)*6+"px",height:9+noise(index+82)*7+"px",background:colors[index%5],animationDelay:noise(index+44)*.5+"s"});
    return piece;
  }));
}
function finish(){
  const isOrder=mode==="orders";
  const result=$("result"),primary=$("result-main"),secondary=$("result-secondary");
  const cakeArt=resultCanvas(),download=$("result-download");
  $("result-art").replaceChildren(cakeArt);
  primary.hidden=!isOrder;download.hidden=isOrder;
  $("result-items").replaceChildren();
  if(isOrder){
    const items=requirements(active().cake);
    const extra=active().cake.items.filter(item=>!orders[orderIndex].items.some(([type])=>item.type===type)).length;
    const score=Math.max(0,items.reduce((sum,item)=>sum+item.points,0)-Math.min(extra*3,15));
    const total=scores.reduce((sum,value)=>sum+value,score);
    const last=orderIndex===orders.length-1;
    $("result-title").textContent=score+"점 · "+(score===100?"주문 완벽 성공!":score>=70?"멋진 케이크예요!":"조금 더 다듬어볼까요?");
    $("result-note").textContent=last?"다섯 주문의 평균 점수는 "+Math.round(total/orders.length)+"점이에요.":score===100?"주문한 재료와 수량을 모두 맞췄어요.":extra?"주문에 없는 토핑이 "+extra+"개 들어갔어요.":"주문표와 같은 재료를 쓰면 점수가 올라가요.";
    $("result-items").append(chips(items));
    secondary.textContent="다시 꾸미기";secondary.onclick=()=>result.close();
    primary.textContent=last?"새 주문 시작":"다음 주문";
    primary.onclick=()=>{
      if(last){orderIndex=0;scores=[];}else{orderIndex++;scores.push(score);}
      sessions.orders={cake:fresh(true),step:0,tool:0,past:[],future:[]};
      result.close();refresh();
    };
    if(score>=70)celebrate();else $("sparkles").replaceChildren();
  }else{
    $("result-title").textContent="내 케이크 완성!";
    $("result-note").textContent=sheets[active().cake.sheet][0]+" 시트에 "+creams[active().cake.cream][0]+", 토핑 "+active().cake.items.length+"개를 올렸어요.";
    secondary.textContent="더 꾸미기";secondary.onclick=()=>result.close();
    download.href=pictureURL(cakeArt);
    celebrate();
  }
  result.showModal();
  chime([523,659,784,1047],.25);
}
$("close-result").onclick=()=>$("result").close();
refresh();
