"""Records every spoken line of the game into v/<key>.mp3 with a neural Hebrew voice.

Run: pip install edge-tts, then python make_voice.py. Existing files are kept;
delete a file to record it again. Keys must match speak() in index.html.
"""
import asyncio, os, edge_tts

N = ['אפס','אחת','שתיים','שלוש','ארבע','חמש','שש','שבע','שמונה','תשע','עשר']
NAMES = ['עופרי', 'ניר']  # spelled the way they sound
L = {}
for s in range(5, 11):
    for a in range(1, s):
        L[f'add-{a}-{s-a}'] = f'כמה זה {N[a]} ועוד {N[s-a]}?'
        L[f'sub-{s}-{a}'] = f'כמה זה {N[s]} פחות {N[a]}?'
for a in range(1, 5):
    L[f'add-{a}-1'] = f'כמה זה {N[a]} ועוד {N[1]}?'
for s in range(4, 11):
    for a in range(1, s):
        L[f'miss-{a}-{s-a}'] = f'{N[a]} ועוד כמה, זה {N[s]}?'
for n in range(1, 10):
    L[f'trace-{n}'] = f'ציירי את המספר {N[n]}.'
for n in range(1, 11):
    L[f'num-{n}'] = N[n] + '!'
L['count'] = 'כמה ברווזים יש פה?'
L['more'] = 'ממי יש יותר? צהובים, או ורודים?'
L['hint'] = 'כמעט! ספרי את הברווזים, ונסי שוב.'
L['hint-pink'] = 'כמעט! ספרי את הברווזים הורודים.'
L['win'] = 'יש! סיימתן סיבוב שלם! איזה צוות אלוף! ואמא ברווזה קיבלה כובע חדש!'
for i, n in enumerate(NAMES):
    L[f'turn-{i}-0'] = f'עכשיו, התור של {n}!'
    L[f'turn-{i}-1'] = f'{n}, תורך! בואי!'
    for j, t in enumerate(['כל הכבוד, {}!', 'וואו, {}! איזו אלופה!', 'יש! הצלחת, {}!', 'מדהים, {}! את תותחית!', 'בול! נכון מאוד, {}!', 'איזה יופי, {}! אני גאה בך!']):
        L[f'yes-{i}-{j}'] = t.format(n)

async def main():
    os.makedirs('v', exist_ok=True)
    gate = asyncio.Semaphore(6)
    async def one(k, t):
        p = f'v/{k}.mp3'
        if os.path.exists(p) and os.path.getsize(p) > 1000: return
        async with gate:
            for _ in range(3):
                try:
                    await edge_tts.Communicate(t, 'he-IL-HilaNeural', rate='-4%', pitch='+12Hz').save(p); return
                except Exception as e: err = e; await asyncio.sleep(1)
            print('failed', k, err)
    await asyncio.gather(*(one(k, t) for k, t in L.items()))
    print(len(L), 'lines,', len(os.listdir('v')), 'files')
asyncio.run(main())
