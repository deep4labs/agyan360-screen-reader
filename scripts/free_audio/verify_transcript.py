"""Optional read-only content QA of generated free-book WAV quarantine.
No TTS, no transcript source prompt supplied to ASR, no release approval.
Google docs: https://aistudio.google.com/docs/transcribe#word-timestamps
https://aistudio.google.com/docs/audio#inline-audio
https://aistudio.google.com/docs/models/gemini-transcribe-1#pricing
"""
import argparse, base64, difflib, io, json, math, os, pathlib, re, subprocess, sys, time, unicodedata, wave
if __package__:
    from . import generate_one as gen
    from .reserve import previous_names
else:
    import generate_one as gen
    from reserve import previous_names

ASR='gemini-transcribe-1'
REPO='deep4labs/agyan360-screen-reader'
MAX_WAV=14_000_000 # Base64 plus metadata below 20 MB documented inline limit.
RESERVATION='smart-reader-transcript-reservation-'
# One specific incomplete TTS run, with eight independently verified outputs.
# No general acceptance of failed runs; chapter 21 remains reserved-uncertain.
PARTIAL_RUN='52929495546'
PARTIAL_HEAD='5c2ec5208441c316e0a91a6355f0bc9c4a4aa7d0'
PARTIAL_DAY='2026-12-31'
PARTIAL_CHAPTERS=list(range(13,22))
PARTIAL_RESERVATION_ARTIFACT=18314667124
PARTIAL_QUARANTINE_ARTIFACT=18315461810
PARTIAL_RESERVATION_DIGEST='sha256:5274560a6a3f62be06b6941aec5d13f0d4d5b01194ff7d0b791db775c2f053af'
PARTIAL_QUARANTINE_DIGEST='sha256:2aeb4562b970c999ae863c1e066b3006aaaf036203a45c147b401de75ff3bc5d'

def run_id(value):
    if not re.fullmatch(r'verify:[1-9][0-9]{0,14}',value):
        raise ValueError('Expected verify:GENERATION_RUN_ID')
    return value.split(':')[1]

def gh_json(path):
    result=subprocess.run(['gh','api','--header','X-GitHub-Api-Version: 2022-11-28',path],check=True,capture_output=True,timeout=90)
    return json.loads(result.stdout)

def select_artifacts(run, jobs, artifacts, rid):
    if str(run.get('id'))!=rid or run.get('head_branch')!=gen.BRANCH.removeprefix('refs/heads/') or run.get('event')!='workflow_dispatch' or run.get('path')!='.github/workflows/audio.yml' or run.get('run_attempt')!=1 or run.get('status')!='completed' or run.get('conclusion')!=('failure' if rid==PARTIAL_RUN else 'success') or run.get('head_repository',{}).get('full_name')!=REPO:
        raise ValueError('Source run is not a successful exact QA free-generation run')
    matching=[j for j in jobs if j.get('name')=='free_quarantine' and j.get('conclusion')==('failure' if rid==PARTIAL_RUN else 'success')]
    if rid==PARTIAL_RUN:
        if run.get('head_sha')!=PARTIAL_HEAD or len(matching)!=1 or matching[0].get('id')!=163868570079:
            raise ValueError('Incorrect exact partial source run')
        steps={x.get('name'):x.get('conclusion') for x in matching[0].get('steps',[])}
        if steps.get('Persist reservation before any provider request')!='success' or steps.get('Generate chapter-specific audio in quarantine')!='failure' or steps.get('Preserve any partial quarantine and request evidence')!='success':
            raise ValueError('Incorrect partial-run step evidence')
    if len(matching)!=1: raise ValueError('Free-generation job not verified')
    prefix='smart-reader-free-reservation-'
    reserved=[a for a in artifacts if re.fullmatch(prefix+r'\d{4}-\d{2}-\d{2}-\d+-\d+-'+rid,a.get('name','')) and not a.get('expired')]
    clips=[a for a in artifacts if a.get('name')=='smart-reader-free-quarantine-'+rid and not a.get('expired')]
    if len(reserved)!=1 or len(clips)!=1: raise ValueError('Expected one recorded reservation and one quarantine artifact')
    if not 0<clips[0].get('size_in_bytes',0)<140_000_000: raise ValueError('Unexpected quarantine size')
    if rid==PARTIAL_RUN and (reserved[0].get('id'),reserved[0].get('digest'),clips[0].get('id'),clips[0].get('digest'))!=(PARTIAL_RESERVATION_ARTIFACT,PARTIAL_RESERVATION_DIGEST,PARTIAL_QUARANTINE_ARTIFACT,PARTIAL_QUARANTINE_DIGEST):
        raise ValueError('Wrong exact partial artifacts')
    return reserved[0]['name'],clips[0]['name']

def verify_bundle(directory,reservation,fetch=gen.db_get,input_root=gen.HERE,source_names=None,source_run_id=None):
    directory=pathlib.Path(directory)
    requested=reservation.get('chapters')
    if not isinstance(requested,list) or not requested or len(requested)>9 or any(type(n) is not int or n<4 or n>30 for n in requested) or requested!=list(range(requested[0],requested[-1]+1)) or reservation.get('status')!='reserved-not-proof-of-generation':
        raise ValueError('Invalid original TTS reservation')
    ledger=json.loads((directory/'request-ledger.json').read_text())
    if not isinstance(ledger,list) or [x.get('chapterNumber') for x in ledger]!=requested or any(x.get('providerDay')!=reservation.get('providerDay') for x in ledger):
        raise ValueError('Incomplete or invalid source ledger; no ASR')
    if source_run_id==PARTIAL_RUN:
        if requested!=PARTIAL_CHAPTERS or reservation.get('providerDay')!=PARTIAL_DAY or [x.get('status') for x in ledger]!=['generated-quarantine']*8+['reserved-uncertain']:
            raise ValueError('Unexpected exact partial ledger')
        last,_=gen.get_input(21,input_root,fetch)
        if ledger[-1].get('sourceSha256')!=last['sourceSha256']:
            raise ValueError('Uncertain chapter source identity mismatch')
        selected=requested[:-1]
    else:
        if any(x.get('status')!='generated-quarantine' for x in ledger): raise ValueError('Incomplete source ledger; no ASR')
        selected=requested
    expected={'request-ledger.json',*(f'ch{n:02d}.{suffix}' for n in selected for suffix in ('wav','json'))}
    actual={p.name for p in directory.iterdir() if p.is_file() and not p.is_symlink()}
    if actual!=expected or len(list(directory.iterdir()))!=len(expected): raise ValueError('Unexpected quarantine contents')
    clips=[]; seen=set()
    # Existing files are read locally only to reject reused audio; nothing uploaded.
    if source_names is None: source_names=(gen.HERE.parents[1]/'audio').glob('*.wav')
    seen.update(gen.sha(p.read_bytes()) for p in source_names)
    for n,reserved in zip(selected,ledger):
        expected_source,text=gen.get_input(n,input_root,fetch)
        sidecar=json.loads((directory/f'ch{n:02d}.json').read_text())
        for k,v in expected_source.items():
            if k!='status' and sidecar.get(k)!=v:raise ValueError('Quarantine source identity mismatch')
        if reserved.get('sourceSha256')!=expected_source['sourceSha256'] or sidecar.get('model')!=gen.MODEL or sidecar.get('voice')!=gen.VOICE or sidecar.get('style')!=gen.STYLE or sidecar.get('reviewed') is not False or sidecar.get('status')!='quarantine-awaiting-content-and-voice-review':
            raise ValueError('Invalid quarantine provenance')
        path=directory/f'ch{n:02d}.wav'
        if path.stat().st_size>MAX_WAV:raise ValueError('Inline ASR size cap exceeded')
        data=path.read_bytes(); digest=gen.sha(data)
        if digest in seen or sidecar.get('fileSha256')!=digest:raise ValueError('Wrong or duplicate WAV bytes')
        seen.add(digest)
        with wave.open(io.BytesIO(data),'rb') as w:
            if (w.getnchannels(),w.getsampwidth(),w.getframerate(),w.getcomptype())!=(1,2,24000,'NONE'):raise ValueError('Invalid source WAV format')
            frames=w.getnframes(); pcm=w.readframes(frames)
        seconds=frames/24000
        if not 15<=seconds<=600 or len(pcm)!=frames*2 or not any(pcm) or not math.isclose(seconds,sidecar['durationSeconds'],abs_tol=0.05,rel_tol=0):raise ValueError('Invalid source WAV duration or PCM')
        clips.append((sidecar,text,data))
    return clips

def preflight(rid, directory):
    gen.check_context()
    prior=previous_names(os.environ.get('GH_TOKEN'))
    if RESERVATION+rid in prior:raise ValueError('ASR already reserved for this source run; do not retry')
    base=f'repos/{REPO}/actions/runs/{rid}'
    run=gh_json(base); jobs=gh_json(base+'/jobs?per_page=100')['jobs']; artifacts=gh_json(base+'/artifacts?per_page=100')['artifacts']
    reserve_name,clip_name=select_artifacts(run,jobs,artifacts,rid)
    directory=pathlib.Path(directory); directory.mkdir(exist_ok=False)
    for name,folder in ((reserve_name,'reservation'),(clip_name,'quarantine')):
        subprocess.run(['gh','run','download',rid,'--repo',REPO,'--name',name,'--dir',str(directory/folder)],check=True,capture_output=True,timeout=180)
    reservation=json.loads((directory/'reservation/free-audio-reservation.json').read_text())
    expected_name=f"smart-reader-free-reservation-{reservation['providerDay']}-{reservation['chapters'][0]}-{reservation['chapters'][-1]}-{rid}"
    if reserve_name!=expected_name:raise ValueError('Reservation name/content mismatch')
    clips=verify_bundle(directory/'quarantine',reservation,source_run_id=rid)
    (directory/'verification-reservation.json').write_text(json.dumps({'sourceRunId':rid,'chapters':[x[0]['chapterNumber'] for x in clips],'status':'reserved-not-proof-of-transcription'},indent=2))
    with open(os.environ['GITHUB_OUTPUT'],'a') as f:f.write(f'name={RESERVATION+rid}\n')
    print(f'Verified {len(clips)} quarantine recordings before ASR reservation.',flush=True)

def request_body(data):
    if len(data)>MAX_WAV:raise ValueError('Inline limit exceeded')
    return {'model':ASR,'store':False,'input':[{'type':'audio','mime_type':'audio/wav','data':base64.b64encode(data).decode('ascii')}],'generation_config':{'transcription_config':{'mode':{'type':'verbatim','timestamp_granularities':['word']}}},'stream':False}

def decode_response(response):
    if response.get('status')!='completed' or response.get('model',ASR)!=ASR:raise ValueError('Expected completed Transcribe 1 response')
    contents=[]
    for step in response.get('steps',[]):
        if step.get('type')=='model_output':contents.extend(step.get('content',[]))
    if not contents:contents=response.get('outputs',[])
    texts=[c['text'] for c in contents if c.get('type')=='text' and isinstance(c.get('text'),str) and c['text'].strip()]
    if not texts:raise ValueError('Empty transcript response; no retry')
    words=[]
    for c in contents:
        for a in c.get('annotations',[]):
            if a.get('type')=='word_info':
                words.append({k:a[k] for k in ('text','start_offset','end_offset','language_code') if k in a})
    if not words:raise ValueError('No word timestamp evidence; no retry')
    return '\n'.join(texts),words

def normalize(text):
    text=unicodedata.normalize('NFKC',text).casefold()
    return ''.join(c if unicodedata.category(c)[0] in 'LMN' else ' ' for c in text)

def alignment(expected,transcript,words,seconds):
    a=' '.join(normalize(expected).split()); b=' '.join(normalize(transcript).split())
    matcher=difflib.SequenceMatcher(None,a,b,autojunk=False)
    def offset(v):
        if not isinstance(v,str) or not re.fullmatch(r'\d+(\.\d+)?s',v):return None
        return float(v[:-1])
    ends=[t for w in words if (t:=offset(w.get('end_offset'))) is not None]
    starts=[t for w in words if (t:=offset(w.get('start_offset'))) is not None]
    if not starts or not ends or min(starts)<0 or max(ends)>seconds+1:raise ValueError('Invalid transcription timestamps')
    return {'normalizedCharacterSimilarity':round(matcher.ratio(),4),'expectedWords':len(a.split()),'recognizedWords':len(b.split()),'timestampedWords':len(words),'firstWordSeconds':min(starts),'lastWordSeconds':max(ends),'endGapSeconds':round(seconds-max(ends),3),'reviewRequired':True,'limitation':'ASR and script variation may lower literal similarity; human content/voice review mandatory.'}

def verify(rid,directory,output,key,provider=gen.call_provider):
    gen.check_context()
    if not key or not key.endswith('DOYQ'):raise ValueError('Dedicated approved free key unavailable or wrong identity')
    directory=pathlib.Path(directory);output=pathlib.Path(output);output.mkdir(exist_ok=False)
    reservation=json.loads((directory/'reservation/free-audio-reservation.json').read_text())
    pre=json.loads((directory/'verification-reservation.json').read_text())
    clips=verify_bundle(directory/'quarantine',reservation,source_run_id=rid)
    if pre.get('sourceRunId')!=rid or pre.get('chapters')!=[x[0]['chapterNumber'] for x in clips] or pre.get('status')!='reserved-not-proof-of-transcription':raise ValueError('ASR reservation mismatch')
    ledger=[]
    for i,(detail,text,data) in enumerate(clips):
        n=detail['chapterNumber']
        if i:time.sleep(21)
        row={'chapterNumber':n,'sourceRunId':rid,'fileSha256':detail['fileSha256'],'status':'reserved-uncertain'}
        ledger.append(row);(output/'verification-ledger.json').write_text(json.dumps(ledger,indent=2))
        response=provider(key,request_body(data))
        transcript,words=decode_response(response)
        stats=alignment(text,transcript,words,detail['durationSeconds'])
        report={**row,'chapterId':detail['chapterId'],'sourceSha256':detail['sourceSha256'],'narrationInputSha256':detail['narrationInputSha256'],'asrModel':ASR,'transcript':transcript,'timestamps':words,'alignment':stats,'status':'content-review-required','reviewed':False}
        (output/f'ch{n:02d}-transcript.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
        row['status']='transcribed-review-required';(output/'verification-ledger.json').write_text(json.dumps(ledger,indent=2))
        print(f'Chapter {n}: transcription evidence saved; human verification remains required.',flush=True)

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('mode',choices=['preflight','verify']);p.add_argument('--run',required=True);p.add_argument('--directory',type=pathlib.Path,required=True);p.add_argument('--output',type=pathlib.Path)
    args=p.parse_args()
    try:
        rid=run_id(args.run)
        if args.mode=='preflight':preflight(rid,args.directory)
        else:verify(rid,args.directory,args.output,os.environ.get('SMART_READER_GEMINI_FREE_KEY'))
    except Exception:
        print('Stopped safely: source run, artifact, reservation, content integrity or ASR validation failed. No retry; reconcile partial evidence.',flush=True)
        raise SystemExit(1)

