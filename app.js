(() => {
  const $ = (id) => document.getElementById(id);
  const games = {
    letters:{title:"Letter Lab",instruction:"Look at the letter. Find it on your keyboard!",rounds:[["A"],["M"],["S"],["B"],["T"]]},
    numbers:{title:"Number Rocket",instruction:"Type the numbers you see. You have got this!",rounds:[["1","2"],["2","3"],["1","2","3"],["4","5"],["3","4","5"]]}
  };
  let currentGame=null,round=0,stars=Number(localStorage.getItem("melo-stars")||0),soundOn=localStorage.getItem("melo-sound")!=="off",audio=null;
  let installPrompt=null;
  const gamePanel=$("gamePanel"),gameContent=$("gameContent"),feedback=$("feedback");
  function updateProgress(){ $("progressText").textContent=stars+" star"+(stars===1?"":"s")+" collected";$("progressBar").style.width=Math.min(100,stars*5)+"%"; }
  function tone(freq=600,duration=.12){if(!soundOn)return;try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=freq;o.type="sine";g.gain.setValueAtTime(.08,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+duration)}catch(e){}}
  function say(text){if("speechSynthesis"in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.rate=.85;u.pitch=1.15;speechSynthesis.speak(u)}}
  function openGame(name){currentGame=name;round=0;feedback.textContent="";gamePanel.hidden=false;gamePanel.scrollIntoView({behavior:"smooth",block:"start"});render();}
  function back(){currentGame=null;gamePanel.hidden=true;feedback.textContent="";if("speechSynthesis"in window)speechSynthesis.cancel();}
  function render(){
    feedback.textContent="";
    $("levelPill").textContent="MISSION "+(round+1)+" OF 5";
    if(currentGame==="letters"||currentGame==="numbers"){renderTyping();return}
    if(currentGame==="mouse"){renderMouse();return}
    if(currentGame==="shapes"){renderShapes();return}
  }
  function renderTyping(){
    const g=games[currentGame],target=g.rounds[round].join("");
    gameContent.innerHTML='<h2 class="game-title">'+g.title+'</h2><p class="game-instruction">'+g.instruction+'</p><div class="challenge"><div class="big-target" aria-label="'+target+'">'+target.split("").join(" ")+'</div></div><form class="answer-row" id="answerForm"><input class="answer-input" id="answerInput" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="5" aria-label="Your answer" placeholder="TYPE HERE" autofocus><button class="primary-button" type="submit">Check ✓</button></form><div class="game-progress"><span style="width:'+round*20+'%"></span></div>';
    $("answerForm").addEventListener("submit",e=>{e.preventDefault();const value=$("answerInput").value.trim().toUpperCase().replace(/\s/g,"");if(value===target){correct()}else{feedback.textContent="Almost! Try once more 💛";tone(230);$("answerInput").focus()}});
    $("answerInput").focus({preventScroll:true});
  }
  const mouseItems=["🐸","🚗","🐱","⚽","🦖","🚁","🐧","🍎","🦋","🚂"];
  function renderMouse(){
    const target=mouseItems[(round*3+1)%mouseItems.length],pool=[target,...mouseItems.filter(x=>x!==target).sort(()=>Math.random()-.5).slice(0,5)].sort(()=>Math.random()-.5);
    gameContent.innerHTML='<h2 class="game-title">Mouse Safari 🖱️</h2><p class="game-instruction">Find the <b style="color:var(--yellow);font-size:20px">'+target+'</b> and click it!</p><div class="choice-grid">'+pool.map((x,i)=>'<button class="choice" type="button" aria-label="Choice '+(i+1)+'">'+x+'</button>').join("")+'</div><div class="game-progress"><span style="width:'+round*20+'%"></span></div>';
    [...gameContent.querySelectorAll(".choice")].forEach(btn=>btn.addEventListener("click",()=>{if(btn.textContent===target)correct();else{feedback.textContent="Not that one. Keep looking! 👀";tone(230)}}));
  }
  const shapes=[{name:"CIRCLE",icon:"●",cls:"shape-circle"},{name:"SQUARE",icon:"■",cls:"shape-square"},{name:"TRIANGLE",icon:"▲",cls:"shape-triangle"},{name:"STAR",icon:"★",cls:"shape-star"}];
  function renderShapes(){
    const target=shapes[(round+1)%shapes.length],pool=[target,...shapes.filter(x=>x!==target).sort(()=>Math.random()-.5).slice(0,2)].sort(()=>Math.random()-.5);
    gameContent.innerHTML='<h2 class="game-title">Shape Party 🎨</h2><p class="game-instruction">Can you find the <b style="color:var(--yellow)">'+target.name+'</b>?</p><div class="choice-grid">'+pool.map(s=>'<button class="choice '+s.cls+'" type="button" aria-label="'+s.name+'">'+s.icon+'</button>').join("")+'</div><div class="game-progress"><span style="width:'+round*20+'%"></span></div>';
    [...gameContent.querySelectorAll(".choice")].forEach(btn=>btn.addEventListener("click",()=>{if(btn.getAttribute("aria-label")===target.name)correct();else{feedback.textContent="Good try! Look carefully 👀";tone(230)}}));
  }
  function correct(){
    tone(760,.18);stars++;localStorage.setItem("melo-stars",String(stars));updateProgress();
    feedback.textContent=["Amazing! ⭐","You got it! 🎉","Superstar! 🚀","Brilliant work! 🌟","That is it! 💛"][round];
    if(round===4){setTimeout(()=>{$("celebrationText").textContent="You finished "+({letters:"Letter Lab",numbers:"Number Rocket",mouse:"Mouse Safari",shapes:"Shape Party"}[currentGame]||"your mission")+"!";$("celebration").classList.add("show");tone(880,.3);say("Amazing work, Melo! You did it!")},500)}
    else{round++;setTimeout(render,650)}
  }
  document.querySelectorAll("[data-game]").forEach(b=>b.addEventListener("click",()=>openGame(b.dataset.game)));
  $("backButton").addEventListener("click",back);
  $("celebrationClose").addEventListener("click",()=>{$("celebration").classList.remove("show");back()});
  $("soundToggle").addEventListener("click",()=>{soundOn=!soundOn;localStorage.setItem("melo-sound",soundOn?"on":"off");$("soundToggle").innerHTML=(soundOn?"🔊":"🔇")+' <span>Sound</span>';$("soundToggle").setAttribute("aria-pressed",String(soundOn))});
  $("soundToggle").innerHTML=(soundOn?"🔊":"🔇")+' <span>Sound</span>';$("soundToggle").setAttribute("aria-pressed",String(soundOn));updateProgress();
  window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("installButton").hidden=false});
  $("installButton").addEventListener("click",async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$("installButton").hidden=true});
  if("serviceWorker"in navigator&&location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
})();