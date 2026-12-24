// All sound is synthesised here with WebAudio: a small marimba band plus effects.
window.Sound=(()=>{
  let ac,master,music,fx,noise,on=true,timer,step=0,next=0,playing=false,tempo=126;
  try{on=localStorage.getItem('lr-sound')!=='off'}catch{}
  const hz=m=>440*2**((m-69)/12);
  function init(){
    if(ac)return; const C=window.AudioContext||window.webkitAudioContext; if(!C)return;
    ac=new C(); const lim=ac.createDynamicsCompressor(); lim.connect(ac.destination);
    master=ac.createGain(); master.gain.value=on?.8:0; master.connect(lim);
    music=ac.createGain(); music.gain.value=.34; music.connect(master); fx=ac.createGain(); fx.gain.value=.7; fx.connect(master);
    noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate); const d=noise.getChannelData(0); for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  }
  function tone(f,t,len,v,type='sine',out=fx,f2){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(g).connect(out);o.start(t);o.stop(t+len+.03)}
  function hiss(t,len,v,f,q=1,out=fx,f2,type='bandpass'){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+len);b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(b).connect(g).connect(out);s.start(t,Math.random()*.4);s.stop(t+len+.02)}
  const marimba=(m,t,v)=>{tone(hz(m),t,.42,v,'sine',music);tone(hz(m)*4,t,.09,v*.35,'sine',music);tone(hz(m)*2,t,.2,v*.18,'triangle',music)};
  // eight bars, two phrases; numbers are midi notes, 0 rests
  const chords=[[60,64,67],[57,60,64],[65,69,72],[67,71,74],[60,64,67],[64,67,71],[65,69,72],[67,71,74]], bass=[36,33,41,43,36,40,41,43];
  const tune=[[76,0,79,0,84,0,79,76,0,0,74,0,72,0,0,0],[72,0,76,0,81,0,76,72,0,0,71,0,69,0,0,0],[77,0,81,0,84,0,81,77,0,0,76,0,74,0,72,0],[74,0,79,0,83,0,79,0,86,0,83,0,79,0,0,0],[76,0,79,0,84,0,88,0,86,0,84,0,79,0,0,0],[76,0,79,83,0,0,79,0,76,0,74,0,71,0,0,0],[77,0,77,81,0,0,84,0,86,0,84,0,81,0,79,0],[79,0,83,0,86,0,83,0,79,79,0,81,83,0,0,0]];
  function tick(){
    if(!ac||!playing)return; const six=60/tempo/4;
    if(next<ac.currentTime-.5)next=ac.currentTime+.05;
    while(next<ac.currentTime+.18){
      const b=(step>>4)%8,s=step%16,t=next+(s%2?six*.12:0),pass=(step>>7)%2,n=tune[b][s];
      if(n)marimba(n+(pass&&b>3?0:0),t,.34);
      if(s%4===2)chords[b].forEach((c,i)=>marimba(c,t+i*.006,.10));
      if([0,6,8,14].includes(s))tone(hz(bass[b]+(s===14?7:0)),t,.26,.42,'triangle',music);
      if(s%8===0)tone(120,t,.14,.55,'sine',music,44); if(s%8===4){hiss(t,.12,.20,1900,.8,music);tone(210,t,.07,.16,'triangle',music)}
      hiss(t,.03,s%2?.05:.09,7800,1,music);
      next+=six;step++;
    }
  }
  const F={
    coin(k=0){const t=ac.currentTime,n=[0,2,4,7,9,12,14,16][Math.min(7,k)];tone(hz(83+n),t,.09,.16,'triangle');tone(hz(88+n),t+.05,.18,.15,'triangle')},
    jump(){tone(260,ac.currentTime,.17,.22,'sine',fx,620);hiss(ac.currentTime,.14,.12,900,1,fx,2600)},
    roll(){hiss(ac.currentTime,.32,.26,1500,1.4,fx,380)},
    lane(){hiss(ac.currentTime,.09,.11,2400,1.2,fx,3600)},
    land(){tone(130,ac.currentTime,.09,.24,'sine',fx,62)},
    bump(){const t=ac.currentTime;tone(170,t,.2,.5,'square',fx,58);hiss(t,.14,.35,700,1)},
    crash(){const t=ac.currentTime;tone(150,t,.5,.7,'sawtooth',fx,34);hiss(t,.5,.6,900,.6,fx,180);[79,75,70,63].forEach((n,i)=>tone(hz(n),t+.28+i*.15,.22,.22,'triangle'))},
    power(){const t=ac.currentTime;[72,76,79,84,88].forEach((n,i)=>tone(hz(n),t+i*.055,.22,.2,'triangle'))},
    end(){const t=ac.currentTime;[79,74,70].forEach((n,i)=>tone(hz(n),t+i*.08,.16,.12,'triangle'))},
    bell(){const t=ac.currentTime;for(const d of[0,.17]){tone(1480,t+d,.45,.13);tone(2217,t+d,.3,.07);tone(3951,t+d,.12,.04)}},
    gull(){const t=ac.currentTime;for(let i=0;i<3;i++){tone(1150,t+i*.17,.14,.09,'sawtooth',fx,760)}},
    smash(){const t=ac.currentTime;hiss(t,.3,.5,1300,.7,fx,260);tone(320,t,.2,.25,'square',fx,80)},
    ui(){tone(hz(79),ac.currentTime,.08,.14,'triangle')},
    job(){const t=ac.currentTime;[84,88,91].forEach((n,i)=>tone(hz(n),t+i*.09,.3,.18,'triangle'))}
  };
  return{init(){init();ac?.resume?.()},play(n,a){if(ac&&on&&ac.state==='running')try{F[n](a)}catch{}},
    music(v){playing=v;if(!ac)return;if(v){step=0;next=ac.currentTime+.08;clearInterval(timer);timer=setInterval(tick,45)}else clearInterval(timer)},
    tempo(v){tempo=v},duck(v){if(ac)music.gain.setTargetAtTime(v?.10:.34,ac.currentTime,.1)},
    get on(){return on},toggle(){on=!on;if(ac)master.gain.setTargetAtTime(on?.8:0,ac.currentTime,.03);try{localStorage.setItem('lr-sound',on?'on':'off')}catch{}return on},
    sleep(v){if(ac)v?ac.suspend():ac.resume()}}
})();
