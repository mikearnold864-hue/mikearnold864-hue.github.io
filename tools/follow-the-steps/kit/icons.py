from PIL import Image
D='/home/claude/mikearnold864-hue.github.io/follow-the-steps-the-letters-and-revelation-test/'
for f in('first','first-wide'):Image.open(f'/tmp/w/{f}.png').convert('RGB').save(D+f+'.jpg',quality=80,progressive=False)
i=Image.open('/tmp/w/icon.png').convert('RGB')
for n in(180,192,512):i.resize((n,n),Image.LANCZOS).save(D+f'icon-{n}.png',optimize=True)
i.resize((192,192),Image.LANCZOS).save(D+'../the-letters-and-revelation.png',optimize=True)
