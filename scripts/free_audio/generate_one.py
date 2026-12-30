#!/usr/bin/env python3
"""One bounded request to the approved free Gemini project. No automatic runs or
retries. Outputs quarantine WAV plus provider metadata, not a release manifest.
Never print/store the credential. Only reviewed recordings may be moved to app."""
import argparse, base64, hashlib, io, json, os, pathlib, re, urllib.error, urllib.request, urllib.parse, wave, time
from datetime import datetime
from zoneinfo import ZoneInfo

MODEL='gemini-3.8-flash-tts'
VOICE='Kore'
STYLE='warm, cheerful teacher, natural Hinglish'
BOOK='cd8ea2ab-a7c1-4fb2-97a8-a19f70cdd2f1'
URL='https://generativelanguage.googleapis.com/v1beta/interactions'
HERE=pathlib.Path(__file__).resolve().parent
SHA_RE=re.compile(r'^[0-9a-f]{64}$')
DB='https://vzaomlrebciotqabwzja.supabase.co/rest/v1/'
DB_KEY='sb_publishable_jR267TXZtI6NROWetyZAJg_X9QNcgmO' # existing published read-only client key
SECTION=re.compile(r'^(HOOK|BEFORE PROMPT|BEFORE ANSWER|AFTER PROMPT|BETTER ANSWER|CLASSROOM EXAMPLE|FLOWCHART|TRY IT YOURSELF|QUICK QUIZ|ANSWERS|MEMORY TRICK|RESOURCES):[ \t]*',re.M)
BRANCH='refs/heads/qa/reader-recorded-audio-readiness-20261230'

def sha(b): return hashlib.sha256(b).hexdigest()

def db_get(table, params):
    req=urllib.request.Request(DB+table+'?'+urllib.parse.urlencode(params),headers={'apikey':DB_KEY})
    try:
        with urllib.request.urlopen(req,timeout=30) as r: return json.load(r)
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f'Public content HTTP {exc.code}; stop') from None
    except (urllib.error.URLError,TimeoutError):
        raise RuntimeError('Public free chapter unavailable; stop') from None

def get_input(n, root=HERE, fetch=db_get):
    if type(n) is not int or not 4<=n<=30:
        raise ValueError('Chapter must be 4–30. Original files protected.')
    m=json.loads((root/'metadata.json').read_text())
    if (m.get('bookId'),m.get('model'),m.get('voice'),m.get('style'))!=(BOOK,MODEL,VOICE,STYLE):
        raise ValueError('Book or voice metadata mismatch')
    entries=[e for e in m['entries'] if e['chapterNumber']==n]
    if len(entries)!=1: raise ValueError('Chapter mapping missing/duplicate')
    e=entries[0]
    if not SHA_RE.fullmatch(e['sourceSha256']) or not SHA_RE.fullmatch(e['narrationInputSha256']) or e.get('answersExcluded') is not True:
        raise ValueError('Invalid pinned chapter metadata')
    # Each read is limited to the pinned published free book and exact chapter.
    books=fetch('books',{'select':'id','id':'eq.'+BOOK,'is_free':'eq.true','is_published':'eq.true'})
    if books!=[{'id':BOOK}]: raise ValueError('Pinned book is not publicly available')
    chapters=fetch('chapters',{'select':'id,chapter_number,title','book_id':'eq.'+BOOK,'id':'eq.'+e['chapterId'],'chapter_number':'eq.'+str(n),'is_published':'eq.true'})
    if chapters!=[{'id':e['chapterId'],'chapter_number':n,'title':e['title']}]: raise ValueError('Pinned published chapter mismatch')
    pages=fetch('chapter_pages',{'select':'page_number,content','chapter_id':'eq.'+e['chapterId'],'order':'page_number'})
    if len(pages)!=1 or pages[0].get('page_number')!=1 or not isinstance(pages[0].get('content'),str):
        raise ValueError('Unexpected public chapter page mapping')
    raw=pages[0]['content']
    if sha(raw.encode())!=e['sourceSha256']: raise ValueError('Public source changed; stop before generation')
    parts=list(SECTION.finditer(raw)); answers=[i for i,p in enumerate(parts) if p.group(1)=='ANSWERS']
    if len(answers)!=1 or parts[0].group(1)!='HOOK' or not any(p.group(1)=='QUICK QUIZ' for p in parts):
        raise ValueError('Unexpected answer section; stop before generation')
    i=answers[0]; text=(raw[:parts[i].start()]+raw[parts[i+1].start() if i+1<len(parts) else len(raw):]).strip()
    if sha(text.encode())!=e['narrationInputSha256'] or len(text)!=e['characters'] or re.search(r'^ANSWERS:',text,re.M):
        raise ValueError('Narration fingerprint mismatch')
    return e,text

def request_body(text):
    return {'model':MODEL,'input':[{'type':'user_input','content':[{'type':'text','text':text,'annotations':[{'type':'speech_metadata','style':STYLE}]}]}],
            'response_format':{'type':'audio','mime_type':'audio/wav','sample_rate':24000},
            'generation_config':{'speech_config':[{'voice':VOICE}]},'stream':False}

def call_provider(key,body):
    # Never emit response or exception bodies (credential or other data could occur).
    req=urllib.request.Request(URL,json.dumps(body).encode(),{'x-goog-api-key':key,'Content-Type':'application/json','Api-Revision':'2026-05-20'},method='POST')
    try:
        with urllib.request.urlopen(req,timeout=240) as r:
            return json.load(r)
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f'Gemini HTTP {exc.code}; stop without retry') from None
    except (urllib.error.URLError,TimeoutError):
        raise RuntimeError('Gemini transport outcome ambiguous; do not retry automatically') from None

def decode_output(result):
    if result.get('status')!='completed' or result.get('model')!=MODEL:
        raise ValueError('Not a completed response from expected model')
    candidates=[]
    for step in result.get('steps',[]):
        if step.get('type')=='model_output':
            candidates.extend(c for c in step.get('content',[]) if c.get('type')=='audio')
    if not candidates:
        candidates=[c for c in result.get('outputs',[]) if c.get('type')=='audio']
    if len(candidates)!=1 or candidates[0].get('mime_type')!='audio/wav':
        raise ValueError('Expected single official WAV response')
    data=base64.b64decode(candidates[0]['data'],validate=True)
    with wave.open(io.BytesIO(data),'rb') as w:
        if (w.getnchannels(),w.getsampwidth(),w.getframerate(),w.getcomptype())!=(1,2,24000,'NONE'):
            raise ValueError('Unexpected PCM format')
        n=w.getnframes(); pcm=w.readframes(n)
    if len(pcm)!=n*2 or not any(pcm) or n<24000*15 or n>24000*600:
        raise ValueError('Silent, invalid, truncated, or implausibly short/long output')
    seconds=n/24000
    return data,seconds

def day():
    return datetime.now(ZoneInfo('America/Los_Angeles')).date().isoformat()

def generate(n, output, confirmed_free, key, input_root=HERE, provider=call_provider, fetch=db_get):
    entry,text=get_input(n,input_root,fetch)
    # Explicit opt-in only. Independent project tier verification is a prerequisite.
    if not confirmed_free or not key: raise ValueError('Approved dedicated free-project credential required')
    if (HERE.parents[1]/'audio'/f'ch{n}.wav').exists(): raise ValueError('Chapter already has a repository recording; no request')
    output=pathlib.Path(output);output.mkdir(parents=True,exist_ok=True)
    target=output/f'ch{n:02d}.wav'; sidecar=output/f'ch{n:02d}.json'
    ledger=output/'request-ledger.json'
    # One serial process only; exclusive lock prevents concurrent duplicate generation.
    lock=output/'request.lock'
    with lock.open('x'):
        pass
    try:
        previous=json.loads(ledger.read_text()) if ledger.exists() else []
        if target.exists() or sidecar.exists() or any(x['chapterNumber']==n for x in previous):
            raise ValueError('Chapter already attempted or saved; reconcile manually, no duplicate request')
        if sum(x['providerDay']==day() for x in previous)>=9:
            raise ValueError('Conservative nine-call local cap achieved; wait for free quota reset')
        record={'chapterNumber':n,'providerDay':day(),'status':'reserved-uncertain','sourceSha256':entry['sourceSha256']}
        previous.append(record);ledger.write_text(json.dumps(previous,indent=2))
        result=provider(key,request_body(text))
        data,seconds=decode_output(result)
        file_sha=sha(data)
        if any(file_sha==sha(p.read_bytes()) for p in output.glob('*.wav')):
            raise ValueError('Identical recording output refused')
        if file_sha in {'6f117a6f4e6cb3460720f4bfe3f39eb1506c250e45d43dca6b1d7a9a07b9aca0','cc7b7c403c92b37bf60675171c8267fb0856c566cee1093c449f7a0e91dd9f13','2616b82b5f378c274b19d40603f711b18825738136920e385731f57ed1741cfa','0aff90623bd83020580fd0bbcb078f03fb919081e65c43aa3d2f28ed310b373b'}:
            raise ValueError('Original recording repeated, refused')
        with target.open('xb') as f: f.write(data)
        detail={**entry,'model':MODEL,'voice':VOICE,'style':STYLE,'fileSha256':file_sha,'durationSeconds':seconds,
                'reviewed':False,'status':'quarantine-awaiting-content-and-voice-review'}
        sidecar.write_text(json.dumps(detail,ensure_ascii=False,indent=2))
        record['status']='generated-quarantine';ledger.write_text(json.dumps(previous,indent=2))
        return seconds
    finally:
        lock.unlink()

def parse_range(value):
    if not re.fullmatch(r'[0-9]{1,2}(?:-[0-9]{1,2})?',value):
        raise ValueError('Use one chapter number or inclusive range, 4–30')
    a,*rest=map(int,value.split('-')); b=rest[0] if rest else a
    if not 4<=a<=b<=30 or b-a+1>9: raise ValueError('Range must be 4–30 and at most nine chapters')
    return range(a,b+1)

def check_context():
    if os.environ.get('GITHUB_EVENT_NAME')!='workflow_dispatch' or os.environ.get('GITHUB_REF')!=BRANCH or os.environ.get('GITHUB_RUN_ATTEMPT')!='1' or os.environ.get('APPROVE_POTENTIAL_COST','').lower()!='false':
        raise ValueError('Only first explicit no-cost manual dispatch on exact QA branch is permitted')

def run_range(value,output,key):
    check_context()
    if not key or not key.endswith('DOYQ'): raise ValueError('Dedicated approved key unavailable or unexpected identity')
    chapters=parse_range(value)
    reserved_day=os.environ.get('FREE_RESERVATION_DAY')
    if reserved_day!=day(): raise ValueError('Quota day changed after reservation; no request')
    # Validate all selected public source inputs before any provider requests.
    for n in chapters: get_input(n)
    for i,n in enumerate(chapters):
        if day()!=reserved_day: raise ValueError('Quota day changed; stop without retry')
        if i: time.sleep(21) # at most 3 requests per minute, serial
        if day()!=reserved_day: raise ValueError('Quota day changed; stop without retry')
        seconds=generate(n,output,True,key)
        print(f'Chapter {n}: {seconds:.2f}s saved to quarantine; review pending.',flush=True)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--chapters',required=True)
    p.add_argument('--output',type=pathlib.Path,required=True)
    args=p.parse_args()
    try: run_range(args.chapters,args.output,os.environ.get('SMART_READER_GEMINI_FREE_KEY'))
    except Exception as exc:
        # Do not log unknown exception detail; only known safe errors.
        if isinstance(exc,(ValueError,RuntimeError)): print(f'Stopped safely: {exc}',flush=True)
        else: print('Stopped safely: unexpected error; review quarantine before any further work.',flush=True)
        raise SystemExit(1)
