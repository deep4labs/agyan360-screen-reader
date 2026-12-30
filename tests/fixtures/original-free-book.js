// Test-only immutable snapshots of the three existing PUBLIC free lessons.
// These verify the real chapter/source identity gate; they are not lesson imports,
// protected content, narration generation inputs, or additional app lessons.
const ORIGINAL_BOOK_ID = "cd8ea2ab-a7c1-4fb2-97a8-a19f70cdd2f1";
const ORIGINAL_CHAPTERS = [
  {
    "id": "5d1ea7bf-df8a-4bb0-9731-97035b559583",
    "chapter_number": 1,
    "title": "ChatGPT se activity ideas",
    "content": "Boring definition se shuru karne ke bajay, ek sawaal ya game se shuru karein.\n\nChatGPT se poochhein:\n\"Class 5 science ke liye photosynthesis par 10 minute ki group activity do. 40 students hain, extra saamaan nahi hai. Simple Hinglish.\"\n\nSmart city example: students sochein ki road ke kinare lage ped ko khana kahan se milta hai.\n\nClass se pehle facts textbook se check karein. Student ka naam ya personal data na daalein."
  },
  {
    "id": "56c9df87-519d-4873-960e-8ac3b942cca7",
    "chapter_number": 2,
    "title": "NotebookLM se quiz",
    "content": "NotebookLM aapke upload kiye sources se quiz aur flashcards bana sakta hai.\n\n1. Ek notebook banayein.\n2. Apne class notes upload karein.\n3. Quiz banayein aur difficulty chunein.\n\nHar sawaal aur answer khud check karein. Sirf wahi material upload karein jise use karne ki permission ho."
  },
  {
    "id": "7079aad9-1362-4592-9bef-c8d66e7b99bf",
    "chapter_number": 3,
    "title": "Canva se visual lesson",
    "content": "Canva mein ek topic par 5 slides banayein: sawaal, picture, explanation, activity, recap.\n\nCanva ke AI features se pehla draft ban sakta hai. Features aapke account aur plan par depend karte hain.\n\nEk slide, ek idea. Smart city example: water cycle samjhate waqt rainwater harvesting ki picture dikhayein."
  }
];
module.exports={ORIGINAL_BOOK_ID,ORIGINAL_CHAPTERS};
