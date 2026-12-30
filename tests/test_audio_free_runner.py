"""Offline only: synthetic data and provider, no live key/network."""
import base64, hashlib, io, json, pathlib, tempfile, unittest, wave
from unittest.mock import patch
from scripts.free_audio import generate_one as g
# reserve imports sibling module when executed as script. Import with package support.
from scripts.free_audio import reserve

def response(sound=256, seconds=20):
    b=io.BytesIO()
    with wave.open(b,'wb') as w:
        w.setparams((1,2,24000,0,'NONE','not compressed'))
        w.writeframes(int(sound).to_bytes(2,'little',signed=True)*seconds*24000)
    return {'status':'completed','model':g.MODEL,'steps':[{'type':'model_output','content':[{'type':'audio','mime_type':'audio/wav','data':base64.b64encode(b.getvalue()).decode()}]}]}

class FreeRunnerTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory(); self.addCleanup(self.temp.cleanup)
        self.tmp=pathlib.Path(self.temp.name)
        self.raw='HOOK: question\nQUICK QUIZ: 1. Example?\nANSWERS: hidden\nMEMORY TRICK: remember'
        self.text='HOOK: question\nQUICK QUIZ: 1. Example?\nMEMORY TRICK: remember'
        self.entries=[{'chapterNumber':n,'chapterId':f'12345678-1234-4abc-8abc-0123456789{n:02d}','title':'Test','sourceSha256':g.sha(self.raw.encode()),'narrationInputSha256':g.sha(self.text.encode()),'characters':len(self.text),'answersExcluded':True} for n in (4,5)]
        (self.tmp/'metadata.json').write_text(json.dumps({'bookId':g.BOOK,'model':g.MODEL,'voice':g.VOICE,'style':g.STYLE,'entries':self.entries}))
        self.calls=[]
    def fetch(self,t,p):
        self.calls.append((t,p))
        if t=='books':
            self.assertEqual(p['id'],'eq.'+g.BOOK);self.assertEqual(p['is_free'],'eq.true');self.assertEqual(p['is_published'],'eq.true')
            return [{'id':g.BOOK}]
        if t=='chapters':
            self.assertEqual(p['book_id'],'eq.'+g.BOOK);self.assertEqual(p['is_published'],'eq.true')
            e=next(e for e in self.entries if p['id']=='eq.'+e['chapterId'])
            return [{'id':e['chapterId'],'chapter_number':e['chapterNumber'],'title':e['title']}]
        self.assertEqual(t,'chapter_pages')
        self.assertIn(p['chapter_id'],['eq.'+e['chapterId'] for e in self.entries])
        return [{'page_number':1,'content':self.raw}]
    def test_exact_input(self):
        e,t=g.get_input(4,self.tmp,self.fetch)
        self.assertEqual(t,self.text);self.assertNotIn('hidden',t)
        self.assertEqual([t for t,p in self.calls],['books','chapters','chapter_pages'])
        self.assertEqual(g.request_body(t)['generation_config']['speech_config'][0]['voice'],'Kore')
        self.raw+=' changed'
        with self.assertRaisesRegex(ValueError,'source changed'):g.get_input(4,self.tmp,self.fetch)
    def test_protected_book_stops_before_chapter(self):
        calls=[]
        def wrong(t,p):calls.append(t);return []
        with self.assertRaises(ValueError):g.get_input(4,self.tmp,wrong)
        self.assertEqual(calls,['books'])
    def test_wav(self):
        self.assertEqual(g.decode_output(response())[1],20)
        for invalid in [response(0),response(seconds=1),{'status':'failed'},{'status':'completed','model':'wrong'}]:
            with self.assertRaises(ValueError):g.decode_output(invalid)
    def test_one_and_no_duplicate(self):
        calls=[]
        def provider(key,body):calls.append(body);return response()
        out=self.tmp/'out'
        self.assertEqual(g.generate(4,out,True,'fake',self.tmp,provider,self.fetch),20)
        with self.assertRaises(ValueError):g.generate(4,out,True,'fake',self.tmp,provider,self.fetch)
        with self.assertRaises(ValueError):g.generate(5,out,True,'fake',self.tmp,provider,self.fetch)
        self.assertEqual(len(calls),2); self.assertFalse((out/'ch05.wav').exists())
        self.assertFalse(json.loads((out/'ch04.json').read_text())['reviewed'])
    def test_ambiguous_stops(self):
        def fail(*args):raise RuntimeError('HTTP error')
        out=self.tmp/'out'
        with self.assertRaises(RuntimeError):g.generate(4,out,True,'fake',self.tmp,fail,self.fetch)
        with self.assertRaises(ValueError):g.generate(4,out,True,'fake',self.tmp,lambda *args:self.fail('No repeat'),self.fetch)
    def test_scope_and_daily_reservations(self):
        self.assertEqual(list(g.parse_range('5-12')),list(range(5,13)))
        for s in ('3','4-13','12-5','31','5;6',''):
            with self.assertRaises(ValueError):g.parse_range(s)
        record='smart-reader-free-reservation-2026-12-30-4-4-123'
        reserve.check_reservations([record],set(range(5,13)),'2026-12-30')
        with self.assertRaises(ValueError):reserve.check_reservations([record],{4},'2026-12-31')
        with self.assertRaises(ValueError):reserve.check_reservations([record],set(range(5,14)),'2026-12-30')
        reserve.check_reservations([record],set(range(5,14)),'2026-12-31')
    def test_manual_qa_context_only(self):
        good={'GITHUB_EVENT_NAME':'workflow_dispatch','GITHUB_REF':g.BRANCH,'GITHUB_RUN_ATTEMPT':'1','APPROVE_POTENTIAL_COST':'false'}
        with patch.dict('os.environ',good,clear=True):g.check_context()
        for key,value in [('GITHUB_EVENT_NAME','schedule'),('GITHUB_REF','refs/heads/main'),('GITHUB_RUN_ATTEMPT','2'),('APPROVE_POTENTIAL_COST','true')]:
            with patch.dict('os.environ',{**good,key:value},clear=True):
                with self.assertRaises(ValueError):g.check_context()
