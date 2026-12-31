# -*- coding: utf8 -*-
S='Storyteller';J='Jesus'
L={}
def a(k,w,t):L[k]=dict(who=w,t=t)
a('0-1',S,'Welcome back to Follow the Steps! Last time, we learned how Jesus came. Now, come and see what Jesus did, and what he taught!')
STOPS=[
dict(word='Disciples',ref='Matthew 4:19',tap=3,ask='Tap the net to see what is inside.',vt=['Come after me,','and I will make you','fishers for men.'],
 L=[(S,'Jesus was about thirty years old. He began to teach people about God, and to show them God’s love.'),
    (S,'One day, by the Sea of Galilee, he saw some fishermen. Peter had fished all night long, and he had caught nothing!'),
    (J,'Go out where it is deep, and let down your nets.'),
    (S,'Peter did just what Jesus said. And there were so many fish, the nets began to break!'),
    (J,'Don’t be afraid. From now on, you will catch people!'),
    (S,'He meant that they would bring people to God. So Peter, Andrew, James, and John left everything, and followed Jesus.'),
    (S,'Jesus chose twelve special helpers. We call them the disciples. Wherever he went, they followed him.')],
 move='Wave your hand. Come! Then march, march, march, and follow Jesus.',sum='Jesus called twelve helpers, and they followed him.'),
dict(word='Sermon on the Mount',ref='Matthew 7:24',tap=2,ask='Tap the birds that God takes care of.',vt=['Everyone therefore who hears these words of mine','and does them, I will liken him to a wise man','who built his house on the rock.'],
 L=[(S,'Big crowds came to Jesus. He made sick people well! And everyone wanted to hear him teach.'),
    (S,'So Jesus went up on a mountainside, and sat down. And he began to teach them.'),
    (J,'Look at the birds. They don’t plant, or store up food. But your Father in heaven feeds them.'),
    (J,'And see the flowers in the field! God dresses them so beautifully. He will take care of you, too.'),
    (S,'Jesus taught them how to pray. Our Father in heaven, may your name be kept holy.'),
    (S,'Then he told about two builders. A wise man built his house on the rock. The rain came down, and the wind blew. But his house stood firm!'),
    (S,'A foolish man built his house on the sand. And when the storm came, down it fell!'),
    (S,'Jesus said, listen to my words, and do them. Then you are like the wise man, who built on the rock.')],
 move='Put your hand behind your ear, and hear his words. Then stack your fists, one on top of the other, and build on the rock!',sum='Hear what Jesus says, and do it.'),
dict(word='Storm',ref='Mark 4:41',tap=4,ask='Tap Jesus to wake him up.',vt=['Who then is this,','that even the wind and the sea','obey him?'],
 L=[(S,'One evening, Jesus and his disciples got into a boat, to go across the sea.'),
    (S,'Jesus was so tired. He lay down on a cushion, and fell fast asleep.'),
    (S,'Then a big storm came! The wind blew hard. The waves crashed, and water splashed into the boat.'),
    ('Peter','Teacher, wake up! Don’t you care? We are going to sink!'),
    (S,'Jesus got up. And he spoke to the wind, and the sea.'),
    (J,'Peace! Be still!'),
    (S,'And the wind stopped. The water was calm, as smooth as glass.'),
    (S,'The disciples were amazed. Who is this? Even the wind and the sea do what he says!')],
 move='Make big waves with your arms. Then hold your hands out flat, and be still.',sum='Even the wind and the sea obey Jesus.'),
dict(word='5,000 Fed',ref='John 6:35',tap=4,ask='Tap the basket of bread.',vt=['I am the bread of life.','Whoever comes to me will not be hungry,','and whoever believes in me','will never be thirsty.'],
 L=[(S,'A huge crowd followed Jesus, far away from the towns. There were five thousand men, and women and children, too!'),
    (S,'It was getting late, and everyone was hungry. Where could they find enough food?'),
    ('Andrew','There is a boy here. He has five loaves of bread, and two fish. But what is that, for so many?'),
    (S,'Jesus took the little lunch. He looked up to heaven, and thanked God for it.'),
    (S,'Then he broke the bread, and his disciples passed it out. And there was more, and more, and more!'),
    (S,'Everyone ate, until they were full.'),
    (S,'And when they picked up what was left, there were twelve baskets full!')],
 move='Hold up five fingers, for the bread. Then two fingers, for the fish. Then pass it out to everyone!',sum='Jesus fed a huge crowd with one small lunch.',say='Five Thousand Fed'),
dict(word='Good Samaritan',ref='Matthew 22:39',tap=4,ask='Tap the man who stops to help.',vt=['You shall love your neighbor','as yourself.'],
 L=[(S,'A man asked Jesus, who is my neighbor? So Jesus told him this story.'),
    (S,'A man was walking down a long, rocky road. But robbers hurt him, and took everything he had.'),
    (S,'A priest came down the road. He saw the man. But he walked right by, on the other side.'),
    (S,'Then came another man, who worked at the temple. He walked right by, too.'),
    (S,'Then a man from Samaria came. His people and the Jewish people did not get along. But he stopped, and he cared!'),
    (S,'He put bandages on his cuts. He lifted him onto his own donkey, and took him to an inn.'),
    (S,'He even paid the innkeeper. Take good care of him, he said. If it costs more, I will pay you back.'),
    (S,'Then Jesus asked, who was the good neighbor? The one who was kind! And Jesus said, go, and do the same.')],
 move='Reach down your hand to help. Then wrap a bandage, round and round.',sum='A good neighbor stops to help.'),
dict(word='Lost Son',ref='Luke 15:24',tap=4,ask='Tap the father. He is watching the road.',vt=['For this, my son, was dead','and is alive again.','He was lost and is found.'],
 L=[(S,'Jesus told another story. A man had two sons. And the younger one said, give me my share of the money, now!'),
    (S,'He took it, and he went far away. He spent it all on foolish things, until nothing was left.'),
    (S,'He was so hungry! He got a job feeding pigs. And even the pigs’ food looked good to him.'),
    ('Son','I will go home to my father. I will tell him, I am sorry.'),
    (S,'But while he was still a long way off, his father saw him. And his father ran! He hugged him, and kissed him.'),
    ('Son','Father, I have sinned. I am not good enough to be called your son.'),
    ('Father','Quick, bring the best robe! Put a ring on his hand, and sandals on his feet. Let’s have a feast!'),
    (S,'God loves us like that father. He is so glad when we come home to him!')],
 move='Hold your hand over your eyes, and look far down the road. Then run, with your arms open wide!',sum='The father ran to hug his son.'),
dict(word='Children',ref='Mark 10:14',tap=4,ask='Tap the children, so they can come to Jesus.',vt=['Allow the little children to come to me!','Don’t forbid them, for God’s Kingdom','belongs to such as these.'],
 L=[(S,'One day, people brought their little children to see Jesus.'),
    (S,'But the disciples said, no, no! Don’t bother Jesus.'),
    (S,'When Jesus saw that, he was not happy with them.'),
    (J,'Let the little children come to me! Don’t stop them. God’s kingdom belongs to people like these.'),
    (S,'So the children ran to him!'),
    (S,'He took them in his arms. He put his hands on them, and he blessed them.'),
    (S,'Jesus loves every child. And that means, he loves you!')],
 move='Pat your hand down low, for the little ones. Then give yourself a great big hug. Jesus loves me!',sum='Jesus loves every child.'),
dict(word='Lazarus',ref='John 11:25',tap=4,ask='Tap the stone to roll it away.',vt=['I am the resurrection and the life.','He who believes in me','will still live, even if he dies.'],
 L=[(S,'Jesus had three good friends. Their names were Mary, Martha, and Lazarus.'),
    (S,'One day, Lazarus got very sick. His sisters sent for Jesus. But before Jesus came, Lazarus died.'),
    (S,'When Jesus got there, Lazarus had been in the tomb for four days. Everyone was crying. And Jesus cried, too.'),
    (J,'Take away the stone.'),
    (S,'So they rolled the stone away. Jesus looked up, and thanked God, his Father.'),
    (J,'Lazarus, come out!'),
    (S,'And Lazarus came out! He was alive!'),
    (S,'His sisters were so happy! And many people believed in Jesus.')],
 move='Cup your hands around your mouth, and call. Come out! Then throw your arms up high. He’s alive!',sum='Jesus called Lazarus back to life.')]
out=[]
for n,s in enumerate(STOPS,1):
    ids=[]
    a(f'{n}-0',S,s['ask'])
    for k,(w,t) in enumerate(s['L'],1):a(f'{n}-{k}',w,t);ids.append(f'{n}-{k}')
    sp=s.get('say',s['word'])
    a(f'{n}-v','Scripture',' '.join(s['vt']));a(f'{n}-m',S,f"{sp}! {s['move']}");a(f'{n}-s',S,sp+'!');a(f'{n}-b',S,f"{sp}. {s['sum']}")
    out.append(dict(word=s['word'],ref=s['ref'],story=ids,move=s['move'],sum=s['sum'],tap=s['tap'],ask=s['ask'],vt=s['vt'],verse=f'{n}-v',motion=f'{n}-m',say=f'{n}-s',back=f'{n}-b'))
KEEP=['9-1','9-2','9-3','9-5','9-6','9-7','9-8','9-10']
a('9-4',S,'You did it! You just told what Jesus did, and what he taught. He is a friend, a teacher, and the Son of God!')
a('9-9',S,'Talk about it together. What did Jesus do that only God can do? And how can you be a good neighbor?')

for k,t in enumerate(['Our Father, who art in heaven, hallowed be thy name.', 'Thy kingdom come, thy will be done, on earth as it is in heaven.', 'Give us this day our daily bread.', 'And forgive us our trespasses, as we forgive those who trespass against us.', 'And lead us not into temptation, but deliver us from evil.', 'For thine is the kingdom, and the power, and the glory, forever. Amen.'],1):a(f'p-{k}',J,t)
