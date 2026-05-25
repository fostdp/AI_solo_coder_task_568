var P=Object.defineProperty;var I=(r,t,e)=>t in r?P(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e;var l=(r,t,e)=>I(r,typeof t!="symbol"?t+"":t,e);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const a of s)if(a.type==="childList")for(const n of a.addedNodes)n.tagName==="LINK"&&n.rel==="modulepreload"&&i(n)}).observe(document,{childList:!0,subtree:!0});function e(s){const a={};return s.integrity&&(a.integrity=s.integrity),s.referrerPolicy&&(a.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?a.credentials="include":s.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function i(s){if(s.ep)return;s.ep=!0;const a=e(s);fetch(s.href,a)}})();const m={red:{beePreference:3,butterflyPreference:5,growthTime:15,minSeeds:3,maxSeeds:5,price:10},yellow:{beePreference:5,butterflyPreference:2,growthTime:12,minSeeds:2,maxSeeds:4,price:8},pink:{beePreference:2,butterflyPreference:1,growthTime:18,minSeeds:4,maxSeeds:6,price:12},purple:{beePreference:1,butterflyPreference:4,growthTime:20,minSeeds:5,maxSeeds:7,price:15},white:{beePreference:2,butterflyPreference:3,growthTime:14,minSeeds:3,maxSeeds:5,price:10}},b={bee:{speed:120,pollinationTime:2,maxDistance:300,price:25},butterfly:{speed:80,pollinationTime:3,maxDistance:400,price:30}},F="/api/game";async function f(r,t){const e=await fetch(`${F}${r}`,{headers:{"Content-Type":"application/json",...t==null?void 0:t.headers},...t});if(!e.ok)throw new Error(`HTTP error! status: ${e.status}`);return e.json()}const g={getGameState:()=>f(""),createNewGame:()=>f("",{method:"POST"}),saveGameState:r=>f("",{method:"PUT",body:JSON.stringify(r)}),plantFlower:(r,t,e)=>f("/flowers",{method:"POST",body:JSON.stringify({x:r,y:t,color:e})}),removeFlower:r=>f(`/flowers/${r}`,{method:"DELETE"}),placeInsect:(r,t,e)=>f("/insects",{method:"POST",body:JSON.stringify({type:r,x:t,y:e})}),removeInsect:r=>f(`/insects/${r}`,{method:"DELETE"})};class M{constructor(){l(this,"state",null);l(this,"lastUpdate",0);l(this,"gameSpeed",1);l(this,"currentTool","select");l(this,"selectedFlower",null);l(this,"selectedInsect",null);l(this,"listeners",new Set);l(this,"autoSaveTimer",null);l(this,"accumulatedGameTime",new Map);l(this,"isTabVisible",!0)}async init(){try{this.state=await g.getGameState(),this.gameSpeed=this.state.gameSpeed,this.initAccumulatedTime(),this.setupVisibilityListener(),this.startAutoSave()}catch(t){console.error("Failed to load game state, creating new game",t),this.state=await g.createNewGame(),this.initAccumulatedTime(),this.setupVisibilityListener(),this.startAutoSave()}this.notifyListeners()}initAccumulatedTime(){if(!this.state)return;const t=Date.now();this.state.flowers.forEach(e=>{const i=(t-new Date(e.createdAt).getTime())/1e3,s=m[e.color],a=Math.min(i,s.growthTime);this.accumulatedGameTime.set(e.id,a)})}setupVisibilityListener(){document.addEventListener("visibilitychange",()=>{this.isTabVisible=!document.hidden})}getState(){return this.state}setTool(t){this.currentTool=t,this.selectedFlower=null,this.selectedInsect=null,this.notifyListeners()}getTool(){return this.currentTool}getSelectedFlower(){return this.selectedFlower}getSelectedInsect(){return this.selectedInsect}handleGridClick(t,e,i,s){if(!this.state)return;const a=["red","yellow","pink","purple","white"],n=["bee","butterfly"];a.includes(this.currentTool)?this.plantFlower(t,e,this.currentTool):n.includes(this.currentTool)?this.placeInsect(this.currentTool,i,s):this.currentTool==="eraser"?this.eraseAt(t,e,i,s):this.selectAt(t,e,i,s)}async plantFlower(t,e,i){if(!this.state||this.state.flowers.find(n=>n.x===t&&n.y===e))return;const a=await g.plantFlower(t,e,i);"error"in a||(this.state.flowers.push(a),this.accumulatedGameTime.set(a.id,0),this.state.seeds-=m[i].price,this.notifyListeners())}async placeInsect(t,e,i){if(!this.state)return;const s=await g.placeInsect(t,e,i);"error"in s||(this.state.insects.push(s),this.state.seeds-=b[t].price,this.notifyListeners())}async eraseAt(t,e,i,s){if(!this.state)return;const a=this.state.flowers.findIndex(o=>o.x===t&&o.y===e);if(a!==-1){const o=this.state.flowers[a];await g.removeFlower(o.id),this.state.flowers.splice(a,1),this.notifyListeners();return}const n=this.state.insects.findIndex(o=>Math.sqrt(Math.pow(o.x-i,2)+Math.pow(o.y-s,2))<25);if(n!==-1){const o=this.state.insects[n];await g.removeInsect(o.id),this.state.insects.splice(n,1),this.notifyListeners()}}selectAt(t,e,i,s){this.state&&(this.selectedFlower=this.state.flowers.find(a=>a.x===t&&a.y===e)||null,this.selectedFlower?this.selectedInsect=null:this.selectedInsect=this.state.insects.find(a=>Math.sqrt(Math.pow(a.x-i,2)+Math.pow(a.y-s,2))<25)||null,this.notifyListeners())}update(t){if(!this.state||!this.isTabVisible)return;const e=t*this.gameSpeed;this.lastUpdate+=e,this.updateFlowerGrowth(e),this.updateInsects(e),this.checkPollinations(),this.lastUpdate>=1e3&&(this.notifyListeners(),this.lastUpdate=0)}updateFlowerGrowth(t){if(!this.state)return;const e=t/1e3;this.state.flowers.forEach(i=>{let s=this.accumulatedGameTime.get(i.id)||0;s+=e,this.accumulatedGameTime.set(i.id,s);const a=m[i.color];if(i.growthStage<3){const n=a.growthTime/3,o=Math.min(3,Math.floor(s/n));o!==i.growthStage&&(i.growthStage=o)}})}updateInsects(t){this.state&&this.state.insects.forEach(e=>{const i=b[e.type],s=e.targetFlowerId?this.state.flowers.find(a=>a.id===e.targetFlowerId):null;if((!s||s.growthStage<2||s.pollinated)&&(e.targetFlowerId=this.findTargetFlower(e)),e.targetFlowerId){const a=this.state.flowers.find(n=>n.id===e.targetFlowerId);if(a){const n=a.x*50+25,o=a.y*50+25,h=n-e.x,d=o-e.y,p=Math.sqrt(h*h+d*d);if(p>5){const u=i.speed*(t/1e3);e.x+=h/p*u,e.y+=d/p*u}}}else e.x+=(Math.random()-.5)*30*(t/1e3),e.y+=(Math.random()-.5)*30*(t/1e3);e.x=Math.max(10,Math.min(790,e.x)),e.y=Math.max(10,Math.min(590,e.y))})}findTargetFlower(t){if(!this.state)return null;const e=b[t.type],i=t.type==="bee"?"beePreference":"butterflyPreference";let s=null,a=-1;return this.state.flowers.forEach(n=>{if(n.growthStage<2||n.pollinated)return;const o=n.x*50+25,h=n.y*50+25,d=Math.sqrt(Math.pow(t.x-o,2)+Math.pow(t.y-h,2));if(d>e.maxDistance)return;const p=m[n.color][i],u=1-d/e.maxDistance,x=p*.6+u*.4;x>a&&(a=x,s=n.id)}),s}checkPollinations(){this.state&&this.state.insects.forEach(t=>{this.state.flowers.forEach(e=>{if(e.growthStage<2||e.pollinated)return;const i=e.x*50+25,s=e.y*50+25;if(Math.sqrt(Math.pow(t.x-i,2)+Math.pow(t.y-s,2))<20&&t.targetFlowerId===e.id){e.pollinated=!0,t.pollinationCount++;const n=m[e.color],o=Math.floor(Math.random()*(n.maxSeeds-n.minSeeds+1))+n.minSeeds;this.state.seeds+=o,t.targetFlowerId=null}})})}setGameSpeed(t){this.gameSpeed=t,this.state&&(this.state.gameSpeed=t)}getGameSpeed(){return this.gameSpeed}subscribe(t){return this.listeners.add(t),()=>this.listeners.delete(t)}notifyListeners(){this.listeners.forEach(t=>t())}startAutoSave(){this.autoSaveTimer!==null&&clearInterval(this.autoSaveTimer),this.autoSaveTimer=window.setInterval(async()=>{if(this.state)try{await g.saveGameState(this.state)}catch(t){console.error("Auto save failed",t)}},3e4)}destroy(){this.autoSaveTimer!==null&&clearInterval(this.autoSaveTimer)}}const c=50,w=16,v=12,y={red:"#E74C3C",yellow:"#F1C40F",pink:"#FF69B4",purple:"#9B59B6",white:"#ECF0F1"};class C{constructor(t){l(this,"canvas");l(this,"ctx");l(this,"animationTime",0);this.canvas=t,this.ctx=t.getContext("2d")}render(t,e,i,s,a){this.animationTime+=16,this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height),this.drawBackground(),this.drawGrid(),t&&(t.flowers.forEach(n=>{this.drawFlower(n,n.id===(i==null?void 0:i.id))}),t.insects.forEach(n=>{this.drawInsect(n,n.id===(s==null?void 0:s.id))})),a&&t&&this.drawToolPreview(e,a)}drawBackground(){const t=this.ctx.createLinearGradient(0,0,0,this.canvas.height);t.addColorStop(0,"#87CEEB"),t.addColorStop(.3,"#98D8C8"),t.addColorStop(1,"#7CB342"),this.ctx.fillStyle=t,this.ctx.fillRect(0,0,this.canvas.width,this.canvas.height),this.ctx.fillStyle="rgba(101, 67, 33, 0.1)";for(let e=0;e<100;e++){const i=Math.sin(e*123.456)*400+400,s=Math.cos(e*78.901)*300+300;this.ctx.beginPath(),this.ctx.arc(i,s,3+Math.sin(e)*2,0,Math.PI*2),this.ctx.fill()}}drawGrid(){this.ctx.strokeStyle="rgba(255, 255, 255, 0.2)",this.ctx.lineWidth=1;for(let t=0;t<=w;t++)this.ctx.beginPath(),this.ctx.moveTo(t*c,0),this.ctx.lineTo(t*c,v*c),this.ctx.stroke();for(let t=0;t<=v;t++)this.ctx.beginPath(),this.ctx.moveTo(0,t*c),this.ctx.lineTo(w*c,t*c),this.ctx.stroke()}drawFlower(t,e){const i=t.x*c+c/2,s=t.y*c+c/2,a=y[t.color],n=t.growthStage/3;e&&(this.ctx.shadowColor="#FFD700",this.ctx.shadowBlur=15),this.ctx.fillStyle="#228B22";const o=20+n*15;if(this.ctx.fillRect(i-3,s-o/2,6,o),this.ctx.save(),this.ctx.translate(i-10,s),this.ctx.rotate(-.4),this.ctx.fillStyle="#32CD32",this.ctx.beginPath(),this.ctx.ellipse(0,0,8*n,4,0,0,Math.PI*2),this.ctx.fill(),this.ctx.restore(),t.growthStage>=1){const h=5+n*8,d=5,p=this.animationTime/1e3;for(let u=0;u<d;u++){const x=u/d*Math.PI*2+p*.2,S=i+Math.cos(x)*h*.8,T=s-o/2+Math.sin(x)*h*.8;this.ctx.fillStyle=a,this.ctx.beginPath(),this.ctx.ellipse(S,T,h,h*.7,x,0,Math.PI*2),this.ctx.fill()}this.ctx.fillStyle=t.color==="yellow"?"#8B4513":"#FFD700",this.ctx.beginPath(),this.ctx.arc(i,s-o/2,5+n*3,0,Math.PI*2),this.ctx.fill()}if(t.pollinated){this.ctx.fillStyle="rgba(255, 215, 0, 0.5)";for(let h=0;h<5;h++){const d=h/5*Math.PI*2+this.animationTime/500,p=15+Math.sin(this.animationTime/200+h)*5;this.ctx.beginPath(),this.ctx.arc(i+Math.cos(d)*p,s-o/2+Math.sin(d)*p,2,0,Math.PI*2),this.ctx.fill()}}this.ctx.shadowBlur=0}drawInsect(t,e){const i=this.animationTime/1e3,s=Math.sin(i*20)*.3;if(e&&(this.ctx.shadowColor="#FFD700",this.ctx.shadowBlur=15),this.ctx.save(),this.ctx.translate(t.x,t.y),t.type==="bee")this.ctx.fillStyle="rgba(200, 200, 255, 0.6)",this.ctx.save(),this.ctx.scale(1,1+s),this.ctx.beginPath(),this.ctx.ellipse(-6,-5,8,6,-.3,0,Math.PI*2),this.ctx.fill(),this.ctx.beginPath(),this.ctx.ellipse(6,-5,8,6,.3,0,Math.PI*2),this.ctx.fill(),this.ctx.restore(),this.ctx.fillStyle="#FFD700",this.ctx.beginPath(),this.ctx.ellipse(0,0,12,8,0,0,Math.PI*2),this.ctx.fill(),this.ctx.fillStyle="#000",this.ctx.fillRect(-12,-3,24,2),this.ctx.fillRect(-10,2,20,2),this.ctx.fillStyle="#FFD700",this.ctx.beginPath(),this.ctx.arc(10,0,5,0,Math.PI*2),this.ctx.fill(),this.ctx.fillStyle="#000",this.ctx.beginPath(),this.ctx.arc(12,-1,1.5,0,Math.PI*2),this.ctx.fill(),this.ctx.strokeStyle="#000",this.ctx.lineWidth=1,this.ctx.beginPath(),this.ctx.moveTo(12,-4),this.ctx.lineTo(15,-8),this.ctx.moveTo(10,-4),this.ctx.lineTo(12,-9),this.ctx.stroke();else{const a=15+Math.sin(i*10)*2;this.ctx.fillStyle="rgba(155, 89, 182, 0.8)",this.ctx.save(),this.ctx.scale(1,1+s*.5),this.ctx.beginPath(),this.ctx.ellipse(-8,0,a,a*.7,-.5,0,Math.PI*2),this.ctx.fill(),this.ctx.beginPath(),this.ctx.ellipse(8,0,a,a*.7,.5,0,Math.PI*2),this.ctx.fill(),this.ctx.restore(),this.ctx.fillStyle="rgba(155, 89, 182, 0.6)",this.ctx.save(),this.ctx.scale(1,1+s*.3),this.ctx.beginPath(),this.ctx.ellipse(-5,8,a*.7,a*.5,-.3,0,Math.PI*2),this.ctx.fill(),this.ctx.beginPath(),this.ctx.ellipse(5,8,a*.7,a*.5,.3,0,Math.PI*2),this.ctx.fill(),this.ctx.restore(),this.ctx.fillStyle="#4A235A",this.ctx.beginPath(),this.ctx.ellipse(0,5,4,12,0,0,Math.PI*2),this.ctx.fill(),this.ctx.strokeStyle="#4A235A",this.ctx.lineWidth=1.5,this.ctx.beginPath(),this.ctx.moveTo(-2,-5),this.ctx.quadraticCurveTo(-8,-15,-5,-20),this.ctx.moveTo(2,-5),this.ctx.quadraticCurveTo(8,-15,5,-20),this.ctx.stroke(),this.ctx.fillStyle="#FFF",this.ctx.beginPath(),this.ctx.arc(-5,-20,2,0,Math.PI*2),this.ctx.arc(5,-20,2,0,Math.PI*2),this.ctx.fill()}this.ctx.restore(),this.ctx.shadowBlur=0}drawToolPreview(t,e){if(["red","yellow","pink","purple","white"].includes(t)){const s=Math.floor(e.x/c),a=Math.floor(e.y/c);s>=0&&s<w&&a>=0&&a<v&&(this.ctx.fillStyle="rgba(255, 255, 255, 0.3)",this.ctx.fillRect(s*c,a*c,c,c),this.ctx.fillStyle=y[t]+"80",this.ctx.beginPath(),this.ctx.arc(s*c+c/2,a*c+c/2,15,0,Math.PI*2),this.ctx.fill())}else t==="bee"||t==="butterfly"?(this.ctx.globalAlpha=.5,this.drawInsect({id:"preview",type:t,x:e.x,y:e.y,targetFlowerId:null,pollinationCount:0},!1),this.ctx.globalAlpha=1):t==="eraser"&&(this.ctx.strokeStyle="rgba(255, 0, 0, 0.5)",this.ctx.lineWidth=2,this.ctx.setLineDash([5,5]),this.ctx.beginPath(),this.ctx.arc(e.x,e.y,25,0,Math.PI*2),this.ctx.stroke(),this.ctx.setLineDash([]))}getGridPosition(t,e){const i=this.canvas.getBoundingClientRect(),s=t-i.left,a=e-i.top,n=Math.floor(s/c),o=Math.floor(a/c);return{gridX:n,gridY:o,pixelX:s,pixelY:a}}resize(){this.canvas.width=w*c,this.canvas.height=v*c}}class E{constructor(t,e,i){l(this,"element");l(this,"onToolChange");l(this,"onSpeedChange");l(this,"currentTool","select");l(this,"currentSpeed",1);this.element=document.getElementById(t),this.onToolChange=e,this.onSpeedChange=i,this.render()}render(){this.element.innerHTML=`
      <div class="toolbar-section">
        <h3>Tools</h3>
        <div class="tool-buttons">
          <button class="tool-btn active" data-tool="select" title="Select">
            <span class="icon">👆</span>
          </button>
          <button class="tool-btn" data-tool="eraser" title="Eraser">
            <span class="icon">🗑️</span>
          </button>
        </div>
      </div>
      
      <div class="toolbar-section">
        <h3>Flowers</h3>
        <div class="tool-buttons">
          <button class="tool-btn flower-btn" data-tool="red" title="Red Flower (10 seeds)">
            <span class="color-dot" style="background: #E74C3C"></span>
            <span class="price">10</span>
          </button>
          <button class="tool-btn flower-btn" data-tool="yellow" title="Yellow Flower (8 seeds)">
            <span class="color-dot" style="background: #F1C40F"></span>
            <span class="price">8</span>
          </button>
          <button class="tool-btn flower-btn" data-tool="pink" title="Pink Flower (12 seeds)">
            <span class="color-dot" style="background: #FF69B4"></span>
            <span class="price">12</span>
          </button>
          <button class="tool-btn flower-btn" data-tool="purple" title="Purple Flower (15 seeds)">
            <span class="color-dot" style="background: #9B59B6"></span>
            <span class="price">15</span>
          </button>
          <button class="tool-btn flower-btn" data-tool="white" title="White Flower (10 seeds)">
            <span class="color-dot" style="background: #ECF0F1"></span>
            <span class="price">10</span>
          </button>
        </div>
      </div>
      
      <div class="toolbar-section">
        <h3>Insects</h3>
        <div class="tool-buttons">
          <button class="tool-btn insect-btn" data-tool="bee" title="Bee (25 seeds)">
            <span class="icon">🐝</span>
            <span class="price">25</span>
          </button>
          <button class="tool-btn insect-btn" data-tool="butterfly" title="Butterfly (30 seeds)">
            <span class="icon">🦋</span>
            <span class="price">30</span>
          </button>
        </div>
      </div>
      
      <div class="toolbar-section">
        <h3>Game Speed</h3>
        <div class="speed-control">
          <button class="speed-btn" data-speed="0.5">0.5x</button>
          <button class="speed-btn active" data-speed="1">1x</button>
          <button class="speed-btn" data-speed="2">2x</button>
          <button class="speed-btn" data-speed="3">3x</button>
        </div>
      </div>
    `,this.element.querySelectorAll(".tool-btn").forEach(t=>{t.addEventListener("click",()=>{const e=t.getAttribute("data-tool");this.setTool(e)})}),this.element.querySelectorAll(".speed-btn").forEach(t=>{t.addEventListener("click",()=>{const e=parseFloat(t.getAttribute("data-speed")||"1");this.setSpeed(e)})})}setTool(t){this.currentTool=t,this.element.querySelectorAll(".tool-btn").forEach(e=>{e.classList.toggle("active",e.getAttribute("data-tool")===t)}),this.onToolChange(t)}setSpeed(t){this.currentSpeed=t,this.element.querySelectorAll(".speed-btn").forEach(e=>{e.classList.toggle("active",parseFloat(e.getAttribute("data-speed")||"1")===t)}),this.onSpeedChange(t)}updateSeedCount(t){this.element.querySelectorAll(".tool-btn").forEach(e=>{const i=e.getAttribute("data-tool"),s=this.getPrice(i);e.classList.toggle("disabled",s!==null&&t<s)})}getPrice(t){const e=["red","yellow","pink","purple","white"],i=["bee","butterfly"];return e.includes(t)?m[t].price:i.includes(t)?b[t].price:null}}class L{constructor(t){l(this,"element");this.element=document.getElementById(t)}update(t){const e=t.flowers.filter(s=>s.pollinated).length,i=t.insects.reduce((s,a)=>s+a.pollinationCount,0);this.element.innerHTML=`
      <div class="stat-item">
        <span class="stat-icon">🌱</span>
        <span class="stat-label">Seeds</span>
        <span class="stat-value">${t.seeds}</span>
      </div>
      <div class="stat-item">
        <span class="stat-icon">🌸</span>
        <span class="stat-label">Flowers</span>
        <span class="stat-value">${t.flowers.length}</span>
      </div>
      <div class="stat-item">
        <span class="stat-icon">🐝</span>
        <span class="stat-label">Insects</span>
        <span class="stat-value">${t.insects.length}</span>
      </div>
      <div class="stat-item">
        <span class="stat-icon">✅</span>
        <span class="stat-label">Pollinated</span>
        <span class="stat-value">${e}</span>
      </div>
      <div class="stat-item">
        <span class="stat-icon">💫</span>
        <span class="stat-label">Total Pollinations</span>
        <span class="stat-value">${i}</span>
      </div>
      <div class="stat-item">
        <span class="stat-icon">⚡</span>
        <span class="stat-label">Speed</span>
        <span class="stat-value">${t.gameSpeed}x</span>
      </div>
    `}}class G{constructor(t){l(this,"element");this.element=document.getElementById(t)}update(t,e){if(!t&&!e){this.element.innerHTML=`
        <div class="info-empty">
          <p>Click on a flower or insect to see details</p>
        </div>
      `;return}if(t){const i=m[t.color],s=["Seed","Sprout","Blooming","Full Grown"];this.element.innerHTML=`
        <div class="info-header">
          <h3>🌸 ${this.capitalize(t.color)} Flower</h3>
        </div>
        <div class="info-content">
          <div class="info-row">
            <span class="label">Growth Stage:</span>
            <span class="value">${s[t.growthStage]}</span>
          </div>
          <div class="info-row">
            <span class="label">Health:</span>
            <span class="value">${t.health}%</span>
          </div>
          <div class="info-row">
            <span class="label">Pollinated:</span>
            <span class="value ${t.pollinated?"success":"pending"}">
              ${t.pollinated?"Yes ✓":"No"}
            </span>
          </div>
          <div class="info-row">
            <span class="label">Position:</span>
            <span class="value">(${t.x}, ${t.y})</span>
          </div>
          <hr />
          <h4>Preferences</h4>
          <div class="info-row">
            <span class="label">🐝 Bee Preference:</span>
            <span class="value">${"⭐".repeat(i.beePreference)}</span>
          </div>
          <div class="info-row">
            <span class="label">🦋 Butterfly Preference:</span>
            <span class="value">${"⭐".repeat(i.butterflyPreference)}</span>
          </div>
          <div class="info-row">
            <span class="label">Growth Time:</span>
            <span class="value">${i.growthTime}s</span>
          </div>
          <div class="info-row">
            <span class="label">Seed Yield:</span>
            <span class="value">${i.minSeeds} - ${i.maxSeeds}</span>
          </div>
        </div>
      `}else if(e){const i=b[e.type];this.element.innerHTML=`
        <div class="info-header">
          <h3>${e.type==="bee"?"🐝 Bee":"🦋 Butterfly"}</h3>
        </div>
        <div class="info-content">
          <div class="info-row">
            <span class="label">Pollinations:</span>
            <span class="value success">${e.pollinationCount}</span>
          </div>
          <div class="info-row">
            <span class="label">Target Flower:</span>
            <span class="value">${e.targetFlowerId?"In Progress...":"Searching..."}</span>
          </div>
          <hr />
          <h4>Stats</h4>
          <div class="info-row">
            <span class="label">Speed:</span>
            <span class="value">${i.speed} px/s</span>
          </div>
          <div class="info-row">
            <span class="label">Max Distance:</span>
            <span class="value">${i.maxDistance} px</span>
          </div>
          <div class="info-row">
            <span class="label">Pollination Time:</span>
            <span class="value">${i.pollinationTime}s</span>
          </div>
        </div>
      `}}capitalize(t){return t.charAt(0).toUpperCase()+t.slice(1)}}class B{constructor(){l(this,"engine");l(this,"renderer");l(this,"toolbar");l(this,"statusBar");l(this,"infoPanel");l(this,"mousePos",null);l(this,"lastTime",0);l(this,"animationId",null);this.engine=new M,this.renderer=new C(document.getElementById("gameCanvas")),this.toolbar=new E("toolbar",this.handleToolChange.bind(this),this.handleSpeedChange.bind(this)),this.statusBar=new L("statusBar"),this.infoPanel=new G("infoPanel")}async init(){this.renderer.resize(),this.setupEventListeners(),await this.engine.init();const t=this.engine.getState();t&&(this.statusBar.update(t),this.toolbar.updateSeedCount(t.seeds)),this.hideLoading(),this.startGameLoop(),this.engine.subscribe(()=>this.updateUI())}setupEventListeners(){const t=document.getElementById("gameCanvas");t.addEventListener("click",e=>{const{gridX:i,gridY:s,pixelX:a,pixelY:n}=this.renderer.getGridPosition(e.clientX,e.clientY);this.engine.handleGridClick(i,s,a,n)}),t.addEventListener("mousemove",e=>{const{pixelX:i,pixelY:s}=this.renderer.getGridPosition(e.clientX,e.clientY);this.mousePos={x:i,y:s}}),t.addEventListener("mouseleave",()=>{this.mousePos=null}),window.addEventListener("resize",()=>{this.renderer.resize()})}handleToolChange(t){this.engine.setTool(t)}handleSpeedChange(t){this.engine.setGameSpeed(t)}startGameLoop(){const t=e=>{const i=e-this.lastTime;this.lastTime=e,this.engine.update(i),this.render(),this.animationId=requestAnimationFrame(t)};this.animationId=requestAnimationFrame(t)}render(){const t=this.engine.getState(),e=this.engine.getTool(),i=this.engine.getSelectedFlower(),s=this.engine.getSelectedInsect();this.renderer.render(t,e,i,s,this.mousePos)}updateUI(){const t=this.engine.getState();t&&(this.statusBar.update(t),this.toolbar.updateSeedCount(t.seeds),this.infoPanel.update(this.engine.getSelectedFlower(),this.engine.getSelectedInsect()))}hideLoading(){const t=document.getElementById("loadingOverlay");t&&(t.style.display="none")}destroy(){this.animationId!==null&&cancelAnimationFrame(this.animationId),this.engine.destroy()}}const A=new B;A.init().catch(console.error);
