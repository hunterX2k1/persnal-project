import json,re,sys
d=json.load(open('tools/data.json'));n=json.load(open('nested.json'));s=open('site/app.js').read()
road=[l for l in dict.fromkeys(re.findall(r'onClick:\(\)=>\w+\(\{id:"[\w-]+",label:"([^"]+)"',s))]
c=dict(
 sets=[d['Mv'],d['rf'],d['of'],d['lf']], topics=d['m0'], topicq=d['xA'], concepts=d['To'], deep=d['Is'],
 tracks=d['Ia'], parts=d['ns'], particles=d['F3'], socs=list(d['Nv'].values()), memory=list(d['zi'].values()),
 traps=next(v for v in n if 'text' in v[0]), facts=[x for v in n if list(v[0])==['title','detail'] for x in v],
 problems=d['un'], roadmap=road)
open(sys.argv[1],'w').write('const D='+json.dumps(c,ensure_ascii=False,separators=(',',':'))+';')
print({k:len(v) for k,v in c.items()},[len(x) for x in c['sets']])
