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
  // one tune per map: chords, bass, melody (midi notes, 0 rests) and lead sound
  const T=(c,b,t,lead)=>({chords:c,bass:b,tune:t,lead});
  const tunes=[
  T([[60,64,67],[57,60,64],[65,69,72],[67,71,74],[60,64,67],[64,67,71],[65,69,72],[67,71,74]],[36,33,41,43,36,40,41,43],
   [[76,0,79,0,84,0,79,76,0,0,74,0,72,0,0,0],[72,0,76,0,81,0,76,72,0,0,71,0,69,0,0,0],[77,0,81,0,84,0,81,77,0,0,76,0,74,0,72,0],[74,0,79,0,83,0,79,0,86,0,83,0,79,0,0,0],[76,0,79,0,84,0,88,0,86,0,84,0,79,0,0,0],[76,0,79,83,0,0,79,0,76,0,74,0,71,0,0,0],[77,0,77,81,0,0,84,0,86,0,84,0,81,0,79,0],[79,0,83,0,86,0,83,0,79,79,0,81,83,0,0,0]],'marimba'),
  T([[57,60,64],[57,60,64],[55,59,62],[53,57,60],[57,60,64],[50,53,57],[52,56,59],[57,60,64]],[33,33,31,29,33,38,40,33],
   [[69,0,0,72,0,0,76,0,74,0,72,0,69,0,67,0],[69,0,0,72,0,0,76,0,79,0,76,0,74,72,0,0],[71,0,0,74,0,0,79,0,78,0,74,0,71,0,0,0],[72,0,0,77,0,0,81,0,79,0,77,0,76,0,72,0],[69,69,0,72,0,0,76,0,81,0,79,0,76,0,0,0],[74,0,77,0,81,0,77,0,74,0,72,0,69,0,0,0],[76,0,80,0,83,0,80,0,76,0,74,0,71,0,68,0],[69,0,76,0,81,0,0,0,81,79,76,72,69,0,0,0]],'pluck'),
  T([[62,65,69],[58,62,65],[60,64,67],[57,60,64],[62,65,69],[58,62,65],[55,58,62],[57,61,64]],[38,34,36,33,38,34,31,33],
   [[74,0,77,81,0,77,0,74,0,0,72,74,0,0,69,0],[74,0,77,82,0,77,0,74,0,0,72,70,0,0,65,0],[76,0,79,84,0,79,0,76,0,0,74,76,0,0,72,0],[72,0,76,81,0,76,0,72,0,0,71,72,0,69,0,0],[86,0,0,84,81,0,77,0,81,0,0,77,74,0,0,0],[82,0,0,81,77,0,74,0,77,0,0,74,70,0,0,0],[79,0,82,0,86,0,82,79,0,77,0,74,0,70,0,0],[81,0,0,79,0,0,76,0,73,0,76,0,81,0,0,0]],'neon'),
  T([[65,69,72],[62,65,69],[58,62,65],[60,64,67],[65,69,72],[69,72,76],[58,62,65],[60,64,67]],[41,38,34,36,41,33,34,36],
   [[84,0,81,0,77,0,81,0,84,0,0,86,0,84,0,0],[81,0,77,0,74,0,77,0,81,0,0,82,0,81,0,0],[82,0,79,0,74,0,79,0,82,0,86,0,82,0,79,0],[79,0,84,0,88,0,84,0,79,0,0,81,0,79,0,0],[84,0,89,0,88,0,84,0,81,0,84,0,77,0,0,0],[88,0,84,0,81,0,84,0,88,0,0,86,0,84,0,0],[86,0,82,0,79,0,82,0,86,0,87,0,86,0,82,0],[84,0,0,82,0,0,79,0,76,0,79,0,84,0,0,0]],'bell')];
  let cur=tunes[0];
  const leads={marimba,pluck(m,t,v){tone(hz(m-12),t,.30,v*.55,'sawtooth',music);tone(hz(m),t,.22,v*.5,'triangle',music)},neon(m,t,v){tone(hz(m),t,.24,v*.30,'square',music);tone(hz(m)*1.005,t,.26,v*.28,'sawtooth',music)},bell(m,t,v){tone(hz(m),t,.8,v*.55,'sine',music);tone(hz(m)*2.76,t,.35,v*.16,'sine',music);tone(hz(m)*2,t,.5,v*.2,'sine',music)}};
  function tick(){
    if(!ac||!playing)return; const six=60/tempo/4;
    if(next<ac.currentTime-.5)next=ac.currentTime+.05;
    while(next<ac.currentTime+.18){
      const b=(step>>4)%8,s=step%16,t=next+(s%2?six*.12:0),n=cur.tune[b][s],chords=cur.chords,bass=cur.bass;
      if(n)leads[cur.lead](n,t,.34);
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
    faster(){const t=ac.currentTime;tone(420,t,.22,.16,'sawtooth',fx,980);hiss(t,.25,.12,1200,1,fx,5200)},
    close(){const t=ac.currentTime;hiss(t,.2,.26,3200,1.2,fx,700);tone(hz(91),t+.04,.14,.13,'triangle')},
    pad(){const t=ac.currentTime;tone(180,t,.34,.34,'sine',fx,900);tone(hz(84),t+.06,.2,.12,'triangle')},
    deliver(k=1){const t=ac.currentTime,u=Math.min(k-1,7);[79,83,86].forEach((n,i)=>tone(hz(n+u),t+i*.06,.26,.17,'triangle'));tone(1975,t+.2,.5,.10)},
    rush(){const t=ac.currentTime;[60,67,72,76,79,84,88,91].forEach((n,i)=>tone(hz(n),t+i*.045,.3,.18,'sawtooth'));hiss(t,.6,.3,500,.8,fx,6000)},
    job(){const t=ac.currentTime;[84,88,91].forEach((n,i)=>tone(hz(n),t+i*.09,.3,.18,'triangle'))}
  };
  return{init(){init();ac?.resume?.()},play(n,a){if(ac&&on&&ac.state==='running')try{F[n](a)}catch{}},
    music(v){playing=v;if(!ac)return;if(v){step=0;next=ac.currentTime+.08;clearInterval(timer);timer=setInterval(tick,45)}else clearInterval(timer)},
    tempo(v){tempo=v},map(i){cur=tunes[i%4]},duck(v){if(ac)music.gain.setTargetAtTime(v?.10:.34,ac.currentTime,.1)},
    get on(){return on},toggle(){on=!on;if(ac)master.gain.setTargetAtTime(on?.8:0,ac.currentTime,.03);try{localStorage.setItem('lr-sound',on?'on':'off')}catch{}return on},
    sleep(v){if(ac)v?ac.suspend():ac.resume()}}
})();
