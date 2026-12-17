// Browser speech adapter. No recording or transcript is retained outside chat.
export function normalizeSpeech(text){
 const units={zero:0,oh:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
 const words=Object.keys(units).concat(['hundred','thousand','million']).join('|');
 return text.replace(/\bm\s+t\s+n\b/gi,'MTN').replace(new RegExp(`\\b(?:${words})(?:[ -]+(?:(?:and[ -]+)?(?:${words})))*\\b`,'gi'),phrase=>{const parts=phrase.toLowerCase().split(/[ -]+/).filter(w=>w!=='and');if(parts.length>1&&parts.every(w=>units[w]!==undefined&&units[w]<10))return parts.map(w=>units[w]).join('');let total=0,group=0;for(const w of parts){if(w==='hundred')group=(group||1)*100;else if(w==='thousand'||w==='million'){total+=(group||1)*(w==='thousand'?1000:1000000);group=0;}else group+=units[w];}return String(total+group);});
}
// Web Speech exposes voice names and locales. It does not report gender.
const feminineVoiceName=/\b(?:female|ezinne|asilia|imani|sonia|jenny|aria|zira|hazel|samantha|karen|moira|tessa)(?:neural)?\b/i;
const voiceLocale=voice=>voice.lang.toLowerCase().replaceAll('_','-');
function preferredVoice(voices){
 const matches=voices.filter(voice=>/^en(?:-|$)/.test(voiceLocale(voice))&&feminineVoiceName.test(voice.name));
 return matches.find(voice=>voiceLocale(voice)==='en-ng')??matches[0];
}
// Chrome holds the microphone until a recogniser has fully ended, and a new one started before
// then never begins listening. Every recogniser (welcome tour and chat) waits for the last to end.
let releasing=Promise.resolve(),releaseCount=0;
function release(recognition){
 if(!recognition)return;
 releaseCount++;
 let settled=false;
 const previous=releasing;
 releasing=new Promise(resolve=>{
  const done=()=>{if(settled)return;settled=true;clearTimeout(timer);releaseCount--;previous.then(resolve);};
  const timer=setTimeout(done,800);
  recognition.onresult=recognition.onerror=recognition.onstart=()=>{};
  recognition.onend=done;
  try{recognition.abort();}catch{done();}
 });
}
export function conversation({onChange,onText},{window=globalThis.window,document=globalThis.document}={}){
 let active=false,recognition=null,epoch=0,mode='conversation',speechTimer=null,startTimer=null,sessionVoice;
 const availableVoices=()=>window.speechSynthesis?.getVoices?.()??[];
 availableVoices(); // Give browsers that load their voice list lazily a head start.
 const emit=(phase,detail='')=>onChange({active,phase,detail,mode});
 function clearSpeech(){clearTimeout(speechTimer);speechTimer=null;window.speechSynthesis?.cancel();}
 function drop(){clearTimeout(startTimer);startTimer=null;release(recognition);recognition=null;}
 function stop(){active=false;epoch++;drop();clearSpeech();emit('idle');}
 function listen(){if(!active)return;const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!Recognition){emit('unavailable','Voice is unavailable in this browser. Switch to typing to continue.');return;}
  const token=++epoch;drop();
  emit('connecting','Connecting microphone…');
  if(!releaseCount){begin(Recognition,token);return;}
  releasing.then(()=>{if(active&&token===epoch)begin(Recognition,token);});
 }
 function begin(Recognition,token){
  const r=new Recognition();recognition=r;r.lang='en-NG';r.interimResults=true;
  const microphoneTest=mode==='mic-test';
  r.continuous=microphoneTest;
  let received=false,failed=false,finalSegments='';
  // If the microphone never opens, say so instead of waiting forever.
  startTimer=setTimeout(()=>{if(active&&token===epoch&&recognition===r){failed=true;drop();emit('error','The microphone didn’t start. Tap Try again, or switch to typing.');}},6000);
  r.onstart=()=>{clearTimeout(startTimer);startTimer=null;if(active&&token===epoch)emit('listening','Listening. Tell Aksistant what you need.');};
  r.onresult=e=>{
   if(!active||token!==epoch||received)return;
   const final=[],interim=[];
   for(let i=e.resultIndex;i<e.results.length;i++){
    const result=e.results[i];
    (result.isFinal?final:interim).push(result[0].transcript.trim());
   }
   const transcript=final.join(' ').trim();
   if(microphoneTest){
    if(transcript){
     finalSegments=[finalSegments,transcript].filter(Boolean).join(' ');
     onText(normalizeSpeech(finalSegments),finalSegments);
    }else if(interim.length)emit('listening',[finalSegments,...interim].filter(Boolean).join(' '));
    return;
   }
   if(transcript){received=true;emit('thinking',transcript);onText(normalizeSpeech(transcript),transcript);}
   else if(interim.length)emit('listening',interim.join(' '));
  };
  r.onerror=e=>{if(!active||token!==epoch||received)return;failed=true;emit('error',e.error==='not-allowed'?'Microphone access was denied. Allow it in browser settings, or switch to typing.':e.error==='no-speech'?'No speech heard. Tap Try again when you’re ready.':'Could not connect to voice. Try again or switch to typing.');};
  r.onend=()=>{
   clearTimeout(startTimer);startTimer=null;
   if(recognition===r)recognition=null;
   if(active&&token===epoch&&!received&&!failed)emit('paused','Microphone paused. Tap to listen again.');
  };
  try{r.start();}catch{clearTimeout(startTimer);startTimer=null;recognition=null;emit('error','Microphone could not start. Try again or switch to typing.');}
 }
 function start(nextMode='conversation',greeting=''){
  stop();mode=nextMode;active=true;sessionVoice=undefined;
  if(greeting&&(window.SpeechRecognition||window.webkitSpeechRecognition)) speak(greeting,'greeting');
  else listen();
 }
 function continueInChat(){mode='conversation';emit('thinking','Opening your conversation…');}
 function speak(text,phase='speaking'){
  if(!active)return;
  const token=++epoch;
  drop();
  clearSpeech();
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){listen();return;}
  emit(phase,phase==='greeting'?text:'Aksistant is speaking…');
  const next=()=>{
   if(!active||token!==epoch)return;
   epoch++;
   clearSpeech();
   listen();
  };
  try{
   const utterance=new window.SpeechSynthesisUtterance(text);
   sessionVoice??=preferredVoice(availableVoices());
   if(sessionVoice) utterance.voice=sessionVoice;
   utterance.lang=sessionVoice?.lang??'en-NG';utterance.rate=1;
   utterance.onend=utterance.onerror=next;
   speechTimer=setTimeout(next,Math.max(5000,text.length*100));
   window.speechSynthesis.speak(utterance);
  }catch{next();}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&active){epoch++;drop();clearSpeech();emit('paused','Voice paused while the app is in the background.');}});
 return {start,stop,listen,reply:speak,continueInChat,get active(){return active;}};
}
