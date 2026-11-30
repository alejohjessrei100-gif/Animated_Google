import json,html,os
B=json.load(open('public/shorts_beats.json')); e=html.escape
rows=[]
n_syn=n_mix=0
for s in B['shots']:
    cues=''
    for c in s['sfx']:
        tag='coded' if c['src']=='synth' else 'Mixkit'
        n_syn+=c['src']=='synth'; n_mix+=c['src']!='synth'
        cues+='<div class="cue"><span class="ct">%.2f s</span><span class="cl">%s <em class="%s">%s</em></span><audio controls preload="none" src="sfx/%s.mp3"></audio></div>'%(c['t'],e(c['label']),tag,tag,c['id'])
    cues=cues or '<div class="cue none">No added sound; the music bed carries this shot.</div>'
    rows.append('<section class="shot"><header><span class="n">%d</span><span class="tm">%.1f to %.1f s</span><p class="ln">%s</p></header><p class="vis">%s</p>%s</section>'%(s['n'],s['t0'],s['t1'],e(s['line']),e(s['action']),cues))
head=open('sfxpage/_head.html').read()
page=head.replace('@@SUMMARY@@','%d sounds across %d shots: %d coded for this video, %d from the Mixkit library (whooshes and the laugh).'%(n_syn+n_mix,len(B['shots']),n_syn,n_mix))+'\n'.join(rows)+'\n</main>\n'
open('sfxpage/index.html','w').write(page)
print(n_syn,n_mix)
