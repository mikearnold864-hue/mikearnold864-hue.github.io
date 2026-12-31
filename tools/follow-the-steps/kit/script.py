# -*- coding: utf8 -*-
S='Storyteller';J='Jesus'
L={}
def a(k,w,t):L[k]=dict(who=w,t=t)
a('0-1',S,'Welcome back to Follow the Steps! Last time, we saw what Jesus did, and what he taught. Today is a very special story. It has a sad part, and then the happiest part of all!')
STOPS=[
dict(word='Palm Branches',ref='Matthew 21:9',tap=3,ask='Tap the palm branches to wave them.',vt=['Hosanna to the son of David!','Blessed is he who comes in the name of the Lord!','Hosanna in the highest!'],
 L=[(S,'It was almost time for Passover, the biggest feast of the year. Jesus and his friends were walking to Jerusalem.'),
    (J,'Go into the village. You will find a young donkey tied there. Bring it to me.'),
    (S,'They found the donkey, just as Jesus said! They put their coats on its back, and Jesus sat on it.'),
    (S,'People spread their coats on the road. They waved palm branches, up high!'),
    (S,'Hosanna! they shouted. Hosanna means, save us! Here comes the King!'),
    (S,'A king could ride a big war horse. But Jesus rode a little donkey. He is a gentle King.'),
    (S,'The children sang in the temple. Some leaders were angry. But Jesus was glad to hear them sing.')],
 move='Wave your palm branches, side to side! Then throw your hands up high. Hosanna!',sum='The people waved palm branches, and welcomed Jesus as King.'),
dict(word='Last Supper',ref='Luke 22:19',tap=3,ask='Tap the bread.',vt=['This is my body which is given for you.','Do this in memory of me.'],
 L=[(S,'That week, Jesus ate the Passover supper with his twelve friends, in a big room upstairs.'),
    (S,'Jesus took a towel, and he washed their feet! That was a servant’s job.'),
    (J,'I have washed your feet. Now you do the same, and serve one another.'),
    (S,'Then Jesus took bread. He thanked God, he broke it, and he gave it to them.'),
    (J,'This is my body, given for you. Do this, and remember me.'),
    (S,'Then he shared the cup. He said his blood would be poured out for many people, so their sins could be forgiven.'),
    (S,'But Judas went out into the night. He was going to help the men who wanted to catch Jesus.'),
    (J,'Love one another, just as I have loved you.')],
 move='Hold the bread, and break it in two. Then lift up the cup. Remember Jesus!',sum='Jesus shared the bread and the cup, so we would remember him.'),
dict(word='Garden',ref='Luke 22:42',tap=3,ask='Tap the big rock, where Jesus will pray.',vt=['Father, if you are willing,','remove this cup from me.','Nevertheless, not my will,','but yours, be done.'],
 L=[(S,'After supper, they walked to a garden full of olive trees. It was called Gethsemane.'),
    (S,'Jesus knew that something very hard was coming. He was so sad.'),
    (J,'Stay here, and keep watch with me.'),
    (S,'Jesus went a little farther. He knelt down, and he prayed.'),
    (J,'Father, if you are willing, take this away from me. But do what you want, not what I want.'),
    (S,'Three times Jesus prayed. And three times, he found his friends fast asleep!'),
    (S,'Then Judas came, with soldiers and torches. Jesus did not run, and he did not fight.'),
    (S,'His friends were afraid, and they ran away.')],
 move='Fold your hands, and bow your head. Then open your hands up to God. Your will be done!',sum='Jesus prayed, and said yes to God.'),
dict(word='Trial',ref='Luke 23:4',tap=2,ask='Tap the rooster.',vt=['I find no basis for a charge','against this man.'],
 L=[(S,'The soldiers took Jesus to the leaders. Some of them did not believe that he was God’s Son.'),
    (S,'Peter waited outside, by a fire. Three times people asked him, do you know Jesus? And three times he said, no! I don’t know him!'),
    (S,'Then a rooster crowed. Peter remembered what Jesus had told him, and he cried.'),
    (S,'In the morning, they took Jesus to Pilate, the Roman governor. Pilate asked him many questions.'),
    ('Pilate','I find nothing wrong with this man.'),
    (S,'But a crowd shouted louder and louder. Send him to the cross!'),
    (S,'So Pilate washed his hands, and he let them have their way. Jesus had done nothing wrong. But he did not fight back.')],
 move='Hold your wrists together, like Jesus. Then shake your finger, no! He did nothing wrong!',sum='Jesus did nothing wrong, but they sent him to the cross.'),
dict(word='Cross',ref='John 3:16',tap=1,ask='Tap Simon, so he can help carry the cross.',vt=['For God so loved the world,','that he gave his only born Son,','that whoever believes in him should not perish,','but have eternal life.'],
 L=[(S,'The soldiers led Jesus out of the city. He carried a heavy wooden cross.'),
    (S,'A man named Simon was passing by. The soldiers made him carry the cross for Jesus.'),
    (S,'On a hill, they put Jesus on the cross. Two other men were there too, one on each side.'),
    (J,'Father, forgive them. They don’t know what they are doing.'),
    (S,'Mary, his mother, was there, and his friend John. Jesus asked John to take care of her.'),
    (S,'At noon, the sky turned dark. Then Jesus said, it is finished! And he died.'),
    (S,'It was the saddest day. But it was God’s plan to save us. Jesus died for our sins, because he loves us.')],
 move='Stretch your arms out wide, like the cross. Then put your hands on your heart. He loves me!',sum='Jesus died on the cross, because he loves us.'),
dict(word='Empty Tomb',ref='Matthew 28:6',tap=3,ask='Tap the stone, and see what happens!',vt=['He is not here, for he has risen,','just like he said.','Come, see the place','where the Lord was lying.'],
 L=[(S,'A kind man named Joseph laid Jesus in a new tomb. They rolled a big stone across the door.'),
    (S,'All the next day it was quiet. Soldiers guarded the tomb. Jesus’ friends were so sad.'),
    (S,'Then, very early on Sunday morning, the ground began to shake!'),
    (S,'An angel rolled the stone away, and he sat on it! He was as bright as lightning.'),
    (S,'Some women came to the tomb. It was open!'),
    ('Angel','Don’t be afraid! Jesus is not here. He is alive! Come and see.'),
    (S,'They looked inside. The cloths were there, but the tomb was empty!'),
    (S,'They ran to tell the others. He’s alive! He’s alive!')],
 move='Push the big stone away! Then hold out your empty hands. He is not here. He is risen!',sum='The tomb was empty. Jesus is alive!'),
dict(word='Jesus Appears',ref='John 20:29',tap=1,ask='Tap the man in the garden. Who is he?',vt=['Because you have seen me, you have believed.','Blessed are those who have not seen','and have believed.'],
 L=[(S,'Mary Magdalene stood by the tomb, crying. She saw a man, and she thought he was the gardener.'),
    (J,'Mary!'),
    (S,'She knew that voice. It was Jesus! She ran to tell his friends, I have seen the Lord!'),
    (S,'That night, his friends were in a room with the doors locked. And all at once, Jesus was there!'),
    (J,'Peace be with you!'),
    (S,'He showed them his hands and his side. He even ate some fish! He was really alive.'),
    (S,'But Thomas was not there. He said, I won’t believe it, until I see him.'),
    ('Thomas','My Lord, and my God!')],
 move='Touch one hand, and then the other. Then point to your eyes. We saw him!',sum='Jesus’ friends saw him. He is alive!'),
dict(word='Ascension',ref='Matthew 28:20',tap=4,ask='Tap Jesus, and look up!',vt=['Behold, I am with you always,','even to the end of the age.'],
 L=[(S,'For forty days, Jesus was with his friends. He taught them about God’s kingdom.'),
    (S,'One morning, he made them breakfast by the sea. He forgave Peter, and he said, follow me.'),
    (S,'Then Jesus led his friends up a hill near Jerusalem.'),
    (J,'Go, and tell everyone, everywhere! I am with you always.'),
    (S,'Then Jesus was lifted up, up, into the sky! And a cloud hid him from their eyes.'),
    ('Angel','Why do you stand looking up? Jesus will come back, the same way you saw him go.'),
    (S,'So they went back to Jerusalem, full of joy. Soon, they would tell the whole world!')],
 move='Lift your hands up, up, and look to the sky. Then point all around. Go and tell!',sum='Jesus went up to heaven, and he is with us always.')]
# A week passes before Thomas answers: a line of its own in the same stop
STOPS[6]['L'].insert(7,(S,'A week later, Jesus came again. Thomas saw him, and this is what he said.'))
out=[]
for n,s in enumerate(STOPS,1):
    ids=[]
    a(f'{n}-0',S,s['ask'])
    for k,(w,t) in enumerate(s['L'],1):a(f'{n}-{k}',w,t);ids.append(f'{n}-{k}')
    sp=s.get('say',s['word'])
    a(f'{n}-v','Scripture',' '.join(s['vt']));a(f'{n}-m',S,f"{sp}! {s['move']}");a(f'{n}-s',S,sp+'!');a(f'{n}-b',S,f"{sp}. {s['sum']}")
    out.append(dict(word=s['word'],ref=s['ref'],story=ids,move=s['move'],sum=s['sum'],tap=s['tap'],ask=s['ask'],vt=s['vt'],verse=f'{n}-v',motion=f'{n}-m',say=f'{n}-s',back=f'{n}-b'))
KEEP=['9-1','9-2','9-3','9-5','9-6','9-7','9-8','9-10']
a('9-4',S,'You did it! You just told the greatest story of all. Jesus died for us, and he is alive!')
a('9-9',S,'Talk about it together. Why did Jesus die on the cross? And who could you tell, that Jesus is alive?')
