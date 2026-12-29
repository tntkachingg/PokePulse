// Journey uses the bundled place IDs for tracks, encounter data and item sources.
// Travel legs are curated independently of Places.near, which lists landmarks.
const Journey = (() => {
  const t = (en, es) => helpText(en, es)
  const guideUrl = 'https://forums.pokemmo.com/index.php?/topic/76529-storyline-guide-kanto-johto-hoenn-sinnoh-unova-complete-walkthrough-all-items-hidden-items/'
  const regionUrl = 'https://pokemmo.shoutwiki.com/wiki/Region'
  const capsUrl = 'https://pokemmo.info/index'
  const johtoUrl = 'https://www.youtube.com/watch?v=RgknJ-eI6A8'
  const ports = {
    Kanto: 'Vermilion City', Johto: 'Olivine City', Hoenn: 'Slateport City',
    Sinnoh: 'Pastoria City', Unova: 'Castelia City'
  }
  const aliases = {
    'Pueblo Paleta': 'Pallet Town', 'Ciudad Verde': 'Viridian City', 'Ciudad Plateada': 'Pewter City',
    'Ciudad Celeste': 'Cerulean City', 'Ciudad Carmín': 'Vermilion City', 'Pueblo Lavanda': 'Lavender Town',
    'Ciudad Azulona': 'Celadon City', 'Ciudad Azafrán': 'Saffron City', 'Ciudad Fucsia': 'Fuchsia City',
    'Isla Canela': 'Cinnabar Island', 'Meseta Añil': 'Indigo Plateau',
    'Pueblo Primavera': 'New Bark Town', 'Ciudad Cerezo': 'Cherrygrove City', 'Ciudad Malva': 'Violet City',
    'Pueblo Azalea': 'Azalea Town', 'Ciudad Trigal': 'Goldenrod City', 'Ciudad Iris': 'Ecruteak City',
    'Ciudad Olivo': 'Olivine City', 'Ciudad Orquídea': 'Cianwood City', 'Pueblo Caoba': 'Mahogany Town',
    'Ciudad Endrino': 'Blackthorn City', 'Pueblo Villa Raíz': 'Littleroot Town', 'Pueblo Escaso': 'Oldale Town',
    'Ciudad Petalia': 'Petalburg City', 'Ciudad Férrica': 'Rustboro City', 'Pueblo Azuliza': 'Dewford Town',
    'Ciudad Portual': 'Slateport City', 'Ciudad Malvalona': 'Mauville City', 'Pueblo Lavacalda': 'Lavaridge Town',
    'Ciudad Arborada': 'Fortree City', 'Ciudad Calagua': 'Lilycove City', 'Ciudad Algaria': 'Mossdeep City',
    'Ciudad Arrecípolis': 'Sootopolis City', 'Ciudad Colosalia': 'Ever Grande City',
    'Pueblo Hojaverde': 'Twinleaf Town', 'Pueblo Arena': 'Sandgem Town', 'Ciudad Jubileo': 'Jubilife City',
    'Ciudad Pirita': 'Oreburgh City', 'Pueblo Aromaflor': 'Floaroma Town', 'Ciudad Vetusta': 'Eterna City',
    'Ciudad Corazón': 'Hearthome City', 'Pueblo Sosiego': 'Solaceon Town', 'Ciudad Rocavelo': 'Veilstone City',
    'Ciudad Pradera': 'Pastoria City', 'Pueblo Caelestis': 'Celestic Town', 'Ciudad Canal': 'Canalave City',
    'Ciudad Puntaneva': 'Snowpoint City', 'Ciudad Marina': 'Sunyshore City',
    'Pueblo Arcilla': 'Nuvema Town', 'Pueblo Terracota': 'Accumula Town', 'Ciudad Gres': 'Striaton City',
    'Ciudad Esmalte': 'Nacrene City', 'Ciudad Porcelana': 'Castelia City', 'Ciudad Mayólica': 'Nimbasa City',
    'Ciudad Fayenza': 'Driftveil City', 'Ciudad Loza': 'Mistralton City', 'Ciudad Teja': 'Icirrus City',
    'Ciudad Caolín': 'Opelucid City'
  }
  const spanish = Object.fromEntries(Object.entries(aliases).map(([es, en]) => [en, es]))
  const placeName = name => state.language === 'es' ? spanish[name] || name.replace(/^Route /, 'Ruta ') : name
  const regionName = region => state.language === 'es' && region === 'Unova' ? 'Teselia' : region

  // x/y are schematic positions of the principal towns and gates on each map.
  const maps = {
    Kanto: [
      ['Pallet Town', 15, 81], ['Viridian City', 15, 60], ['Pewter City', 15, 26],
      ['Cerulean City', 48, 18], ['Lavender Town', 82, 44], ['Celadon City', 41, 44],
      ['Saffron City', 61, 44], ['Vermilion City', 64, 67], ['Fuchsia City', 48, 86],
      ['Cinnabar Island', 25, 94], ['Indigo Plateau', 15, 7]
    ],
    Johto: [
      ['New Bark Town', 77, 82], ['Cherrygrove City', 54, 82], ['Violet City', 58, 56],
      ['Azalea Town', 43, 91], ['Goldenrod City', 27, 67], ['Ecruteak City', 48, 33],
      ['Olivine City', 22, 34], ['Cianwood City', 14, 77], ['Mahogany Town', 70, 35],
      ['Blackthorn City', 84, 17], ['Indigo Plateau', 87, 57]
    ],
    Hoenn: [
      ['Littleroot Town', 28, 86], ['Oldale Town', 28, 74], ['Petalburg City', 15, 65],
      ['Rustboro City', 17, 36], ['Dewford Town', 15, 89], ['Slateport City', 47, 86],
      ['Mauville City', 48, 61], ['Lavaridge Town', 36, 38], ['Fallarbor Town', 24, 19],
      ['Fortree City', 60, 18], ['Lilycove City', 80, 37], ['Mossdeep City', 87, 59],
      ['Sootopolis City', 72, 67], ['Ever Grande City', 84, 87]
    ],
    Sinnoh: [
      ['Twinleaf Town', 15, 91], ['Sandgem Town', 30, 84], ['Jubilife City', 30, 66],
      ['Oreburgh City', 48, 68], ['Floaroma Town', 29, 43], ['Eterna City', 48, 33],
      ['Hearthome City', 56, 63], ['Solaceon Town', 67, 50], ['Veilstone City', 82, 43],
      ['Pastoria City', 67, 82], ['Celestic Town', 62, 32], ['Canalave City', 12, 65],
      ['Snowpoint City', 56, 11], ['Sunyshore City', 84, 73], ['Pokémon League', 87, 92]
    ],
    Unova: [
      ['Nuvema Town', 78, 92], ['Accumula Town', 83, 76], ['Striaton City', 80, 62],
      ['Nacrene City', 64, 66], ['Castelia City', 51, 78], ['Nimbasa City', 50, 51],
      ['Driftveil City', 29, 51], ['Mistralton City', 17, 37], ['Icirrus City', 39, 20],
      ['Opelucid City', 66, 25], ['Pokémon League', 79, 9]
    ]
  }

  // Each leg names the places actually traveled, in order. Requirements apply
  // to the entire leg (a gate on one segment can block connecting its endpoints).
  const legs = {
    Kanto: [
      ['Pallet Town|Route 1|Viridian City'],
      ['Viridian City|Route 2|Viridian Forest|Pewter City', ['parcel']],
      ['Pewter City|Route 3|Mt. Moon|Route 4|Cerulean City', ['b0'], true],
      ['Cerulean City|Route 5|Underground Path (Routes 5-6)|Route 6|Vermilion City', ['ticket']],
      ['Vermilion City|Vermilion Harbor|S.S. Anne', ['ticket']],
      ['Vermilion City|Route 11|Diglett’s Cave|Route 2|Pewter City', ['b1', 'cut']],
      ['Cerulean City|Route 9|Route 10|Rock Tunnel|Lavender Town', ['b1', 'cut']],
      ['Lavender Town|Route 8|Underground Path (Routes 7-8)|Route 7|Celadon City'],
      ['Lavender Town|Route 8|Saffron City', ['tea']],
      ['Celadon City|Route 7|Saffron City', ['tea']],
      ['Vermilion City|Route 6|Saffron City', ['tea']],
      ['Cerulean City|Route 5|Saffron City', ['tea']],
      ['Lavender Town|Route 12|Route 13|Route 14|Route 15|Fuchsia City', ['flute']],
      ['Celadon City|Route 16|Route 17|Route 18|Fuchsia City', ['flute', 'bike']],
      ['Fuchsia City|Route 19|Route 20|Seafoam Islands|Route 20|Cinnabar Island', ['b4', 'surf', 'strength']],
      ['Pallet Town|Route 21|Cinnabar Island', ['b4', 'surf']],
      ['Viridian City|Route 22|Route 23|Victory Road|Indigo Plateau', ['allbadges', 'surf', 'strength']]
    ],
    Johto: [
      ['New Bark Town|Route 29|Cherrygrove City'],
      ['Cherrygrove City|Route 30|Route 31|Violet City', ['eggrun']],
      ['Violet City|Route 32|Union Cave|Route 33|Azalea Town', ['b0']],
      ['Azalea Town|Ilex Forest|Route 34|Goldenrod City', ['b1', 'cut']],
      ['Goldenrod City|Route 35|National Park|Route 36|Route 37|Ecruteak City', ['sudowoodo']],
      ['Ecruteak City|Route 38|Route 39|Olivine City'],
      ['Olivine City|Route 40|Route 41|Cianwood City', ['b3', 'surf']],
      ['Ecruteak City|Route 42|Mahogany Town', ['b3', 'surf']],
      ['Mahogany Town|Route 43|Lake of Rage'],
      ['Mahogany Town|Route 44|Ice Path|Blackthorn City', ['radiotower', 'strength']],
      ['Blackthorn City|Route 45|Route 46|Route 29|Cherrygrove City', [], true],
      ['New Bark Town|Route 27|Tohjo Falls|Route 26|Victory Road|Indigo Plateau', ['allbadges', 'hooh', 'surf', 'waterfall']]
    ],
    Hoenn: [
      ['Littleroot Town|Route 101|Oldale Town'],
      ['Oldale Town|Route 102|Petalburg City', ['birch']],
      ['Petalburg City|Route 104|Petalburg Woods|Route 104|Rustboro City'],
      ['Rustboro City|Route 116|Rusturf Tunnel'],
      ['Rustboro City|Route 104|Petalburg Woods|Route 104|Dewford Town', ['devon']],
      ['Dewford Town|Slateport City', ['letter']],
      ['Slateport City|Route 110|Mauville City', ['goods']],
      ['Mauville City|Route 111|Route 112|Fiery Path|Route 111|Route 113|Fallarbor Town', ['b2', 'rocksmash']],
      ['Fallarbor Town|Route 114|Meteor Falls|Route 115|Rustboro City', [], true],
      ['Fallarbor Town|Route 113|Route 111|Route 112|Mt. Chimney|Jagged Pass|Lavaridge Town', ['chimney'], true],
      ['Lavaridge Town|Route 112|Route 111|Mauville City', [], true],
      ['Mauville City|Route 118|Route 119|Weather Institute|Route 119|Fortree City', ['b4', 'surf']],
      ['Fortree City|Route 120|Route 121|Lilycove City'],
      ['Lilycove City|Route 124|Mossdeep City', ['aqua', 'surf']],
      ['Mossdeep City|Route 127|Route 126|Sootopolis City', ['b6', 'surf', 'dive']],
      ['Mossdeep City|Route 127|Route 128|Ever Grande City', ['b7', 'surf', 'waterfall']],
      ['Ever Grande City|Victory Road|Pokémon League', ['allbadges', 'surf', 'strength', 'rocksmash']]
    ],
    Sinnoh: [
      ['Twinleaf Town|Route 201|Sandgem Town'],
      ['Sandgem Town|Route 202|Jubilife City'],
      ['Jubilife City|Route 203|Oreburgh Gate|Oreburgh City'],
      ['Jubilife City|Route 204|Ravaged Path|Route 204|Floaroma Town', ['b0', 'rocksmash']],
      ['Floaroma Town|Route 205|Eterna Forest|Route 205|Eterna City', ['windworks']],
      ['Eterna City|Route 206|Route 207|Mt. Coronet|Route 208|Hearthome City', ['cycle']],
      ['Hearthome City|Route 209|Solaceon Town', ['b2']],
      ['Solaceon Town|Route 210|Route 215|Veilstone City'],
      ['Veilstone City|Route 214|Valor Lakefront|Route 213|Pastoria City'],
      ['Pastoria City|Route 212|Hearthome City', [], true],
      ['Solaceon Town|Route 210|Celestic Town', ['psyduck']],
      ['Eterna City|Route 211|Mt. Coronet|Route 216|Route 217|Acuity Lakefront|Snowpoint City', ['b5', 'strength']],
      ['Jubilife City|Route 218|Canalave City', ['b4', 'surf']],
      ['Pastoria City|Route 213|Valor Lakefront|Route 222|Sunyshore City', ['galactic']],
      ['Sunyshore City|Route 223|Victory Road|Pokémon League', ['allbadges', 'surf', 'waterfall', 'strength', 'rocksmash', 'rockclimb']]
    ],
    Unova: [
      ['Nuvema Town|Route 1|Accumula Town'],
      ['Accumula Town|Route 2|Striaton City'],
      ['Striaton City|Route 3|Nacrene City', ['dreamyard']],
      ['Nacrene City|Pinwheel Forest|Skyarrow Bridge|Castelia City', ['skull']],
      ['Castelia City|Route 4|Nimbasa City', ['b2']],
      ['Nimbasa City|Route 5|Driftveil Drawbridge|Driftveil City', ['b3']],
      ['Driftveil City|Route 6|Chargestone Cave|Mistralton City', ['b4']],
      ['Mistralton City|Route 7|Twist Mountain|Icirrus City', ['b5']],
      ['Icirrus City|Route 8|Tubeline Bridge|Route 9|Opelucid City', ['dragonspiral']],
      ['Opelucid City|Route 10|Victory Road|Pokémon League', ['allbadges']]
    ]
  }

  const gymData = {
    Kanto: [
      ['Pewter City', 'Brock', 'Boulder', 'Rock'], ['Cerulean City', 'Misty', 'Cascade', 'Water'],
      ['Vermilion City', 'Lt. Surge', 'Thunder', 'Electric'], ['Celadon City', 'Erika', 'Rainbow', 'Grass'],
      ['Fuchsia City', 'Koga', 'Soul', 'Poison'], ['Saffron City', 'Sabrina', 'Marsh', 'Psychic'],
      ['Cinnabar Island', 'Blaine', 'Volcano', 'Fire'], ['Viridian City', 'Giovanni', 'Earth', 'Ground']
    ],
    Johto: [
      ['Violet City', 'Falkner', 'Zephyr', 'Flying'], ['Azalea Town', 'Bugsy', 'Hive', 'Bug'],
      ['Goldenrod City', 'Whitney', 'Plain', 'Normal'], ['Ecruteak City', 'Morty', 'Fog', 'Ghost'],
      ['Cianwood City', 'Chuck', 'Storm', 'Fighting'], ['Mahogany Town', 'Pryce', 'Glacier', 'Ice'],
      ['Olivine City', 'Jasmine', 'Mineral', 'Steel'], ['Blackthorn City', 'Clair', 'Rising', 'Dragon']
    ],
    Hoenn: [
      ['Rustboro City', 'Roxanne', 'Stone', 'Rock'], ['Dewford Town', 'Brawly', 'Knuckle', 'Fighting'],
      ['Mauville City', 'Wattson', 'Dynamo', 'Electric'], ['Lavaridge Town', 'Flannery', 'Heat', 'Fire'],
      ['Petalburg City', 'Norman', 'Balance', 'Normal'], ['Fortree City', 'Winona', 'Feather', 'Flying'],
      ['Mossdeep City', 'Tate & Liza', 'Mind', 'Psychic'], ['Sootopolis City', 'Juan', 'Rain', 'Water']
    ],
    Sinnoh: [
      ['Oreburgh City', 'Roark', 'Coal', 'Rock'], ['Eterna City', 'Gardenia', 'Forest', 'Grass'],
      ['Hearthome City', 'Fantina', 'Relic', 'Ghost'], ['Veilstone City', 'Maylene', 'Cobble', 'Fighting'],
      ['Pastoria City', 'Crasher Wake', 'Fen', 'Water'], ['Canalave City', 'Byron', 'Mine', 'Steel'],
      ['Snowpoint City', 'Candice', 'Icicle', 'Ice'], ['Sunyshore City', 'Volkner', 'Beacon', 'Electric']
    ],
    Unova: [
      ['Striaton City', 'Cilan / Chili / Cress', 'Trio', 'Grass / Fire / Water'],
      ['Nacrene City', 'Lenora', 'Basic', 'Normal'], ['Castelia City', 'Burgh', 'Insect', 'Bug'],
      ['Nimbasa City', 'Elesa', 'Bolt', 'Electric'], ['Driftveil City', 'Clay', 'Quake', 'Ground'],
      ['Mistralton City', 'Skyla', 'Jet', 'Flying'], ['Icirrus City', 'Brycen', 'Freeze', 'Ice'],
      ['Opelucid City', 'Iris', 'Legend', 'Dragon']
    ]
  }
  const caps = {
    Kanto: [20,26,32,37,46,47,50,55,62], Johto: [20,24,29,32,37,39,41,46,48],
    Hoenn: [20,24,28,33,35,38,44,48,58], Sinnoh: [20,27,29,34,37,43,46,52,60],
    Unova: [20,24,27,31,35,38,43,46,56]
  }
  const tools = {
    cut: ['Cut', 'Corte'], surf: ['Surf', 'Surf'], strength: ['Strength', 'Fuerza'],
    rocksmash: ['Rock Smash', 'Golpe Roca'], bike: ['Bicycle', 'Bicicleta'],
    dive: ['Dive', 'Buceo'], waterfall: ['Waterfall', 'Cascada'], rockclimb: ['Rock Climb', 'Treparrocas']
  }
  // Story rows are [id, badges before suggested completion, location, EN title, ES title, EN hint, ES hint].
  const milestones = {
    Kanto: [
      ['parcel',0,"Professor Oak's Lab",'Deliver Oak’s Parcel','Entrega el paquete de Oak','Collect the parcel at the Viridian Poké Mart and return to Pallet Town.','Recoge el paquete en la tienda de Ciudad Verde y vuelve a Pueblo Paleta.'],
      ['ticket',2,'Sea Cottage','Get the S.S. Ticket','Consigue el ticket del S.S. Anne','Help Bill on Route 25. Bring the ticket to the S.S. Anne and help its captain for Cut.','Ayuda a Bill en la Ruta 25. Lleva el ticket al S.S. Anne y ayuda al capitán para obtener Corte.'],
      ['tea',3,'Celadon Mansion','Give Tea to a Saffron guard','Entrega el Té a un guardia de Azafrán','Talk to the woman on the first floor of Celadon Mansion and take Tea to a gate guard.','Habla con la mujer de la planta baja de la Mansión Azulona y lleva el Té a un guardia.'],
      ['flute',4,'Pokémon Tower','Get the Poké Flute','Consigue la Poké Flauta','Recover the Silph Scope from the Celadon Rocket Hideout, then rescue Mr. Fuji in Pokémon Tower.','Recupera el Scope Silph en la guarida Rocket de Azulona y rescata al Sr. Fuji en la Torre Pokémon.'],
      ['silph',5,'Silph Co.','Clear Silph Co.','Libera Silph S. A.','Stop Team Rocket at the Silph Co. building in Saffron.','Detén al Team Rocket en el edificio de Silph S. A. en Azafrán.'],
      ['secretkey',6,'Pokémon Mansion','Find the Secret Key','Encuentra la Llave Secreta','Find the Secret Key in Pokémon Mansion B1F to enter the Cinnabar Gym.','Busca la Llave Secreta en el sótano de la Mansión Pokémon para abrir el Gimnasio Canela.']
    ],
    Johto: [
      ['eggrun',0,'New Bark Town','Finish Elm’s errand','Completa el recado de Elm','Visit Mr. Pokémon on Route 30 and report back to Professor Elm.','Visita al Sr. Pokémon en la Ruta 30 y vuelve con el Profesor Elm.'],
      ['sprout',0,'Sprout Tower','Clear Sprout Tower','Completa la Torre Bellsprout','Reach the top of Sprout Tower in Violet City.','Llega a la cima de la Torre Bellsprout en Ciudad Malva.'],
      ['slowpoke',1,'Slowpoke Well','Rescue the Slowpoke','Rescata a los Slowpoke','Talk to Kurt in Azalea and defeat Team Rocket in Slowpoke Well.','Habla con César en Azalea y derrota al Team Rocket en el Pozo Slowpoke.'],
      ['sudowoodo',3,'Route 36','Clear Sudowoodo','Aparta a Sudowoodo','Get the SquirtBottle in Goldenrod and use it on the tree blocking Route 36.','Consigue la Regadera en Ciudad Trigal y úsala en el árbol que bloquea la Ruta 36.'],
      ['ampharos',5,'Olivine Lighthouse','Heal Ampharos','Cura a Ampharos','Get the medicine in Cianwood and bring it to Jasmine at Olivine Lighthouse.','Consigue la medicina en Ciudad Orquídea y llévasela a Yasmina en el Faro de Olivo.'],
      ['rocketbase',5,'Team Rocket HQ','Stop Team Rocket in Mahogany','Detén al Team Rocket en Caoba','Handle the Lake of Rage encounter and follow Lance into the hideout.','Completa el encuentro del Lago de la Furia y sigue a Lance a la guarida.'],
      ['radiotower',7,'Radio Tower','Liberate the Radio Tower','Libera la Torre Radio','Clear Team Rocket from Goldenrod’s Radio Tower and Underground.','Expulsa al Team Rocket de la Torre Radio y del subterráneo de Ciudad Trigal.'],
      ['hooh',8,'Bell Tower','Complete the Ho-Oh encounter','Completa el encuentro con Ho-Oh','After the Dragon’s Den and Kimono Girls, complete the Bell Tower story.','Después de la Guarida Dragón y las Chicas Kimono, termina la historia en la Torre Campana.']
    ],
    Hoenn: [
      ['birch',0,'Littleroot Town','Finish Birch’s introduction','Completa la introducción de Abedul','Meet your rival on Route 103 and head back to Professor Birch for the Pokédex.','Encuentra a tu rival en la Ruta 103 y vuelve con el Profesor Abedul para recibir la Pokédex.'],
      ['devon',1,'Devon Corporation','Recover the Devon Goods','Recupera las Piezas Devon','Recover the Goods at Rusturf Tunnel. Receive the delivery job in Rustboro and take Mr. Briney’s boat from Route 104.','Recupera las Piezas en el Túnel Fervergal. Recibe el encargo en Ciudad Férrica y toma el barco del Sr. Arenque en la Ruta 104.'],
      ['letter',1,'Granite Cave','Deliver Steven’s Letter','Entrega la carta a Máximo','Find Steven in Granite Cave, then ask Mr. Briney for passage to Route 109 near Slateport.','Busca a Máximo en Cueva Granito y pide al Sr. Arenque que te lleve a la Ruta 109 cerca de Portual.'],
      ['goods',2,'Oceanic Museum','Deliver the Devon Goods','Entrega las Piezas Devon','Talk to Captain Stern at the Oceanic Museum in Slateport.','Habla con el Capitán Babor en el Museo Oceánico de Ciudad Portual.'],
      ['chimney',3,'Mt. Chimney','Open the Mt. Chimney cable car','Desbloquea el teleférico del Monte Cenizo','Visit Meteor Falls, then take the cable car on Route 112 and stop Team Magma at the summit.','Visita la Cascada Meteoro y toma el teleférico de la Ruta 112 para detener al Equipo Magma en la cima.'],
      ['scope',5,'Route 120','Get the Devon Scope','Consigue el Detector Devon','Meet Steven on Route 120 and use the Devon Scope for the invisible Kecleon near Fortree Gym.','Encuentra a Máximo en la Ruta 120 y usa el Detector Devon para el Kecleon invisible junto al Gimnasio Arborada.'],
      ['aqua',6,'Aqua Hideout','Clear the Aqua Hideout','Completa la Guarida Aqua','Follow the story through Mt. Pyre and the Magma Hideout, then clear Lilycove’s Aqua Hideout.','Continúa por el Monte Pírico y la Guarida Magma, luego completa la Guarida Aqua de Ciudad Calagua.'],
      ['weather',7,'Cave of Origin','Resolve the weather crisis','Resuelve la crisis climática','Visit Seafloor Cavern, follow the story in Sootopolis and find Rayquaza at Sky Pillar.','Visita la Caverna Abisal, sigue la historia de Arrecípolis y busca a Rayquaza en el Pilar Celeste.']
    ],
    Sinnoh: [
      ['windworks',1,'Valley Windworks','Liberate Valley Windworks','Libera el Valle Eólico','Get the key in Floaroma Meadow and defeat Team Galactic at Valley Windworks.','Consigue la llave en el Prado Aromaflor y derrota al Equipo Galaxia en el Valle Eólico.'],
      ['cycle',2,'Eterna City','Get the Bicycle','Consigue la bicicleta','Use Cut to enter the Galactic building and rescue the bicycle shop owner for the Cycling Road pass.','Usa Corte para entrar al edificio Galaxia y rescata al dueño de la tienda para acceder a la Ruta Ciclista.'],
      ['psyduck',5,'Route 210','Clear the Psyduck on Route 210','Aparta a los Psyduck de la Ruta 210','Follow the Galactic Grunt out of Pastoria, receive the SecretPotion from Cynthia, then visit Celestic Town for Surf.','Sigue al recluta Galaxia desde Pradera, recibe la Poción Secreta de Cynthia y visita Pueblo Caelestis para conseguir Surf.'],
      ['galactic',7,'Mt. Coronet','Finish the Galactic story','Completa la historia del Equipo Galaxia','Clear Galactic HQ in Veilstone, climb to Spear Pillar and finish the Distortion World sequence.','Completa la Base Galaxia en Rocavelo, sube a la Columna Lanza y termina la secuencia del Mundo Distorsión.']
    ],
    Unova: [
      ['dreamyard',1,'Dreamyard','Clear the Dreamyard','Completa el Solar de los Sueños','Get Cut from Fennel, then use it to enter the Dreamyard and help Munna.','Consigue Corte de Oryza y úsalo para entrar al Solar de los Sueños y ayudar a Munna.'],
      ['skull',2,'Pinwheel Forest','Recover the Dragon Skull','Recupera el Cráneo Dragón','Follow Team Plasma through Pinwheel Forest after the Nacrene Gym.','Sigue al Equipo Plasma por el Bosque Azulejo después del Gimnasio Esmalte.'],
      ['casteliaplasma',2,'Castelia City','Find Team Plasma in Castelia','Busca al Equipo Plasma en Porcelana','Meet Burgh by the pier and head to the Plasma hideout across from the Gym.','Reúnete con Camus en el muelle y ve a la guarida Plasma frente al gimnasio.'],
      ['coldstorage',4,'Cold Storage','Clear Cold Storage','Completa los Almacenes Frigoríficos','Find the Plasma grunts inside the Cold Storage container before challenging Clay.','Busca a los reclutas del Equipo Plasma en un contenedor de los Almacenes Frigoríficos antes de retar a Yakón.'],
      ['bell',5,'Celestial Tower','Ring the Celestial Tower bell','Toca la campana de la Torre de los Cielos','Follow Skyla to Celestial Tower on Route 7 and ring the bell on the roof.','Sigue a Gerania a la Torre de los Cielos en la Ruta 7 y toca la campana de la azotea.'],
      ['dragonspiral',7,'Dragonspiral Tower','Finish the Dragonspiral sequence','Termina la historia de la Torre Duodraco','Follow Team Plasma from Dragonspiral Tower through Relic Castle and return to Nacrene.','Sigue al Equipo Plasma desde la Torre Duodraco hasta el Castillo Ancestral y vuelve a Esmalte.']
    ]
  }

  const sections = {
    map: ['Map', 'Mapa'], story: ['Story', 'Historia'], dex: ['Living Dex', 'Pokédex viviente'],
    hidden: ['Hidden items', 'Objetos ocultos'], quests: ['Quests', 'Misiones']
  }
  const filters = {dex: '', hidden: '', quests: ''}
  const checkedProfiles = new WeakSet()
  const routeGraph = new Map()
  const hiddenCatalog = new Map()
  const cleanMap = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  function keepTrue(object, allowed) {
    return Object.fromEntries(allowed.filter(key => object?.[key] === true).map(key => [key, true]))
  }
  function validate(data) {
    if (checkedProfiles.has(data)) return
    checkedProfiles.add(data)
    for (const field of ['current','destination']) if (typeof data[field] !== 'string' || !Places.get(data[field])) delete data[field]
    data.visited = keepTrue(data.visited, Places.list().map(place => place.id))
    data.hidden = keepTrue(data.hidden, regions.flatMap(region => hiddenEntries(region).map(entry => entry.id)))
    data.dex = Object.fromEntries(species().filter(p => ['caught','ot'].includes(data.dex?.[p.id])).map(p => [p.id, data.dex[p.id]]))
    data.dexFilter = ['all','missing','caught','ot'].includes(data.dexFilter) ? data.dexFilter : 'all'
    data.dexOT = data.dexOT === true
    data.hideFound = data.hideFound === true
    data.progress = Object.fromEntries(regions.map(region => {
      const saved = data.progress?.[region]
      return [region, {
        badges: keepTrue(saved?.badges, gymData[region].map((_, index) => index)),
        milestones: keepTrue(saved?.milestones, [...milestones[region].map(row => row[0]), 'league']),
        tools: keepTrue(saved?.tools, Object.keys(tools))
      }]
    }))
    const seen = new Set()
    data.quests = (Array.isArray(data.quests) ? data.quests : []).slice(0, 300).flatMap(quest => {
      if (typeof quest?.title !== 'string' || !quest.title.trim() || !regions.includes(quest.region) ||
          typeof quest.id !== 'string' || !/^[\w-]{1,48}$/.test(quest.id) || seen.has(quest.id)) return []
      seen.add(quest.id)
      return [{
        id: quest.id, region: quest.region, title: quest.title.trim().slice(0, 100),
        note: typeof quest.note === 'string' ? quest.note.slice(0, 400) : '',
        place: Places.get(quest.place)?.region === quest.region ? quest.place : '', done: quest.done === true
      }]
    })
  }
  function journal() {
    state.v2 = cleanMap(state.v2)
    state.v2.journey = cleanMap(state.v2.journey)
    const data = state.v2.journey
    if (!regions.includes(data.region)) data.region = 'Kanto'
    if (!Object.hasOwn(sections, data.section)) data.section = 'map'
    validate(data)
    return data
  }
  function progress(region) {
    return journal().progress[region]
  }
  function badges(region) {
    const p = progress(region)
    return gymData[region].filter((_, index) => p.badges[index] === true).length
  }
  function maxLevel(region) {
    const p = progress(region)
    if (p.milestones.league === true) return 100
    if (region === 'Johto' && badges(region) === 8 && p.milestones.hooh === true) return 55
    return caps[region][badges(region)]
  }
  function blocked(region, need) {
    const p = progress(region)
    if (need === 'allbadges') return badges(region) < 8
    if (/^b[0-7]$/.test(need)) return p.badges[need.slice(1)] !== true
    if (Object.hasOwn(tools, need)) return p.tools[need] !== true
    return p.milestones[need] !== true
  }
  function requirement(region, need) {
    if (need === 'allbadges') return t('All eight badges', 'Las ocho medallas')
    if (/^b[0-7]$/.test(need)) {
      const gym = gymData[region][Number(need.slice(1))]
      return t(gym[2] + ' Badge', 'Medalla de ' + placeName(gym[0]))
    }
    if (Object.hasOwn(tools, need)) return t(...tools[need])
    const quest = milestones[region].find(row => row[0] === need)
    return quest ? t(quest[3], quest[4]) : need
  }
  function bindPlaces(region) {
    if (routeGraph.has(region)) return routeGraph.get(region)
    const counts = new Map()
    const definitions = legs[region].map(([path, needs = [], oneWay = false], group) => {
      const names = path.replaceAll('’', "'").split('|')
      for (const name of names) counts.set(name, (counts.get(name) || 0) + 1)
      return {names, needs, oneWay, group}
    })
    const edges = new Map()
    const connect = edge => {
      if (!edges.has(edge.from)) edges.set(edge.from, [])
      edges.get(edge.from).push(edge)
    }
    for (const {names, needs, oneWay, group} of definitions) {
      const places = names.map(name => Places.find(region, name))
      if (places.some(place => !place)) continue
      const anchors = places.map((place, index) =>
        index === 0 || index === places.length - 1 || counts.get(names[index]) === 1 ? index : -1
      ).filter(index => index >= 0)
      for (let i = 1; i < anchors.length; i++) {
        const start = anchors[i - 1], end = anchors[i]
        const from = places[start].id, to = places[end].id
        const via = names.slice(start + 1, end)
        connect({from, to, via, needs, group})
        if (!oneWay) connect({from: to, to: from, via: via.slice().reverse(), needs, group})
      }
    }
    routeGraph.set(region, edges)
    return edges
  }
  function pathsFrom(region, source, allowBlocked) {
    const edges = bindPlaces(region)
    const previous = new Map([[source, null]])
    const queue = [source]
    for (const from of queue) {
      for (const leg of edges.get(from) || []) {
        if (previous.has(leg.to) || !allowBlocked && leg.needs.some(need => blocked(region, need))) continue
        previous.set(leg.to, leg)
        queue.push(leg.to)
      }
    }
    return previous
  }
  function pathTo(previous, destination) {
    if (!previous.has(destination)) return null
    const path = []
    for (let edge = previous.get(destination); edge; edge = previous.get(edge.from)) path.push(edge)
    return path.reverse()
  }
  function plan(current, destination) {
    if (!current || !destination) return {status: 'unset', path: []}
    if (current.id === destination.id) return {status: 'arrived', path: []}
    const region = current.region
    const port = current.region === destination.region ? null : Places.find(region, ports[region])
    const target = port || destination
    const missing = []
    let path = pathTo(pathsFrom(region, current.id, false), target.id)
    if (!path) {
      path = pathTo(pathsFrom(region, current.id, true), target.id)
      if (!path) return {status: 'unknown', path: [], port}
      missing.push(...new Set(path.flatMap(leg => leg.needs.filter(need => blocked(region, need)))))
    }
    const needsFerry = Boolean(port && !regions.some(name => badges(name) >= 4))
    return {status: missing.length || needsFerry ? 'blocked' : 'ready', path, port, missing, needsFerry}
  }
  function titleFor(row) {
    return t(row[3], row[4])
  }
  function nextStep(region) {
    const count = badges(region)
    const p = progress(region)
    const quest = milestones[region].find(row => row[1] <= count && p.milestones[row[0]] !== true)
    if (quest) return {title: titleFor(quest), detail: t(quest[5], quest[6]), place: Places.find(region, quest[2])}
    const gym = gymData[region].find((_, index) => p.badges[index] !== true)
    if (gym) return {
      title: t('Challenge ' + gym[1], 'Reta a ' + gym[1]),
      detail: placeName(gym[0]) + ' · ' + gym[3],
      place: Places.find(region, gym[0])
    }
    if (p.milestones.league === true) return null
    return {
      title: t('Clear the Pokémon League', 'Completa la Liga Pokémon'),
      detail: t('Prepare for the Elite Four and complete the regional League finale.', 'Prepárate para el Alto Mando y completa el final de la Liga regional.'),
      place: Places.find(region, ['Kanto','Johto'].includes(region) ? 'Indigo Plateau' : 'Pokémon League')
    }
  }
  // Read only the published story checklist, never quest notes or trainer names.
  function gymAliases(place){
    if(!gymData[place.region]?.some(g=>g[0]===place.name))return []
    const base=place.name.replace(/ (City|Town)$/,'')
    return [place.name+' Gym',base+' Gym',place.name+' Pokémon Gym',base+' Pokémon Gym',...(spanish[place.name]?['Gimnasio de '+spanish[place.name]]:[])]
  }
  function storyAt(place, text) {
    const r=place.region, progress=state.v2?.journey?.progress?.[r]
    if(progress?.milestones?.league===true)return null
    const lines=String(text||'').slice(0,7000).split(/\r?\n/).filter(l=>!/[<>@:\[\]]/.test(l)).map(norm)
    const gym=gymData[r].findIndex(g=>g[0]===place.name)
    if(gym>=0 && progress?.badges?.[gym]!==true){
      const leader=gymData[r][gym][1].split(' / ').map(norm)
      if(lines.some(line=>/^(?:gym leader|leader|lider de gimnasio|lider) /.test(line)&&leader.some(n=>(' '+line+' ').includes(' '+n+' '))||
        gymAliases(place).some(name=>line===norm(name))))return 'gym'+gym
    }
    if(['Indigo Plateau','Pokémon League'].includes(place.name)&&lines.some(l=>/^(?:elite four|alto mando)\b/.test(l)))return 'league'
    const checklist=milestones[r].find(row=>row[1]<=Object.values(progress?.badges||{}).filter(v=>v===true).length&&progress?.milestones?.[row[0]]!==true)
    if(checklist&&Places.find(r,checklist[2])?.id===place.id)return checklist[0]
    return null
  }
  function storyLabel(place,id) {
    const r=place.region, p=state.v2?.journey?.progress?.[r]
    if(p?.milestones?.league===true)return ''
    if(id==='league'&&['Indigo Plateau','Pokémon League'].includes(place.name))return t('Elite Four challenge','Desafío del Alto Mando')
    if(/^gym[0-7]$/.test(id)){
      const i=Number(id.slice(3)),gym=gymData[r][i]
      if(gym[0]===place.name&&p?.badges?.[i]!==true)return t('Gym challenge','Desafío de gimnasio')+' · '+gym[1]
      return ''
    }
    const row=milestones[r].find(m=>m[0]===id&&Places.find(r,m[2])?.id===place.id)
    return row&&p?.milestones?.[id]!==true?t('Story stop','Parada de historia')+' · '+titleFor(row):''
  }
  function openStory(region){
    if(!regions.includes(region))return
    const data=journal()
    data.region=region;data.section='story'
    save();go('Journey')
  }
  function setCurrent(place) {
    const data = journal()
    data.current = place.id
    data.region = place.region
    data.visited[place.id] = true
    save()
  }
  function ingest(value, kind) {
    if (kind !== 'town' || typeof value !== 'string') return false
    const text = value.slice(0, 8192)
    const regionTerms = [...regions.map(region => [norm(region), region]), ['teselia', 'Unova']]
    const scope = [...new Set(regionTerms.filter(([word]) => norm(text).split(' ').includes(word)).map(([, region]) => region))]
    if (scope.length > 1) return false
    const matches = new Set()
    for (const line of text.split(/\r?\n/)) {
      const tokens = norm(line).split(' ').filter(word => !regionTerms.some(([label]) => word === label))
      const name = tokens.join(' ').replace(/^(?:you are in|location|ubicacion actual|ubicacion|estas en) /, '').replace(/^ruta /, 'route ')
      if (!name) continue
      const translated = Object.entries(aliases).find(([label]) => norm(label) === name)?.[1]
      for (const region of scope.length ? scope : regions) {
        const input = translated || name
        const place = Places.find(region, input)
        if (place && (norm(place.name) === norm(input) || place.terms.has(key(input)))) matches.add(place)
      }
    }
    if (matches.size !== 1) return false
    const [place] = matches
    setCurrent(place)
    if (typeof page !== 'undefined' && page === 'Journey') redraw()
    return true
  }
  const species = () => P.filter(p => p.base === p.id)
  function summary() {
    const data = journal()
    const values = species().map(p => data.dex[p.id])
    return {
      region: data.region,
      current: Places.get(data.current) || null,
      destination: Places.get(data.destination) || null,
      badges: badges(data.region),
      caught: values.filter(value => value === 'caught' || value === 'ot').length,
      ot: values.filter(value => value === 'ot').length,
      hidden: Object.values(data.hidden).filter(value => value === true).length,
      quests: data.quests.filter(item => item && item.done !== true).length,
      next: nextStep(data.region)
    }
  }

  function fieldButton(label, action, value, options = {}) {
    const cls = options.cls || 'chip'
    const attrs = options.pressed === undefined ? '' : ' aria-pressed="' + options.pressed + '"'
    return '<button type="button" class="' + cls + '" data-journey-action="' + action + '" data-journey-value="' + esc(value) + '"' + attrs + '>' + esc(label) + '</button>'
  }
  function labelFor(place) {
    return placeName(place.name) + ' · ' + regionName(place.region)
  }
  function selectPlace(id, label, selected, region = '') {
    const groups = (region ? [region] : regions).map(zone => {
      const places = Places.list('', zone).filter(place => place.region === zone).slice().sort((a, b) => placeName(a.name).localeCompare(placeName(b.name), state.language, {numeric: true}))
      return '<optgroup label="' + esc(regionName(zone)) + '">' + places.map(place =>
        '<option value="' + esc(place.id) + '"' + (place.id === selected ? ' selected' : '') + '>' + esc(placeName(place.name)) + '</option>'
      ).join('') + '</optgroup>'
    }).join('')
    return '<label class="field">' + label + '<select id="' + id + '" data-journey-field="' + id + '"><option value="">' +
      t('Select a place', 'Elige un lugar') + '</option>' + groups + '</select></label>'
  }
  function mapView(data, route) {
    const points = maps[data.region].map(([name, x, y]) => ({place: Places.find(data.region, name), x, y})).filter(point => point.place)
    const coords = new Map(points.map(point => [point.place.name, point]))
    const onRoute = new Set(route.path.map(leg => leg.group))
    const lines = []
    for (const [index, [names, needs = []]] of legs[data.region].entries()) {
      const split = names.split('|'), a = coords.get(split[0]), b = coords.get(split.at(-1))
      if (!a || !b) continue
      const highlight = Places.get(data.current)?.region === data.region && onRoute.has(index)
      const locked = needs.some(need => blocked(data.region, need))
      lines.push('<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y +
        '" class="' + (highlight ? 'journey-path' : '') + (locked ? ' journey-locked' : '') + '"/>')
    }
    const markers = points.map(({place, x, y}) => {
      const name = placeName(place.name)
      const label = name.replace(/ (?:City|Town|Island)$/, '').replace(/^Ciudad |^Pueblo |^Isla /, '')
      const flags = [place.id === data.current && 'journey-here', place.id === data.destination && 'journey-goal', data.visited[place.id] === true && 'journey-visited', place.name === ports[place.region] && 'journey-port'].filter(Boolean)
      return '<button type="button" class="journey-pin ' + flags.join(' ') + '" style="--x:' + x + '%;--y:' + y + '%" data-journey-action="pin" data-journey-value="' + esc(place.id) +
        '" aria-label="' + esc(name + (place.id === data.current ? ' · ' + t('Current location','Ubicación actual') : '')) + '" title="' + esc(name) + '">' +
        '<i aria-hidden="true"></i><span>' + esc(label) + '</span></button>'
    }).join('')
    return '<section class="card journey-map-card"><div class="between"><h2>' + esc(regionName(data.region)) +
      '</h2><span class="journey-meta">' + t('Schematic map', 'Mapa esquemático') + '</span></div>' +
      '<div class="journey-map" data-journey-region="' + data.region + '"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
      lines.join('') + '</svg>' + markers + '</div><div class="journey-legend">' +
      '<span class="journey-key-current">' + t('You are here', 'Estás aquí') + '</span><span class="journey-key-goal">' + t('Destination', 'Destino') +
      '</span><span class="journey-key-port">' + t('Ferry port', 'Puerto') + '</span><span class="journey-key-locked">' + t('Requirements', 'Requisitos') + '</span></div>' +
      '<p class="journey-meta">' + t('Select a town to set your destination. Use the route planner to set your current location.', 'Selecciona una localidad como destino. Indica tu ubicación en el planificador.') + '</p>' +
      '</section>'
  }
  function routeInstructions(route, current, destination) {
    const notices = {
      unset: ['Choose your current location and a destination.', 'Indica tu ubicación y un destino.'],
      arrived: ['You are already at this destination.', 'Ya estás en este destino.'],
      unknown: ['This trip has no verified connection in the planner. Open Locations for the nearby landmarks.', 'El planificador no tiene una conexión verificada para este trayecto. Consulta los lugares cercanos en Ubicaciones.']
    }
    if (Object.hasOwn(notices, route.status)) return '<p class="journey-message">' + t(...notices[route.status]) + '</p>'
    const missing = route.missing.map(need => requirement(current.region, need))
    if (route.needsFerry) missing.push(t('Unlock region travel with four badges', 'Desbloquea los viajes regionales con cuatro medallas'))
    const directions = route.path.map(leg => {
      const place = Places.get(leg.to)
      const via = leg.via.length ? t('Via ', 'Por ') + leg.via.map(placeName).join(' → ') : ''
      const boat = current.region === 'Hoenn' && [Places.get(leg.from).name, place.name].includes('Dewford Town')
      const boatHint = place.name === 'Slateport City' || Places.get(leg.from).name === 'Slateport City' ?
        t('Take Mr. Briney’s boat while it is running. Later, Surf through Routes 107–109.', 'Toma el barco del Sr. Arenque mientras esté en servicio. Después, usa Surf por las Rutas 107–109.') :
        t('Take Mr. Briney’s boat while it is running. Later, Surf through Routes 105–106.', 'Toma el barco del Sr. Arenque mientras esté en servicio. Después, usa Surf por las Rutas 105–106.')
      const text = [via, boat && boatHint].filter(Boolean).join(' · ')
      const checks = leg.needs.filter(need => blocked(current.region, need)).map(need => requirement(current.region, need))
      return '<li><b>' + esc(placeName(place.name)) + '</b>' +
        (text ? '<small>' + esc(text) + '</small>' : '') +
        (checks.length ? '<small class="journey-warn">' + esc(checks.join(' · ')) + '</small>' : '') + '</li>'
    })
    if (current.region === 'Kanto' && route.path.some(leg => Places.get(leg.to).name === 'Rock Tunnel')) {
      directions.push('<li class="journey-footnote">' + t('Flash helps illuminate Rock Tunnel.', 'Destello ayuda a iluminar el Túnel Roca.') + '</li>')
    }
    if (route.port) {
      directions.push('<li><b>' + t('Speak to the captain', 'Habla con el capitán') + '</b><small>' +
        esc(t('Choose ', 'Elige ') + regionName(destination.region)) + '</small><small>' +
        t('When you arrive, set your new current location to continue. A new regional story may start in its hometown.', 'Al llegar, indica tu nueva ubicación para continuar. Una historia regional nueva puede comenzar en su localidad inicial.') + '</small></li>')
    }
    return (missing.length ? '<p class="journey-message journey-warn" role="status">' + t('Before you leave', 'Antes de salir') +
      '<br><strong>' + esc(missing.join(' · ')) + '</strong></p>' : '') +
      '<ol class="journey-directions"><li><small>' + t('Start', 'Salida') + '</small><b>' + esc(placeName(current.name)) + '</b></li>' +
      directions.join('') + '</ol>'
  }
  function mapPanel(data, info) {
    const {current, destination, region} = info
    const route = plan(current, destination)
    const target = destination || current
    const toolsRegion = current?.region || region
    const ready = progress(toolsRegion).tools
    return '<div class="journey-columns">' + mapView(data, route) +
      '<section class="card journey-planner"><h2>' + t('Route planner', 'Planificador de rutas') + '</h2>' +
      '<div class="journey-endpoints">' + selectPlace('journey-current', t('Current location', 'Ubicación actual'), data.current) +
      selectPlace('journey-destination', t('Destination', 'Destino'), data.destination) + '</div>' +
      '<div class="journey-buttons">' + (destination ? fieldButton(t('I’m here', 'Estoy aquí'), 'arrive', destination.id) : '') +
      (target ? btn(t('Open location', 'Abrir ubicación'), 'place:' + target.id, 'map', 'chip') : '') + '</div>' +
      '<div class="journey-trip">' + routeInstructions(route, current, destination) + '</div>' +
      '<details' + (route.status === 'blocked' ? ' open' : '') + '><summary>' +
      esc(t('Ready to use · ', 'Listo para usar · ') + regionName(toolsRegion)) + '</summary>' +
      '<p class="journey-meta">' + t('Check a method when you can use it in the field, including any required badge or gear.', 'Marca un método cuando puedas usarlo fuera de combate, con la medalla o el equipo necesario.') +
      '</p><div class="journey-chipset">' + Object.entries(tools).map(([name, labels]) => fieldButton(t(...labels), 'tool', toolsRegion + '|' + name, {pressed: ready[name] === true})).join('') +
      '</div></details></section></div>' + nextCard(info.next)
  }
  function nextCard(next) {
    if (!next) return ''
    return '<section class="card journey-next"><div><small>' + t('Suggested next step', 'Siguiente paso sugerido') +
      '</small><h2>' + esc(next.title) + '</h2><p>' + esc(next.detail) + '</p></div>' +
      (next.place ? fieldButton(t('Plan route', 'Planificar ruta'), 'plan', next.place.id, {cls: 'btn'}) : '') + '</section>'
  }

  function searchField(id, value, label) {
    return '<label class="field">' + label + '<input id="' + id + '" data-journey-search="' + id +
      '" type="search" autocomplete="off" value="' + esc(value) + '"></label>'
  }
  function stageDone(region, id) {
    return progress(region).milestones[id] === true
  }
  function storyPanel(data, info) {
    const {region, next} = info
    const p = progress(region)
    const done = stageDone(region, 'league')
    const stats = '<section class="card journey-progress"><div><small>' + t('Badges', 'Medallas') + '</small><b>' +
      info.badges + '<span>/8</span></b></div><div><small>' + t('Level cap', 'Límite de nivel') +
      '</small><b>' + maxLevel(region) + '</b></div><div><small>' + t('Regional league', 'Liga regional') +
      '</small><b>' + (done ? t('Cleared', 'Completada') : t('In progress', 'Pendiente')) + '</b></div></section>'
    const gymRows = gymData[region].map(([name, leader, badge, kind], index) => {
      const place = Places.find(region, name)
      const checked = p.badges[index] === true
      const translatedType = kind.split(' / ').map(word => translate(word)).join(' / ')
      return '<li class="journey-check-row"><label><input type="checkbox" data-journey-check="badge" value="' + index +
        '"' + (checked ? ' checked' : '') + '><span><b>' + esc(placeName(name)) + '</b><small>' +
        esc(leader + ' · ' + translatedType + (state.language === 'en' ? ' · ' + badge + ' Badge' : '')) + '</small></span></label>' +
        (place ? fieldButton(t('Route', 'Ruta'), 'plan', place.id) : '') + '</li>'
    }).join('')
    const questRows = [...milestones[region], ['league',8,'','Clear the Pokémon League','Completa la Liga Pokémon','Finish the Elite Four and the story finale.','Termina el Alto Mando y el final de la historia.']]
      .map(row => {
        const place = Places.find(region, row[2])
        return '<li class="journey-check-row"><label><input type="checkbox" data-journey-check="milestone" value="' +
          row[0] + '"' + (stageDone(region, row[0]) ? ' checked' : '') + '><span><b>' + esc(titleFor(row)) + '</b><small>' +
          esc(t(row[5], row[6])) + '</small></span></label>' + (place ? fieldButton(t('Route', 'Ruta'), 'plan', place.id) : '') + '</li>'
      }).join('')
    return stats + nextCard(next) + '<div class="journey-columns journey-columns-even"><section class="card journey-list-card">' +
      '<h2>' + t('Gym badges', 'Medallas de gimnasio') + '</h2><p class="journey-meta">' +
      t('Suggested story order. Check the badges you have earned.', 'Orden sugerido de la historia. Marca las medallas que has ganado.') +
      '</p><ul class="journey-check-list">' + gymRows + '</ul></section><section class="card journey-list-card"><h2>' +
      t('Story objectives', 'Objetivos de historia') + '</h2><ul class="journey-check-list">' + questRows + '</ul></section></div>'
  }

  function optimizer(data, info) {
    const current = info.current?.region === data.region ? info.current : null
    const previous = current ? pathsFrom(data.region, current.id, false) : new Map()
    const reachable = [], discovery = []
    for (const place of Places.list('', data.region)) {
      const hasRoute = previous.has(place.id)
      const want = new Map()
      for (const {p, row} of place.encounters) {
        if (data.dex[p.base] === 'ot' || !data.dexOT && data.dex[p.base] === 'caught') continue
        if (row[2] === 'Water' && !progress(data.region).tools.surf) continue
        if (!want.has(p.base)) want.set(p.base, {p: D[p.base] || p, row})
      }
      if (!want.size) continue
      const suggestion = {place, want, distance: hasRoute ? pathTo(previous, place.id).length : 0}
      if (hasRoute) reachable.push(suggestion)
      else discovery.push(suggestion)
    }
    const rank = (a, b) => b.want.size - a.want.size || a.distance - b.distance || a.place.name.localeCompare(b.place.name)
    const suggestions = (reachable.length ? reachable : discovery).sort(rank).slice(0, 4)
    const rows = suggestions.map(({place, want, distance}) => {
      const picks = [...want.values()].slice(0, 4).map(({p, row}) => p.n + ' (' + translate(row[2]) + ')')
      return '<li class="journey-check-row"><div><b>' + esc(placeName(place.name)) + '</b><small>' +
        esc(want.size + t(' targets', ' objetivos') + (reachable.length ? ' · ' + distance + t(' route steps', ' pasos de ruta') : '')) +
        '</small><small>' + esc(picks.join(' · ')) + '</small></div>' + fieldButton(t('Route', 'Ruta'), 'plan', place.id) +
        btn(t('Encounters', 'Encuentros'), 'place:' + place.id, '', 'chip') + '</li>'
    }).join('')
    return '<section class="card journey-list-card journey-optimizer"><div class="between"><h2>' +
      t('Collection optimizer', 'Optimizador de colección') + '</h2>' + fieldButton(t('OT targets', 'Objetivos EO'), 'optimize', '', {pressed: Boolean(data.dexOT)}) +
      '</div><p class="journey-meta">' + (reachable.length ?
        t('Ranks places you can route to by the number of needed species, then by route steps.', 'Ordena los lugares accesibles por especies pendientes y luego por pasos de ruta.') :
        t('Ranks regional encounters by needed species. Route access is unverified for these picks.', 'Ordena encuentros regionales por especies pendientes. El acceso a estos lugares no está verificado.')) +
      ' ' + t('Check encounter methods, gear and time in Locations.', 'Consulta métodos, equipo y horario en Ubicaciones.') +
      '</p><ul class="journey-check-list">' + (rows || '<li class="empty">' + t('No matching encounters in this region.', 'No hay encuentros correspondientes en esta región.') + '</li>') +
      '</ul></section>'
  }
  function dexRows(data) {
    const query = key(filters.dex)
    const mode = data.dexFilter
    const matches = species().filter(p => {
      if (query && !key(p.n).includes(query) && Number(query) !== p.id) return false
      const status = data.dex[p.id]
      if (mode === 'missing') return !status
      if (mode === 'caught') return Boolean(status)
      if (mode === 'ot') return status === 'ot'
      return true
    })
    const rows = matches.map(p => {
      const val = data.dex[p.id]
      return '<li class="journey-dex-row">' + btn('<span>#' + pad(p.id) + '</span><b>' + esc(p.n) + '</b>', 'pk:' + p.id, '', 'journey-mon') +
        '<div class="journey-buttons">' + fieldButton(t('Caught', 'Capturado'), 'caught', p.id, {pressed: Boolean(val)}) +
        fieldButton(t('OT', 'EO'), 'ot', p.id, {pressed: val === 'ot'}) + '</div></li>'
    }).join('')
    return '<p class="journey-meta" aria-live="polite">' + matches.length + t(' species match', ' especies coinciden') +
      '</p><ul class="journey-dex-list">' + (rows || '<li class="empty">' + t('No species match this filter.', 'No hay especies que coincidan con el filtro.') + '</li>') +
      '</ul>'
  }
  function dexPanel(data, info) {
    const modes = {all: ['All','Todos'], missing: ['Missing','Pendientes'], caught: ['Caught','Capturados'], ot: ['OT','EO']}
    return '<section class="card journey-list-card"><div class="between"><h2>' + t('Living Dex', 'Pokédex viviente') + '</h2><div class="journey-chipset">' +
      '<span class="journey-stat">' + info.caught + '/' + species().length + ' ' + t('caught', 'capturados') +
      '</span><span class="journey-stat">' + info.ot + ' ' + t('original trainer', 'entrenador original') +
      '</span></div></div><p class="journey-meta">' +
      t('Track one entry per base species in the bundled catalog. Mark OT for your own Pokémon. The catalog includes species with no recorded wild encounter.', 'Registra una entrada por especie base del catálogo integrado. Marca EO para tus propios Pokémon. El catálogo incluye especies sin encuentro salvaje registrado.') +
      '</p>' + searchField('dex', filters.dex, t('Species name or Pokédex number', 'Nombre o número de Pokédex')) +
      '<div class="journey-chipset">' + Object.entries(modes).map(([mode, label]) => fieldButton(t(...label), 'dexmode', mode, {pressed: (data.dexFilter || 'all') === mode})).join('') +
      '</div><div id="journey-dex-rows">' + dexRows(data) + '</div></section>' + optimizer(data, info)
  }

  function hiddenEntries(region) {
    if (hiddenCatalog.has(region)) return hiddenCatalog.get(region)
    const rows = new Map()
    for (const item of I) {
      for (const [method, zone, location, clue] of item.src) {
        if (zone !== region || method !== 'Hidden') continue
        const id = JSON.stringify([zone, item.n, location, clue])
        rows.set(id, {id, item, location, clue, place: Places.find(region, location)})
      }
    }
    const entries = [...rows.values()].sort((a, b) => a.location.localeCompare(b.location, 'en', {numeric: true}) || a.item.n.localeCompare(b.item.n))
    hiddenCatalog.set(region, entries)
    return entries
  }
  function hiddenRows(data) {
    const query = key(filters.hidden)
    const entries = hiddenEntries(data.region)
    const matches = entries.filter(({id, item, location, clue}) => (!data.hideFound || data.hidden[id] !== true) &&
      (!query || key([item.n, location, placeName(location), clue].join(' ')).includes(query)))
    const rows = matches.map(({id, item, location, clue, place}) =>
      '<li class="journey-check-row"><label><input type="checkbox" data-journey-check="hidden" value="' + esc(id) + '"' +
      (data.hidden[id] === true ? ' checked' : '') + '><span><b>' + esc(item.n) + '</b><small>' +
      esc(placeName(location) + (clue ? ' · ' + clue : '')) + '</small></span></label>' +
      (place ? btn(t('Location', 'Ubicación'), 'place:' + place.id, '', 'chip') : '') + '</li>'
    ).join('')
    const found = entries.filter(({id}) => data.hidden[id] === true).length
    return '<p class="journey-meta" aria-live="polite">' + found + '/' + entries.length + ' ' + t('collected', 'recogidos') +
      ' · ' + matches.length + ' ' + t('matching entries', 'resultados') + '</p><ul class="journey-check-list">' +
      (rows || '<li class="empty">' + t('No matching item locations.', 'No hay ubicaciones de objetos que coincidan.') + '</li>') +
      '</ul>'
  }
  function hiddenPanel(data) {
    return '<section class="card journey-list-card"><div class="between"><h2>' + t('Hidden items', 'Objetos ocultos') +
      '</h2>' + fieldButton(t('Hide collected', 'Ocultar recogidos'), 'hidefound', '', {pressed: data.hideFound === true}) +
      '</div><p class="journey-meta">' + t('Check off each listed location after collecting its item. Some clues include field move or postgame requirements.', 'Marca cada lugar tras recoger su objeto. Algunas pistas incluyen requisitos de movimientos de campo o posjuego.') +
      '</p>' + searchField('hidden', filters.hidden, t('Find by item, location or clue', 'Busca por objeto, ubicación o pista')) +
      '<div id="journey-hidden-rows">' + hiddenRows(data) + '</div></section>'
  }

  function questRows(data) {
    const list = data.quests.filter(quest => quest && quest.region === data.region)
    const fold=typeof searchFold==='function'?searchFold:key
    const query = fold(filters.quests)
    const rows = list.filter(quest => !query || fold(quest.title + ' ' + quest.note).includes(query)).map(quest => {
      const place = Places.get(quest.place)
      return '<li class="journey-check-row"><label><input type="checkbox" data-journey-check="quest" value="' + esc(quest.id) +
        '"' + (quest.done ? ' checked' : '') + '><span><b translate="no">' + esc(quest.title) + '</b>' +
        (quest.note ? '<small translate="no">' + esc(quest.note) + '</small>' : '') + (place ? '<small>' + esc(labelFor(place)) + '</small>' : '') +
        '</span></label>' + (place ? fieldButton(t('Route', 'Ruta'), 'plan', place.id) : '') +
        fieldButton(t('Remove','Quitar'), 'removequest', quest.id) + '</li>'
    }).join('')
    return '<ul class="journey-check-list">' + (rows || '<li class="empty">' + t('No quests match this view.', 'No hay misiones que coincidan.') + '</li>') + '</ul>'
  }
  function questPanel(data, info) {
    return '<div class="journey-columns journey-columns-even"><section class="card journey-list-card"><h2>' + t('Quest log', 'Diario de misiones') +
      '</h2><p class="journey-meta">' + t('Keep your own goals by region. Built-in story objectives are on the Story tab.', 'Guarda tus propios objetivos por región. Los objetivos de la historia están en la pestaña Historia.') +
      '</p>' + searchField('quests', filters.quests, t('Search quests', 'Busca misiones')) + '<div id="journey-quests-rows">' +
      questRows(data) + '</div></section><section class="card journey-list-card"><h2>' + t('Add a quest', 'Añadir misión') +
      '</h2><form id="journey-quest-form"><label class="field">' + t('Objective', 'Objetivo') +
      '<input name="title" maxlength="100" required></label><label class="field">' + t('Notes', 'Notas') +
      '<textarea name="note" rows="3" maxlength="400"></textarea></label>' +
      selectPlace('journey-quest-place', t('Location (optional)', 'Ubicación (opcional)'), info.current?.region === data.region ? info.current.id : '', data.region) +
      '<button type="submit" class="btn">' + t('Add quest', 'Añadir misión') + '</button></form></section></div>'
  }

  function sources() {
    return '<details class="journey-help"><summary>' + t('How Journey works and sources', 'Cómo funciona y fuentes') +
      '</summary><p>' + t(
        'The schematic highlights curated story corridors. The planner prefers routes with requirements you have checked. Direct paths, optional shortcuts, flying and postgame travel may be missing. Your progress is edited manually or, for your current location, updated from a reviewed PulseVision town capture.',
        'El esquema destaca tramos de la historia. El planificador prefiere rutas con requisitos cumplidos. Pueden faltar rutas directas, atajos, vuelos y viajes del posjuego. Puedes editar el progreso manualmente y actualizar tu ubicación desde una captura de localidad revisada en PulseVision.'
      ) + '</p><div class="journey-chipset">' + ext(guideUrl, t('Five-region walkthrough','Guía de las cinco regiones')) +
      ext(regionUrl, t('Regional travel','Viajes regionales')) + ext(capsUrl, t('Level caps','Límites de nivel')) +
      ext(johtoUrl, t('Johto story guide','Guía de Johto')) + '</div></details>'
  }
  function view() {
    const data = journal()
    const info = summary()
    const panel = {map: mapPanel, story: storyPanel, dex: dexPanel, hidden: hiddenPanel, quests: questPanel}[data.section]
    return '<div id="journey-view" class="journey-view stack"><div class="journey-header">' +
      '<div>' + title(t('Journey', 'Viaje')) + '<p>' + t('Plan your route and track your progress across five regions.', 'Planifica tu ruta y registra tu progreso en cinco regiones.') +
      '</p></div>' + (info.current ? '<span class="journey-stat">' + ic('pin', 16) + esc(labelFor(info.current)) + '</span>' : '') +
      '</div><nav class="journey-regions" aria-label="' + t('Regions', 'Regiones') + '">' +
      regions.map(region => fieldButton(regionName(region), 'region', region, {pressed: region === data.region})).join('') +
      '</nav><nav class="journey-sections" aria-label="' + t('Journey sections', 'Secciones de Viaje') + '">' +
      Object.entries(sections).map(([section, labels]) => fieldButton(t(...labels), 'section', section, {pressed: section === data.section})).join('') +
      '</nav>' + (typeof GamePresence!=='undefined'?GamePresence.storySlot():'') + panel(data, info) + sources() + '</div>'
  }
  function redraw(trigger) {
    const root = document.getElementById('journey-view')
    if (!root) return
    const selectors = ['journeyAction', 'journeyValue', 'journeyCheck', 'journeyField']
    const focusProps = trigger ? selectors.filter(key => trigger.dataset[key]).map(key => [key, trigger.dataset[key]]) : []
    root.outerHTML = view()
    if (!focusProps.length) return
    const next = document.getElementById('journey-view')
    if (!next) return
    const match = Array.from(next.querySelectorAll('[data-journey-action], [data-journey-check], [data-journey-field]')).find(control =>
      focusProps.every(([key, value]) => control.dataset[key] === value) && (!trigger.matches('input') || control.value === trigger.value)
    )
    match?.focus({preventScroll: true})
  }
  function focus(placeId, trigger) {
    const place = Places.get(placeId)
    if (!place) return false
    const data = journal()
    data.destination = place.id
    data.region = place.region
    data.section = 'map'
    save()
    if (typeof page !== 'undefined' && page === 'Journey') {
      redraw(trigger)
      if (trigger?.dataset.journeyAction === 'plan') document.getElementById('journey-destination')?.focus({preventScroll: true})
    }
    return true
  }
  function click(event) {
    const control = event.target.closest('[data-journey-action]')
    if (!control) return
    const {journeyAction: action, journeyValue: value} = control.dataset
    const data = journal()
    if (action === 'region' && regions.includes(value)) data.region = value
    else if (action === 'section' && Object.hasOwn(sections, value)) {
      if(typeof trackPaneChange==='function')trackPaneChange(()=>{data.section=value})
      else data.section=value
    }
    else if (['pin','plan'].includes(action)) return focus(value, control)
    else if (action === 'arrive' && Places.get(value)) {
      setCurrent(Places.get(value))
      redraw(control)
      return
    }
    else if (action === 'tool') {
      const [region, tool] = value.split('|')
      if (!regions.includes(region) || !Object.hasOwn(tools, tool)) return
      const available = progress(region).tools
      available[tool] = available[tool] !== true
    } else if (['caught','ot'].includes(action) && D[value]?.base === Number(value)) {
      const old = data.dex[value]
      if (action === 'caught' && old) delete data.dex[value]
      else data.dex[value] = action === 'ot' && old !== 'ot' ? 'ot' : 'caught'
    } else if (action === 'dexmode' && ['all','missing','caught','ot'].includes(value)) {
      data.dexFilter = value
    } else if (action === 'optimize') data.dexOT = !data.dexOT
    else if (action === 'hidefound') {
      data.hideFound = !data.hideFound
    } else if (action === 'removequest') data.quests = data.quests.filter(item => item?.id !== value)
    else return
    save()
    redraw(control)
  }
  function change(event) {
    const control = event.target
    const check = control.dataset.journeyCheck
    if (!check && !control.dataset.journeyField) return
    const data = journal()
    const {value, checked} = control
    if (check === 'badge' && /^[0-7]$/.test(value)) progress(data.region).badges[value] = checked
    else if (check === 'milestone' && (value === 'league' || milestones[data.region].some(row => row[0] === value))) {
      progress(data.region).milestones[value] = checked
    } else if (check === 'hidden' && hiddenEntries(data.region).some(entry => entry.id === value)) {
      if (checked) data.hidden[value] = true
      else delete data.hidden[value]
      save()
      updateRows('hidden', value)
      return
    } else if (check === 'quest') {
      const item = data.quests.find(quest => quest?.id === value)
      if (!item) return
      item.done = checked
    } else if (control.dataset.journeyField === 'journey-current') {
      const place = Places.get(value)
      if (place) {
        setCurrent(place)
        return redraw(control)
      }
      delete data.current
    } else if (control.dataset.journeyField === 'journey-destination') {
      if (Places.get(value)) return focus(value, control)
      delete data.destination
    } else return
    save()
    redraw(control)
  }
  function updateRows(section, value) {
    const el = document.getElementById('journey-' + section + '-rows')
    if (!el) return
    const renderer = {dex: dexRows, hidden: hiddenRows, quests: questRows}[section]
    el.innerHTML = renderer(journal())
    if (value) Array.from(el.querySelectorAll('input')).find(control => control.value === value)?.focus({preventScroll: true})
  }
  function input(event) {
    const section = event.target.dataset.journeySearch
    if (!Object.hasOwn(filters, section)) return
    filters[section] = event.target.value
    updateRows(section)
  }
  function submit(event) {
    const form = event.target
    if (form.id !== 'journey-quest-form') return
    event.preventDefault()
    const data = journal()
    const title = form.elements.title.value.trim().slice(0, 100)
    if (!title || data.quests.length >= 300) return
    const place = Places.get(form.elements['journey-quest-place'].value)
    data.quests.push({
      id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9),
      region: data.region, title, note: form.elements.note.value.trim().slice(0, 400),
      place: place?.region === data.region ? place.id : '', done: false
    })
    save()
    redraw()
    document.getElementById('journey-quest-form')?.elements.title.focus()
  }
  document.addEventListener('click', click)
  document.addEventListener('change', change)
  document.addEventListener('input', input)
  document.addEventListener('submit', submit)

  return {view, summary, collection:()=>journal().dex, focus, ingest, storyAt, storyLabel, openStory, aliases, gymAliases, selectSection(k){if(Object.hasOwn(sections,k))journal().section=k}}
})()
