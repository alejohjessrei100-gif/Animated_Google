import json,re,shutil
W=json.load(open('public/beats.json'))['words']
# (t0,t1,loc,action,camera,overlay,[sfx (t,id,label)])
S=[
(0.00,1.80,'gate (dusk, blurred)','Hero adult portrait, 3/4 turn, staring at us, red headband, bandaged hands on the sword hilt. Name title pops in at 0.2 s, "(that\'s you)" at 0.7 s.','slow push-in 1.00 to 1.06','LARGE: name title "SAMURAI\'S SON" + "(that\'s you)"',[(0.0,492,'low drone')]),
(1.80,3.95,'gate','Father\'s katana meets a raider blade, the blade snaps, halves spin out, white flash. Then a kid\'s wide eyes in a thin strip of light (the one near-black shot).','locked, 4-frame shake on the snap','none',[(2.78,2182,'snap impact'),(2.82,2980,'blade crack'),(3.30,"heartbeat",'heartbeat')]),
(3.95,6.10,'smithy','POV: your bandaged hands grip a glowing blade on the anvil, hammer hits, sparks. Cut to you raising the finished katana in front of the furnace glow.','shake on each hit, push toward the hand','none',[(4.20,2073,'sparks'),(4.45,'hammer','hammer hit'),(4.85,'hammer','hammer hit'),(5.20,2358,'blade lifted')]),
(6.10,8.50,'gate wall at sunset','Villain in silhouette on the wall, face in shadow, two gold rings glint on his scabbard. On "half-brother" the shadow lifts: Daigo, hand raised to his sword.','slow 2.4 s push-in','none',[(6.20,"heartbeat",'heartbeat'),(7.50,2182,'reveal hit')]),
(8.50,9.60,'replay of the shots above','VHS rewind: scan lines, tracking tears, "REW" tag; Daigo, hands, hero portrait play backwards, 0.3 s each.','fast reverse','LARGE: "REW" tag + scan lines',[(8.60,1490,'tape rewind (stand-in)'),(8.85,1490,'tape rewind (stand-in)'),(9.10,1490,'tape rewind (stand-in)')]),
(9.60,10.66,'hall, night nursery (bright)','Hard cut, all tension gone: chibi baby smiling in the crib beside the folding screen.','very slow push-in','pill: "YOU"',[(9.70,2073,'music-box tone')]),
(10.66,12.10,'hall','Pan along the sword rack: a long sword, a small sword, one empty hook.','pan right to the empty hook','none',[(10.80,1808,'hook click')]),
(12.10,13.80,'hall','Dinner table: bowls, steam, three cushions. The middle cushion is empty; baby sits at the edge, hands on the floor.','push-in on the empty cushion','none',[(12.20,2350,'soft pop')]),
(13.80,15.10,'hall','Mom walks in with a tray, then Dad sits at the head of the table with his katana beside him.','cut on "dad"','pill: "MOM" then pill: "DAD, THE LORD"',[(13.90,2358,'pill pop'),(14.80,2358,'pill pop')]),
(15.10,17.10,'hall','Kid Daigo gets the biggest plate and takes the small sword off the rack, grinning.','push-in on Daigo','pill: "DAIGO, HALF-BROTHER"',[(15.90,2358,'pill pop'),(16.40,2876,'sword lifted off hook')]),
(17.10,20.00,'hall','Daigo points at the baby. Close-up of his angry face; baby\'s eyes fill.','punch-in 0.25 s on "family"','LARGE: speech bubble "You\'re not family."',[(18.10,2876,'bubble thud')]),
(20.00,22.80,'hall, tatami','Daigo winds up with the wooden sword, then taps the floor twice. Gold rings on his belt flash with each tap.','low angle, hold on the sword tip','none',[(21.28,2876,'tap'),(21.68,2876,'tap')]),
(22.80,23.40,'hall','Hold on the tapping sword; a small polaroid of the tap pins into the corner.','hold','small polaroid (corner), pill "REMEMBER THAT"',[(22.90,2980,'stamp thud')]),
(23.40,24.90,'gate, day','Match-cut: same pose, now you at twelve. Raiders run in along the road.','hard cut on "At"','LARGE: calendar card "AGE 12"',[(23.42,2182,'match-cut hit')]),
(24.90,26.00,'gate','The gate swings open; Daigo steps back from it, hands behind his back; raiders pour in.','whip-free push-in','none',[(24.90,2980,'gate crash')]),
(26.00,28.50,'gate','Father blocks a raider, his sword snaps, shards spin out; he falls and lies in the doorway.','shake on the snap, then slow tilt down','none',[(26.56,2182,'snap impact'),(26.60,2980,'blade crack'),(27.46,2958,'collapse')]),
(28.50,30.20,'gate','Daigo points at you; you stare, the open gate behind you.','two-shot, push-in on your face','LARGE: speech bubble "He opened the gate!"',[(28.80,2876,'bubble thud')]),
(30.20,31.60,'gate to road','Your hands grab the sword stub and tip; you run right, road streaking past.','side tracking','none',[(30.50,2350,'pieces grabbed'),(31.00,1490,'run whoosh')]),
(31.60,33.30,'road','Calendar pages flip; petals, then leaves, then snow cross the frame.','lateral drift','LARGE: "YEARS PASS" tag + moon',[(32.30,1368,'page chime')]),
(33.30,35.20,'road','Ask and answer: empty road, one pair of small footprints that end. No boy.','cut on the question, hold on the answer','none',[(34.50,492,'low drone')]),
(35.20,36.60,'smithy','You, adult, walk in and stoke the furnace; it blooms orange.','push-in','pill: "YOU"',[(35.50,1808,'furnace lights')]),
(36.60,38.10,'smithy','Sword stub and tip on the anvil, you hammer them together; sparks.','punch-in on the hammer','none',[(37.30,'hammer','hammer hit'),(37.55,'hammer','hammer hit'),(37.80,'hammer','hammer hit')]),
(38.10,40.80,'smithy','Close-up: your hands grip the glowing blade, steam, skin reddens; you do not let go. Face hardens, blade cools to silver.','shake, then slow push-in','none',[(38.14,1198,'hiss (stand-in)'),(39.60,2150,'clench')]),
(40.80,42.20,'smithy road','Six bandits swagger in and fan out.','pull-back reveal','none',[(41.10,2150,'footsteps')]),
(42.20,43.60,'smithy road','One swing: belts cut, pants drop, six bandits run off in their underwear, hands over their heads.','comic punch-in, zoom lines','LARGE: yellow "NO PANTS" emphasis word',[(42.30,1490,'slash whoosh'),(42.70,395,'laugh'),(42.90,744,'boing')]),
(43.60,45.20,'smithy','A courier hands you a letter.','push-in on the letter','none',[(43.90,1368,'bell')]),
(45.20,48.00,'smithy','Insert: the purple seal with two gold rings. You read; Daigo flashes as a ghost on the castle wall.','push-in on the seal, ghost overlay','small polaroid (corner)',[(45.30,2358,'seal pop')]),
(48.00,49.60,'gate','You walk up; the gate slams shut, dust bursts.','low angle, shake on the slam','none',[(49.32,2980,'gate slam'),(49.35,201,'door close')]),
(49.60,51.60,'gate wall','Archers rise along the wall and aim down.','low angle tilt up','none',[(50.50,2358,'bow draw'),(50.60,2358,'bow draw')]),
(51.60,53.10,'gate, flashback','Ghost replay: kid Daigo pushing the gate open the night of the raid.','cut on the question','LARGE: ghost overlay + "THAT NIGHT" tag',[(51.70,492,'low drone')]),
(53.10,55.30,'gate wall to road','Answer shot: Daigo\'s smirk. He leaps off the wall and lands in a cloud of dust.','push-in, shake on the landing','none',[(53.20,2182,'answer hit'),(54.40,2150,'landing')]),
(55.30,56.40,'road','Close-up: his sword taps the ground twice, both gold rings flash.','low angle hold','none',[(55.40,2876,'tap'),(55.82,2876,'tap')]),
(56.40,57.30,'road','Your eyes. The polaroid from the dinner flashes back in the corner.','punch-in','small polaroid (corner, payoff)',[(56.50,2073,'memory flash')]),
(57.30,58.40,'road','You move first: lunge, sword smear frame.','whip-free push','none',[(57.34,1491,'lunge whoosh')]),
(58.40,59.60,'road','His blade snaps, shards spin, he drops to his knees.','shake','none',[(58.80,2182,'snap impact'),(58.85,2980,'blade crack')]),
(59.60,62.50,'road','He took your home: you look at the gate, then reach out your bandaged hand to Daigo.','slow push-in on the hand','none',[]),
(62.50,63.60,'road','He takes your hand. Close-up of the two clasped hands.','hold','none',[(63.00,1999,'soft resolve')]),
(63.60,64.80,'hall, folding screen','Pull back to the folding screen: the third panel now shows two clasped hands. Cut to the first frame (loop).','pull-back, loop to frame 0','LARGE: question caption',[(64.20,492,'low drone')]),
]
MAP={'low drone':'drone','snap impact':'snap','blade crack':'crack','heartbeat':'heartbeat','sparks':'sparks','hammer hit':'hammer','blade lifted':'shing','reveal hit':'hit','tape rewind (stand-in)':'rewind','music-box tone':'musicbox','hook click':'click','soft pop':'pop','pill pop':'bloop','sword lifted off hook':'shing_small','bubble thud':'thud','tap':'tap','stamp thud':'stamp','match-cut hit':'hit','gate crash':'gatecrash','collapse':'fall','pieces grabbed':'clink','run whoosh':1490,'page chime':'pagechime','furnace lights':'furnace','hiss (stand-in)':'hiss','clench':'clench','footsteps':'steps','slash whoosh':'slash','laugh':395,'boing':'boing','bell':'bell','seal pop':'sealpop','gate slam':'gateslam','door close':None,'bow draw':'bowdraw','answer hit':'hit','landing':'landing','memory flash':'memory','lunge whoosh':1491,'soft resolve':'resolve'}
RENAME={'tape rewind (stand-in)':'tape rewind','hiss (stand-in)':'steam hiss'}
def fix(sfx):
    out=[]
    for t,i,l in sfx:
        n=MAP.get(l,i)
        if n is None: continue
        out.append((t,n,RENAME.get(l,l)))
    return out
def caps():
    out=[];i=0
    clean=lambda s:re.sub(r'[,.?!]$','',s)
    while i<len(W):
        grp=[W[i]];i+=1
        while i<len(W) and len(grp)<3 and not re.search(r'[.?!,]$',grp[-1][0]) and len(' '.join(g[0] for g in grp+[W[i]]))<=18 and W[i][1]-grp[-1][2]<0.3:
            grp.append(W[i]);i+=1
        out.append({'t':grp[0][1],'e':grp[-1][2],'txt':' '.join(clean(g[0]) for g in grp).upper()})
    return out
C=caps()
def line(a,b): return ' '.join(w[0] for w in W if a-0.01<=w[1]<b)
shots=[]
for k,(a,b,loc,act,cam,ov,sfx) in enumerate(S):
    shots.append({'n':k+1,'t0':a,'t1':b,'dur':round(b-a,2),'line':line(a,b),'loc':loc,'action':act,'camera':cam,'overlay':ov,'sfx':[{'t':t,'id':i,'label':l,'src':('mixkit' if isinstance(i,int) else 'synth')} for t,i,l in fix(sfx)]})
json.dump({'size':[1080,1920],'fps':30,'safe':{'top':250,'bottom':420,'right':150,'caption_y':1290},'shots':shots,'captions':C},open('public/shorts_beats.json','w'),indent=1)
open('src/beats.ts','w').write('export const BEATS = '+json.dumps({'shots':shots,'captions':C})+' as const;\n')
md=['# Beat sheet: What If You Were Born as a Samurai\'s Son (Short, 1080x1920, 64.7 s)\n','Safe zones: nothing important in the top 250 px, bottom 420 px or right 150 px. Captions sit at y = 1290.\n','| # | Time | Narration | Visual | Camera | Overlay (one large at a time) |','|---|---|---|---|---|---|']
for s in shots: md.append('| %d | %.2f-%.2f | %s | %s (%s) | %s | %s |'%(s['n'],s['t0'],s['t1'],s['line'],s['action'],s['loc'],s['camera'],s['overlay']))
open('BEATS.md','w').write('\n'.join(md)+'\n')
import os
used=sorted({x['id'] for s in shots for x in s['sfx']},key=str)
for f in os.listdir('sfxpage/sfx'): os.remove('sfxpage/sfx/'+f)
for i in used:
    if isinstance(i,int): shutil.copy('../../assets/sfx/%d.mp3'%i,'sfxpage/sfx/%d.mp3'%i)
    else:
        shutil.copy('synth/out/%s.mp3'%i,'sfxpage/sfx/%s.mp3'%i); shutil.copy('synth/out/%s.mp3'%i,'../../assets/sfx/%s.mp3'%i)
print(len(shots),'shots, avg %.2f s; longest %.2f; %d sfx cues, %d files; %d captions'%(64.8/len(shots),max(s['dur'] for s in shots),sum(len(s['sfx']) for s in shots),len(used),len(C)))
print([s['dur'] for s in shots if s['dur']>2.3])
