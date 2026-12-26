// Five feature walkthroughs, checked against docs/MANUAL.md and the firmware source at commit 98ba14c.
const WM=[53,55,57,59,60,62,64,65,67,69,71,72,74,76,77,79]; // MIDI note of white keys 1-16
const bt=(n,t,d)=>tone(n,t,d,'triangle',.4,.01,900);
const ld=(n,t,d)=>tone(n,t,d,'square',.06,.01,2600,1);
const pd=(n,t,d,c)=>tone(n,t,d,'sawtooth',.045,.05,c||1800,1);

/* letter grids: {step:note}; src colours a cell amber (own track) or ice (other track) */
const lrow=(map,src)=>Array.from({length:16},(_,i)=>map[i+1]?{n:map[i+1],s:src||'a'}:null);
const BASS={1:'C',4:'C',7:'G',9:'C',11:'C',15:'A'},SYN={2:'E',4:'G',6:"C'",8:'G',10:"D'",12:"C'",14:'A',16:'G'},CLAVE={1:'x',4:'x',7:'x',11:'x',13:'x'};
const PITCH={C:48,E:52,G:55,A:57,"C'":60,"D'":62};
/* what T2 plays on absolute step i under a weave rule */
function woven(rule,i,other){
  const s=i%16+1,bar=Math.floor(i/16),A=BASS,B=other;
  if(rule=='bars')return (bar%2?B:A)[s]?{n:(bar%2?B:A)[s],s:bar%2?'b':'a'}:null;
  if(rule=='steps'){const P=s%2?A:B;return P[s]?{n:P[s],s:s%2?'a':'b'}:null}
  const rhythm=rule=='rhythm'?A:B,notes=Object.values(rule=='rhythm'?B:A),on=Object.keys(rhythm).map(Number),at=on.indexOf(s);
  return at<0?null:{n:notes[(bar*on.length+at)%notes.length],s:rule=='rhythm'?'b':'a'};
}
const wrow=(rule,other,bar)=>Array.from({length:16},(_,i)=>woven(rule,(bar||0)*16+i,other));
const kit=(i,t)=>{const s=i%16+1;if([1,5,9,13].includes(s))hit('kick',t);if(s==5||s==13)hit('snare',t)};
const weaveHear=(label,rule,other)=>({label,bpm:110,f:(i,t,dt)=>{kit(i,t);const c=woven(rule,i,other||SYN);if(c)bt(PITCH[c.n],t,dt*1.6)}});

/* conductor preview: C, E, G as each follow mode moves them (the manual's table), one row per chord */
const FOL={diatonic:[[60,64,67],[57,60,64],[53,57,60],[55,59,62]],transpose:[[60,64,67],[57,61,64],[53,57,60],[55,59,62]],
 harmony:[[60,64,67],[60,64,69],[60,65,65],[59,62,67]],minor:[[60,63,67],[56,60,63],[63,67,70],[58,62,65]]};
const condHear=(label,mel,back,still)=>({label,bpm:96,f:(i,t,dt)=>{const s=i%16+1,bar=Math.floor(i/16)%4,c=still?0:bar,b=FOL[back||'diatonic'][c],m=FOL[mel][c];
  if([1,9,11].includes(s))hit('kick',t);if(s==5||s==13)hit('snare',t);if(s%2)hit('hat',t);
  if(s==1)b.forEach(n=>pd(n,t,dt*15));
  if([1,4,7,11].includes(s))bt(b[0]-24,t,dt*2);if(s==14)bt(b[2]-24,t,dt*2);
  const at=[1,5,9,13].indexOf(s);if(at>=0)ld(m[[0,1,2,1][at]]+12,t,dt*3)}});

const setup=(bpm)=>["Press <k>SAVE</k> to keep whatever you were working on, and stop playback.",
 "Press <k>GLO</k> (again if you don't see Mix), press <k>SEL</k>, open PROJECTS with <k>SEL</k>, turn <k>SELECT</k> to NEW PROJECT, press <k>SEL</k>, then <k>SEL</k> again to say yes.",
 "Note the slot number it shows. If it says NO FREE SLOT, carry on: this demo just won't be saved unless you use SAVE TO.",
 "Press <k>HOME</k> and set the tempo to "+bpm+" with <k>KNOB 1</k>."];
const tidy="Finished with the demo? Stop playback, then <k>GLO</k>, <k>SEL</k>, PROJECTS, turn to the demo's slot, press <k>REC</k>, then <k>SEL</k>. Check the slot number first, because this can't be undone.";

const FEATURES=[
{id:'cond',name:'The conductor',hook:'Write one bar. Hear a whole progression.',
 what:'The conductor is a silent track that holds the song\'s key and the chord of the moment. Tracks that follow it move their notes to fit.',
 use:'Use it when you want chord changes without rewriting every part, separate verse and chorus harmony, or one-finger jamming that stays in key.',
 steps:[
 {t:'Start clean and lay a beat',get:'A fresh project with a plain beat to hear chords against.',why:'A steady beat gives you a grid, so you can tell exactly where each chord lands.',
  do:[...setup(96),"Turn <k>ALGORITHM</k> to T1 and press <k>SEQ</k>.","Press black key 1 (kick), then white keys 1, 9, 11. Black key 2 (snare), then white 5, 13. Black key 3 (hat), then every odd white key."],
  grid:[['kick','x.......x.x.....'],['snare','....x.......x...'],['hat','x.x.x.x.x.x.x.x.']]},
 {t:'Write three parts, all on C',get:'Bass, pad and melody, one bar each, written as if the song never leaves C.',why:'You write against the home chord once. The conductor does the changing later.',
  do:["<b>Bass:</b> <k>ALGORITHM</k> to T2. Hold <k>SEQ</k>, play white 5 (C), let go, press steps 1, 4, 7, 11. Hold <k>SEQ</k>, play white 9 (G), let go, press step 14.",
   "<b>Pad:</b> <k>ALGORITHM</k> to T4. Hold <k>SEQ</k>, play white 5, 7, 9 together, let go, press step 1. Then hold step 1 and press white 16 so it lasts the bar.",
   "<b>Melody:</b> <k>ALGORITHM</k> to T5. The same way, put C (white 5) on step 1, E (white 7) on 5, G (white 9) on 9 and E on 13.",
   "If the bass sounds high: <k>EDIT</k>, turn <k>SELECT</k> to Notes, turn <k>KNOB 4</k> (octave) down one. Press <k>PLAY</k>: one chord, going nowhere."],
  grid:[['bass','x..x..x...x..x..'],['pad','xhhhhhhhhhhhhhhh'],['melody','x...x...x...x...']],
  hear:[condHear('▶ Hear the static bar','diatonic','diatonic',true)]},
 {t:'Write the progression',get:'Four bars of C, A minor, F and G, made from your one-bar parts.',why:'A conductor step lasts a beat, so chords on steps 1, 5, 9 and 13 give one chord per bar while the other tracks loop underneath.',
  do:["Turn <k>ALGORITHM</k> past T8 to <b>COND</b> and press <k>EDIT</k>. <k>KNOB 1</k> = C, <k>KNOB 2</k> = major. Set <k>KNOB 3</k> (hear) to T4 so chords you play here sound on the pad.",
   "Press <k>SEQ</k>. For each chord: hold <k>SEQ</k>, play it, let go, press its step.","Step 1, C: white 5, 7, 9.","Step 5, Am: white 3, 5, 7.","Step 9, F: white 1, 3, 5.","Step 13, G: white 2, 4, 6.",
   "Press <k>PLAY</k> (stop and start again to hear it from the top). The top of the screen names each chord."],
  grid:[['chord','x...x...x...x...']],note:'Steps 1, 5, 9, 13 = C, Am, F, G',
  hear:[condHear('▶ Hear it move','diatonic')]},
 {t:'Give the melody a personality',get:'The same four notes behaving in five different ways.',why:'The follow mode is set per track, so your bass can stay in key while a riff keeps its exact shape.',
  do:["<k>ALGORITHM</k> to T5, press <k>EDIT</k>, then <k>SEL</k>. Turn <k>SELECT</k> to FOLLOWS CONDUCTOR, and turn <k>ALGORITHM</k> to change it. Press <k>PLAY</k> and try each:",
   "<b>diatonic</b> (the default): moves by steps of the scale, always in key. Good for bass and chords.",
   "<b>transpose</b>: keeps the exact shape. Listen on the Am bar, which turns major.",
   "<b>harmony</b>: each note goes to the nearest chord note, so it barely moves. Good for pads.",
   "<b>degree</b>: scale notes are mapped onto chord notes, so it leaps more and always lands on the chord. Good for melodies and arps.",
   "<b>no</b>: ignores the conductor. Good for drones.",
   "Suggested finish: bass diatonic, pad harmony, melody degree. Press <k>HOME</k> to close the list."],
  hear:[condHear('▶ diatonic','diatonic'),condHear('▶ transpose','transpose'),condHear('▶ harmony','harmony')]},
 {t:'A second scene in a new mood',get:'A darker minor-key chorus in scene 2, using the same bass, pad and melody.',why:'Each scene has its own key and scale and picks its own conductor pattern. That is a new song section for the price of four chords.',
  do:["Stop. Press <k>HOME</k>, then white 2 to copy the scene.","<k>ALGORITHM</k> to COND, press <k>SEQ</k>, press <k>SEL</k> and choose COPY TO EMPTY. Scene 2 now has its own conductor pattern.",
   "Press steps 1, 5, 9 and 13 once each to clear them.","Press <k>EDIT</k>: set <k>KNOB 2</k> to minor and <k>KNOB 4</k> (snap) on. Snap moves your written E into the new scale before the track follows.",
   "Press <k>SEQ</k> and write with hold <k>SEQ</k>:","Step 1, Cm: white 5, black 5, white 9.","Step 5, A♭: black 2, white 5, black 5.","Step 9, E♭: black 5, white 9, black 8.","Step 13, B♭: black 3, white 6, white 8.",
   "Press <k>PLAY</k>, then <k>HOME</k>, and flip between white 1 and white 2."],
  hear:[condHear('▶ Hear the minor chorus','minor','minor')]},
 {t:'Let the bass take over',get:'The chords now come from whatever your bass track plays.',why:'A single note is enough to set a chord, so one finger can arrange the whole band live.',
  do:["On <k>HOME</k> press white 1 to return to scene 1. <k>ALGORITHM</k> to COND, press <k>EDIT</k>, turn <k>SELECT</k> to Follow, press black key 2 (T2). Your written chords now wait.",
   "Press <k>PLAY</k>. The bass pattern's C and G now drive the pad and melody.",
   "Now play it live: <k>ALGORITHM</k> to T2, press <k>SEQ</k>, turn <k>KNOB 1</k> to P2 (empty), then tap <k>SEQ</k> so it blinks and the keys play.",
   "Play one note per bar: white 5, 3, 1, 2. Then make up your own order.",
   "Put it back: <k>KNOB 1</k> to P1, then on COND's Follow page press black key 2 again."]},
 {t:'One-finger chords with strum',get:'A keys part where any key plays the chord of the moment.',why:'With strum set to cond you can\'t play a wrong chord, so all your attention goes on rhythm.',
  do:["<k>ALGORITHM</k> to T6, press <k>ARP</k>. <k>KNOB 1</k> = strum, <k>KNOB 4</k> = cond (the last value).",
   "Press <k>SEQ</k>, then tap <k>SEQ</k> so it blinks.","Press <k>PLAY</k> and tap a key on beats 2 and 4. Higher keys give higher voicings.",
   "To keep it: tap <k>REC</k> while it plays, play, and tap <k>REC</k> again."]},
 {t:'One note that refuses to move',get:'A pedal note that stays on C while everything else changes around it.',why:'The tonality trick overrides the conductor on a single step, which creates tension without unfollowing the whole track.',
  do:["<k>ALGORITHM</k> to T5, press <k>SEQ</k>.","Hold step 1, press <k>ARP</k>, turn <k>KNOB 1</k> to tonality and <k>KNOB 2</k> to ignore. Let go.",
   "Press <k>PLAY</k> and listen to the first melody note on each bar.","Then try oct up or 5th up on the same step."]}
 ],
 ideas:['<b>Verse and chorus:</b> keep every part, give each scene its own conductor pattern.','<b>Last-chorus lift:</b> copy the chorus scene, raise the key with <k>KNOB 1</k> on COND, and write its chords up there.','<b>Ambient:</b> on COND\'s steps set <k>KNOB 3</k> (scale) to 16, so each step lasts a whole bar.','<b>Capture a jam:</b> record the chords live on COND, then tidy them on the steps.',tidy]},

{id:'weave',name:'Weave',hook:'Cross two patterns and get a third.',
 what:'Weave plays a track\'s pattern combined with another pattern, using one of four rules. What you wrote is never changed.',
 use:'Use it when a loop has gone stale, for fills you can punch in by hand, or to find parts you wouldn\'t have written.',
 steps:[
 {t:'Two patterns that disagree',get:'A sparse bass on T2 and a busy off-beat line on T3.',why:'Weaving is easiest to hear when the two parents differ in both rhythm and notes.',
  do:[...setup(110),"<k>ALGORITHM</k> to T1, <k>SEQ</k>. Black 1, then white 1, 5, 9, 13. Black 2, then white 5, 13.",
   "<b>T2:</b> with hold <k>SEQ</k>, put white 5 (C) on steps 1, 4, 9, 11; white 9 (G) on 7; white 10 (A) on 15.",
   "<b>T3:</b> E (white 7) on 2; G (white 9) on 4, 8, 16; high C (white 12) on 6, 12; high D (white 13) on 10; A (white 10) on 14.",
   "If T2 isn't a low sound, <k>EDIT</k>, <k>SELECT</k> to Notes, <k>KNOB 4</k> down."],
  rows:[['T2',lrow(BASS)],['T3',lrow(SYN,'b')]],note:'In these grids, amber notes come from T2 and blue notes from T3 (or the donor drum pattern).'},
 {t:'Switch the weave on',get:'T2 borrowing from T3 while it plays.',why:'The weave lives on the track you are on. Black keys pick the donor track, white keys pick which of its patterns.',
  do:["<k>ALGORITHM</k> to T2, press <k>ARP</k>, turn <k>SELECT</k> once to the Weave page.","Press black key 3 (T3), then white key 1 (its P1).",
   "Press <k>PLAY</k>. The line above the knobs says woven. Pressing black key 3 again turns it off.","<k>KNOB 3</k> (keep) picks the rule. The next four cards take one rule each."]},
 {t:'Rule 1: bars',get:'Call and response: one bar of T2, then one bar of T3, on T2\'s sound.',why:'Both phrases survive intact, so it is the safest way to make a two-bar part.',
  do:["Set <k>KNOB 3</k> to bars.","Listen for the bass answering itself with the high line every other bar."],
  rows:[['bar 1',wrow('bars',SYN,0)],['bar 2',wrow('bars',SYN,1)]],hear:[weaveHear('▶ Hear bars','bars')]},
 {t:'Rule 2: steps',get:'A dense interlocked line: your odd steps, its even steps.',why:'It zips two grids together, which is great for turning two thin parts into one driving one.',
  do:["Set <k>KNOB 3</k> to steps."],rows:[['you hear',wrow('steps',SYN)]],hear:[weaveHear('▶ Hear steps','steps')]},
 {t:'Rule 3: rhythm',get:'T2\'s groove, singing T3\'s notes.',why:'The pocket you built stays put while the melody changes, so it still sits with the drums.',
  do:["Set <k>KNOB 3</k> to rhythm.","T3 has more notes than T2 has hits, so each bar carries on with the leftovers and the tune keeps shifting."],
  rows:[['bar 1',wrow('rhythm',SYN,0)],['bar 2',wrow('rhythm',SYN,1)]],hear:[weaveHear('▶ Hear rhythm','rhythm')]},
 {t:'Rule 4: pitch',get:'T3\'s busy rhythm, played with your bass notes.',why:'The harmony stays safe while the feel changes completely. Try it for a chorus.',
  do:["Set <k>KNOB 3</k> to pitch."],rows:[['bar 1',wrow('pitch',SYN,0)],['bar 2',wrow('pitch',SYN,1)]],hear:[weaveHear('▶ Hear pitch','pitch')]},
 {t:'Borrow a rhythm from the drums',get:'A bass that dances to a clave you never hear.',why:'A spare drum pattern works as a rhythm template. It does not need to play in the scene to be borrowed.',
  do:["Stop. <k>ALGORITHM</k> to T1, <k>SEQ</k>, turn <k>KNOB 1</k> to P2.","Press black key 4, then white 1, 4, 7, 11, 13. Turn <k>KNOB 1</k> back to P1.",
   "<k>ALGORITHM</k> to T2, press <k>ARP</k>. Press black key 1 (T1), then white key 2 (P2). Leave <k>KNOB 3</k> on pitch and press <k>PLAY</k>.",
   "Five hits, six bass notes: the phrase rotates each bar."],
  rows:[['T1 P2',lrow(CLAVE,'b')],['T2 bar 1',wrow('pitch',CLAVE,0)],['T2 bar 2',wrow('pitch',CLAVE,1)]],hear:[weaveHear('▶ Hear the clave weave','pitch',CLAVE)]},
 {t:'Play it by hand',get:'A weave that only happens while you hold a key.',why:'A variation is more exciting when it arrives and leaves on your cue.',
  do:["On T2's Weave page choose black 3, white 1 again, set <k>KNOB 3</k> to steps, and set <k>KNOB 4</k> (plays) to on WEAVE.",
   "<k>ALGORITHM</k> to the <b>WEAVE</b> track, just after COND and THROW. Press <k>PLAY</k>.",
   "Hold white key 2 (T2) for the last bar of every four, then let go.",
   "To have the song do it for you, hold <k>REC</k> while you hold the key."]},
 {t:'Keep the one you like',get:'The woven result saved as an ordinary pattern you can edit.',why:'Treat weave as an idea generator: audition, keep the good accident, then clean it up.',
  do:["<k>ALGORITHM</k> to T2 and open the Weave page. Set <k>KNOB 4</k> (plays) back to always, press <k>SEL</k> and choose KEEP AS PATTERN. It goes into T2's first empty pattern.",
   "Press black key 3 to turn the weave off.","Press <k>SEQ</k>, turn <k>KNOB 1</k> to the new pattern, and delete or move any steps that clash."]}
 ],
 ideas:['<b>Fills:</b> set PLAYS to on WEAVE on two or three tracks and hold several white keys at the end of a phrase.','<b>Weave a track with itself:</b> with the weave off, press only a white key on the Weave page, such as white 2, to cross P1 with your own P2. This is from the firmware code; the manual doesn\'t mention it.','<b>Verse to chorus:</b> keep a rhythm weave as its own pattern and give it to the chorus scene.',tidy]},

{id:'steps',name:'Step tricks and locks',hook:'Make one bar sound like sixteen.',
 what:'Any step can have its own loudness, length, pitch, knob settings, odds of playing and special behaviour.',
 use:'Use it when your loop is right but repeats too exactly, or when a section needs a fill.',
 steps:[
 {t:'Build a deliberately boring loop',get:'A stiff one-bar loop to improve.',why:'Starting plain lets you hear what each change adds.',
  do:[...setup(118),"<b>T1:</b> black 1, then white 1, 5, 9, 13. Black 2, then 5, 13. Black 3, then every odd white key.","<b>T2:</b> hold <k>SEQ</k>, play white 5 (C), let go, press 1, 4, 7, 11."],
  grid:[['kick','x...x...x...x...'],['snare','....x.......x...'],['hat','x.x.x.x.x.x.x.x.'],['bass','x..x..x...x.....']]},
 {t:'Shape single notes',get:'Accents, a new pitch and a long note in the bass.',why:'Holding a step points the four knobs at that moment only.',
  do:["On T2's <k>SEQ</k> page hold step 4 and turn <k>KNOB 1</k> (velocity) down.","Hold step 7 and turn <k>KNOB 4</k> (pitch) up to G.","Hold step 11 and press step 14: the note stretches to there."]},
 {t:'Lock a knob to one step',get:'A dull bass where one note suddenly opens up.',why:'A lock gives one step its own knob value. It is the quickest route to a part that seems to talk.',
  do:["<k>ENV</k>, turn <k>SELECT</k> to Filter. Turn <k>KNOB 1</k> (cutoff) down until the bass is muffled.","Press <k>SEQ</k>. Hold step 7, press <k>ENV</k> (it reopens on Filter) and turn <k>KNOB 1</k> up. It shows red.",
   "To remove a lock: hold the step, hold <k>SEL</k> and turn that knob."]},
 {t:'Send one snare into the reverb',get:'A huge splash on the last snare of the bar.',why:'Space on one hit marks the end of the bar without washing out the whole kit.',
  do:["<k>ALGORITHM</k> to T1, press <k>FX</k>, turn <k>SELECT</k> to Sends, then press <k>SEQ</k>.","Press black key 2, hold step 13, press <k>FX</k> and turn <k>KNOB 2</k> (to FX II) up."]},
 {t:'Roll the dice',get:'Hits that only sometimes happen.',why:'Chance is random; a cycle is predictable. Use chance for texture and cycles for structure.',
  do:["<k>SEQ</k>, black 3, press step 16. Then hold step 16 and turn <k>KNOB 3</k> to 50 %.","Black 1, press step 15, hold it and turn <k>KNOB 3</k> past the percentages to 1:2: it plays every other time round.",
   "On T2 hold <k>SEQ</k>, play white 10 (A), press step 15. Hold step 15 and set <k>KNOB 3</k> to 2:4."],
  note:'Choose the drum sound with its black key before you hold a step. Each sound has its own settings.'},
 {t:'Ratchet and flam',get:'A stuttering hat and a fatter snare.',why:'Tricks add detail between the grid lines, where you can\'t write steps.',
  do:["<k>ALGORITHM</k> to T1, black 3, hold step 13, press <k>ARP</k>. <k>KNOB 1</k> = ratchet, <k>KNOB 2</k> = 3.","Black 2, hold step 5, press <k>ARP</k>. <k>KNOB 1</k> = flam, <k>KNOB 2</k> = 4.","To remove a trick, turn <k>KNOB 1</k> back to none."]},
 {t:'A bass line that writes itself',get:'A first note that climbs each loop, and a slide.',why:'Ramp up plays the next scale note each time round, so one bar turns into a melody.',
  do:["<k>ALGORITHM</k> to T2, hold step 1, press <k>ARP</k>. <k>KNOB 1</k> = ramp up.","Hold step 7, press <k>ARP</k>. <k>KNOB 1</k> = glide: it slides in from the note before.","Listen for a few loops."]},
 {t:'A fill that waits for its cue',get:'A snare roll that only plays just before a scene change.',why:'Fill settings listen for the change, so you never have to program a separate fill pattern.',
  do:["<k>HOME</k>, press white 2 to make a second scene, then white 1.","<k>ALGORITHM</k> to T1, <k>SEQ</k>, black 2, press steps 14, 15, 16.",
   "Hold steps 14, 15 and 16 at the same time (the top line says 3 steps) and turn <k>KNOB 3</k> right, past the cycles, to FILL.","Black 1, hold step 13 and set <k>KNOB 3</k> to NOT FILL, so the kick ducks out for the roll.",
   "Press <k>PLAY</k>, then <k>HOME</k>. Press white 2 on beat 1: the roll plays at the end of that bar, then scene 2 starts."]},
 {t:'Loosen it and perform it',get:'Swing, tighter notes and knob moves recorded into the loop.',why:'These work on the whole pattern, so they are the last polish.',
  do:["<k>HOME</k>: <k>KNOB 2</k> = swing. With T1 selected, turn <k>KNOB 3</k> for how much it gets.",
   "On T2 press <k>SEQ</k> and turn <k>SELECT</k> once to Feel. <k>KNOB 2</k> (gate) shortens notes; <k>KNOB 4</k> (ramp) turns your locks into smooth sweeps.",
   "Open <k>ENV</k> Filter, press <k>PLAY</k>, hold <k>REC</k> and wiggle <k>KNOB 1</k>: the movement is recorded as locks.",
   "Overdone it? Hold <k>HOME</k> and press <k>REC</k> to undo the last change."]}
 ],
 ideas:['<b>Longer phrases:</b> <k>SEQ</k>, <k>SEL</k>, DOUBLE PATTERN, then change only the second bar. LOOP BAR on the same list loops the bar you\'re editing (newest firmware).','<b>Odd-length drums:</b> hold a drum\'s black key and turn <k>KNOB 2</k> to 12, so it drifts against a 16-step kick.','<b>Instant wander:</b> set the jump trick to fwd or back on one step.',tidy]},

{id:'mod',name:'The MOD track',hook:'Knobs that move by themselves over many bars.',
 what:'MOD is a silent track that turns knobs slowly for you. Each knob it moves is called a lane, and a pattern holds up to eight.',
 use:'Use it for intros that open up, builds before a drop, reverb swells and fade-outs. An LFO repeats quickly; MOD takes a long journey once per pattern.',
 steps:[
 {t:'Something long to move',get:'A simple groove with a held chord.',why:'Sustained sounds show slow changes best.',
  do:[...setup(100),"<b>T1:</b> black 1, then white 1, 5, 9, 13. Black 3, then 3, 7, 11, 15.","<b>T2:</b> hold <k>SEQ</k>, play white 5, let go, press 3, 7, 11, 15.","<b>T4:</b> hold <k>SEQ</k>, play white 5, 7, 9, let go, press step 1. Hold step 1 and press white 16."],
  grid:[['kick','x...x...x...x...'],['hat','..x...x...x...x.'],['bass','..x...x...x...x.'],['pad','xhhhhhhhhhhhhhhh']]},
 {t:'Set the resting position',get:'The pad\'s filter parked where it should sit normally.',why:'When MOD lets go of a knob, it glides back to where you left it.',
  do:["<k>ALGORITHM</k> to T4, press <k>ENV</k>, turn <k>SELECT</k> to Filter.","Set <k>KNOB 1</k> (cutoff) around the middle."]},
 {t:'Open the filter over 16 bars',get:'A pad that starts muffled and ends bright.',why:'Setting each step to a bar lets 16 steps cover a whole section.',
  do:["<k>ALGORITHM</k> to <b>MOD</b> and press <k>SEQ</k>.","<k>KNOB 1</k> = 1 (this scene plays MOD pattern 1). <k>KNOB 3</k> = 16 (a step is a bar). <k>KNOB 2</k> = 16.",
   "Press <k>SEL</k>. Under new lane set TRACK to T4, PAGE to Filter, KNOB to cutoff, then choose ADD LANE.",
   "Press white 1, then turn <k>KNOB 4</k> down. Press white 16, then turn <k>KNOB 4</k> up.","Press <k>PLAY</k>."],
  note:'Tapping a step that already has a value deletes it. To change a value, hold the step and turn KNOB 4.',
  hear:[{label:'▶ Hear an 8-bar opening (rough)',bpm:100,f:(i,t,dt)=>{const s=i%16+1,x=(i%128)/127;if([1,5,9,13].includes(s))hit('kick',t);if(s%4==3){hit('hat',t);bt(36,t,dt*1.6)}if(s==1)[60,64,67].forEach(n=>pd(n,t,dt*15,250+4000*x*x))}}]},
 {t:'Change the shape of the journey',get:'The same two points, travelled in different ways.',why:'The curve decides where the excitement is: early, late or evenly spread.',
  do:["On the lanes page turn <k>PRESETS</k>: smooth (the default), ramp, slow start, slow end, step.","Try slow start for a build that rushes in at the end.","Press white 9 to add a middle point and turn <k>KNOB 4</k> low, making a dip halfway."]},
 {t:'Add a reverb swell with LEARN',get:'A second lane that floods the pad with space late in the phrase.',why:'LEARN skips the menus: choose it, then turn the knob you want.',
  do:["Press <k>SEL</k> and choose LEARN.","<k>ALGORITHM</k> back to T4, press <k>FX</k>, turn <k>SELECT</k> to Sends and nudge <k>KNOB 2</k> (to FX II).",
   "Back on the lanes page, give the new lane a low value on step 1 and a high one on step 16.","Turning <k>ALGORITHM</k> on this page moves between lanes."],
  note:'Only knobs that set an amount can be lanes, not engines or effect types.'},
 {t:'Record a lane by hand',get:'A bass filter that moves exactly the way your hand did.',why:'Drawing points is precise; recording is expressive.',
  do:["On the lanes page choose <k>SEL</k>, LEARN. Then <k>ALGORITHM</k> to T2, <k>ENV</k>, Filter, and nudge <k>KNOB 1</k>.","Back on the lanes page press <k>PLAY</k>, hold <k>REC</k> and turn <k>KNOB 4</k> slowly."]},
 {t:'Grab the wheel',get:'A manual override that hands control back.',why:'You can perform on top of automation without breaking it.',
  do:["While it plays, go to T4's filter and turn <k>KNOB 1</k>.","Your setting holds until the lane reaches its next value, then MOD takes over again."]},
 {t:'Use it to make a drop',get:'A build in scene 1 and a clean, dry drop in scene 2.',why:'Each scene chooses a MOD pattern or none, so the release is automatic.',
  do:["<k>HOME</k>, press white 2 to copy the scene.","<k>ALGORITHM</k> to MOD, <k>SEQ</k>, turn <k>KNOB 1</k> to - so scene 2 plays none. The knobs glide back.",
   "<k>HOME</k>: flip between white 1 and 2 while it plays."]}
 ],
 ideas:['<b>Intro:</b> a 32-bar filter opening (<k>KNOB 2</k> = 32).','<b>Outro:</b> a lane on each track\'s level, falling to nothing.','<b>Verse movement:</b> give scene 3 MOD pattern 2 with its own, subtler lanes.','To change, clear or remove a lane, press <k>SEL</k> on the lanes page and look under its name.',tidy]},

{id:'throws',name:'Throws',hook:'Hold a key, wreck the beat, let go, land in time.',
 what:'A throw is a momentary effect on the drums, the melodic tracks or both. Release it and the music is exactly where it would have been.',
 use:'Use it for transitions, builds and live performance. It is the most fun feature to practise.',
 keys:true,
 steps:[
 {t:'A loop worth interrupting',get:'A four-on-the-floor groove with bass and stabs.',why:'A steady part makes every interruption obvious.',
  do:[...setup(124),"<b>T1:</b> black 1, then white 1, 5, 9, 13. Black 2, then 5, 13. Black 3, then 3, 7, 11, 15.","<b>T2:</b> hold <k>SEQ</k>, play white 5, let go, press 3, 7, 11, 15.","<b>T3:</b> hold <k>SEQ</k>, play white 5, 7, 9, let go, press 4 and 11."],
  grid:[['kick','x...x...x...x...'],['snare','....x.......x...'],['hat','..x...x...x...x.'],['bass','..x...x...x...x.'],['stab','...x......x.....']]},
 {t:'Meet the drum throws',get:'Loops and cuts on the drums while the music carries on.',why:'The left half of the keyboard is the drums, so your left hand learns one set of moves.',
  do:["Press <k>FX</k> and turn <k>SELECT</k> to Throws. Next time, <k>FX</k> opens straight here.","Press <k>PLAY</k>. Hold white 2 (stutter), then white 3 (repeat), white 4 (echo, which fades) and white 1 (mute).","Let go on beat 1 each time."],
  hear:[{label:'▶ Hear a stutter (rough)',bpm:124,f:(i,t,dt)=>{const s=i%16+1,bar=Math.floor(i/16)%2,st=bar&&s>8,q=st?[9,10][i%2]:s;if([1,5,9,13].includes(q))hit('kick',t);if(q==5||q==13)hit('snare',t);if(q%4==3)hit('hat',t);if(s%4==3)bt(36,t,dt*1.6)}}]},
 {t:'Build into a drop',get:'A bar of rising drums that resolves on the one.',why:'Holding, then releasing exactly on the downbeat, is the oldest trick in dance music.',
  do:["Count four bars. On bar 4 hold white 5 (build) and release on the next beat 1.","Compare white 6 (floor, four on the floor) and white 7 (jumble, shuffles the pattern)."],
  hear:[{label:'▶ Hear a build (rough)',bpm:124,f:(i,t,dt)=>{const s=i%16+1,bar=Math.floor(i/16)%4;if(bar<3){if([1,5,9,13].includes(s))hit('kick',t);if(s==5||s==13)hit('snare',t);if(s%4==3)hit('hat',t)}else if(s<=8?s%4==1:s<=12?s%2==1:true)hit('snare',t)}}]},
 {t:'Now the melodic side',get:'The same effects on bass and stabs, drums untouched.',why:'Splitting the groups lets one part misbehave while the other keeps the dancers in place.',
  do:["Hold white 9 (stutter) or white 11 (echo): the upper octave works on the melodic tracks.","Black keys on the right: 6 warble (vibrato), 7 pan, 8 octave (down), 9 chop (short notes), 10 ring (long notes).",
   "Black keys on the left, 1 to 5, do the same to the drums (warble thins them; octave goes up)."]},
 {t:'Hit everything at once',get:'A whole-band stutter or silence.',why:'A full stop before a chorus makes the return feel bigger.',
  do:["Hold white 16 and then a throw: it works on both groups.","Tap white 16 to keep BOTH on. The key blinks; tap again to turn it off.","Try one beat of mute on everything just before the loop repeats."]},
 {t:'Latch and sweep the filters',get:'Hands-free throws while you turn filters.',why:'Latching frees your hand for the knobs, where the long, smooth moves are.',
  do:["On the Throws page turn <k>KNOB 1</k> (latch) on: one press starts a throw, the next stops it.","<k>KNOB 2</k> filters the drums, <k>KNOB 3</k> the melodic tracks, <k>KNOB 4</k> the whole mix.",
   "Latch repeat, sweep <k>KNOB 4</k> one way and back, then unlatch on a beat 1.","Hold <k>HOME</k> and turn a filter knob to reset it. Turn latch off."]},
 {t:'Record throws into the song',get:'Your build and stutters playing themselves every four bars.',why:'The THROW track has patterns like any other, so a good performance can be kept and edited.',
  do:["<k>ALGORITHM</k> to <b>THROW</b>, press <k>SEQ</k> and set <k>KNOB 2</k> (length) to 64, or a throw would repeat every bar.",
   "Press <k>EDIT</k> for the throws page, then <k>PLAY</k>. Hold <k>REC</k> while you play a build on the fourth bar.",
   "Press <k>SEQ</k> to see it on the steps (<k>OCT+</k> for later bars). <k>SEL</k>, CLEAR starts over."]},
 {t:'Move a track to the other hand',get:'A bass that stutters with the drums.',why:'Groups decide both which throws and which master filter a track goes through.',
  do:["<k>ALGORITHM</k> to T2, press <k>EDIT</k>, turn <k>SELECT</k> to Output and turn <k>KNOB 1</k> (group) to drums.","Throw on the left half and listen. Change it back if you prefer."]}
 ],
 ideas:['<b>Every 8 bars:</b> one small throw. <b>Every 16:</b> a big one.','<b>Breakdown:</b> latch mute on the drums only, let the chords breathe, unlatch on the one.','<b>Call and response:</b> echo the stab, then repeat the drums.',tidy]}
];
