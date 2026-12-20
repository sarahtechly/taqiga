// The Taqiga experiment library. Every experiment here was written and checked
// for safety by hand: tap water only (never boiled), no fire, no sharp tools,
// no cleaning chemicals. English is the source; Sorani is generated from it.
//
// Step scene spec ("s"), drawn by js/art.js:
//   a  action     pour | add | drop | remove | stir | wait | look | attach | inflate | grow |
//                 shake | tear | fold | walk | rub | pick | magnet | lineup | sort | sun |
//                 cover | flip | hold | lay | lift | place | sprout | squeeze | drip | touch |
//                 compare | dance | empty
//   c  container  glass | bottle | bowl | plate | jar | balloon | none
//   l  liquid     water | salty | vinegar | purple | pink | green | yellow | fizzy | oilwater | cloudy | tea | milk
//   from          liquid colour before this step (for colour changes)
//   lv            liquid level 0..1, or [from, to] while pouring
//   it            the item the action uses (an id from catalog.js)
//   end           where a dropped thing ends up: sink | float | mid

export const LIBRARY = [
  {
    id: "floating-egg",
    topic: "density", grades: [4, 12], minutes: 10, mess: 1, adult: false,
    cover: 5,
    title: "The floating egg",
    hook: "Can you make an egg float without touching it?",
    needs: [
      { id: "egg", q: "1 raw egg" },
      { id: "salt", q: "6 big spoons of salt" },
      { id: "glass", q: "1 tall glass" },
      { id: "water", q: "Tap water" },
      { id: "spoon", q: "1 spoon" }
    ],
    predict: { q: "What will the egg do in very salty water?", o: ["Sink to the bottom", "Float up", "Crack open"], a: 1 },
    steps: [
      { s: { a: "pour", c: "glass", l: "water", lv: [0, 0.72], it: "water" }, text: "Fill the glass about two-thirds full with tap water." },
      { s: { a: "drop", c: "glass", l: "water", lv: 0.72, it: "egg", end: "sink" }, text: "Gently lower the egg into the water with the spoon. Where does it go?" },
      { s: { a: "remove", c: "glass", l: "water", lv: 0.72, it: "egg" }, text: "Lift the egg back out with the spoon and put it on a plate." },
      { s: { a: "add", c: "glass", l: "water", lv: 0.72, it: "salt" }, text: "Add 6 big spoons of salt to the water." },
      { s: { a: "stir", c: "glass", l: "salty", from: "water", lv: 0.72 }, text: "Stir until the water looks clear again. It takes about a minute.", tip: "If salt stays on the bottom, that's fine. Just stir a little more." },
      { s: { a: "drop", c: "glass", l: "salty", lv: 0.72, it: "egg", end: "float" }, text: "Lower the egg in again. What happens this time?" }
    ],
    careful: "Wash your hands after touching a raw egg.",
    happens: "In plain water the egg sinks. In salty water it floats up to the top.",
    why: {
      simple: "Salt makes the water heavier. Heavier water pushes up on the egg harder, so the egg floats.",
      mid: "This is density. Dissolving salt packs more mass into the same amount of water, so salt water becomes denser than the egg. Things float in a liquid that is denser than they are.",
      deep: "Density = mass ÷ volume. Tap water is about 1.00 g/cm³, an egg about 1.03 g/cm³ and strong salt water about 1.1 g/cm³. The upward (buoyant) force equals the weight of the water the egg pushes aside (Archimedes' principle). In denser water that force is bigger than the egg's weight."
    },
    life: "This is why it is easier to float in the sea than in a swimming pool.",
    next: "Add salt one spoon at a time. How many spoons does it take before the egg starts to lift?"
  },

  {
    id: "balloon-gas",
    topic: "acids_bases", grades: [4, 12], minutes: 15, mess: 2, adult: true,
    cover: 3,
    title: "A balloon that blows itself up",
    hook: "Can a balloon fill up without anyone blowing into it?",
    needs: [
      { id: "bottle", q: "1 empty plastic bottle" },
      { id: "vinegar", q: "Half a cup of vinegar" },
      { id: "baking_soda", q: "2 spoons of baking soda" },
      { id: "balloon", q: "1 balloon" },
      { id: "spoon", q: "1 spoon" },
      { id: "paper", q: "1 sheet of paper (to make a funnel)" }
    ],
    predict: { q: "What will happen when the baking soda falls into the vinegar?", o: ["Nothing", "It fizzes and the balloon grows", "The vinegar turns blue"], a: 1 },
    steps: [
      { s: { a: "pour", c: "bottle", l: "vinegar", lv: [0, 0.3], it: "vinegar" }, text: "Pour vinegar into the bottle until it is about three fingers deep." },
      { s: { a: "add", c: "balloon", it: "baking_soda" }, text: "Roll the paper into a cone. Use it like a funnel to put 2 spoons of baking soda inside the balloon." },
      { s: { a: "attach", c: "bottle", l: "vinegar", lv: 0.3, it: "balloon" }, text: "Stretch the mouth of the balloon over the top of the bottle. Let the balloon hang down to the side so the powder stays inside it.", tip: "Ask someone to hold the bottle while you stretch the balloon." },
      { s: { a: "inflate", c: "bottle", l: "vinegar", lv: 0.3, it: "balloon" }, text: "Now lift the balloon straight up so the baking soda falls into the vinegar. Watch!" },
      { s: { a: "look", c: "bottle", l: "vinegar", lv: 0.3, it: "balloon" }, text: "Touch the bottle. Is it warmer or colder than before? Watch how big the balloon gets." },
      { s: { a: "empty", c: "bottle", l: "vinegar", lv: 0.3 }, text: "When the fizzing stops, take the balloon off and pour everything down the sink." }
    ],
    careful: "Point the bottle away from faces. Nothing here is for drinking.",
    happens: "The mixture fizzes and foams, and the gas it makes blows up the balloon. The bottle feels a bit colder.",
    why: {
      simple: "Vinegar and baking soda react and make a gas. The gas needs space, so it fills the balloon.",
      mid: "Vinegar is an acid and baking soda is a base. When an acid meets a base they react. This reaction makes carbon dioxide gas (CO₂), which pushes outwards and stretches the balloon.",
      deep: "NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂. The reaction takes in heat (it is endothermic), which is why the bottle cools down. More gas molecules in a closed space means higher pressure, and that pressure inflates the balloon."
    },
    life: "Bakers use baking soda the same way: the CO₂ bubbles make cakes and bread rise.",
    next: "Try with 1 spoon of baking soda, then with 3. Does the balloon get bigger?"
  },

  {
    id: "cabbage-colours",
    topic: "acids_bases", grades: [5, 12], minutes: 25, mess: 2, adult: true,
    cover: 6,
    title: "Colour-changing cabbage water",
    hook: "Can a vegetable tell you if something is sour?",
    needs: [
      { id: "red_cabbage", q: "2 red cabbage leaves" },
      { id: "water", q: "Warm tap water" },
      { id: "bowl", q: "1 bowl" },
      { id: "glass", q: "3 glasses" },
      { id: "lemon", q: "Half a lemon" },
      { id: "baking_soda", q: "1 spoon of baking soda" },
      { id: "spoon", q: "1 spoon" }
    ],
    predict: { q: "What colour will the purple water turn when you add lemon juice?", o: ["Pink", "It stays purple", "Black"], a: 0 },
    steps: [
      { s: { a: "tear", c: "bowl", it: "red_cabbage" }, text: "Tear 2 red cabbage leaves into small pieces with your hands. Put them in the bowl." },
      { s: { a: "pour", c: "bowl", l: "water", lv: [0, 0.75], it: "water" }, text: "Ask an adult to fill the bowl with warm water from the tap.", careful: "Warm tap water only. Never boiling water." },
      { s: { a: "wait", c: "bowl", l: "purple", from: "water", lv: 0.75 }, text: "Wait 10 minutes and stir now and then. The water turns purple." },
      { s: { a: "pour", c: "glass", l: "purple", lv: [0, 0.5], it: "glass" }, text: "Pour some purple water into each of the 3 glasses. Leave the leaves in the bowl." },
      { s: { a: "squeeze", c: "glass", l: "pink", from: "purple", lv: 0.5, it: "lemon" }, text: "Glass 1: squeeze in some lemon juice." },
      { s: { a: "add", c: "glass", l: "green", from: "purple", lv: 0.5, it: "baking_soda" }, text: "Glass 2: add a spoon of baking soda and stir." },
      { s: { a: "compare", ls: ["pink", "purple", "green"], ic: ["lemon", null, "baking_soda"] }, text: "Glass 3: add nothing. Put all three glasses side by side and compare the colours." }
    ],
    careful: "Use warm water from the tap, never from a kettle.",
    happens: "Lemon turns the water pink, baking soda turns it green-blue, and the plain glass stays purple.",
    why: {
      simple: "Red cabbage has a special colour inside it. The colour changes when something is sour, or the opposite of sour.",
      mid: "Cabbage contains a pigment called anthocyanin. It is a pH indicator: it turns pink-red in acids (like lemon) and green-blue in bases (like baking soda).",
      deep: "pH measures how many hydrogen ions (H⁺) are in a solution: below 7 is acidic, above 7 is basic. Anthocyanin molecules change shape as they gain or lose H⁺, which changes the light they absorb, and so their colour. Lemon juice is about pH 2 and baking soda solution about pH 9."
    },
    life: "Scientists use indicators like this to test water, soil and food.",
    next: "Test other kitchen things in new glasses of cabbage water: yoghurt, tea, salt water. Which ones are acids?"
  },

  {
    id: "pepper-soap",
    topic: "mixtures", grades: [4, 9], minutes: 5, mess: 1, adult: false,
    cover: 4,
    title: "Pepper that runs away",
    hook: "Can you make pepper rush away with one finger?",
    needs: [
      { id: "plate", q: "1 plate" },
      { id: "water", q: "Tap water" },
      { id: "black_pepper", q: "Ground black pepper" },
      { id: "dish_soap", q: "1 drop of dish soap" }
    ],
    predict: { q: "What will the pepper do when you touch the water with a soapy finger?", o: ["Nothing", "Rush to the edges", "Sink straight down"], a: 1 },
    steps: [
      { s: { a: "pour", c: "plate", l: "water", it: "water" }, text: "Pour water onto the plate, just enough to cover the bottom." },
      { s: { a: "add", c: "plate", l: "water", it: "black_pepper" }, text: "Shake black pepper all over the water." },
      { s: { a: "touch", c: "plate", l: "water" }, text: "Touch the middle of the water with a clean, dry finger. Not much happens." },
      { s: { a: "drip", c: "none", it: "dish_soap" }, text: "Now put one small drop of dish soap on your fingertip." },
      { s: { a: "touch", c: "plate", l: "water", end: "scatter" }, text: "Touch the middle again. Watch the pepper!" }
    ],
    happens: "The pepper races away to the edges of the plate.",
    why: {
      simple: "Water has a thin, stretchy 'skin' on top. Soap breaks the skin in the middle, and the rest of the skin pulls the pepper to the sides.",
      mid: "This is surface tension. Water molecules pull on each other and make a stretchy surface. Soap weakens that pull where it touches, so the stronger surface at the edges pulls the floating pepper outwards.",
      deep: "Soap is a surfactant. Its molecules have a water-loving head and a water-hating tail, and they spread across the surface, lowering the surface tension in the middle. The difference in surface tension makes the surface flow outwards (the Marangoni effect), carrying the pepper with it."
    },
    life: "Soap cleans dishes partly because it breaks water's surface and lets water get into grease.",
    next: "Try it with turmeric or ground coffee instead of pepper. Does it still work?"
  },

  {
    id: "walking-water",
    topic: "plants", grades: [4, 12], minutes: 10, wait: "1 hour", mess: 1, adult: false,
    cover: 4,
    title: "Water that walks",
    hook: "Can water climb up and move to another glass by itself?",
    needs: [
      { id: "glass", q: "2 glasses" },
      { id: "water", q: "Tap water" },
      { id: "turmeric", q: "A pinch of turmeric (or food colouring)" },
      { id: "paper_towel", q: "1 paper towel" },
      { id: "spoon", q: "1 spoon" }
    ],
    predict: { q: "What will happen to the empty glass?", o: ["It stays empty", "Yellow water climbs over and fills it", "The towel dissolves"], a: 1 },
    steps: [
      { s: { a: "pour", c: "glass", l: "water", lv: [0, 0.75], it: "water" }, text: "Fill one glass with water. Leave the other glass empty." },
      { s: { a: "add", c: "glass", l: "yellow", from: "water", lv: 0.75, it: "turmeric" }, text: "Add a pinch of turmeric and stir. Now the water is easy to see." },
      { s: { a: "fold", c: "none", it: "paper_towel" }, text: "Fold a paper towel lengthways again and again into a long, thin strip." },
      { s: { a: "walk", l: "yellow", end: "start" }, text: "Put one end of the strip in the yellow water and the other end in the empty glass." },
      { s: { a: "walk", l: "yellow" }, text: "Leave it for an hour, then come back. What do you see?" }
    ],
    happens: "The yellow water climbs up the paper, over the top and down into the empty glass.",
    why: {
      simple: "Paper is full of tiny gaps. Water creeps up through them, like a drink going up a straw.",
      mid: "This is capillary action. Water sticks to the paper fibres (adhesion) and to itself (cohesion), so it climbs through the tiny gaps between the fibres, even upwards against gravity.",
      deep: "In very narrow spaces, the attraction between water and cellulose is stronger than gravity's pull on the thin column of water. The narrower the gap, the higher water climbs (Jurin's law). Plants use capillary action in their xylem, helped by water evaporating from their leaves."
    },
    life: "Plants drink in a similar way: water climbs from the roots up the stem to the leaves.",
    next: "Use three glasses: yellow water, an empty glass, and water with tea. What colour does the middle glass become?"
  },

  {
    id: "dancing-raisins",
    topic: "density", grades: [4, 9], minutes: 10, mess: 1, adult: false,
    cover: 2,
    title: "Dancing raisins",
    hook: "Can you make raisins dance without touching them?",
    needs: [
      { id: "glass", q: "1 clear glass" },
      { id: "fizzy_drink", q: "A clear fizzy drink or sparkling water" },
      { id: "raisins", q: "5 or 6 raisins" }
    ],
    predict: { q: "What will the raisins do in a fizzy drink?", o: ["Stay at the bottom", "Go up and down", "Melt away"], a: 1 },
    steps: [
      { s: { a: "pour", c: "glass", l: "fizzy", lv: [0, 0.75], it: "fizzy_drink" }, text: "Pour a clear fizzy drink into the glass." },
      { s: { a: "drop", c: "glass", l: "fizzy", lv: 0.75, it: "raisins", end: "sink" }, text: "Drop in 5 or 6 raisins. At first they sink." },
      { s: { a: "dance", c: "glass", l: "fizzy", lv: 0.75 }, text: "Watch for a minute. The raisins rise and fall, again and again!" }
    ],
    happens: "The raisins float up, spin at the top, sink, and come up again.",
    why: {
      simple: "Bubbles stick to the raisins like tiny floats and lift them up. At the top the bubbles pop, so the raisins sink again.",
      mid: "Gas bubbles stick to the wrinkly raisin skin. They add volume but almost no mass, so the raisin's density drops below the drink's and it rises. When the bubbles burst at the top, it becomes denser again and sinks.",
      deep: "Carbon dioxide dissolved under pressure comes out of solution at nucleation sites such as the folds of a raisin. The raisin plus its bubbles has a lower average density, so buoyancy beats weight. Losing the gas at the surface reverses this, and the cycle repeats until the drink goes flat."
    },
    life: "Submarines and fish rise and sink by changing how much gas they carry.",
    next: "Try a few grains of rice or a small piece of pasta. Which one dances best?"
  },

  {
    id: "static-balloon",
    topic: "forces", grades: [4, 12], minutes: 5, mess: 0, adult: false,
    cover: 3,
    title: "The balloon that picks up paper",
    hook: "Can a balloon pick up paper without touching it?",
    needs: [
      { id: "balloon", q: "1 balloon" },
      { id: "paper", q: "A small piece of paper" }
    ],
    predict: { q: "What will the paper bits do when the rubbed balloon comes close?", o: ["Nothing", "Jump up to the balloon", "Blow away"], a: 1 },
    steps: [
      { s: { a: "grow", c: "none", it: "balloon" }, text: "Blow up the balloon and tie the end." },
      { s: { a: "tear", c: "none", it: "paper" }, text: "Tear the paper into tiny bits, smaller than your fingernail. Put them on the table." },
      { s: { a: "rub", it: "balloon" }, text: "Rub the balloon quickly on your hair or a wool jumper for 10 seconds." },
      { s: { a: "pick", it: "balloon" }, text: "Hold the balloon just above the paper bits. Watch them jump!" }
    ],
    happens: "The little pieces of paper jump up and stick to the balloon.",
    why: {
      simple: "Rubbing moves tiny bits of electricity onto the balloon. That pulls the light paper up.",
      mid: "This is static electricity. Rubbing moves electrons from your hair to the balloon, so the balloon gets a negative charge. The charged balloon attracts the paper, even though the paper itself has no charge.",
      deep: "Friction transfers electrons between materials (the triboelectric effect). The balloon's negative charge polarises the neutral paper: its positive side is pulled closer, so the attraction is stronger than the repulsion. For tiny, light pieces, this electric force is stronger than gravity."
    },
    life: "The small shock you sometimes feel from a door handle is static electricity too. Lightning is a giant version of it.",
    next: "Turn on a tap so a very thin stream of water runs. Can the rubbed balloon bend the water?"
  },

  {
    id: "magnet-hunt",
    topic: "magnets", grades: [4, 8], minutes: 15, mess: 0, adult: false,
    cover: 1,
    title: "Magnet treasure hunt",
    hook: "Does a magnet stick to everything made of metal?",
    needs: [
      { id: "magnet", q: "1 fridge magnet" },
      { id: "coin", q: "1 coin" },
      { id: "paperclip", q: "1 paper clip" },
      { id: "foil", q: "A piece of kitchen foil" },
      { id: "pencil", q: "1 pencil" },
      { id: "bottle_cap", q: "1 metal bottle cap" },
      { id: "spoon", q: "1 spoon" }
    ],
    predict: { q: "Which things will stick to the magnet?", o: ["Everything made of metal", "Only some metal things", "Everything on the table"], a: 1 },
    steps: [
      { s: { a: "lineup" }, text: "Collect small things from around the house: a spoon, a coin, a paper clip, a piece of foil, a pencil and a bottle cap. Put them in a row." },
      { s: { a: "magnet", it: "magnet" }, text: "Guess for each one: will it stick? Then touch each thing with the fridge magnet." },
      { s: { a: "sort" }, text: "Make two groups: things that stick, and things that don't." }
    ],
    happens: "The paper clip and bottle cap stick. The foil, pencil and most coins don't, even though some of them are metal.",
    why: {
      simple: "Magnets only pull some metals, mostly iron and steel. Lots of metal things, like foil, don't stick.",
      mid: "Magnets attract ferromagnetic materials: iron, steel, nickel and cobalt. Aluminium (foil) and copper are metals too, but a magnet does not pull them. So 'metal' is not enough.",
      deep: "In ferromagnetic materials, the tiny magnetic fields of atoms line up in regions called domains. An outside magnetic field lines these domains up even more, which causes attraction. Aluminium and copper react to magnets so weakly that you can't feel it."
    },
    life: "Recycling centres use huge magnets to pull steel cans out of rubbish.",
    next: "Does the magnet still work through paper? Through your hand? Through a book?"
  },

  {
    id: "bean-sprout",
    topic: "plants", grades: [4, 9], minutes: 5, wait: "7 days", mess: 0, adult: false,
    cover: 4,
    title: "Watch a seed wake up",
    hook: "What happens inside a seed when it starts to grow?",
    needs: [
      { id: "beans", q: "3 dry beans or chickpeas" },
      { id: "jar", q: "1 clear jar or glass" },
      { id: "cotton", q: "Cotton wool or tissue" },
      { id: "water", q: "A little water" }
    ],
    predict: { q: "What will come out of the seed first?", o: ["A leaf", "A root", "A flower"], a: 1 },
    steps: [
      { s: { a: "place", c: "jar", it: "cotton" }, text: "Fill the jar with cotton wool or folded tissue." },
      { s: { a: "pour", c: "jar", l: "water", lv: [0, 0.12], it: "water" }, text: "Wet the cotton with a little water. It should be damp, not swimming." },
      { s: { a: "place", c: "jar", it: "beans" }, text: "Push 3 beans between the cotton and the glass, so you can see them from outside." },
      { s: { a: "wait", c: "jar", it: "beans", end: "days" }, text: "Put the jar near a window. Add a few drops of water every day." },
      { s: { a: "sprout", c: "jar" }, text: "Look at your beans every day for a week. Draw what you see each day." }
    ],
    happens: "After a few days a white root pushes out and grows down. Later a green shoot grows up.",
    why: {
      simple: "A seed is a sleeping baby plant with its own packed lunch. Water wakes it up, and it uses its food to grow a root and a shoot.",
      mid: "This is germination. Water makes the seed swell and switches on enzymes that turn stored starch into sugar for energy. The root grows down, towards gravity, and the shoot grows up, towards light.",
      deep: "Water uptake (imbibition) activates enzymes such as amylase, which break starch into glucose for respiration. Gravitropism and phototropism, controlled by the hormone auxin, steer the root down and the shoot up. Until its leaves can photosynthesise, the seedling lives on food stored in the cotyledons."
    },
    life: "Farmers sometimes soak seeds before planting so they sprout faster.",
    next: "Grow two jars: one by the window and one in a dark cupboard. Which grows taller? Which is greener?"
  },

  {
    id: "ice-fishing",
    topic: "states_of_matter", grades: [5, 12], minutes: 10, mess: 1, adult: false,
    cover: 4,
    title: "Fishing for ice",
    hook: "Can you lift an ice cube with a string, without tying a knot?",
    needs: [
      { id: "ice", q: "1 ice cube" },
      { id: "string", q: "A piece of string or thread" },
      { id: "salt", q: "A pinch of salt" },
      { id: "glass", q: "1 glass of cold water" }
    ],
    predict: { q: "What will help the string stick to the ice?", o: ["Nothing can", "A pinch of salt", "Warm water"], a: 1 },
    steps: [
      { s: { a: "drop", c: "glass", l: "water", lv: 0.7, it: "ice", end: "float" }, text: "Put an ice cube in a glass of cold water." },
      { s: { a: "lay", c: "glass", l: "water", lv: 0.7, it: "string" }, text: "Lay one end of the string across the top of the ice cube." },
      { s: { a: "add", c: "glass", l: "water", lv: 0.7, it: "salt", end: "ice" }, text: "Sprinkle a pinch of salt over the string and the ice." },
      { s: { a: "wait", c: "glass", l: "water", lv: 0.7, it: "ice" }, text: "Count slowly to 30." },
      { s: { a: "lift", c: "glass", l: "water", lv: 0.7, it: "ice" }, text: "Gently pull the string up. The ice cube comes with it!" }
    ],
    happens: "The string freezes onto the ice, so you can lift the ice cube out.",
    why: {
      simple: "Salt melts a tiny bit of the ice. Then that water freezes again around the string and holds on to it.",
      mid: "Salt lowers the freezing point of water. The ice under the salt melts a little, and melting takes in heat. The cold ice then refreezes that thin layer of water around the string, trapping it.",
      deep: "Dissolved salt causes freezing-point depression (a colligative property), so salty water stays liquid below 0 °C. Melting absorbs latent heat from the surroundings. As the salt spreads out and becomes weaker, the meltwater around the string freezes again."
    },
    life: "This is why salt is spread on icy roads in winter: it stops water freezing at 0 °C.",
    next: "Try sugar instead of salt. Does it still work?"
  },

  {
    id: "oil-water",
    topic: "mixtures", grades: [4, 12], minutes: 10, mess: 2, adult: false,
    cover: 1,
    title: "Oil and water don't mix",
    hook: "If you shake oil and water together, do they stay mixed?",
    needs: [
      { id: "jar", q: "1 jar with a lid" },
      { id: "water", q: "Tap water" },
      { id: "oil", q: "Cooking oil" },
      { id: "turmeric", q: "A pinch of turmeric" },
      { id: "dish_soap", q: "A squirt of dish soap" }
    ],
    predict: { q: "After you shake oil and water hard, what happens when you stop?", o: ["They stay mixed", "They separate again", "They turn into milk"], a: 1 },
    steps: [
      { s: { a: "pour", c: "jar", l: "yellow", lv: [0, 0.4], it: "water" }, text: "Fill the jar halfway with water and add a pinch of turmeric, so the water is easy to see." },
      { s: { a: "pour", c: "jar", l: "oilwater", lv: [0.4, 0.75], it: "oil" }, text: "Pour in cooking oil until the jar is three-quarters full. Look: the oil stays on top." },
      { s: { a: "shake", c: "jar", l: "cloudy", lv: 0.75 }, text: "Close the lid tightly and shake hard for 10 seconds." },
      { s: { a: "wait", c: "jar", l: "oilwater", from: "cloudy", lv: 0.75 }, text: "Put the jar down and watch for 1 minute." },
      { s: { a: "shake", c: "jar", l: "cloudy", lv: 0.75, it: "dish_soap" }, text: "Add a squirt of dish soap, close the lid and shake again. Wait a minute. What's different now?" }
    ],
    happens: "Without soap, the oil and water separate again within a minute. With soap they stay cloudy and mixed for much longer.",
    why: {
      simple: "Oil and water don't like to mix. Oil is lighter, so it floats on top. Soap is a helper that holds them together.",
      mid: "Water molecules stick to each other strongly and push oil out, so the two separate. Oil is less dense, so it floats. Soap is an emulsifier: it keeps tiny oil droplets spread through the water.",
      deep: "Water is polar and oil is non-polar, so they separate to lower their energy (the hydrophobic effect). Surfactant molecules sit at the oil–water boundary with polar heads in the water and non-polar tails in the oil. This stabilises the droplets into an emulsion."
    },
    life: "Mayonnaise is oil and water held together by egg yolk, a natural emulsifier.",
    next: "Instead of soap, try a pinch of salt or a spoon of milk. Do they help the oil and water mix?"
  },

  {
    id: "glass-rainbow",
    topic: "light", grades: [4, 12], minutes: 10, mess: 0, adult: false,
    cover: 3,
    title: "Make a rainbow at home",
    hook: "Can you make a rainbow with a glass of water?",
    needs: [
      { id: "glass", q: "1 clear glass" },
      { id: "water", q: "Tap water" },
      { id: "paper", q: "1 sheet of white paper" }
    ],
    predict: { q: "What will you see on the paper when sunlight goes through the water?", o: ["Plain white light", "A small rainbow", "Only a shadow"], a: 1 },
    steps: [
      { s: { a: "pour", c: "glass", l: "water", lv: [0, 0.9], it: "water" }, text: "Fill the glass almost to the top with water." },
      { s: { a: "place", c: "glass", l: "water", lv: 0.9, end: "sun" }, text: "On a sunny day, put the glass on a windowsill or table edge in strong sunlight." },
      { s: { a: "place", c: "none", it: "paper", end: "floor" }, text: "Put the white paper on the floor where the light lands." },
      { s: { a: "sun", c: "glass", l: "water", lv: 0.9 }, text: "Move the paper or the glass slowly until a rainbow appears.", careful: "Never look straight at the sun." }
    ],
    careful: "Never look straight at the sun.",
    happens: "A small band of rainbow colours appears on the paper: red, orange, yellow, green, blue and violet.",
    why: {
      simple: "Sunlight is all the colours mixed together. The water bends each colour a little differently, so they spread out into a rainbow.",
      mid: "This is refraction and dispersion. Light slows down and bends when it goes from air into water. Each colour bends a slightly different amount (violet the most, red the least), so white light splits into a spectrum.",
      deep: "The refractive index of water depends on wavelength: about 1.331 for red light and 1.343 for violet. By Snell's law (n₁ sin θ₁ = n₂ sin θ₂), each wavelength leaves at a different angle, which separates the colours. Rainbows in the sky form the same way inside raindrops, with one reflection."
    },
    life: "Rainbows in the sky happen when sunlight passes through millions of raindrops.",
    next: "Does it work with a half-full glass? With salty water?"
  },

  {
    id: "upside-down-water",
    topic: "pressure", grades: [5, 12], minutes: 5, mess: 3, adult: false,
    cover: 3,
    title: "Upside-down water",
    hook: "Can you turn a glass of water upside down without spilling it?",
    needs: [
      { id: "glass", q: "1 glass (plastic is best)" },
      { id: "water", q: "Tap water" },
      { id: "card", q: "1 piece of stiff card, bigger than the glass" },
      { id: "bowl", q: "A sink or a big bowl" }
    ],
    predict: { q: "When you let go of the card, what will happen?", o: ["The water falls out", "The card and the water stay put", "The glass gets heavier"], a: 1 },
    steps: [
      { s: { a: "pour", c: "glass", l: "water", lv: [0, 1], it: "water" }, text: "Over the sink, fill the glass right to the top with water." },
      { s: { a: "cover", c: "glass", l: "water", lv: 1, it: "card" }, text: "Put the card on top. Make sure it touches the water all the way round." },
      { s: { a: "flip", c: "glass", l: "water", lv: 1 }, text: "Hold the card flat with your hand and quickly turn the glass upside down." },
      { s: { a: "hold", c: "glass", l: "water", lv: 1 }, text: "Slowly take your hand away from the card. Does the water fall?" }
    ],
    careful: "Always do this over a sink or a big bowl, and use a plastic cup if you can.",
    happens: "The card stays stuck to the glass and the water stays inside, even upside down.",
    why: {
      simple: "The air all around us is always pushing. It pushes up on the card harder than the water pushes down.",
      mid: "This is air pressure. Air presses on everything with a force of about 10 newtons on every square centimetre. Pushing up on the card, it is much stronger than the weight of the water pushing down.",
      deep: "Atmospheric pressure is about 101 kPa, while a 10 cm column of water pushes down with only about 1 kPa. Surface tension seals the edge of the card, and if the card bends a little, the pressure inside the glass drops slightly, so the overall force holds the card in place."
    },
    life: "A drinking straw works the same way: you lower the air pressure inside the straw, and the air outside pushes the drink up.",
    next: "Try with a glass that is only half full. Does it still work? Why might it be harder?"
  }
];

export const libById = Object.fromEntries(LIBRARY.map((e) => [e.id, e]));
