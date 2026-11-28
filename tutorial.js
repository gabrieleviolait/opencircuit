/* OpenCircuit guided onboarding. In-memory only, no analytics or persistence. */
(()=>{
"use strict";
const $=s=>document.querySelector(s);
const italian=/^it(?:-|$)/i.test(navigator.language||"");
const tr=(en,it)=>italian?it:en;
const steps=[
  {title:tr("Welcome to OpenCircuit 3D","Benvenuto in OpenCircuit 3D"),body:tr("Build, connect and simulate electronics right in your browser. This short tour points to the real controls; you can try them or simply continue. Your current circuit will not be replaced by the tour.","Costruisci, collega e simula circuiti nel browser. Questa breve guida indica i comandi reali: puoi provarli oppure proseguire. Il tutorial non sostituisce il tuo circuito."),tip:tr("No account or tutorial tracking. Skip at any time and reopen with TUTORIAL.","Nessun account o tracciamento del tutorial. Puoi saltarlo e riaprirlo con TUTORIAL.")},
  {targets:["#partsList","#ocPartsToggle","#expandLeft","#partSearch"],title:tr("1 · Choose components","1 · Scegli i componenti"),body:tr("The Components panel contains boards, LEDs, resistors, switches and sensors. Search by name, then click a component or drag it into the 3D workspace.","Il pannello Components contiene schede, LED, resistenze, interruttori e sensori. Cerca per nome, poi fai clic su un componente o trascinalo nell'area 3D."),tip:tr("On a phone, tap Parts to open the panel. Undo removes an accidental addition.","Su telefono, tocca Parts per aprire il pannello. Undo annulla un'aggiunta accidentale.")},
  {targets:["#viewport"],title:tr("2 · Explore the 3D workspace","2 · Esplora l'area 3D"),body:tr("Select a component by clicking it. Use its move handles to position it. Right-drag (or Alt-drag) to orbit; use the mouse wheel to zoom.","Seleziona un componente con un clic. Usa le maniglie per spostarlo. Trascina con il tasto destro (o Alt) per ruotare la visuale; usa la rotellina per lo zoom."),tip:tr("View → Top view gives a simpler overhead view. On touch devices, use the scene gestures.","View → Top view offre una vista dall'alto più semplice. Su touch, usa i gesti della scena.")},
  {targets:["#wireBtn"],title:tr("3 · Connect two pins","3 · Collega due pin"),body:tr("Click Wire (or press W), then select the first and second terminal. The simulator draws the connection. Press W again to return to selection mode.","Fai clic su Wire (o premi W), poi seleziona il primo e il secondo terminale. Il simulatore crea il collegamento. Premi di nuovo W per tornare alla selezione."),tip:tr("For a simple LED circuit, use a resistor in series and observe LED polarity. Don't connect power directly to ground.","Per un circuito LED, usa una resistenza in serie e rispetta la polarità. Non collegare direttamente alimentazione e massa.")},
  {targets:["#projectBtn"],title:tr("4 · Try a ready-made circuit","4 · Prova un circuito pronto"),body:tr("Open Project to see the example labs. Arduino Blink is a good starting point; LED & Switch and Sensor → LCD are the next experiments.","Apri Project per vedere i laboratori di esempio. Arduino Blink è un buon punto di partenza; LED & Switch e Sensor → LCD sono i prossimi esperimenti."),tip:tr("Loading a preset replaces the current circuit. Copy project JSON first if you want to keep it. The tour never loads a preset for you.","Caricare un esempio sostituisce il circuito attuale. Usa Copy project JSON per conservarlo. La guida non carica esempi automaticamente.")},
  {targets:[".sim-controls","#runBtn"],title:tr("5 · Start and stop simulation","5 · Avvia e ferma la simulazione"),body:tr("Use Start to run the circuit and Stop to pause it. When it is running, Start becomes Restart. The default Blink example may already be running.","Usa Start per avviare il circuito e Stop per fermarlo. Durante la simulazione, Start diventa Restart. L'esempio Blink iniziale potrebbe essere già in esecuzione."),tip:tr("Try Stop and then Start to see what changes in the circuit.","Prova Stop e poi Start per osservare cosa cambia nel circuito.")},
  {targets:["[data-tab='result']","#ocLabToggle","#expandRight"],title:tr("6 · Read the result","6 · Osserva il risultato"),body:tr("Open Result to see the circuit output, interactive controls and display previews when available. Change a sensor or switch and observe the response.","Apri Result per vedere l'uscita del circuito, i controlli interattivi e le anteprime dei display quando disponibili. Modifica un sensore o un interruttore e osserva la risposta."),tip:tr("On a phone, tap Lab first. The simulator console also reports errors and messages.","Su telefono, tocca prima Lab. La console del simulatore mostra anche messaggi ed errori.")},
  {targets:["[data-tab='code']","#ocLabToggle","#expandRight"],title:tr("7 · Program the board","7 · Programma la scheda"),body:tr("Open Code to inspect or edit the Arduino sketch. setup() runs once; loop() repeats. Change a delay in the Blink example and restart to see a different blink speed.","Apri Code per leggere o modificare lo sketch Arduino. setup() viene eseguito una volta; loop() si ripete. Cambia un delay nell'esempio Blink e riavvia per vedere una velocità diversa."),tip:tr("Fast Arduino is the simplest runtime. AVR/HEX is useful for compatible boards and firmware experiments.","Fast Arduino è l'ambiente più semplice. AVR/HEX è utile per schede compatibili ed esperimenti con firmware.")},
  {targets:["[data-tab='inspect']","#ocLabToggle","#expandRight"],title:tr("8 · Configure a component","8 · Configura un componente"),body:tr("Select a part in the scene and open Inspector. Depending on the component, you can change resistance, voltage, sensor values or other properties.","Seleziona un elemento nella scena e apri Inspector. A seconda del componente puoi modificare resistenza, tensione, valori dei sensori o altre proprietà."),tip:tr("Try selecting a resistor and inspecting its resistance. Undo is available for supported scene edits.","Prova a selezionare una resistenza e controllarne il valore. Undo è disponibile per le modifiche supportate della scena.")},
  {targets:[".oc-mode-btn"],title:tr("9 · Advanced tools when you need them","9 · Strumenti avanzati quando servono"),body:tr("Basic mode keeps the essentials visible. Switch to Advanced to reveal the multimeter, oscilloscope, logic analyzer, SPICE and more detailed measurements. Switch back to Basic anytime.","La modalità Basic mostra l'essenziale. Passa ad Advanced per visualizzare multimetro, oscilloscopio, analizzatore logico, SPICE e misure più dettagliate. Torna a Basic quando vuoi."),tip:tr("Switching modes does not reset your circuit or stop the simulation.","Cambiare modalità non azzera il circuito e non interrompe la simulazione.")},
  {targets:["#ocTutorialBtn"],title:tr("You're ready!","Sei pronto!"),body:tr("Explore freely: choose a lab, make a small change, run it and observe the result. For a first experiment, try changing the Blink delay or switching an LED on and off.","Esplora liberamente: scegli un laboratorio, fai una piccola modifica, avvia e osserva il risultato. Come primo esperimento prova a cambiare il delay di Blink o accendere e spegnere un LED."),tip:tr("TUTORIAL restarts this tour whenever you need it. The tour appears again on every full page load.","TUTORIAL riavvia questa guida quando vuoi. La guida riappare a ogni caricamento della pagina.")}
];
function init(){
  const group=$(".oc-enhance-group"), header=$(".topbar");
  if(!header||$("#ocTutorialBtn"))return;
  const launch=document.createElement("button");
  launch.id="ocTutorialBtn";launch.type="button";launch.className="oc-tutorial-launch";launch.textContent="TUTORIAL";launch.title=tr("Restart the guided tutorial","Riavvia il tutorial guidato");launch.setAttribute("aria-expanded","false");launch.setAttribute("aria-controls","ocTourCard");
  (group||header).append(launch);
  const layer=document.createElement("div");
  layer.id="ocTour";layer.hidden=true;layer.lang=italian?"it":"en";
  layer.innerHTML='<div class="oc-tour-spot" aria-hidden="true"></div><svg class="oc-tour-arrow" aria-hidden="true"><defs><marker id="ocTourArrowHead" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" fill="#e1ae62"/></marker></defs><path class="oc-tour-line" fill="none" stroke="#e1ae62" stroke-width="2.5" stroke-linecap="round" marker-end="url(#ocTourArrowHead)"/></svg><section id="ocTourCard" class="oc-tour-card" role="dialog" aria-modal="false" aria-labelledby="ocTourTitle" aria-describedby="ocTourBody"><div class="oc-tour-head"><span class="oc-tour-kicker">OPENCIRCUIT / TUTORIAL</span><button type="button" class="oc-tour-x">×</button></div><div class="oc-tour-progress"><span class="oc-tour-count"></span><progress></progress></div><h2 id="ocTourTitle" tabindex="-1"></h2><p id="ocTourBody"></p><p class="oc-tour-tip"></p><div class="oc-tour-actions"><button type="button" class="oc-tour-skip"></button><button type="button" class="oc-tour-back"></button><button type="button" class="oc-tour-next"></button></div></section>';
  document.body.append(layer);
  const card=$("#ocTourCard"),spot=layer.querySelector(".oc-tour-spot"),svg=layer.querySelector(".oc-tour-arrow"),line=layer.querySelector(".oc-tour-line"),title=$("#ocTourTitle"),body=$("#ocTourBody"),tip=layer.querySelector(".oc-tour-tip"),count=layer.querySelector(".oc-tour-count"),progress=layer.querySelector("progress"),skip=layer.querySelector(".oc-tour-skip"),back=layer.querySelector(".oc-tour-back"),next=layer.querySelector(".oc-tour-next"),close=layer.querySelector(".oc-tour-x");
  close.setAttribute("aria-label",tr("Skip tutorial","Salta tutorial"));skip.textContent=tr("Skip tutorial","Salta tutorial");back.textContent=tr("Back","Indietro");progress.max=steps.length;progress.setAttribute("aria-label",tr("Tutorial progress","Avanzamento tutorial"));
  let index=0,active=false,frame=0,priorFocus=null;
  const clamp=(n,min,max)=>Math.max(min,Math.min(n,Math.max(min,max)));
  function visibleRect(el){
    if(!el||!el.getClientRects().length)return null;
    const r=el.getBoundingClientRect(),style=getComputedStyle(el);
    if(style.visibility==="hidden"||style.display==="none")return null;
    let left=Math.max(0,r.left),top=Math.max(0,r.top),right=Math.min(innerWidth,r.right),bottom=Math.min(innerHeight,r.bottom);
    for(let p=el.parentElement;p&&p!==document.body;p=p.parentElement){
      const ps=getComputedStyle(p),pr=p.getBoundingClientRect();
      if(/hidden|auto|scroll|clip/.test(ps.overflowX)){left=Math.max(left,pr.left);right=Math.min(right,pr.right)}
      if(/hidden|auto|scroll|clip/.test(ps.overflowY)){top=Math.max(top,pr.top);bottom=Math.min(bottom,pr.bottom)}
    }
    return right-left>=10&&bottom-top>=10?{left,top,right,bottom}:null;
  }
  function findTarget(){
    for(const selector of steps[index].targets||[]){
      const el=$(selector);
      const rect=visibleRect(el);
      if(rect)return rect;
    }
    return null;
  }
  function revealToolbarTarget(){
    for(const selector of steps[index].targets||[]){
      const el=$(selector);
      if(el?.closest(".toolbar")&&el.getClientRects().length){
        const toolbar=el.closest(".toolbar"),r=el.getBoundingClientRect(),t=toolbar.getBoundingClientRect();
        if(r.left<t.left||r.right>t.right)toolbar.scrollLeft+=r.left-t.left-(t.width-r.width)/2;
        break;
      }
    }
  }
  function layout(){
    frame=0;if(!active)return;
    const w=innerWidth,h=innerHeight,m=12,gap=18,cw=card.offsetWidth,ch=card.offsetHeight;
    const rect=findTarget();
    spot.classList.toggle("oc-tour-centered",!rect);svg.style.display=rect?"block":"none";
    if(!rect){
      card.style.left=clamp((w-cw)/2,m,w-cw-m)+"px";card.style.top=clamp((h-ch)/2,m,h-ch-m)+"px";
      return;
    }
    const l=Math.max(3,rect.left-5),t=Math.max(3,rect.top-5),r=Math.min(w-3,rect.right+5),b=Math.min(h-3,rect.bottom+5);
    Object.assign(spot.style,{left:l+"px",top:t+"px",width:Math.max(1,r-l)+"px",height:Math.max(1,b-t)+"px"});
    const cx=(l+r)/2,cy=(t+b)/2;
    const candidates=[[r+gap,cy-ch/2],[l-cw-gap,cy-ch/2],[cx-cw/2,b+gap],[cx-cw/2,t-ch-gap],[m,h-ch-m],[w-cw-m,h-ch-m],[m,m],[w-cw-m,m]];
    const choices=candidates.map(([x,y])=>{x=clamp(x,m,w-cw-m);y=clamp(y,m,h-ch-m);const overlap=Math.max(0,Math.min(x+cw,r)-Math.max(x,l))*Math.max(0,Math.min(y+ch,b)-Math.max(y,t));return{x,y,score:overlap+Math.hypot(x+cw/2-cx,y+ch/2-cy)*.1}});
    choices.sort((a,b)=>a.score-b.score);const {x,y}=choices[0];
    card.style.left=x+"px";card.style.top=y+"px";
    const fromX=clamp(cx,x+8,x+cw-8),fromY=clamp(cy,y+8,y+ch-8);
    let toX=clamp(x+cw/2,l+3,r-3),toY=clamp(y+ch/2,t+3,b-3);
    if(toX>=x&&toX<=x+cw&&toY>=y&&toY<=y+ch){
      const points=[[l+8,cy],[r-8,cy],[cx,t+8],[cx,b-8]].filter(([px,py])=>px<x-5||px>x+cw+5||py<y-5||py>y+ch+5);
      if(!points.length){svg.style.display="none";return}
      [toX,toY]=points.sort((a,b)=>Math.hypot(a[0]-fromX,a[1]-fromY)-Math.hypot(b[0]-fromX,b[1]-fromY))[0];
    }
    const dx=toX-(x+cw/2),dy=toY-(y+ch/2);
    let sx=fromX,sy=fromY;
    if(Math.abs(dx/(cw||1))>Math.abs(dy/(ch||1)))sx=dx>0?x+cw:x;else sy=dy>0?y+ch:y;
    svg.setAttribute("viewBox","0 0 "+w+" "+h);line.setAttribute("d","M "+sx+" "+sy+" L "+toX+" "+toY);
  }
  function schedule(){if(active&&!frame)frame=requestAnimationFrame(layout)}
  function show(n){
    index=clamp(n,0,steps.length-1);
    const step=steps[index];title.textContent=step.title;body.textContent=step.body;tip.textContent=step.tip;
    count.textContent=(index+1)+" / "+steps.length;progress.value=index+1;back.hidden=index===0;
    next.textContent=index===0?tr("Start guide","Inizia guida"):index===steps.length-1?tr("Finish","Termina"):tr("Next","Avanti");
    revealToolbarTarget();layout();title.focus({preventScroll:true});schedule();
  }
  function start(){
    if(!active)priorFocus=document.activeElement;
    active=true;layer.hidden=false;launch.setAttribute("aria-expanded","true");show(0);
  }
  function finish(){
    if(!active)return;
    active=false;layer.hidden=true;launch.setAttribute("aria-expanded","false");
    if(frame)cancelAnimationFrame(frame);frame=0;
    const focus=priorFocus&&priorFocus!==document.body&&priorFocus.isConnected&&visibleRect(priorFocus)?priorFocus:launch;
    focus.focus({preventScroll:true});priorFocus=null;
  }
  launch.addEventListener("click",start);
  skip.addEventListener("click",finish);close.addEventListener("click",finish);
  back.addEventListener("click",()=>show(index-1));next.addEventListener("click",()=>index===steps.length-1?finish():show(index+1));
  card.addEventListener("keydown",e=>e.stopPropagation());
  window.addEventListener("keydown",e=>{if(active&&e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();finish()}},true);
  window.addEventListener("resize",schedule);document.addEventListener("scroll",schedule,true);
  document.addEventListener("click",schedule,true);document.addEventListener("transitionend",schedule,true);
  if("ResizeObserver" in window){const observer=new ResizeObserver(schedule);[card,$(".toolbar"),$("#viewport"),$(".left-panel"),$(".right-panel")].filter(Boolean).forEach(el=>observer.observe(el))}
  const observer=new MutationObserver(()=>{if(document.documentElement.classList.contains("app-ready")){observer.disconnect();start()}});
  if(document.documentElement.classList.contains("app-ready"))start();else observer.observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
