"""Offline synthetic regression for quarantine-only ASR; no service calls."""
import json,pathlib,tempfile,unittest,io,wave
from scripts.free_audio import generate_one as g
from scripts.free_audio import verify_transcript as v

class TranscriptQA(unittest.TestCase):
    def test_scope(self):
        self.assertEqual(v.run_id('verify:12345'),'12345')
        for value in ('4','verify:0','verify:123;false','verify:../'):
            with self.assertRaises(ValueError):v.run_id(value)
        r={'id':123,'head_branch':g.BRANCH.removeprefix('refs/heads/'),'event':'workflow_dispatch','path':'.github/workflows/audio.yml','run_attempt':1,'status':'completed','conclusion':'success','head_repository':{'full_name':v.REPO}}
        j=[{'name':'free_quarantine','conclusion':'success'}]
        a=[{'name':'smart-reader-free-reservation-2026-12-30-4-4-123','expired':False},{'name':'smart-reader-free-quarantine-123','expired':False,'size_in_bytes':100}]
        self.assertEqual(v.select_artifacts(r,j,a,'123'),tuple(x['name'] for x in a))
        for key,value in [('head_branch','main'),('event','schedule'),('run_attempt',2),('conclusion','failure'),('head_repository',{'full_name':'other/repo'})]:
            with self.assertRaises(ValueError):v.select_artifacts({**r,key:value},j,a,'123')
        with self.assertRaises(ValueError):v.select_artifacts(r,[{'name':'audio','conclusion':'success'}],a,'123')
    def test_request_and_alignment(self):
        raw=b'synthetic bytes'
        b=v.request_body(raw);self.assertEqual(b['model'],'gemini-transcribe-1');self.assertFalse(b['store']);self.assertEqual(b['input'][0]['mime_type'],'audio/wav')
        self.assertEqual(b['generation_config']['transcription_config']['mode']['type'],'verbatim')
        response={'status':'completed','steps':[{'type':'model_output','content':[{'type':'text','text':'नमस्ते AI','annotations':[{'type':'word_info','text':'नमस्ते','start_offset':'0.100s','end_offset':'1.500s'},{'type':'word_info','text':'AI','start_offset':'1.600s','end_offset':'2.200s'}]}]}]}
        t,w=v.decode_response(response); stats=v.alignment('नमस्ते AI',t,w,3)
        self.assertEqual(stats['normalizedCharacterSimilarity'],1);self.assertTrue(stats['reviewRequired'])
        with self.assertRaises(ValueError):v.decode_response({'status':'failed'})
        with self.assertRaises(ValueError):v.decode_response({'status':'completed','outputs':[{'type':'text','text':'x'}]})
        with self.assertRaises(ValueError):v.alignment('x','x',[{'start_offset':'0.1s','end_offset':'10s'}],3)
    def test_bundle_identity_and_file_validation(self):
        raw='HOOK: test\nQUICK QUIZ: Q\nANSWERS: hide\nMEMORY TRICK: remember'
        txt='HOOK: test\nQUICK QUIZ: Q\nMEMORY TRICK: remember'
        e={'chapterNumber':4,'chapterId':'12345678-1234-4abc-8abc-012345678904','title':'Synthetic','sourceSha256':g.sha(raw.encode()),'narrationInputSha256':g.sha(txt.encode()),'characters':len(txt),'answersExcluded':True,'status':'prepared-not-generated'}
        def fetch(t,p):
            if t=='books':return [{'id':g.BOOK}]
            if t=='chapters':return [{'id':e['chapterId'],'chapter_number':4,'title':e['title']}]
            return [{'page_number':1,'content':raw}]
        with tempfile.TemporaryDirectory() as td:
            root=pathlib.Path(td); q=root/'quarantine';q.mkdir()
            (root/'metadata.json').write_text(json.dumps({'bookId':g.BOOK,'model':g.MODEL,'voice':g.VOICE,'style':g.STYLE,'entries':[e]}))
            reservation={'providerDay':'2026-12-30','chapters':[4],'status':'reserved-not-proof-of-generation'}
            (q/'request-ledger.json').write_text(json.dumps([{'chapterNumber':4,'providerDay':'2026-12-30','status':'generated-quarantine','sourceSha256':e['sourceSha256']}]))
            b=io.BytesIO()
            with wave.open(b,'wb') as w:
                w.setparams((1,2,24000,0,'NONE','not compressed'));w.writeframes(b'\x01\x01'*24000*20)
            data=b.getvalue();(q/'ch04.wav').write_bytes(data)
            side={**e,'model':g.MODEL,'voice':g.VOICE,'style':g.STYLE,'fileSha256':g.sha(data),'durationSeconds':20,'reviewed':False,'status':'quarantine-awaiting-content-and-voice-review'}
            (q/'ch04.json').write_text(json.dumps(side))
            result=v.verify_bundle(q,reservation,fetch,root,[])
            self.assertEqual(result[0][1],txt);self.assertEqual(result[0][2],data)
            (q/'ch04.wav').write_bytes(data[:-1]+b'\x02')
            with self.assertRaises(ValueError):v.verify_bundle(q,reservation,fetch,root,[])
            (q/'ch04.wav').write_bytes(data)
            with self.assertRaises(ValueError):v.verify_bundle(q,reservation,fetch,root,[q/'ch04.wav'])
            with self.assertRaises(ValueError):v.verify_bundle(q,{**reservation,'chapters':[3]},fetch,root,[])
            (q/'secret.txt').write_text('synthetic')
            with self.assertRaises(ValueError):v.verify_bundle(q,reservation,fetch,root,[])
