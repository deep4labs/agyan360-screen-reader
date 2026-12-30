"""Reserve the selected range before TTS. Artifacts are durable no-repeat records.
Repository Actions API read-only; no provider access. Fail closed on API errors.
"""
import json, os, pathlib, re, urllib.request
if __package__:
    from .generate_one import parse_range, check_context, day
else:
    from generate_one import parse_range, check_context, day

PREFIX='smart-reader-free-reservation-'
def check_reservations(names, wanted, today):
    count=0
    for name in names:
        if not name.startswith(PREFIX): continue
        match=re.fullmatch(PREFIX+r'(\d{4}-\d{2}-\d{2})-(\d+)-(\d+)-(\d+)',name)
        if not match: raise ValueError('Unexpected reservation metadata; reconcile manually')
        date,start,end,_=match.groups()
        old=set(parse_range(f'{start}-{end}'))
        if old.intersection(wanted): raise ValueError('Chapter reserved by an earlier run; do not duplicate')
        if date==today: count+=len(old)
    if count+len(wanted)>9: raise ValueError('Nine-call conservative quota reservation reached; wait for quota reset')

def previous_names(token):
    if not token: raise ValueError('Actions read credential unavailable')
    names=[]
    for page in range(1,101):
        req=urllib.request.Request(f'https://api.github.com/repos/deep4labs/agyan360-screen-reader/actions/artifacts?per_page=100&page={page}',headers={'Authorization':'Bearer '+token,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'})
        with urllib.request.urlopen(req,timeout=30) as r: artifacts=json.load(r)['artifacts']
        names.extend(a['name'] for a in artifacts)
        if len(artifacts)<100: return names
    raise ValueError('Artifact inventory too large; reconcile manually')

if __name__=='__main__':
    try:
        check_context()
        requested=parse_range(os.environ['FREE_CHAPTERS']); today=day()
        for n in requested:
            if pathlib.Path(f'audio/ch{n}.wav').exists(): raise ValueError('Requested recording already exists in repository')
        check_reservations(previous_names(os.environ.get('GH_TOKEN')),set(requested),today)
        name=f'{PREFIX}{today}-{requested.start}-{requested.stop-1}-{os.environ["GITHUB_RUN_ID"]}'
        pathlib.Path('free-audio-reservation.json').write_text(json.dumps({'providerDay':today,'chapters':list(requested),'status':'reserved-not-proof-of-generation'},indent=2))
        with open(os.environ['GITHUB_OUTPUT'],'a') as out: out.write(f'name={name}\nday={today}\n')
        print(f'Reserved {len(requested)} chapters within daily conservative quota; no provider call yet.')
    except Exception:
        print('Reservation refused: scope, quota, duplicate, or Actions inventory verification failed. Inspect prior reservations before dispatching again.')
        raise SystemExit(1)
