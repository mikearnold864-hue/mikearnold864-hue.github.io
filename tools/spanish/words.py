"""Every Spanish word in Ark Away. Latin American Spanish, speaking to a child as "tú", with praise worded to fit a boy or a girl.
Verses: Reina-Valera 1909 (public domain), in today's spelling, shortened where the English is, with "el SEÑOR" where it prints Jehová (or JAH)."""
# key: (the, the plural, "the other", welcome)
AN=dict(dog=('el perro','perros','el otro perro','Bienvenidos'),cat=('el gato','gatos','el otro gato','Bienvenidos'),cow=('la vaca','vacas','la otra vaca','Bienvenidas'),sheep=('la oveja','ovejas','la otra oveja','Bienvenidas'),pig=('el cerdo','cerdos','el otro cerdo','Bienvenidos'),frog=('la rana','ranas','la otra rana','Bienvenidas'),rooster=('el gallo','gallos','el otro gallo','Bienvenidos'),crow=('el cuervo','cuervos','el otro cuervo','Bienvenidos'),lion=('el león','leones','el otro león','Bienvenidos'),elephant=('el elefante','elefantes','el otro elefante','Bienvenidos'),giraffe=('la jirafa','jirafas','la otra jirafa','Bienvenidas'),zebra=('la cebra','cebras','la otra cebra','Bienvenidas'),bear=('el oso','osos','el otro oso','Bienvenidos'))
S=lambda s:[x.strip() for x in s.strip().split('\n')]
def sec(p,s):return {f'{p}{i+1}':t for i,t in enumerate(S(s))}
L={}
L|=sec('A','''¡Qué bien escuchas!
¡Los oíste!
¡Qué buenos oídos tienes!
¡Sí! ¡Encontraste a los dos!
¡Viva! ¡Así es!
¡Escuchaste súper bien!
¡Tus oídos son increíbles!
¡Escuchaste muy bien!
¡Ese es el sonido! ¡Muy bien!
¡Ese sí lo sabías!
¡Escuchas como Noé!
¡Con cuánta atención escuchas!
¡Tus oídos lo lograron!
¡Lo lograste! ¡Muy bien!
¡Guau! ¡Lo oíste bien!
¡Dios te dio muy buenos oídos!''')
L|=sec('B','''¡Encontraste a su pareja!
¡De dos en dos! ¡Bien hecho!
¡Qué gran ayuda!
¡Sí! ¡Van juntos!
¡Viva! ¡Lo lograste!
¡Una pareja perfecta!
¡Formaste una pareja!
¡Noé está muy feliz de que estés aquí!
¡Qué buena vista tienes!
¡Se encontraron!
¡Miraste con mucho cuidado!
¡Ayudas como Noé!
¡Ahora están juntos!
¡Guau! ¡Qué buena pareja!
¡Dios ama a quien ayuda con cariño!
¡Muy bien!''')
L|=sec('C','''¡Seguiste intentando! ¡Viva!
¡No te rendiste!
¡Seguiste hasta el final!
¡Lo intentaste otra vez y lo lograste!
¡Intentarlo otra vez funcionó!
¡Qué paciencia! ¡Bien hecho!
¡Miraste otra vez y lo encontraste!
¡Qué bien! ¡Seguiste adelante!''')
L|=sec('D','''¡Vas muy bien!
¡Otro más! ¡Fantástico!
¡Uno tras otro! ¡Guau!
¡Nada te detiene!
¡Lo estás haciendo muy bien!
¡Mira qué bien vas!''')
L|=sec('E','''¡Buen intento!
Inténtalo otra vez.
Sigamos buscando.
¡Tú puedes!
Probemos con otro.
¡Todavía no! Inténtalo otra vez.
¡Bien intentado!
¡Casi, casi!
No pasa nada, ¡inténtalo otra vez!
Ese está esperando a otro amigo.''')
L|=sec('F','''¡Busca al que está saltando!
¿Ves quién está saltando?
Aquí tienes una ayudita. ¿Quién está saltando?
¡Sigue! ¡Fíjate quién salta!
Busquemos juntos quién salta.''')
L|=sec('G','''¡Sí! Ahora encuentra su pareja.
¡Así es! ¿Dónde está su pareja?
¡Lo oíste! ¿Puedes encontrar uno más?
¡Buenos oídos! Ahora encuentra su pareja.
¡Ahí hay uno! ¿Puedes encontrar dos?''')
L|=sec('H','''¡Estoy buscando a mi pareja!
¿Dónde está mi pareja?
¿Puedes encontrar a mi pareja?
¡Ayúdame a encontrar a mi pareja, por favor!''')
L|=sec('I','''¿Quién llama?
¡Escucha! ¿Quién es?
¿Qué animal es ese?
¿A quién oyes?
¿Quién hizo ese sonido?''')
K=[tuple(x.split('|')) for x in S('''Noé escuchó a Dios e hizo lo que Dios le pidió.|¿A quién puedes escuchar hoy?
Dios hizo tus oídos y tus ojos.|¿Cuál es tu sonido favorito?
Dios se alegra cuando primero escuchamos.|¿A quién le gustaría que lo escucharas?
Samuel era solo un niño cuando escuchó a Dios.|¿Puedes quedarte quieto y escuchar, como Samuel?
Escuchar la palabra de Dios nos ayuda a saber qué hacer.|¿Qué aprendiste hoy?
Dios cuidó a todos los animales, de dos en dos.|¿A quién puedes ayudar a cuidar hoy?
Dios nos da amigos y familia para que nos ayudemos unos a otros.|¿Con quién te gusta hacer cosas?
Dios quiere que seamos buenos con todos.|¿Qué cosa buena puedes hacer hoy por alguien?
Un buen amigo está contigo en los días felices y en los días tristes.|¿Quién es un buen amigo para ti?
Dios se alegra cuando cuidamos bien a los animales.|¿Cómo puedes tratar con cariño a un animal?
El arcoíris nos ayuda a recordar que Dios cumple sus promesas.|¿Qué promesa puedes cumplir hoy?
Dios nunca se olvidó de Noé, y nunca se olvida de ti.|¿Por quién puedes orar hoy?
Cuando dejó de llover, Noé le dio gracias a Dios.|¿Por qué quieres dar gracias hoy?
Cuando Dios hace una promesa, siempre la cumple.|¿Qué colores ves en el arcoíris?''')]
L|={f'K{i+1}':' '.join(k) for i,k in enumerate(K)}
L['K15']='Recuerda la promesa de Dios cada vez que veas un arcoíris. ¡Y así termina la historia!'
L|=sec('P','''Pueblo suyo somos, y ovejas de su prado.
Porque mía es toda bestia del bosque, y los millares de animales en los collados.
Él da a la bestia su mantenimiento, y a los hijos de los cuervos que claman.
Junto a aquellos habitarán las aves de los cielos; entre las ramas dan voces.
Bueno es el SEÑOR para con todos, y sus misericordias sobre todas sus obras.
Y vio Dios todo lo que había hecho, y he aquí que era bueno en gran manera.
¡Cuán muchas son tus obras, oh SEÑOR!
E hizo Dios animales de la tierra según su género.
El justo está confiado como un leoncillo.
Hiciste todas ellas con sabiduría.
La tierra está llena de tus beneficios.
Todo lo que respira alabe al SEÑOR.
Los ojos de todos esperan en ti, y tú les das su comida en su tiempo.''')
L|=sec('Q','''E hízolo así Noé; hizo conforme a todo lo que Dios le mandó.
El oído que oye, y el ojo que ve, ambas cosas ha igualmente hecho el SEÑOR.
Todo hombre sea pronto para oír, tardío para hablar, tardío para airarse.
Habla, que tu siervo oye.
Bienaventurados los que oyen la palabra de Dios, y la guardan.
Y vinieron a Noé al arca, de dos en dos de toda carne en que había espíritu de vida.
Mejores son dos que uno; porque tienen mejor paga de su trabajo.
Sed los unos con los otros benignos.
En todo tiempo ama el amigo.
El justo atiende a la vida de su bestia.
Mi arco pondré en las nubes, el cual será por señal de convenio entre mí y la tierra.
Y acordóse Dios de Noé, y de todos los animales, y de todas las bestias que estaban con él en el arca.
Alabad al SEÑOR, porque es bueno.
Fiel es el que prometió.''')
L|=sec('R','''Noé halló gracia en los ojos del SEÑOR.
Hazte un arca de madera de gofer.
E hizo Noé conforme a todo lo que le mandó el SEÑOR.
Y hubo lluvia sobre la tierra cuarenta días y cuarenta noches.
Las aguas crecieron, y alzaron el arca, y se elevó sobre la tierra.
Abres tu mano, hártanse de bien.
Y la paloma volvió a él a la hora de la tarde; y he aquí que traía una hoja de oliva tomada en su pico.
Entonces salió Noé, y sus hijos, y su mujer, y las mujeres de sus hijos con él.
Y edificó Noé un altar al SEÑOR.
Y estará el arco en las nubes.''')
L|=sec('L','''¡Hola! Soy Noé. ¿Me ayudas a llenar el arca?
¡Qué bueno verte otra vez! Los animales te están esperando.''')
order='dog cat cow sheep pig frog rooster crow lion elephant giraffe zebra bear'.split()
for i,k in enumerate(order):
    n,p,o,w=AN[k];L[f'M{i+1}']=f'¡Dos {p}! ¡{w} a bordo!';L[f'J{i+1}']=f'Es {n}.';L[f'J{i+14}']=f'¿Quién va con {n}?';L[f'J{i+27}']=f'¿Dónde está {o}?'
L|=sec('N','''¡Dos!
¡Dos, cuatro!
¡Dos, cuatro, seis!
¡Dos, cuatro, seis, ocho!''')
END=S('''¡Escuchas de maravilla!
¡Tus oídos trabajaron mucho hoy!
¡Los oíste a todos!
¡Con cuánta atención escuchaste!
¡Escuchaste súper bien de principio a fin!
¡Los animales están felices porque escuchaste!
¡Escuchaste, y todos están a salvo!
¡Tres hurras por tus buenos oídos!
¡Tu ayuda fue genial!
¡De dos en dos, lo lograste!
¡Cada animal tiene su pareja!
¡No podría pedir mejor ayuda!
¡Ayudaste con cariño y cuidado!
¡Tú los reuniste!
¡Qué gran equipo! ¡Tú y yo!
¡Nadie se quedó atrás!
¡Llenaste el arca! ¡Mira el arcoíris!
¡Mira arriba! ¡Un arcoíris para ti!
¡Todas las parejas están a salvo! ¿Ves el arcoíris?
¡Qué día tan hermoso en el arca!''')
L|={f'O{i+1}':'¡Todos a bordo! '+t for i,t in enumerate(END)}
L|=sec('S','''Dios me pidió construir un barco muy, muy grande. ¿Me ayudas?
¿Qué pieza va aquí?
¡Queda perfecta!
¡La construimos! ¡Gracias por ayudarme!
¡Aquí vienen los animales, de dos en dos! Ayuda a cada uno a encontrar su pareja.
¡Los animales tienen hambre! Vamos a darles de comer.
¿Qué le gusta comer a la vaca?
¿Qué le gusta comer al perro?
¿Qué le gusta comer al cerdo?
¿Qué le gusta comer al gallo?
¿Qué le gusta comer a la jirafa?
¿Qué le gusta comer al oso?
¡Ñam, ñam!
¡Todos están llenos y felices!
¡Aquí viene la lluvia! Toca una nube y ayúdame a contar los días.
¡Diez!
¡Veinte!
¡Treinta!
¡Cuarenta!
¡Cuarenta días y cuarenta noches! Dios nos cuidó.
Dejó de llover. ¡Enviemos a la paloma a buscar tierra!
¿Dónde debe buscar la paloma?
Aquí no hay nada. Busquemos en otro lugar.
¡Mira! ¡Encontró una hoja de olivo!
¡Hay tierra seca! ¡Gracias, Dios!
¡Podemos salir! Demos gracias a Dios juntos.
Dios puso un arcoíris en el cielo. ¡Vamos a colorearlo!
¿Qué color sigue?
¡Sí, rojo! ¡Muy bien!
¡Naranja! ¡Así es!
¡Genial! ¡Es amarillo!
¡Muy bien! ¡Es verde!
¡Fantástico! ¡Es azul!
Y por último, ¡es morado!
¡Dios siempre cumple sus promesas!
¡Gracias por ayudarme!''')
L|=sec('T','''Primero, ¡necesitamos la parte de abajo del barco!
Ahora, ¡necesitamos la puerta!
Ahora, ¡necesitamos la casa de arriba!
Ahora, ¡necesitamos las ventanas!
Y por último, ¡el techo!
¡Hay más animales por encontrar! Toca el botón para ver más animales.''')
# the sticker book's own lines
BOOK={'earn':'¡Ganaste una calcomanía! Tócala para ponerla en tu libro.','c1':'¡Viva!','c2':'¡Bien hecho!','c3':'¡Lo lograste!','c4':'¡Muy bien!','c5':'¡Qué hermoso!','full':'¡Viva! ¡Llenaste toda la página!'}
L|={'U'+k:t for k,t in BOOK.items()}
REFS={'Genesis':'Génesis','Psalm':'Salmo','Proverbs':'Proverbios','James':'Santiago','Luke':'Lucas','Ecclesiastes':'Eclesiastés','Ephesians':'Efesios','Hebrews':'Hebreos'}
# whole quoted strings in the game's code
Q={'Build the ark':'Construye el arca','Two by two':'De dos en dos','Feeding time':'Hora de comer','Forty days of rain':'Cuarenta días de lluvia','The little dove':'La palomita','The rainbow':'El arcoíris',
'Bottom':'Fondo','Door':'Puerta','House':'Casa','Windows':'Ventanas','Roof':'Techo','Hay':'Heno','Bone':'Hueso','Apple':'Manzana','Corn':'Maíz','Leaves':'Hojas','Honey':'Miel',
'Red':'Rojo','Orange':'Naranja','Yellow':'Amarillo','Green':'Verde','Blue':'Azul','Purple':'Morado','Rain cloud':'Nube de lluvia','Look behind this mist':'Mira detrás de esta niebla','Fly, little dove!':'¡Vuela, palomita!','An olive leaf!':'¡Una hoja de olivo!',
'Noah and his family come out of the ark!':'¡Noé y su familia salen del arca!','Let’s thank God together.':'Demos gracias a Dios juntos.','Keep going':'Seguir','Story':'Historia','Home':'Inicio','All aboard! ':'¡Todos a bordo! ',
'Sunny meadow':'Prado soleado','Golden sunrise':'Amanecer dorado','Rainbow promise':'Promesa del arcoíris','Starry night':'Noche estrellada','on':'sí','off':'no',
'Type your feedback first.':'Primero escribe tu comentario.','Please add your name so we know who to thank.':'Escribe tu nombre para que sepamos a quién dar las gracias.','That email doesn’t look right. Please check it.':'Ese correo no parece correcto. Revísalo, por favor.','Sending...':'Enviando...','Share instead':'Compartir','That didn’t go through. Tap Share instead to text or email it to the person who invited you.':'No se pudo enviar. Toca Compartir para mandarlo por mensaje o correo a la persona que te invitó.','Copied. Paste it into a message to the person who invited you.':'Copiado. Pégalo en un mensaje para la persona que te invitó.','Copy this and paste it into a message.':'Copia esto y pégalo en un mensaje.'}
# pieces of code or page, replaced exactly as written; each must be found
X=[('<html lang="en">','<html lang="es">'),
('<title>Ark Away</title>','<title>Ark Away en español</title>'),
('Demo version of Ark Away, a Noah’s Ark game for young children by TrixOn Storytelling.','Versión de prueba en español de Ark Away, un juego del arca de Noé para niños pequeños, de TrixOn Storytelling.'),
('<p>Noah’s Animal Adventure</p>','<p>Noé y su aventura con los animales</p>'),
('Noah’s story<small>Six little chapters</small>','La historia de Noé<small>Seis capítulos cortitos</small>'),
('Who’s calling?<small>Hear it, then find the pair</small>','¿Quién llama?<small>Escucha y encuentra la pareja</small>'),
('Two by two<small>Find each animal’s partner</small>','De dos en dos<small>Encuentra la pareja de cada animal</small>'),
('aria-label="Music"','aria-label="Música"'),('</svg>Grown-ups</button>','</svg>Adultos</button>'),
('id="hm">Home</button>','id="hm">Inicio</button>'),('data-a="home">Home</button><h2>Noah’s story</h2>','data-a="home">Inicio</button><h2>Capítulos</h2>'),
('<b id="n">0</b> aboard','<b id="n">0</b> a bordo'),('aria-label="Read the verse aloud"','aria-label="Leer el versículo en voz alta"'),('aria-label="Listen again"','aria-label="Escuchar otra vez"'),
('This device can’t show the 3D ark. Try another browser.','Este dispositivo no puede mostrar el arca en 3D. Prueba con otro navegador.'),
('Continue the story<small>','Continuar la historia<small>'),('data-a="story">All chapters</button>','data-a="story">Capítulos</button>'),('aria-label="Finished"','aria-label="Terminado"'),
('Get more animals!</button><button class="big" data-a="home">Home</button>','¡Más animales!</button><button class="big" data-a="home">Inicio</button>'),('">Next: ${','">Sigue: ${'),('data-a="home">Main screen</button>','data-a="home">Pantalla principal</button>'),
('<b>Talk about it:</b>','<b>Para conversar:</b>'),
("`What does ${k=='dog'||k=='pig'||k=='giraffe'?'a':'the'} ${k} like to eat?`","`¿Qué le gusta comer ${('a '+AN[k].n).replace('a el ','al ')}?`"),
('`Find the other ${g.target}!`','`¡Busca ${AN[g.target].o}!`'),('`That’s the ${k}.`','`Es ${AN[k].n}.`'),
('`Two ${AN[k].p}! ${[...Array','`¡Dos ${AN[k].p}! ¡${[...Array'),('`Two ${AN[k].p}! Welcome aboard!`','`¡Dos ${AN[k].p}! ¡${AN[k].w} a bordo!`'),('`Two ${a.p}! Welcome aboard!`','`¡Dos ${a.p}! ¡${a.w} a bordo!`'),
("'Who goes with the {k}?','Can you find the other {k}?'","'¿Quién va con {n}?','¿Dónde está {o}?'"),
("x.replace(/\\{k\\}/g,k)","x.replace(/\\{([no])\\}/g,(_,c)=>AN[k][c])"),
("setAttribute('aria-label',a.k)","setAttribute('aria-label',AN[a.k].n)"),
("replace(/[^a-z ]/g,'')","replace(/[^a-zñáéíóúü ]/g,'')"),
("t.replace('LORD','L<small>ORD</small>')","t.replace('SEÑOR','S<small>EÑOR</small>')"),("t.replace(/LORD/g,'Lord')","t.replace(/SEÑOR/g,'Señor')"),
("filter(v=>/^en/i.test(v.lang))","filter(v=>/^es/i.test(v.lang))"),("/samantha|ava|allison|jenny|aria|zoe/i","/paulina|mónica|monica|dalia|elena|sabina/i"),("/en.US/i.test(v.lang)","/es.(MX|US|419)/i.test(v.lang)"),
("KEY='arkaway1'","KEY='arkaway1-es'"),
('`Music: ${','`Música: ${'),('`Reading voice: ${','`Voz: ${'),
('<h2>For grown-ups</h2><p>To come in, what is ${a} × ${b}?</p>','<h2>Para adultos</h2><p>Para entrar, ¿cuánto es ${a} × ${b}?</p>'),
("<h2>Thank you${n?', '+n:''}!</h2>","<h2>¡Gracias${n?', '+n:''}!</h2>"),('data-a="close">Done</button>','data-a="close">Listo</button>'),
('aria-label="What was fun, confusing or broken?" placeholder="What was fun, confusing or broken?"','aria-label="¿Qué fue divertido, confuso o no funcionó?" placeholder="¿Qué fue divertido, confuso o no funcionó?"'),
('Your name${',"Tu nombre${"),('<span>(optional)</span>','<span>(opcional)</span>'),('Your email <span>(only if you’d like a reply)</span>','Tu correo <span>(solo si quieres respuesta)</span>'),
('For grown-ups only. Please leave out your child’s name. This goes by email to TrixOn Storytelling with your name, and your email if you add one. Our form service, Web3Forms, keeps a copy.','Solo para adultos. No escribas el nombre de tu hijo o hija. Esto llega por correo a TrixOn Storytelling con tu nombre, y con tu correo si lo agregas. Nuestro servicio de formularios, Web3Forms, guarda una copia.'),
("GAME = 'Ark Away'","GAME = 'Ark Away (Spanish)'"),
('Your feedback was sent.','Tu comentario fue enviado.'),(' If you asked a question, we’ll write back to ${mail}.',' Si hiciste una pregunta, te responderemos a ${mail}.'),
('<h2>What did you think?</h2>','<h2>¿Qué te pareció?</h2>'),('data-a="fbsend">Send</button>','data-a="fbsend">Enviar</button>'),('data-a="close">Cancel</button>','data-a="close">Cancelar</button>'),
("$('gb').innerHTML=`<h2>For grown-ups</h2>","$('gb').innerHTML=`<h2>Para adultos</h2>"),
('<b>What it teaches.</b> Careful listening, animal names, matching, counting by twos, and the story of Noah in Genesis 6 to 9. The six story chapters add shapes, colors, counting to forty by tens, and what animals eat.','<b>Lo que enseña.</b> Escuchar con atención, los nombres de los animales, formar parejas, contar de dos en dos y la historia de Noé en Génesis 6 a 9. Los seis capítulos agregan formas, colores, contar de diez en diez hasta cuarenta y lo que comen los animales.'),
('<b>Seven pairs.</b> Genesis 7:2 says the clean animals came by sevens. The game keeps to two by two so little ones can count along.','<b>Siete parejas.</b> Génesis 7:2 dice que los animales limpios entraron de siete en siete. El juego usa solo de dos en dos para que los más pequeños puedan contar.'),
('<b>Privacy.</b> We never ask for your child’s name. No ads, no links and nothing to buy. The stickers and your child’s place in the story are saved only on this device. If a grown-up sends feedback, what they type goes by email to TrixOn Storytelling, and our form service, Web3Forms, keeps a copy.','<b>Privacidad.</b> Nunca pedimos el nombre de tu hijo o hija. No hay anuncios, ni enlaces, ni nada que comprar. Las calcomanías y el lugar donde quedó la historia se guardan solo en este dispositivo. Si un adulto envía un comentario, lo que escribe llega por correo a TrixOn Storytelling, y nuestro servicio de formularios, Web3Forms, guarda una copia.'),
('<b>Verses</b> are from the World English Bible, Updated edition, which is in the public domain. It says “ship” where many Bibles say “ark”.','<b>Los versículos</b> son de la Biblia Reina-Valera de 1909, que es de dominio público. Usamos la ortografía de hoy, acortamos algunos versículos y decimos “el SEÑOR” donde esa Biblia dice “Jehová” o “JAH”.'),
('<b>Sticker book.</b> Each chapter a child finishes earns one sticker. All our Bible games share one book, and nothing is ever locked. To start it again for another child, you can empty it.','<b>Libro de calcomanías.</b> Cada capítulo terminado gana una calcomanía, y nada está bloqueado. Para empezar de nuevo con otro niño o niña, puedes vaciarlo.'),
('data-bk="wipe">Empty the sticker book</button>','data-bk="wipe">Vaciar el libro de calcomanías</button>'),('<b>Color look</b>','<b>Colores del juego</b>'),
('<b>No sound?</b> Turn the volume up, and check that the phone’s silent switch is off and the browser tab isn’t muted.','<b>¿No hay sonido?</b> Sube el volumen y revisa que el teléfono no esté en silencio y que la pestaña del navegador no esté silenciada.'),
('Animal recordings from freesound.org. Sheep by reinsamba and frogs by daveincamas (CC BY 3.0, trimmed). Dog and cow by felix.blume, cat by tuberatanka, pig by tompallant, rooster by cocoricosound, crow by pepv (CC0). From Wikimedia Commons: bear growl by Shizhao (CC BY 3.0, trimmed), elephant by Info-farmer (CC0), lion (public domain).','Grabaciones de animales de freesound.org. Ovejas de reinsamba y ranas de daveincamas (CC BY 3.0, recortadas). Perro y vaca de felix.blume, gato de tuberatanka, cerdo de tompallant, gallo de cocoricosound, cuervo de pepv (CC0). De Wikimedia Commons: gruñido de oso de Shizhao (CC BY 3.0, recortado), elefante de Info-farmer (CC0), león (dominio público).'),
('Noah’s voice, and the voice for God’s words, are computer voices, not real people. We blended them from the Kokoro voice model (Apache 2.0 license).','Todas las voces en español son voces de computadora, no de personas reales. Las mezclamos a partir del modelo de voz Kokoro (licencia Apache 2.0).'),
('© 2026 TrixOn Storytelling. All rights reserved. TrixOn Storytelling™ and the TrixOn Storytelling logo are trademarks of TrixOn Storytelling. The original artwork, characters, logos, text, sounds and code in this game may not be copied, changed or redistributed without written permission. Fonts and other third-party software belong to their owners and are used under license.</p>','© 2026 TrixOn Storytelling. Todos los derechos reservados. TrixOn Storytelling™ y el logotipo de TrixOn Storytelling son marcas de TrixOn Storytelling. Las ilustraciones, los personajes, los logotipos, los textos, los sonidos y el código originales de este juego no se pueden copiar, cambiar ni redistribuir sin permiso por escrito. Las fuentes y otros programas de terceros pertenecen a sus dueños y se usan con licencia.</p>'),
('<h2>Tell us what you think</h2>','<h2>Cuéntanos qué piensas</h2>'),('data-a="fb">Send feedback</button>','data-a="fb">Enviar un comentario</button>'),
# the book speaks through the game's own voice clips
("if(kind=='card')say(CH[i].k[0]+' '+CH[i].k[1],' ');return}","say(kind=='card'?CH[i].k[0]+' '+CH[i].k[1]:LNS['U'+kind],' ');return}")]
# the shared sticker book, cut down to this one game
B=[("KEY = 'trixon-bible-book'","KEY = 'trixon-bible-book-es'"),("['Hooray!', 'Well done!', 'You did it!', 'Way to go!', 'Beautiful!']","['¡Viva!', '¡Bien hecho!', '¡Lo lograste!', '¡Muy bien!', '¡Qué hermoso!']"),
('>Close</button>','>Cerrar</button>'),('<h2>My sticker book</h2>','<h2>Mis calcomanías</h2>'),("'My sticker book')","'Mis calcomanías')"),('<span>My sticker book<small>','<span>Mis calcomanías<small>'),("' of ' + t[1] + ' stickers</small>","' de ' + t[1] + '</small>"),
('Put your new sticker in the book','Pon tu nueva calcomanía en el libro'),("<p>You finished ' + b.s[S.n][0] + '! Tap your sticker to put it in your book.</p>","<p>¡Terminaste ' + b.s[S.n][0] + '! Toca tu calcomanía para ponerla en tu libro.</p>"),
('Hooray! You filled the whole page!','¡Viva! ¡Llenaste toda la página!'),('This page is finished! Tap a sticker to remember it.','¡Esta página está completa! Toca una calcomanía para recordarla.'),
("left + (left > 1 ? ' more stickers' : ' more sticker') + ' to earn here. Tap one you have to remember it.'","'Te ' + (left > 1 ? 'faltan ' + left + ' calcomanías' : 'falta 1 calcomanía') + '. Toca una que ya tienes para recordarla.'"),
('Finish a story to earn your first sticker here.','Termina un capítulo para ganar tu primera calcomanía.'),("'Keep going'","'Seguir'"),('Back to my book','Volver a mi libro'),
('Tap again to take out every sticker','Toca otra vez para quitar todas las calcomanías'),('The sticker book is empty','El libro está vacío'),("'arkaway1'","'arkaway1-es'"),
('Gold seal: section finished','Sello dorado: página completa'),('>PASSPORT<','>PASAPORTE<'),('>PAGE \' +','>PÁGINA \' +'),("'SHINAR', 'CANAAN', 'THE ARK'","'SINAR', 'CANAÁN', 'EL ARCA'"),('BIBLE<JOURNEY','VIAJE<BIBLICO')]
