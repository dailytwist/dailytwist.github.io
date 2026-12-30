/* theme | words | the true fact that the leftover letters spell */
const LABEL = {}, PLAIN = w => { const p = w.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); LABEL[p] = w; return p; };
const THEMES = ((typeof window !== 'undefined' && window.THEMES_LOCAL) || `Ocean life|OCTOPUS DOLPHIN SEAHORSE STARFISH LOBSTER JELLYFISH WHALE SQUID TURTLE SHARK WALRUS STINGRAY CORAL URCHIN|An octopus has three hearts and blue blood
Busy bees|HIVE NECTAR POLLEN QUEEN DRONE WORKER HONEYCOMB SWARM STING BEEKEEPER BLOSSOM COLONY LARVA|Bees tell each other where flowers are by dancing
Space|PLANET COMET GALAXY ORBIT ROCKET SATURN NEBULA ASTEROID ECLIPSE GRAVITY JUPITER METEOR NEPTUNE CRATER|A day on Venus is longer than its year
In the kitchen|SPATULA WHISK KETTLE TOASTER BLENDER SAUCEPAN LADLE GRATER COLANDER APRON TEASPOON FREEZER SKILLET|A melted snack led to the microwave oven
Music|GUITAR VIOLIN TRUMPET DRUMS MELODY RHYTHM CHORUS ORCHESTRA HARMONY CELLO FLUTE CONCERT SINGER|A grand piano has over two hundred strings
Weather|THUNDER RAINBOW BLIZZARD HURRICANE SUNSHINE DRIZZLE TORNADO HUMIDITY FORECAST FROST BREEZE CLOUD|Lightning is hotter than the surface of the sun
Fruit bowl|CHERRY MANGO PINEAPPLE COCONUT APRICOT GRAPE PAPAYA ORANGE BLUEBERRY WATERMELON KIWI PEACH PLUM|A banana is a berry but a strawberry is not
Cats|WHISKERS KITTEN PURR TABBY SIAMESE PERSIAN CATNIP CLAWS COLLAR SCRATCH MEOW PAWS HUNTER NAPPING|A group of cats is called a clowder
Dogs|BEAGLE POODLE TERRIER LABRADOR HUSKY BULLDOG COLLIE CORGI GREYHOUND SPANIEL PUPPY LEASH KENNEL|Dalmatian puppies are born without any spots
By train|STATION ENGINE TICKET PLATFORM CARRIAGE RAILWAY WHISTLE TUNNEL SIGNAL CONDUCTOR PASSENGER STEAM EXPRESS|The first bullet train line opened in Japan
In the garden|TULIP SHOVEL COMPOST SEEDS GREENHOUSE ROSES WHEELBARROW LAVENDER HEDGE RAKE TOMATO PATIO BULBS|Young sunflowers turn to follow the sun
Coffee shop|ESPRESSO LATTE CAPPUCCINO MOCHA BARISTA CROISSANT MUFFIN TEAPOT CREAM SUGAR NAPKIN ROAST DECAF|Coffee beans are really the seeds of a fruit
Dinosaurs|TRICERATOPS RAPTOR FOSSIL STEGOSAURUS JURASSIC SKELETON TRIASSIC REPTILE CLAWS TAIL HERBIVORE PREDATOR|Birds are the living relatives of dinosaurs
Camping trip|TENT CAMPFIRE BACKPACK LANTERN MARSHMALLOW COMPASS FOREST HIKING CANTEEN TRAIL MOSQUITO HAMMOCK|Moss does not only grow on the north side of trees
Winter sports|SKIING SNOWBOARD HOCKEY SLEDDING BOBSLED SKATING BIATHLON LUGE SLALOM HELMET GOGGLES SNOWSHOE|Olympic curling stones come from Scotland
Chess|BISHOP KNIGHT QUEEN CASTLE PAWN CHECKMATE GAMBIT OPENING ENDGAME STALEMATE SACRIFICE BOARD RANK|The longest possible game runs thousands of moves
On the farm|TRACTOR BARN CHICKEN HARVEST ORCHARD PASTURE ROOSTER SHEEP HAYSTACK FARMER WHEAT STABLE SCARECROW|Goats have rectangular pupils in their eyes
Birds|SPARROW EAGLE PENGUIN PARROT OSTRICH PELICAN TOUCAN SWALLOW ROBIN PEACOCK FALCON HERON MAGPIE|Flamingos get their pink from the food they eat
Colors|CRIMSON TURQUOISE LAVENDER EMERALD SCARLET INDIGO MAROON AMBER VIOLET MAGENTA CHARCOAL IVORY TEAL|The color orange was named after the fruit
Breakfast|PANCAKE WAFFLE CEREAL BACON SAUSAGE OMELET BAGEL YOGURT GRANOLA TOAST PORRIDGE JUICE MUFFIN HONEY|Forty liters of maple sap make one of syrup
Detective story|CLUE SUSPECT WITNESS ALIBI MOTIVE EVIDENCE MAGNIFIER NOTEBOOK MYSTERY DISGUISE VERDICT FOOTPRINT INSPECTOR|Koalas have fingerprints much like human ones
At the beach|SANDCASTLE UMBRELLA SEASHELL SURFBOARD TOWEL SUNSCREEN SNORKEL LIFEGUARD SEAGULL WAVES PIER DRIFTWOOD|Some beach sand was made by parrotfish
The human body|SHOULDER ELBOW KIDNEY STOMACH SKELETON MUSCLE FINGER EYELASH ANKLE SPINE HEART BRAIN LUNGS KNEECAP|The smallest bone in your body is in your ear
Cheese board|CHEDDAR MOZZARELLA GOUDA PARMESAN BRIE FETA RICOTTA HALLOUMI MANCHEGO CAMEMBERT STILTON GRUYERE|The holes in Swiss cheese are known as eyes
Gemstones|DIAMOND RUBY SAPPHIRE EMERALD TOPAZ AMETHYST GARNET OPAL TURQUOISE JADE PERIDOT QUARTZ ZIRCON|Pearls will slowly dissolve in vinegar
Cars|BUMPER ENGINE GEARBOX HEADLIGHT SEATBELT EXHAUST MIRROR PEDAL RADIATOR TIRES CLUTCH DASHBOARD|The first speeding ticket was for eight miles an hour
At the movies|DIRECTOR POPCORN ACTOR SCREEN PREMIERE SCRIPT COMEDY CAMERA SEQUEL STUDIO ANIMATION CINEMA SOUNDTRACK|Movie trailers were once shown after the film
Baking day|FLOUR YEAST DOUGH CINNAMON BUTTER FROSTING COOKIE BROWNIE PASTRY SPRINKLES CUPCAKE RECIPE CARAMEL|Vanilla comes from the pods of an orchid
Trees|MAPLE WILLOW BIRCH CEDAR CHESTNUT SYCAMORE CYPRESS HAZEL MAGNOLIA BAOBAB POPLAR JUNIPER EUCALYPTUS|The tallest tree on earth is a coast redwood
Rivers|AMAZON NILE MISSISSIPPI THAMES GANGES VOLGA MEKONG RHINE YANGTZE COLORADO ZAMBEZI SEINE CONGO|The Danube passes through ten countries
Capitals of Europe|LONDON PARIS MADRID BERLIN VIENNA PRAGUE LISBON ATHENS DUBLIN OSLO BRUSSELS WARSAW BUDAPEST AMSTERDAM|Rome has a whole country inside it
Desert|CACTUS CAMEL DUNES OASIS SCORPION SAHARA MIRAGE LIZARD NOMAD SANDSTORM CARAVAN RATTLESNAKE CANYON|The largest desert on earth is Antarctica
Mountains|SUMMIT GLACIER CLIMBER AVALANCHE VALLEY RIDGE ALPINE BOULDER SHERPA CABIN ALTITUDE SLOPE HIKER|Everest still grows a little every year
Insects|BEETLE DRAGONFLY GRASSHOPPER LADYBUG CRICKET MOSQUITO TERMITE FIREFLY MANTIS CATERPILLAR HORNET MOTH|Butterflies can taste with their feet
Back to school|TEACHER HOMEWORK LIBRARY BACKPACK SCIENCE HISTORY RECESS CALCULATOR GEOGRAPHY NOTEBOOK ERASER RULER|Pencil lead is really graphite and clay
At the office|STAPLER MEETING PRINTER KEYBOARD DEADLINE CALENDAR MANAGER PAPERCLIP SCHEDULE ENVELOPE FOLDER|The first computer mouse was made of wood
Under the big top|ACROBAT JUGGLER CLOWN TIGHTROPE RINGMASTER UNICYCLE COSTUME AUDIENCE MAGICIAN STILTS TENT APPLAUSE|The leotard is named after a trapeze artist
Pirates|TREASURE PARROT CUTLASS ANCHOR ISLAND COMPASS PLANK SAILS BARREL CANNON SKULL GALLEON CREW|Real pirates voted to choose their captain
Castles|KNIGHT DRAWBRIDGE MOAT TOWER DUNGEON THRONE ARMOR CATAPULT BANNER COURTYARD ARCHER JESTER BANQUET|Castle stairs often turned clockwise
Ancient Egypt|PHARAOH SPHINX PAPYRUS MUMMY NILE SCARAB TOMB HIEROGLYPH OBELISK CLEOPATRA DESERT GIZA CARTOUCHE|The Great Pyramid once wore smooth white stone
Photography|CAMERA SHUTTER TRIPOD LENS FLASH PORTRAIT EXPOSURE APERTURE FILTER NEGATIVE DARKROOM ZOOM FOCUS|The first photo took hours to capture
Game night|DICE CHECKERS DOMINO CARDS PUZZLE STRATEGY TOKEN TIMER PLAYER WINNER BACKGAMMON RULEBOOK BLUFF|Opposite sides of a die always add up to seven
Math class|ALGEBRA GEOMETRY FRACTION TRIANGLE EQUATION DECIMAL DIVISION MULTIPLY RADIUS PERCENT SQUARE|Forty is the only number spelled in ABC order
At the airport|PASSPORT RUNWAY LUGGAGE PILOT BOARDING TERMINAL SECURITY DEPARTURE ARRIVAL SUITCASE TAKEOFF GATE|Planes have round windows to spread the pressure
Flowers|ORCHID DAISY SUNFLOWER MARIGOLD DAFFODIL LILY CARNATION IRIS VIOLET PEONY HYDRANGEA POPPY JASMINE|Tulips keep growing after they are cut
Vegetables|BROCCOLI SPINACH POTATO CUCUMBER ONION PEPPER LETTUCE CELERY EGGPLANT RADISH ZUCCHINI PUMPKIN|Early carrots were purple not orange
Italian dinner|SPAGHETTI LASAGNA RAVIOLI RISOTTO GNOCCHI PESTO TIRAMISU FOCACCIA GELATO BRUSCHETTA MINESTRONE|Italy has over three hundred pasta shapes
Polar animals|PENGUIN WALRUS REINDEER SEAL NARWHAL ORCA MUSKOX LEMMING KRILL BELUGA PUFFIN ALBATROSS|Under white fur a polar bear has black skin
Rainforest|JAGUAR TOUCAN MONKEY ANACONDA ORCHID CANOPY TAPIR MACAW LIANA PIRANHA VINES CAPYBARA IGUANA|Sloths can hold their breath longer than dolphins
At the theater|CURTAIN STAGE SPOTLIGHT COSTUME REHEARSAL SCRIPT AUDIENCE DIALOGUE BALCONY ENCORE TRAGEDY COMEDY|Actors say break a leg to wish good luck
Newspaper|HEADLINE REPORTER EDITOR COLUMN INTERVIEW ARTICLE DEADLINE CARTOON PHOTOGRAPH JOURNALIST EDITION PRESS|The first crossword was shaped like a diamond
Time|MINUTE SECOND CALENDAR MIDNIGHT STOPWATCH DECADE SUNDIAL YESTERDAY TOMORROW HOURGLASS ALARM MORNING|Days are getting longer by a tiny bit each century
On your bike|HANDLEBAR HELMET SADDLE BRAKES SPOKES CHAIN TIRES BASKET GEARS WHEELS PUNCTURE CYCLIST KICKSTAND|The first bicycles had no pedals at all
Hats|SOMBRERO FEDORA BERET BOWLER HELMET BONNET BEANIE CROWN TIARA TRICORN VISOR TOPHAT DEERSTALKER|Panama hats were first made in Ecuador
Wardrobe|SWEATER JACKET TROUSERS SCARF SNEAKERS PAJAMAS CARDIGAN MITTENS RAINCOAT SANDALS SLIPPERS BLOUSE|High heels were first worn by men on horses
Toy box|MARBLES KITE DOLLHOUSE ROBOT BLOCKS PUPPET TRAINSET SKATEBOARD JIGSAW SCOOTER YOYO SPINNER|The teddy bear was named after a president
Computers|KEYBOARD MONITOR INTERNET SOFTWARE PASSWORD BROWSER MEMORY PROCESSOR WIRELESS DOWNLOAD CURSOR PIXEL|A real moth was once logged as a computer bug
Volcanoes|LAVA MAGMA CRATER ERUPTION GRANITE BASALT EARTHQUAKE GEYSER OBSIDIAN LIMESTONE TECTONIC SUMMIT|Pumice is a rock that can float on water
Tea time|CHAMOMILE PEPPERMINT JASMINE KETTLE INFUSER BISCUIT MATCHA OOLONG SAUCER TEAPOT GINGER LEMON HONEY|Black and green tea come from the same plant
On safari|ELEPHANT GIRAFFE LEOPARD CHEETAH RHINOCEROS HYENA WARTHOG BUFFALO ANTELOPE MEERKAT SAVANNA CROCODILE|No two zebras have the same stripes
Ice cream|PISTACHIO CHOCOLATE STRAWBERRY SPRINKLES WAFFLE SUNDAE CARAMEL SCOOP SORBET BANANA SPOON HAZELNUT|Ice cream cones took off at a world fair
Sports day|BASKETBALL TENNIS BASEBALL SWIMMING GYMNASTICS WRESTLING CRICKET ARCHERY ROWING FENCING MARATHON|Golf has been played on the moon
Soccer|GOALKEEPER PENALTY STRIKER REFEREE STADIUM DEFENDER CORNER WHISTLE OFFSIDE HEADER TROPHY KICKOFF|The first world cup was held in Uruguay
Islands|ICELAND MADAGASCAR SICILY HAWAII JAMAICA CYPRUS TASMANIA BALI GREENLAND MALTA ZANZIBAR BORNEO CUBA|Sweden has more islands than any other country
Astronauts|SPACESUIT LAUNCHPAD CAPSULE HELMET SATELLITE COUNTDOWN OXYGEN MODULE APOLLO TELESCOPE MISSION SHUTTLE|Astronauts grow a little taller in space
Fresh bread|BAGUETTE SOURDOUGH CIABATTA BRIOCHE PRETZEL TORTILLA FOCACCIA CROUTON CRUST LOAF BAGEL PITA NAAN|Stale bread was once used to erase pencil
Sailing|ANCHOR HARBOR SAILOR CAPTAIN LIGHTHOUSE RUDDER STARBOARD NAVIGATE COMPASS KAYAK YACHT CANOE FERRY|Port is always the left side facing forward
Grand hotel|RECEPTION LOBBY ELEVATOR SUITE BREAKFAST LUGGAGE CONCIERGE PILLOW BALCONY MINIBAR TOWELS VACATION|One Swedish hotel is rebuilt from ice each year
Languages|SPANISH FRENCH ARABIC JAPANESE ITALIAN GERMAN PORTUGUESE SWAHILI KOREAN HINDI GREEK TURKISH|Papua New Guinea has over eight hundred languages
Night animals|RACCOON HEDGEHOG BADGER FIREFLY LEOPARD OPOSSUM SKUNK MOTH COYOTE KIWI AARDVARK HAMSTER BUSHBABY|Owls turn their heads but cannot move their eyes
Inventions|TELEPHONE LIGHTBULB AIRPLANE VACCINE COMPASS WHEEL BICYCLE RADIO PENICILLIN ZIPPER BATTERY ENGINE|Bubble wrap began life as a textured wallpaper
The elements|HYDROGEN OXYGEN CARBON HELIUM SILVER COPPER NITROGEN MERCURY CALCIUM PLATINUM SODIUM NEON IODINE|The letter J is missing from the periodic table
Picnic|BLANKET LEMONADE BASKET COOKIES WATERMELON SUNSHINE SALAD NAPKINS CUTLERY CHEESE ANTS BERRIES|The sandwich is named after an English earl
Fun fair|CAROUSEL COASTER TICKETS POPCORN LEMONADE PRIZE BALLOON LIGHTS ARCADE CANDYFLOSS TEACUPS|The first Ferris wheel opened in Chicago
Go fish|SALMON TROUT TUNA HERRING SARDINE MACKEREL PIRANHA SWORDFISH HALIBUT CATFISH ANCHOVY GOLDFISH|Every clownfish starts its life as a male
Snow day|IGLOO SNOWMAN BLIZZARD ICICLE FROST MITTENS SHOVEL FREEZING AVALANCHE GLACIER WINTER SNOWBALL|Every snow crystal has six sides
Architecture|SKYSCRAPER BRIDGE COLUMN ARCHES BALCONY DOME STAIRCASE FOUNTAIN CHIMNEY TERRACE BLUEPRINT FACADE|The Eiffel Tower grows taller in summer
Art studio|CANVAS PAINTBRUSH SKETCH EASEL PORTRAIT SCULPTURE GALLERY PALETTE WATERCOLOR MURAL CHARCOAL MUSEUM|The Mona Lisa has no eyebrows`).split('\n').map(l => { const [name, w, fact] = l.split('|'); return { name, words: w.split(' ').map(PLAIN), fact }; });
/* packs the words so that the squares left over are exactly the letters of the fact */
function makeGrid(theme, rnd, level) {
  const F = theme.fact.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, ''), DIR = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]].slice(0, { easy: 2, medium: 4, hard: 8 }[level]), T = theme.words.reduce((a, w) => a + w.length, 0), sz = [];
  for (let c = 9; c <= 12; c++) for (let r = c; r <= c + 3; r++) { const cover = c * r - F.length; if (cover >= T * .8 && cover <= T * .97) sz.push([c, r]); }
  if (!sz.length) for (let c = 9; c <= 12; c++) for (let r = c; r <= c + 3; r++) if (c * r - F.length >= T * .72 && c * r - F.length <= T) sz.push([c, r]);
  sz.sort((a, b) => Math.abs((a[0] * a[1] - F.length) / T - .91) - Math.abs((b[0] * b[1] - F.length) / T - .91));
  for (let at = 0; at < 6000; at++) {
    const [C, R] = sz[Math.floor(at / 40) % Math.min(sz.length, 5)], g = Array(C * R).fill(''), pos = {}; let left = C * R, ok = true;
    const ws = theme.words.slice().sort((a, b) => b.length - a.length || (rnd() < .5 ? -1 : 1)); if (rnd() < .6) { const i = 1 + Math.floor(rnd() * 4), j = 1 + Math.floor(rnd() * 4);[ws[i], ws[j]] = [ws[j], ws[i]]; }
    for (let k = 0; k < ws.length && ok; k++) {
      const w = ws[k], opt = [], rest = ws.slice(k + 1).reduce((a, x) => a + x.length, 0);
      for (const [dr, dc] of DIR) for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const er = r + dr * (w.length - 1), ec = c + dc * (w.length - 1); if (er < 0 || er >= R || ec < 0 || ec >= C) continue; let ov = 0, i = 0; for (; i < w.length; i++) { const q = g[(r + dr * i) * C + c + dc * i]; if (q === w[i]) ov++; else if (q) break; } if (i === w.length && ov < w.length - 1) opt.push([r, c, dr, dc, ov]); }
      const need = left - rest - F.length, want = w.length - need;                       /* overlap still needed so that the count comes out exactly */
      let best = opt; if (k === ws.length - 1) best = opt.filter(o => o[4] === want); else { const avg = want / (ws.length - k), x = opt.filter(o => o[4] >= Math.floor(avg) && o[4] <= Math.ceil(avg) + 1); if (x.length) best = x; else if (avg > 0) { const m = Math.max(...opt.map(o => o[4])); best = opt.filter(o => o[4] === m); } }
      if (!best.length) { ok = false; break; } const by = {}; best.forEach(o => (by[o[2] + ',' + o[3]] = by[o[2] + ',' + o[3]] || []).push(o)); const ks = Object.keys(by), grp = by[ks[Math.floor(rnd() * ks.length)]], [r, c, dr, dc, ov] = grp[Math.floor(rnd() * grp.length)];
      pos[w] = []; for (let i = 0; i < w.length; i++) { const q = (r + dr * i) * C + c + dc * i; g[q] = w[i]; pos[w].push(q); } left -= w.length - ov;
    }
    if (!ok || left !== F.length) continue; const spare = []; let f = 0; for (let i = 0; i < g.length; i++) if (!g[i]) { g[i] = F[f++]; spare.push(i); }
    const count = w => { let n = 0; for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]]) for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { let i = 0; for (; i < w.length; i++) { const y = r + dr * i, x = c + dc * i; if (y < 0 || y >= R || x < 0 || x >= C || g[y * C + x] !== w[i]) break; } if (i === w.length) n++; } return n; };
    const pal = w => w === [...w].reverse().join(''); if (theme.words.some(w => count(w) !== (pal(w) ? 2 : 1))) continue; if (['SEX', 'FUCK', 'SHIT', 'CUNT', 'NAZI', 'RAPE', 'DICK', 'COCK', 'PORN', 'NIGG', 'SLUT', 'FAGG'].some(w => count(w) - theme.words.reduce((a, x) => a + (x.includes(w) || [...x].reverse().join('').includes(w) ? 1 : 0), 0) > 0)) continue;
    return { C, R, g, pos, spare, at };
  }
  return null;
}
if (typeof module !== 'undefined') module.exports = { THEMES, makeGrid };
