# -*- coding: utf8 -*-
S='Storyteller';J='Jesus'
L={}
def a(k,w,t):L[k]=dict(who=w,t=t)
a('0-1',S,'Welcome back to Follow the Steps! Last time, Jesus told his friends, go, and tell everyone! And then he went up to heaven. Today, let’s see what they did next!')
STOPS=[
dict(word='Pentecost',ref='Acts 1:8',tap=1,ask='Tap the window. Can you hear something?',vt=['You will receive power','when the Holy Spirit has come upon you.','You will be witnesses to me.'],
 L=[(S,'Jesus’ friends were all together in a house in Jerusalem. They were praying, and waiting for the gift that Jesus had promised.'),
    (S,'Suddenly, there was a sound from heaven, like a mighty rushing wind! It filled the whole house!'),
    (S,'Something like little flames of fire came and rested on each one of them. But nobody was burned! God’s Holy Spirit had come.'),
    (S,'They began to speak in languages they had never learned! People from many lands heard about God, each in their very own language.'),
    (S,'Then Peter stood up, and he told the big crowd about Jesus.'),
    ('Peter','Jesus died, and God raised him up! Turn back to God, and be baptized, every one of you!'),
    (S,'That day, about three thousand people believed! And that is how the church began.')],
 move='Wave your arms, like a mighty wind. Then wiggle your fingers over your head, like little flames!',sum='The Holy Spirit came, and the church began.'),
dict(word='Lame Man Walks',ref='Acts 3:6',tap=4,ask='Tap the man’s hand, and help Peter lift him up!',vt=['In the name of Jesus Christ of Nazareth,','get up and walk!'],
 L=[(S,'Every day, a man sat by the gate of the temple. He had never walked, not once in his life.'),
    (S,'Peter and John were going in to pray. The man held out his hand, and he asked them for money.'),
    ('Peter','Look at us! I have no silver or gold. But what I have, I give to you.'),
    ('Peter','In the name of Jesus Christ, get up, and walk!'),
    (S,'Peter took his hand, and lifted him up. Right away, his feet and his ankles were strong!'),
    (S,'He stood! He walked! He jumped! He went into the temple with them, jumping, and praising God.'),
    (S,'Everyone was amazed. Peter told them, it was Jesus who made him strong.')],
 move='Reach down, and help your friend up. Then throw your hands up high, and praise God!',sum='In the name of Jesus, a man got up and walked.'),
dict(word='Sharing',ref='Acts 2:44',tap=2,ask='Tap the basket of bread, so they can share it.',vt=['All who believed were together,','and had all things in common.'],
 L=[(S,'The believers met together every day. They listened to Peter and the others teach about Jesus. They prayed, and they praised God.'),
    (S,'They ate together in their homes, with glad hearts.'),
    (S,'They shared everything they had! Nobody said, this is mine!'),
    (S,'Some people even sold a field, or a house, and gave the money to help.'),
    (S,'One man who did that was called Barnabas. His name means, one who encourages!'),
    (S,'So everyone had what they needed. And every day, God brought more people into his family.')],
 move='Hold out your hands, and share. Then open your arms wide, and hug everyone in!',sum='They shared everything, like one big family.'),
dict(word='Stephen',ref='Acts 7:56',tap=3,ask='Tap the sky. What does Stephen see?',vt=['Behold, I see the heavens opened,','and the Son of Man','standing at the right hand of God!'],
 L=[(S,'Stephen helped to share the food, so nobody was left out. He was full of faith, and he told everyone about Jesus.'),
    (S,'Some men did not like it. They told lies about Stephen, and they took him to the leaders. But his face looked like the face of an angel.'),
    (S,'Stephen told them the story of God’s people, all the way to Jesus. But they did not want to listen. They were very angry.'),
    (S,'Stephen looked up. He saw the heavens open! And he saw Jesus, standing at God’s right hand!'),
    (S,'The angry men took Stephen out of the city. A young man named Saul was there. He watched their coats.'),
    ('Stephen','Lord Jesus, receive my spirit! Lord, forgive them.'),
    (S,'That day, Stephen died, because he would not stop telling about Jesus. His friends were very sad. But Stephen was with Jesus.')],
 move='Look up, and point to heaven. I see Jesus! Then fold your hands, and pray. Lord, forgive them.',sum='Stephen saw Jesus in heaven, and he forgave.'),
dict(word='Philip',ref='Acts 8:35',tap=3,ask='Tap Philip, and help him run!',vt=['Philip opened his mouth,','and beginning from this Scripture,','preached to him about Jesus.'],
 L=[(S,'Many believers had to leave Jerusalem. But everywhere they went, they told the good news!'),
    (S,'An angel told Philip, go to the road in the desert. So he got up, and he went.'),
    (S,'A man from Ethiopia was riding home in his chariot. He took care of all the queen’s treasure. And he was reading from the book of Isaiah.'),
    (S,'God’s Spirit told Philip, go to that chariot. So Philip ran!'),
    ('Philip','Do you understand what you are reading?'),
    ('Ethiopian','How can I, unless someone explains it to me?'),
    (S,'Philip climbed up, and sat beside him. The book told about someone who was quiet, like a lamb. Philip told him, that is Jesus!'),
    ('Ethiopian','Look! Here is water! Why shouldn’t I be baptized?'),
    (S,'They both went down into the water, and Philip baptized him. Then the man went on his way, full of joy!')],
 move='Open the scroll, and read it. Then go down into the water, and come up full of joy!',sum='Philip told a traveler the good news about Jesus.'),
dict(word='Saul',ref='2 Corinthians 5:17',tap=6,ask='Tap Ananias, so he can go and help Saul.',vt=['If anyone is in Christ, he is a new creation.','The old things have passed away.','Behold, all things have become new.'],
 L=[(S,'Saul did not believe in Jesus. He was angry at everyone who did, and he put them in prison.'),
    (S,'He was on his way to Damascus, to catch some more. Suddenly, a bright light from heaven flashed all around him! He fell to the ground.'),
    (J,'Saul! Saul! Why are you hurting me?'),
    (S,'Saul said, who are you, Lord?'),
    (J,'I am Jesus. Now get up, and go into the city.'),
    (S,'Saul got up, but he could not see! His friends led him by the hand. For three days, he waited, and he prayed.'),
    (S,'Jesus sent a man named Ananias to help. Ananias was afraid of Saul. But he went, and he put his hands on him.'),
    ('Ananias','Brother Saul, Jesus sent me, so that you can see again.'),
    (S,'Something like fish scales fell from his eyes. He could see! He was baptized, and he began to tell everyone, Jesus is God’s Son!'),
    (S,'Later, people called him Paul. And he told the whole world about Jesus.')],
 move='Cover your eyes with your hands. Then open them wide. I can see!',sum='Saul met Jesus, and Jesus made him new.'),
dict(word='Cornelius',ref='Acts 10:34–35',tap=2,ask='Tap the big sheet. What is inside?',vt=['Truly I perceive that God doesn’t show favoritism;','but in every nation he who fears him','and works righteousness is acceptable to him.'],
 L=[(S,'Cornelius was a captain in the Roman army. He was not Jewish, but he prayed to God. An angel told him, send for a man named Peter.'),
    (S,'The next day, Peter was praying up on a roof. And he saw something like a big sheet, coming down from the sky!'),
    (S,'It was full of all kinds of animals. Peter’s people had a rule. They did not eat animals like these.'),
    ('God','What God has made clean, you must not call unclean.'),
    (S,'Three times he heard it. Then there was a knock at the gate. Cornelius had sent for him! So Peter went to his house. It was full of people.'),
    ('Peter','Now I understand! God does not have favorites. Jesus is Lord of all!'),
    (S,'While Peter was still talking, the Holy Spirit came to all of them, too! They were baptized. Now they were all one family.')],
 move='Hold the corners of the big sheet, and bring it down. Then wave everyone in. Come! Jesus is for everyone!',sum='The good news about Jesus is for everyone.'),
dict(word='Peter Freed',ref='Acts 12:5',tap=4,ask='Tap the chains, and see what happens!',vt=['Peter therefore was kept in the prison,','but constant prayer was made','by the assembly to God for him.'],
 L=[(S,'King Herod did not like the church. He put Peter in prison, with chains on his hands, and soldiers all around.'),
    (S,'But in a house in the city, his friends were praying, and praying for him.'),
    (S,'That night, Peter was fast asleep. Suddenly, an angel stood there, and light filled the room!'),
    ('Angel','Quick, get up! Put on your shoes, and follow me.'),
    (S,'And the chains fell right off his hands! They walked past the guards. The big iron gate opened, all by itself!'),
    (S,'Peter went to his friends’ house, and he knocked. A girl named Rhoda knew his voice. She was so happy, she ran to tell the others, and forgot to open the door!'),
    (S,'Peter kept on knocking. They opened the door, and there he was! God had answered their prayers.'),
    (S,'And the good news about Jesus kept growing, and growing, all around the world!')],
 move='Hold out your hands, with the chains on. Then pull them apart! Peter is free!',sum='The church prayed, and God set Peter free.')]
out=[]
for n,s in enumerate(STOPS,1):
    ids=[]
    a(f'{n}-0',S,s['ask'])
    for k,(w,t) in enumerate(s['L'],1):a(f'{n}-{k}',w,t);ids.append(f'{n}-{k}')
    sp=s.get('say',s['word'])
    a(f'{n}-v','Scripture',' '.join(s['vt']));a(f'{n}-m',S,f"{sp}! {s['move']}");a(f'{n}-s',S,sp+'!');a(f'{n}-b',S,f"{sp}. {s['sum']}")
    out.append(dict(word=s['word'],ref=s['ref'],story=ids,move=s['move'],sum=s['sum'],tap=s['tap'],ask=s['ask'],vt=s['vt'],verse=f'{n}-v',motion=f'{n}-m',say=f'{n}-s',back=f'{n}-b'))
KEEP=['9-1','9-2','9-3','9-5','9-6','9-7','9-8','9-10']
a('9-4',S,'You did it! You just told how the church began. And the good news is still going, all around the world, even to you!')
a('9-9',S,'Talk about it together. How did Jesus’ friends help each other? And who could you tell the good news to?')
