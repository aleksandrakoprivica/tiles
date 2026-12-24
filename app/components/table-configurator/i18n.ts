import type { Base, Drawer, Kind, Wood, WoodTone } from './config';

export type Locale = 'sr' | 'en';

const sr = {
  title: 'Napravite svoj sto od pločica',
  lead: 'Izaberite veličinu i pločicu, i okrenite sto sa svih strana.',
  views: { '3d': '3D', front: 'Spreda', side: 'Sa strane', top: 'Odozgo' },
  tools: { in: 'Uvećaj', out: 'Umanji', move: 'Pomeraj', fit: 'Prikaži ceo sto', mouse: 'Prevucite da okrenete sto. Desnim klikom ga pomerate.', touch: 'Jednim prstom okrećete, sa dva uvećavate i pomerate.' },
  viewLabel: 'Pogled', preview: '3D prikaz stola',
  steps: { kind: 'Vrsta', size: 'Dimenzije', tile: 'Pločica', extras: 'Dodatno', room: 'Soba', preview: 'Pregled', send: 'Upit' }, stepsLabel: 'Koraci', back: 'Nazad', next: 'Dalje', edit: 'Izmeni',
  review: { title: 'Vaš sto', lead: 'Okrenite ga, pogledajte detalje ili ga postavite u svoju sobu.', none: 'Bez dodataka', closer: 'Pogledajte izbliza' },
  undo: 'Vrati izmenu', reset: 'Počni ispočetka',
  tile: {
    title: 'Izaberite pločicu', ok: (n: number, size: string) => `${n} pločica pokriva sto ${size} cm iz jednog komada`, off: (n: number) => `Nisu dostupne za ovu veličinu (${n})`, offLead: 'Ove pločice su manje od neke strane stola. Izaberite jednu da vidite do koje veličine može.', upTo: (n: string, size: string) => `${n} može da pokrije sto do ${size} cm.`, adapt: (size: string) => `Prilagodi sto na ${size} cm`, search: 'Pronađite pločicu po imenu', all: 'Sve', light: 'Svetle', mid: 'Srednje', dark: 'Tamne', gloss: 'Visoki sjaj',
    more: (n: number) => `Prikaži svih ${n}`, less: 'Prikaži manje', none: 'Nema pločice sa tim imenom.', mat: 'mat', sjaj: 'sjaj',
    placeholder: '',
    wish: { title: 'Ne vidite dezen koji tražite?', body: 'Pišite nam kakvu pločicu želite: boju, šaru ili sliku koja vam se sviđa. Potražićemo je za vas.', send: 'Pošaljite upit', photo: 'Pošaljite sliku na Instagram', note: 'Tražim drugačiji dezen: ' },
  },
  kind: {
    title: 'Koju vrstu stola želite?', lead: 'Dimenzije podešavate u sledećem koraku.',
    options: {
      coffee: ['Klub sto', 'Nizak, ispred garniture'], night: ['Noćni sto', 'Mali, pored kreveta'], console: ['Konzola', 'Visoka i uska, uza zid'],
    } as Record<Kind, [string, string]>,
  },
  size: {
    title: 'Podesite dimenzije', from: 'Ovo su uobičajene mere za taj sto. Promenite ih kako vam odgovara.', length: 'Dužina', width: 'Širina', height: 'Visina', exact: 'tačna vrednost',
    one: 'Svaka strana stola je iz jednog komada pločice, bez spojeva. Zato izbor pločica zavisi od veličine.',
    count: (n: number, all: number) => `${n} od ${all} pločica može za ovu veličinu`,
    swapped: (a: string, b: string) => `${a} je mala za ovaj sto, pa je prikazana ${b}. Drugu birate u sledećem koraku.`,
  },
  extras: {
    title: 'Želite li još nešto?', lead: 'Osnovni sto je već kompletan. Ovo su dodaci, možete ih i preskočiti.', add: 'Dodaj', remove: 'Ukloni',
    clash: 'Cokla i drvo ne idu zajedno, jer nisu na istoj visini. Kad dodate jedno, drugo se uklanja.',
  },
  wood: {
    title: 'Drvo', note: 'Drvena platforma pored stola, na istim nogicama i odvojena od poda.', options: { corner: 'Oko ugla', front: 'Sa prednje strane', side: 'Sa bočne strane' } as Record<Exclude<Wood, 'none'>, string>,
    tone: 'Boja drveta', tones: { smoked: 'Dimljeni hrast', oak: 'Prirodni hrast', walnut: 'Orah', ash: 'Svetli jasen', black: 'Crni hrast' } as Record<WoodTone, string>,
    height: 'Visina platforme', depth: 'Dubina platforme', place: 'Položaj', right: 'Desno', left: 'Levo',
  },
  base: {
    title: 'Oslonac', options: { legs: 'Nogice', wheels: 'Točkići' } as Record<Exclude<Base, 'plinth'>, string>,
    cokla: 'Cokla', note: 'Uvučeno postolje umesto nogica.', plinth: 'Obloga cokle', tile: 'Ista pločica', wood: 'Drvo',
    hidden: { legs: 'Nogice su sakrivene iza pločice. Vidi se samo 1 cm, pa sto izgleda kao da lebdi.', wheels: 'Točkići su sakriveni iza pločice. Vidi se samo 1 cm, a sto se lako pomera.' },
  },
  drawer: {
    title: 'Fioka', lead: 'Sakrivena iza iste pločice.', options: { long: 'Na dužoj strani', short: 'Na kraćoj strani' } as Record<Exclude<Drawer, 'none'>, string>,
    note: { long: 'Na desnoj polovini duže strane, obložena istom pločicom. Do ugla ostaje 5 cm.', short: 'Na sredini kraće strane, obložena istom pločicom. Sa obe strane ostaje po 5 cm.' },
    open: 'Otvori fioku', close: 'Zatvori fioku',
  },
  shoot: {
    title: 'Dodajte sliku svoje sobe', lead: 'Postavite sto na njegovo mesto i vidite kako stoji. Ovaj korak možete i da preskočite.',
    how: 'Kako da slika ispadne dobro', drawing: 'Crtež: osoba stoji, drži telefon u visini očiju i slika pod na 2 do 3 metra ispred sebe', distance: '2 do 3 m',
    tips: [
      ['Stanite uspravno', 'Telefon držite u visini očiju, na 2 do 3 metra od mesta za sto.'],
      ['Nagnite telefon malo nadole', 'Pod na kome će sto stajati treba da bude u donjoj polovini slike.'],
      ['Oslobodite mesto', 'Sklonite stari sto i stvari sa poda, da novi sto ima gde da stane.'],
      ['Slikajte danju, bez blica', 'Upalite i svetla ako je soba tamna. Senke će izgledati prirodnije.'],
      ['Koristite običan objektiv (1x)', 'Široki objektiv (0,5x) krivi prostor, pa sto ne izgleda u pravoj veličini.'],
    ],
    camera: 'Slikaj sada', gallery: 'Izaberi sliku', done: 'Vaša soba', adjust: 'Namesti sto', remove: 'Ukloni sliku', privacy: 'Slika ostaje samo na vašem uređaju.',
  },
  photo: {
    title: 'Pogledajte ga u svom prostoru',
    lead: 'Slikajte dnevnu sobu, postavite sto na njegovo mesto i sačuvajte sliku. Fotografija ostaje samo na vašem uređaju.',
    add: 'Dodaj fotografiju prostora', resume: 'Nastavi sa mojom fotografijom', short: 'Vidi u mom prostoru', art: 'Crtež dnevne sobe sa stolom od pločica',
    bad: 'Ova slika ne može da se otvori. Probajte JPG ili PNG.',
  },
  room: {
    title: 'Sto u vašem prostoru', change: 'Druga fotografija', close: 'Zatvori', done: 'Gotovo', photoAlt: 'Vaš prostor',
    hint: 'Prevucite sto na njegovo mesto. Sa dva prsta ga okrećete i menjate veličinu.',
    lockedHint: 'Sto je na svom mestu. Prevucite levo ili desno da ga okrenete.',
    turn: 'Okreni', size: 'Veličina na slici', tilt: 'Nagib poda', lock: 'Zaključaj mesto', unlock: 'Pomeri ponovo',
  },
  details: {
    items: [
      { view: 'edge', img: 'edge', title: 'Ivice pod gerung', body: 'Pločice se spajaju pod uglom od 45 stepeni, pa se debljina pločice nigde ne vidi i sto izgleda kao jedan komad.', cta: 'Prikaži ivicu' },
      { view: 'drawer', img: 'drawer', title: 'Fioka koja se ne vidi', body: 'Front fioke je isečen iz iste pločice. Kad je zatvorena, ostaje samo tanka linija.', cta: 'Prikaži fioku' },
      { view: 'base', img: 'base', title: 'Oslonac bez oslonca', body: 'Nogice i točkići stoje iza pločice. Vidi se samo 1 cm senke iznad poda.', cta: 'Prikaži osnovu' },
    ],
  },
  share: {
    title: 'Pošaljite upit', lead: 'Pošaljite nam ovaj sto, ili ga prvo pokažite ukućanima.',
    name: 'Ime', contact: 'Telefon ili e-pošta', email: 'E-pošta', phone: 'Telefon (nije obavezno)', note: 'Napomena (nije obavezno)', send: 'Pošalji upit', copyAsk: 'Kopiraj upit', askCopied: 'Upit je kopiran. Nalepite ga u poruku.',
    sent: 'Upit je poslat. Hvala!', notSent: 'Upit nije poslat. Pokušajte ponovo.', missing: 'Upišite ime i e-poštu.', family: 'Podelite sto',
    link: 'Link do vašeg stola', copy: 'Kopiraj link', save: 'Sačuvaj sliku',
    copied: 'Link je kopiran. Fotografija prostora nije deo linka.', saved: 'Slika je sačuvana.', failed: 'Slika nije sačuvana. Pokušajte ponovo.', manual: 'Kopiranje nije uspelo. Kopirajte link iz polja u koraku Upit.',
    mail: 'Upit za sto od pločica',
  },
};
export type Text = typeof sr;

const en: Text = {
  title: 'Design your own tiled table',
  lead: 'Choose the size and the tile, then look at it from every side.',
  views: { '3d': '3D', front: 'Front', side: 'Side', top: 'Top' },
  tools: { in: 'Zoom in', out: 'Zoom out', move: 'Move', fit: 'Show the whole table', mouse: 'Drag to turn the table. Drag with the right button to move it.', touch: 'Turn with one finger, zoom and move with two.' },
  viewLabel: 'View', preview: '3D view of the table',
  steps: { kind: 'Type', size: 'Size', tile: 'Tile', extras: 'Extras', room: 'Room', preview: 'Preview', send: 'Inquiry' }, stepsLabel: 'Steps', back: 'Back', next: 'Next', edit: 'Edit',
  review: { title: 'Your table', lead: 'Turn it, look at the details or place it in your room.', none: 'No extras', closer: 'Look closer' },
  undo: 'Undo', reset: 'Start over',
  tile: {
    title: 'Choose a tile', ok: (n, size) => `${n} tiles cover a ${size} cm table in one piece`, off: (n) => `Not available for this size (${n})`, offLead: 'These tiles are smaller than one of the table sides. Choose one to see how large the table can be.', upTo: (n, size) => `${n} can cover a table of up to ${size} cm.`, adapt: (size) => `Change the table to ${size} cm`, search: 'Find a tile by name', all: 'All', light: 'Light', mid: 'Medium', dark: 'Dark', gloss: 'High gloss',
    more: (n) => `Show all ${n}`, less: 'Show fewer', none: 'No tile has that name.', mat: 'matt', sjaj: 'gloss',
    placeholder: '',
    wish: { title: 'Can’t find the pattern you want?', body: 'Tell us what tile you have in mind: a color, a pattern or a picture you like. We will look for it.', send: 'Send an inquiry', photo: 'Send a picture on Instagram', note: 'I am looking for a different pattern: ' },
  },
  kind: {
    title: 'What type of table would you like?', lead: 'You set the size in the next step.',
    options: {
      coffee: ['Coffee table', 'Low, in front of the sofa'], night: ['Bedside table', 'Small, beside the bed'], console: ['Console', 'Tall and narrow, against the wall'],
    },
  },
  size: {
    title: 'Set the size', from: 'These are common measurements for this table. Change them as you like.', length: 'Length', width: 'Width', height: 'Height', exact: 'exact value',
    one: 'Every side of the table is one single tile, with no joints. That is why the choice of tiles depends on the size.',
    count: (n, all) => `${n} of ${all} tiles can cover this size`,
    swapped: (a, b) => `${a} is too small for this table, so you are seeing ${b}. Choose another in the next step.`,
  },
  extras: {
    title: 'Anything else?', lead: 'The basic table is already complete. These are extras, so feel free to skip them.', add: 'Add', remove: 'Remove',
    clash: 'A plinth and wood do not go together, because they sit at different heights. Adding one removes the other.',
  },
  wood: {
    title: 'Wood', note: 'A wooden platform beside the table, on the same legs and clear of the floor.', options: { corner: 'Around the corner', front: 'Along the front', side: 'Along the side' },
    tone: 'Wood colour', tones: { smoked: 'Smoked oak', oak: 'Natural oak', walnut: 'Walnut', ash: 'Light ash', black: 'Black oak' },
    height: 'Platform height', depth: 'Platform depth', place: 'Position', right: 'Right', left: 'Left',
  },
  base: {
    title: 'Stands on', options: { legs: 'Legs', wheels: 'Wheels' },
    cokla: 'Plinth', note: 'A recessed base instead of legs.', plinth: 'Plinth finish', tile: 'Same tile', wood: 'Wood',
    hidden: { legs: 'The legs are hidden behind the tile. Only 1 cm shows, so the table seems to float.', wheels: 'The wheels are hidden behind the tile. Only 1 cm shows, and the table moves easily.' },
  },
  drawer: {
    title: 'Drawer', lead: 'Hidden behind the same tile.', options: { long: 'On the longer side', short: 'On the shorter side' },
    note: { long: 'In the right half of the longer side, covered in the same tile, with 5 cm left to the corner.', short: 'In the middle of the shorter side, covered in the same tile, with 5 cm left on each side.' },
    open: 'Open the drawer', close: 'Close the drawer',
  },
  shoot: {
    title: 'Add a photo of your room', lead: 'Put the table in its place and see how it looks. You can also skip this step.',
    how: 'How to take a good photo', drawing: 'Drawing: a person standing, holding the phone at eye level and photographing the floor 2 to 3 metres ahead', distance: '2 to 3 m',
    tips: [
      ['Stand up straight', 'Hold the phone at eye level, 2 to 3 metres from the place for the table.'],
      ['Tilt the phone down a little', 'The floor where the table will stand should be in the lower half of the photo.'],
      ['Clear the spot', 'Move the old table and anything on the floor, so the new one has somewhere to go.'],
      ['Use daylight, no flash', 'Turn the lights on too if the room is dark. The shadows will look more natural.'],
      ['Use the normal lens (1x)', 'The wide lens (0.5x) bends the room, so the table does not look its real size.'],
    ],
    camera: 'Take a photo now', gallery: 'Choose a photo', done: 'Your room', adjust: 'Position the table', remove: 'Remove photo', privacy: 'The photo stays on your device.',
  },
  photo: {
    title: 'See it in your own room',
    lead: 'Take a photo of your living room, put the table in its place and save the picture. The photo never leaves your device.',
    add: 'Add a photo of my room', resume: 'Continue with my photo', short: 'See it in my room', art: 'Drawing of a living room with a tiled table',
    bad: 'This picture could not be opened. Try a JPG or PNG.',
  },
  room: {
    title: 'The table in your room', change: 'Another photo', close: 'Close', done: 'Done', photoAlt: 'Your room',
    hint: 'Drag the table into place. Use two fingers to turn and resize it.',
    lockedHint: 'The table is in place. Drag left or right to turn it.',
    turn: 'Turn', size: 'Size in photo', tilt: 'Floor tilt', lock: 'Lock position', unlock: 'Move again',
  },
  details: {
    items: [
      { view: 'edge', img: 'edge', title: 'Mitred edges', body: 'The tiles meet at 45 degrees, so their thickness never shows and the table looks like one solid piece.', cta: 'Show the edge' },
      { view: 'drawer', img: 'drawer', title: 'A drawer you cannot see', body: 'The drawer front is cut from the same tile. When it is closed, only a thin line remains.', cta: 'Show the drawer' },
      { view: 'base', img: 'base', title: 'Standing on almost nothing', body: 'Legs and wheels sit behind the tile. All you see is 1 cm of shadow above the floor.', cta: 'Show the base' },
    ],
  },
  share: {
    title: 'Send an inquiry', lead: 'Send us this table, or show it to your family first.',
    name: 'Name', contact: 'Phone or email', email: 'Email', phone: 'Phone (optional)', note: 'Note (optional)', send: 'Send inquiry', copyAsk: 'Copy inquiry', askCopied: 'Inquiry copied. Paste it into a message.',
    sent: 'Inquiry sent. Thank you!', notSent: 'The inquiry was not sent. Please try again.', missing: 'Enter your name and email.', family: 'Share the table',
    link: 'Link to your table', copy: 'Copy link', save: 'Save picture',
    copied: 'Link copied. Your room photo is not part of it.', saved: 'Picture saved.', failed: 'The picture was not saved. Please try again.', manual: 'Copying failed. Copy the link from the field in the Inquiry step.',
    mail: 'Tiled table inquiry',
  },
};
export const TEXT: Record<Locale, Text> = { sr, en };
