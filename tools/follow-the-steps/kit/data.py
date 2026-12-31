import json
A="/home/claude/mikearnold864-hue.github.io/follow-the-steps-jesus-comes-test/";D=A.replace("comes","dies-and-lives")
r=lambda n:json.load(open(A+n));w=lambda n,o:json.dump(o,open(D+n,'w'),ensure_ascii=False,separators=(',',':'))
a,b=r('people.json'),r('people2.json');C={**a['chars'],**b['chars']};print(list(a['chars']),list(b['chars']))
first=['man','aaron','woman','boy','girl'];
a['chars']={k:C[k] for k in C if k in first};b['chars']={k:C[k] for k in C if k not in first};w('people.json',a);w('people2.json',b)
x={**r('animals.json'),**r('animals2.json')};w('animals.json',{k:x[k] for k in('palm0','palm1','donkey')});w('animals2.json',{k:x[k] for k in('sheep','ox')})
