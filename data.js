// Oyunun bütün seçimləri bir yerdə. Şəbəkədə yalnız sıra nömrələri göndərilir, ona görə sıranı dəyişmə: yenisini sona əlavə et.
import { gearsOf, pullOf } from './physics.js';
import { cleanEng, engineStat } from './engine.js';
import { cleanPlate, cleanLiv } from './addon.js';
export const TEAM = [0x0b4dff, 0xff5a08];

// stat: sürət (son sürət), qaz (dartı), tutuş, kütlə, balon (nitro tutumu)
// form: kuzovun profil əyriləri [z, dəyər]; burun +z tərəfdədir
export const MODELS = [
  { name: 'Şahin', kind: 'Superkar', stat: { top: 1.03, acc: 1.02, grip: 1.03, mass: .96, tank: 1 },
    form: { deck: [[-2.2, .8], [-2.08, .93], [-1.7, .97], [-1.1, .96], [-.4, .93], [.5, .89], [1.1, .8], [1.7, .67], [2.05, .55], [2.2, .44]], sh: [[-2.2, .72], [-2.05, .84], [-1.3, .9], [-.5, .8], [.4, .77], [1.3, .8], [1.8, .63], [2.08, .5], [2.2, .4]],
      w: [[-2.2, .82], [-2.05, .93], [-1.35, 1], [-.4, .92], [.4, .91], [1.32, .985], [1.8, .9], [2.08, .74], [2.2, .6]], sill: [[-2.2, .36], [-1.95, .24], [-1.6, .17], [1.7, .16], [2.2, .17]],
      roof: [[-1.75, .95], [-1.2, 1.12], [-.65, 1.24], [-.15, 1.27], [.25, 1.2], [.7, 1.01], [1.08, .8]], cw: [[-1.75, .5], [-1.1, .66], [-.3, .74], [.4, .75], [1.08, .66]], rp: [-.98, .16], zf: 1.34, zr: -1.32, R: .385, wing: 'gt', scoop: 1, ex: 4 } },
  { name: 'Qartal', kind: 'Hiperkar', stat: { top: 1.08, acc: 1.04, grip: 1.02, mass: .93, tank: .9 },
    form: { deck: [[-2.25, .66], [-2.12, .84], [-1.6, .95], [-1, .94], [-.2, .88], [.6, .82], [1.2, .76], [1.75, .6], [2.12, .43], [2.28, .34]], sh: [[-2.25, .6], [-2.1, .8], [-1.4, .92], [-.6, .74], [.4, .72], [1.35, .9], [1.8, .66], [2.12, .4], [2.28, .3]],
      w: [[-2.25, .86], [-2.1, .96], [-1.4, 1.02], [-.5, .86], [.3, .84], [1.35, 1], [1.8, .93], [2.12, .78], [2.28, .56]], sill: [[-2.25, .42], [-1.95, .24], [-1.6, .14], [1.7, .13], [2.28, .15]],
      roof: [[-1.95, .9], [-1.3, 1.02], [-.6, 1.13], [.05, 1.17], [.5, 1.07], [.95, .87], [1.25, .7]], cw: [[-1.95, .3], [-1.2, .5], [-.3, .68], [.4, .7], [1.25, .6]], rp: [-.8, .3], zf: 1.38, zr: -1.4, R: .39, wing: 'lip', scoop: 1, ex: 2 } },
  { name: 'Paytaxt', kind: 'Biznes sedan', stat: { top: 1, acc: .98, grip: 1.02, mass: 1.05, tank: 1.05 },
    form: { deck: [[-2.28, .72], [-2.2, .98], [-1.6, 1.04], [-1, 1.02], [.5, .98], [1.2, .95], [1.85, .86], [2.18, .72], [2.28, .56]], sh: [[-2.28, .66], [-2.18, .9], [-1.4, .95], [0, .92], [1.3, .88], [1.9, .77], [2.2, .6], [2.28, .5]],
      w: [[-2.28, .76], [-2.12, .88], [-1.4, .94], [0, .93], [1.35, .94], [1.95, .87], [2.2, .74], [2.28, .64]], sill: [[-2.28, .32], [-2, .24], [2, .22], [2.28, .24]],
      roof: [[-1.75, 1], [-1.35, 1.2], [-.85, 1.38], [-.3, 1.43], [.2, 1.4], [.6, 1.23], [1.12, .93]], cw: [[-1.75, .6], [-1.1, .72], [-.2, .77], [.5, .77], [1.12, .72]], rp: [-1.05, .3], zf: 1.36, zr: -1.36, R: .365, ex: 2, four: 1, bright: 1 } },
  { name: 'Qafqaz', kind: 'SUV', stat: { top: .95, acc: .98, grip: 1.05, mass: 1.2, tank: 1.15 },
    form: { deck: [[-2.2, .9], [-2.12, 1.1], [-1.5, 1.14], [.6, 1.12], [1.3, 1.08], [1.85, 1], [2.12, .88], [2.2, .7]], sh: [[-2.2, .85], [-2.1, 1.02], [-1, 1.03], [.5, 1.02], [1.3, 1], [1.9, .92], [2.13, .78], [2.2, .64]],
      w: [[-2.2, .84], [-2.05, .94], [-1.3, .99], [0, .95], [1.3, .99], [1.9, .93], [2.13, .82], [2.2, .74]], sill: [[-2.2, .44], [-2, .34], [2, .32], [2.2, .36]],
      roof: [[-2.1, 1.12], [-1.95, 1.42], [-1.6, 1.68], [-.8, 1.74], [0, 1.73], [.35, 1.62], [.75, 1.33], [1.05, 1.08]], cw: [[-2.1, .7], [-1.5, .8], [0, .82], [1.05, .78]], rp: [-1.65, .25], tum: .3, zf: 1.32, zr: -1.3, R: .45, rack: 1, ex: 2, four: 1, bright: 1, spoil: 1 } },
  { name: 'Karvan', kind: 'Pikap', stat: { top: .94, acc: 1, grip: 1, mass: 1.25, tank: 1.2 },
    form: { deck: [[-2.28, .9], [-2.2, 1.05], [-.8, 1.06], [.5, 1.12], [1.2, 1.12], [1.9, 1.04], [2.18, .9], [2.28, .7]], sh: [[-2.28, .88], [-2.2, 1.02], [-.8, 1.03], [.5, 1.02], [1.4, 1.02], [1.95, .95], [2.2, .8], [2.28, .66]],
      w: [[-2.28, .9], [-2.1, .95], [-1.3, 1], [0, .94], [1.35, 1], [2, .94], [2.2, .84], [2.28, .76]], sill: [[-2.28, .46], [-2, .36], [2, .34], [2.28, .38]],
      roof: [[-.82, 1.05], [-.76, 1.4], [-.6, 1.66], [-.1, 1.73], [.25, 1.68], [.62, 1.4], [.98, 1.1]], cw: [[-.82, .78], [0, .81], [.98, .77]], rp: [-.64, .22], tum: .3, zf: 1.4, zr: -1.36, R: .46, bed: 1, bar: 1, ex: 1, four: 1, bright: 1 } },
  { name: 'Sərçə', kind: 'Hetçbek', stat: { top: .96, acc: 1.03, grip: 1.06, mass: .88, tank: .95 },
    form: { deck: [[-1.98, .8], [-1.92, 1], [-1.3, 1.02], [.5, .99], [1.1, .95], [1.6, .84], [1.9, .7], [1.98, .55]], sh: [[-1.98, .76], [-1.9, .92], [-1.1, .95], [0, .92], [1.15, .88], [1.65, .76], [1.9, .6], [1.98, .5]],
      w: [[-1.98, .78], [-1.85, .88], [-1.15, .94], [0, .9], [1.15, .93], [1.65, .86], [1.9, .72], [1.98, .62]], sill: [[-1.98, .32], [-1.7, .23], [1.7, .21], [1.98, .24]],
      roof: [[-1.88, 1], [-1.72, 1.24], [-1.4, 1.44], [-.6, 1.5], [0, 1.48], [.35, 1.36], [.95, .97]], cw: [[-1.88, .66], [-1.2, .75], [0, .78], [.95, .7]], rp: [-1.42, .1], tum: .38, zf: 1.18, zr: -1.2, R: .36, spoil: 1, ex: 2, hot: 1 } },
  { name: 'Boğa', kind: 'Masl kar', stat: { top: 1.02, acc: 1.07, grip: .95, mass: 1.1, tank: 1.05 },
    form: { deck: [[-2.28, .78], [-2.2, .98], [-1.6, 1], [-.9, .99], [.2, 1], [1.2, .99], [1.9, .94], [2.2, .82], [2.28, .64]], sh: [[-2.28, .74], [-2.18, .92], [-1.35, 1], [-.4, .86], [.5, .86], [1.35, .94], [2, .88], [2.22, .72], [2.28, .6]],
      w: [[-2.28, .88], [-2.1, .95], [-1.35, 1.02], [-.3, .92], [.5, .93], [1.38, 1], [2, .95], [2.2, .88], [2.28, .8]], sill: [[-2.28, .34], [-2, .24], [2, .21], [2.28, .24]],
      roof: [[-1.95, .98], [-1.4, 1.14], [-.9, 1.3], [-.45, 1.35], [-.1, 1.29], [.42, .98]], cw: [[-1.95, .56], [-1.1, .72], [-.3, .78], [.42, .74]], rp: [-1.05, -.05], zf: 1.42, zr: -1.34, R: .4, spoil: 1, hood: 1, ex: 2, bright: 1 } },
  { name: 'Köhnə Bakı', kind: '60-cı illər klassiki', stat: { top: .97, acc: .99, grip: .98, mass: .98, tank: 1.1 },
    form: { deck: [[-2.2, .62], [-2.05, .82], [-1.6, .93], [-1, .95], [0, .93], [.8, .9], [1.4, .84], [1.9, .7], [2.12, .56], [2.2, .44]], sh: [[-2.2, .56], [-2.05, .74], [-1.35, .92], [-.5, .76], [.4, .74], [1.3, .88], [1.85, .74], [2.1, .56], [2.2, .42]],
      w: [[-2.2, .56], [-2.05, .74], [-1.35, .92], [-.4, .82], [.5, .82], [1.32, .9], [1.85, .8], [2.1, .62], [2.2, .46]], sill: [[-2.2, .34], [-1.9, .25], [1.8, .22], [2.2, .28]],
      roof: [[-1.7, .92], [-1.2, 1.12], [-.65, 1.27], [-.25, 1.29], [.1, 1.21], [.58, .92]], cw: [[-1.7, .42], [-1, .6], [-.2, .67], [.58, .62]], rp: [-.85, .02], zf: 1.32, zr: -1.3, R: .365, round: 1, bumper: 1, ex: 2, bright: 1 } },
  { name: 'Tufan', kind: 'Ralli', stat: { top: .98, acc: 1.05, grip: 1.08, mass: .95, tank: .95 },
    form: { deck: [[-2.1, .82], [-2.02, 1.02], [-1.4, 1.04], [.4, 1], [1.1, .97], [1.7, .86], [2.02, .7], [2.1, .54]], sh: [[-2.1, .78], [-2, .94], [-1.25, 1], [-.2, .9], [1.2, .95], [1.75, .78], [2.02, .6], [2.1, .48]],
      w: [[-2.1, .88], [-1.9, .96], [-1.25, 1.03], [-.1, .91], [1.22, 1.02], [1.75, .95], [2.02, .82], [2.1, .7]], sill: [[-2.1, .36], [-1.8, .25], [1.8, .22], [2.1, .24]],
      roof: [[-1.95, 1], [-1.6, 1.24], [-1.2, 1.4], [-.5, 1.46], [0, 1.44], [.35, 1.31], [.92, .98]], cw: [[-1.95, .6], [-1.1, .73], [0, .76], [.92, .7]], rp: [-1.3, .12], tum: .38, zf: 1.24, zr: -1.25, R: .385, wing: 'rally', scoop: 1, roofscoop: 1, pod: 1, ex: 1, hot: 1 } },
  { name: 'Raket', kind: 'Le Man prototipi', stat: { top: 1.09, acc: 1.03, grip: 1.07, mass: .9, tank: .85 },
    form: { deck: [[-2.32, .5], [-2.15, .62], [-1.6, .74], [-1, .72], [0, .62], [.8, .6], [1.4, .68], [1.9, .5], [2.2, .34], [2.32, .26]], sh: [[-2.32, .46], [-2.15, .6], [-1.4, .82], [-.6, .56], [.4, .52], [1.4, .87], [1.9, .56], [2.2, .3], [2.32, .22]],
      w: [[-2.32, .96], [-2.1, 1], [-1.4, 1.02], [-.5, .9], [.4, .86], [1.4, 1.01], [1.9, .98], [2.2, .9], [2.32, .8]], sill: [[-2.32, .3], [-2, .16], [1.8, .1], [2.32, .12]],
      roof: [[-2.1, .62], [-1.2, .88], [-.5, 1.03], [0, 1.08], [.4, 1], [.85, .76], [1.1, .58]], cw: [[-2.1, .08], [-1.2, .24], [-.3, .5], [.3, .54], [1.1, .4]], rp: [-1.8, .06], zf: 1.45, zr: -1.42, R: .37, wing: 'lm', fin: 1, ex: 2 } },
  { name: 'Furqon', kind: 'Mikroavtobus', stat: { top: .9, acc: .95, grip: .98, mass: 1.35, tank: 1.35 },
    form: { deck: [[-2.25, 1], [-2.18, 1.14], [1.2, 1.12], [1.75, 1.02], [2.08, .88], [2.22, .7]], sh: [[-2.25, .98], [-2.18, 1.08], [1.1, 1.06], [1.75, .95], [2.08, .78], [2.22, .62]],
      w: [[-2.25, .88], [-2.1, .95], [1.3, .96], [1.85, .9], [2.1, .8], [2.22, .72]], sill: [[-2.25, .4], [-2, .28], [2, .26], [2.22, .32]],
      roof: [[-2.2, 1.12], [-2.14, 1.6], [-1.95, 1.88], [-1, 1.94], [.3, 1.92], [.75, 1.76], [1.3, 1.34], [1.72, 1.02]], cw: [[-2.2, .8], [0, .84], [1.1, .82], [1.72, .74]], rp: [-2.02, .62], tum: .16, zf: 1.42, zr: -1.35, R: .37, rack: 1, ex: 1, four: 1, bright: 1 } },
  { name: 'Canavar', kind: 'Monster-trak', stat: { top: .92, acc: 1.04, grip: 1.04, mass: 1.4, tank: 1.3 },
    form: { lift: .3, deck: [[-2.1, .9], [-2.02, 1.05], [-.8, 1.06], [.5, 1.12], [1.2, 1.12], [1.75, 1.02], [2.02, .88], [2.1, .7]], sh: [[-2.1, .88], [-2.02, 1.02], [-.8, 1.02], [.5, 1.02], [1.3, 1.02], [1.8, .93], [2.03, .78], [2.1, .64]],
      w: [[-2.1, .8], [-1.9, .86], [-1.3, .88], [0, .86], [1.3, .88], [1.8, .84], [2.03, .76], [2.1, .7]], sill: [[-2.1, .5], [-1.8, .42], [1.8, .4], [2.1, .46]],
      roof: [[-.85, 1.05], [-.78, 1.4], [-.6, 1.62], [-.1, 1.69], [.25, 1.64], [.6, 1.38], [.95, 1.1]], cw: [[-.85, .7], [0, .74], [.95, .7]], rp: [-.64, .22], tum: .3, zf: 1.32, zr: -1.32, R: .62, tw: .46, track: .92, bed: 1, bar: 1, pod: 1, ex: 2, bright: 1 } },
  { name: 'Külək', kind: 'Formula bolidi', stat: { top: 1.1, acc: 1.06, grip: 1.1, mass: .78, tank: .8 },
    form: { deck: [[-2.2, .5], [-2, .62], [-1.2, .78], [-.6, .8], [0, .66], [.6, .6], [1.3, .5], [2, .36], [2.25, .3]], sh: [[-2.2, .44], [-2, .5], [-1.2, .56], [-.5, .58], [.3, .56], [1, .48], [1.8, .32], [2.25, .24]],
      w: [[-2.2, .2], [-1.9, .26], [-1.3, .4], [-.7, .64], [0, .66], [.5, .46], [1.1, .28], [2, .17], [2.25, .13]], sill: [[-2.2, .3], [-1.8, .16], [1.2, .12], [2.25, .2]],
      roof: [[-1.5, .74], [-.9, .92], [-.55, .98], [-.42, .8], [-.3, .66]], cw: [[-1.5, .06], [-.8, .16], [-.3, .2]], rp: [-1.4, -.45], zf: 1.42, zr: -1.45, R: .375, tw: .36, track: .84, open: 1, wing: 'f1', fwing: 1, ex: 1 } },
  { name: 'Sahil 07', kind: 'Retro sedan', stat: { top: .93, acc: 1.02, grip: .97, mass: .9, tank: 1.15 },
    form: { deck: [[-2.12, .8], [-2.08, .97], [-1.4, .99], [.5, .97], [1.2, .95], [1.95, .9], [2.08, .84], [2.12, .66]], sh: [[-2.12, .78], [-2.08, .93], [-1, .93], [.5, .92], [1.3, .91], [1.95, .87], [2.08, .78], [2.12, .62]],
      w: [[-2.12, .78], [-2.05, .82], [0, .84], [2, .82], [2.08, .79], [2.12, .74]], sill: [[-2.12, .36], [-2, .27], [2, .25], [2.12, .3]],
      roof: [[-1.42, .98], [-1.28, 1.2], [-1.02, 1.4], [-.4, 1.44], [0, 1.43], [.26, 1.32], [.62, .98]], cw: [[-1.42, .66], [-.8, .7], [0, .72], [.62, .68]], rp: [-1.06, .04], tum: .26, zf: 1.3, zr: -1.2, R: .335, square: 1, bumper: 1, ex: 1, four: 1, bright: 1 } },
];
{ const F = i => MODELS[i].form; MODELS.push(
  { name: 'Cəngəl', kind: 'Yolsuzluq avtomobili', stat: { top: .93, acc: 1.03, grip: 1.1, mass: 1.22, tank: 1.2 }, form: { ...F(3), lift: .14, R: .52, tw: .38, roof: [[-2.1, 1.12], [-2.04, 1.5], [-1.85, 1.7], [-.8, 1.74], [.1, 1.72], [.4, 1.62], [.7, 1.35], [.92, 1.08]], tum: .14, square: 1, bright: 0, bar: 1, pod: 1, spoil: 0 } },
  { name: 'İldırım', kind: 'Elektrik superkar', stat: { top: 1.05, acc: 1.1, grip: 1.04, mass: 1.06, tank: .85 }, form: { ...F(1), wing: 'lip', fin: 1, scoop: 0, R: .4 } },
  { name: 'Nərgiz', kind: 'Şəhər minisi', stat: { top: .92, acc: 1.05, grip: 1.05, mass: .8, tank: 1 }, form: { ...F(5), round: 1, bumper: 1, hot: 0, bright: 1, spoil: 0, R: .345 } },
  { name: 'Zirvə', kind: 'Qran turizmo', stat: { top: 1.05, acc: 1, grip: 1.04, mass: 1.04, tank: 1.1 }, form: { ...F(0), wing: '', scoop: 0, spoil: 1, bright: 1, R: .4, roof: [[-1.85, .95], [-1.3, 1.14], [-.75, 1.27], [-.25, 1.3], [.15, 1.23], [.62, 1.02], [1, .82]], cw: [[-1.85, .5], [-1.1, .68], [-.3, .75], [.35, .75], [1, .67]], rp: [-1.05, .1] } },
  { name: 'Polad', kind: 'Zirehli yolsuzluq', stat: { top: .9, acc: .98, grip: 1.02, mass: 1.45, tank: 1.4 }, form: { ...F(4), lift: .1, R: .54, tw: .42, pod: 1, square: 1, bright: 0 } },
  { name: 'Kometa', kind: 'Trek bolidi', stat: { top: 1.03, acc: 1.07, grip: 1.12, mass: .86, tank: .9 }, form: { ...F(8), wing: 'lm', fin: 1, hood: 1, pod: 0, roofscoop: 0, ex: 4 } }); }

// Uzunluğu, eni və hündürlüyü dəyişdirilmiş forma
const sc = (f, L = 1, W = 1, H = 1) => { const y = a => a.map(([z, v]) => [z * L, v * H]), x = a => a.map(([z, v]) => [z * L, v * W]); return { ...f, deck: y(f.deck), sh: y(f.sh), roof: y(f.roof), w: x(f.w), cw: x(f.cw), sill: x(f.sill).map(([z], i) => [z, f.sill[i][1]]), rp: f.rp.map(z => z * L), zf: f.zf * L, zr: f.zr * L }; };
{ const F = i => MODELS[i].form, st = (top, acc, grip, mass, tank) => ({ top, acc, grip, mass, tank }), add = (name, kind, stat, form) => MODELS.push({ name, kind, stat, form });
  const VAN = [[-2.2, 1.12], [-2.16, 1.7], [-2.02, 2.02], [-1, 2.1], [.6, 2.08], [.95, 1.9], [1.4, 1.36], [1.76, 1.02]];
  add('Pələng', 'Drift kupesi', st(1.02, 1.06, .96, .95, 1.05), { ...sc(F(6), .97, 1.02, .93), wing: 'gt', spoil: 0, hood: 1, bright: 0, hot: 1, ex: 2 });
  add('Meh', 'Kabriolet', st(1.02, 1.02, 1.02, .94, 1), { ...F(0), wing: '', scoop: 1, cab: 1, roof: [[-1.2, .96], [-.7, 1.12], [-.2, 1.22], [.2, 1.24], [.45, 1.16], [.8, .98], [1.12, .8]], rp: [-.6, .28], cw: [[-1.2, .7], [.2, .74], [1.12, .66]] });
  add('Sultan', 'Limuzin', st(.97, .95, .98, 1.25, 1.3), { ...sc(F(2), 1.06, 1, .98), roof: [[-2.05, .98], [-1.75, 1.2], [-1.3, 1.36], [-.3, 1.4], [.5, 1.37], [.85, 1.22], [1.35, .92]], cw: [[-2.05, .6], [-1.2, .73], [.8, .77], [1.35, .72]], rp: [-1.45, .55] });
  add('Sarı', 'Şəhər taksisi', st(.96, 1.02, 1.03, 1.02, 1.1), { ...F(2), taxi: 1, ex: 1 });
  add('Patrul', 'Polis maşını', st(1.04, 1.04, 1.03, 1.05, 1), { ...F(2), siren: 1, bright: 0, spoil: 1, bull: 1 });
  add('Şəfqət', 'Təcili yardım', st(.95, 1.02, 1, 1.3, 1.25), { ...F(10), roof: VAN, siren: 1, rack: 0, bright: 0, box: 1 });
  add('Alov', 'Yanğın maşını', st(.92, 1.02, 1.02, 1.42, 1.4), { ...F(10), roof: VAN, siren: 1, rack: 0, box: 1, ladder: 1, R: .43, bull: 1 });
  add('Zəng', 'Məktəb avtobusu', st(.9, .97, 1, 1.4, 1.45), { ...sc(F(10), 1.04, 1.02, 1.02), roof: [[-2.28, 1.14], [-2.22, 1.8], [-2.05, 2.16], [-1, 2.24], [.9, 2.22], [1.25, 2.02], [1.5, 1.5], [1.8, 1.06]], rp: [-2.05, 1.05], tum: .08, round: 1, bumper: 1, rack: 0, rib: 1, R: .42 });
  add('Əqrəb', 'Səhra baqqisi', st(.98, 1.08, 1.08, .84, .95), { ...sc(F(5), .98, .84, .9), lift: .16, R: .54, tw: .42, track: .86, cab: 1, cage: 1, spoil: 0, hot: 0, pod: 1, engine: 0, ex: 2 });
  add('Od Dəmir', 'Hot-rod', st(1.03, 1.1, .94, .95, .9), { ...sc(F(7), 1, .96, .94), R: .43, tw: .4, engine: 1, bumper: 0, round: 1, bright: 1, ex: 4 });
  add('Karvansara', 'Universal', st(1, 1, 1.03, 1.1, 1.15), { ...F(2), roof: [[-2.16, 1.02], [-2.02, 1.26], [-1.7, 1.42], [-.6, 1.46], [.2, 1.43], [.6, 1.25], [1.12, .93]], cw: [[-2.16, .66], [-1.1, .76], [.5, .77], [1.12, .72]], rp: [-1.75, .28], rack: 1 });
  add('Ox', 'Drag bolidi', st(1.1, 1.12, .92, .88, .8), { ...sc(F(6), 1.04, .94, .84), engine: 1, wing: 'lm', spoil: 0, hood: 0, R: .46, tw: .42, ex: 4, bright: 0 });
  add('Çinar', 'Krossover', st(.98, 1.02, 1.05, 1.08, 1.1), { ...sc(F(3), .97, .98, .88), R: .42, bright: 0, spoil: 1, strip: 1 });
  add('Kəhrəba', 'Ralli əfsanəsi', st(.99, 1.08, 1.09, .92, .95), { ...sc(F(14 - 1), .97, 1.06, .97), wing: 'rally', pod: 1, hot: 1, bumper: 0, R: .39, bright: 0 });
  add('Kiber', 'Gələcəyin pikapı', st(1, 1.08, 1.02, 1.25, 1.1), { deck: [[-2.25, .9], [-2.19, 1.12], [-.9, 1.16], [.6, 1.08], [2.1, .84], [2.2, .64]], sh: [[-2.25, .86], [-2.18, 1], [.8, .97], [2.1, .78], [2.2, .58]], w: [[-2.25, .9], [-2.1, .96], [0, .98], [2.05, .92], [2.2, .82]], sill: [[-2.25, .46], [-2, .34], [2, .32], [2.2, .38]], roof: [[-1.95, 1.1], [-.25, 1.63], [-.1, 1.65], [.1, 1.6], [1.55, .92]], cw: [[-1.95, .82], [0, .74], [1.55, .74]], rp: [-1.3, .12], tum: .3, zf: 1.38, zr: -1.36, R: .46, tw: .36, strip: 1, ex: 2 });
  add('Orbit', 'Kosmik konsept', st(1.09, 1.07, 1.06, .92, .85), { ...sc(F(9), .98, 1, 1.02), wing: '', strip: 1, fin: 1, roof: [[-1.9, .66], [-1.1, .98], [-.4, 1.16], [.1, 1.2], [.5, 1.1], [1, .82], [1.35, .6]], cw: [[-1.9, .2], [-1, .46], [0, .64], [1.35, .5]], rp: [-1.5, -.35] });
  add('Dağ Keçisi', 'Ekspedisiya', st(.93, 1.02, 1.09, 1.3, 1.35), { ...F(14), lift: .16, rack: 1, bar: 1, pod: 1, bull: 1, R: .5 });
  add('İnci', 'Klassik kabriolet', st(.98, 1, 1, .98, 1.1), { ...sc(F(7), 1.02, 1, .98), cab: 1, roof: [[-1.1, .96], [-.6, 1.14], [-.1, 1.24], [.2, 1.24], [.42, 1.16], [.78, .92]], cw: [[-1.1, .58], [.2, .66], [.78, .6]], rp: [-.5, .26] });
  add('Buldozer', 'Yük maşını', st(.91, 1.04, 1.02, 1.45, 1.4), { ...F(4), lift: .16, R: .54, tw: .44, stack: 1, bull: 1, bar: 1, bed: 1, ex: 1 });
  add('Şimşək GT', 'Dözümlülük yarışçısı', st(1.06, 1.05, 1.09, .92, .92), { ...sc(F(0), 1.02, 1.03, .94), wing: 'lm', scoop: 1, roofscoop: 1, hood: 1, pod: 0, ex: 4, hot: 1 });
  add('Yaqut Ürək', 'Nadir hiperkar', st(1.1, 1.1, 1.1, .9, 1.05), { ...sc(F(1), 1.02, 1.03, .96), gem: 10, wing: 'dual', scoop: 1, hood: 1, fin: 1, strip: 1, ex: 4, hot: 1, bright: 0 });
  add('Brilyant Şah', 'Nadir konsept', st(1.12, 1.08, 1.08, .92, 1.1), { ...sc(F(9), .97, 1.03, 1.08), gem: 11, wing: '', strip: 1, fin: 1, roofscoop: 1, hot: 1, ex: 4, roof: [[-1.95, .7], [-1.2, 1], [-.5, 1.17], [0, 1.2], [.45, 1.1], [.95, .84], [1.3, .62]], cw: [[-1.95, .24], [-1, .5], [0, .66], [1.3, .5]], rp: [-1.45, -.3] });
}
// Maşınların adı və qiyməti (sıra MODELS ilə eynidir)
const NAMES = ['Alov Qanad', 'Gecə Kralı', 'Qara İnci', 'Daş Ürək', 'Boz Qurd', 'Qırğı', 'Vəhşi Ayğır', 'Qızıl Dövr', 'Toz Şeytanı', 'Ulduz Oxu', 'Köçəri', 'Polad Titan', 'Göy Gurultusu', 'Nostalji', 'Cəngavər', 'Mavi Şimşək', 'Kolibri', 'Gümüş Külək', 'Sarsılmaz Qala', 'Quyruqlu Ulduz', 'Tüstü Rəqqası', 'Yay Mehi', 'Ağ Saray', 'Günəbaxan', 'Gecə Keşikçisi', 'Ümid İşığı', 'Od Söndürən', 'Şən Karvan', 'Səhra Əqrəbi', 'Cəhənnəm Atəşi', 'Uzaq Üfüq', 'Səs Baryeri', 'Ay İşığı', 'Köhnə Qəhrəman', 'Krom Kölgə', 'Andromeda', 'Qar Bəbiri', 'Serenada', 'Dağ Aşıran', 'Əbədi Alov', 'Yaqut Ürək', 'Brilyant Şah'];
export const PRICE = [6500, 24000, 3000, 3500, 3200, 2500, 5500, 4200, 7000, 32000, 2800, 12000, 45000, 2200, 6000, 21000, 2400, 14000, 9500, 28000, 8500, 9000, 7500, 3400, 8000, 5200, 9800, 6800, 11000, 13500, 3600, 26000, 5800, 16000, 19000, 50000, 10500, 7200, 11500, 38000, 60000, 80000];
// Brilyantla alınan nadir şeylər: maşınlar və bəzəklər [sıra nömrəsi: brilyant]
export const GEMCAR = { 40: 90, 41: 150 }, GEM = { f: { 10: 30, 11: 45 }, r: { 18: 25, 19: 38 }, t: { 20: 18, 21: 26 }, g: { 18: 15 }, x: { 12: 40 } };
MODELS.forEach((m, i) => { m.name = NAMES[i]; });

// Tuning: hər hissənin üç mərhələsi var. look.n hər hissə üçün 2 bit saxlayır, ona görə onlaynda hamı eyni gücü hesablayır
export const TUNE = [['Mühərrik', 'Son sürət', 'top', .035], ['Turbo', 'Dartı', 'acc', .075], ['Nitro', 'Balon və təkan', 'tank', .2], ['Şinlər', 'Tutuş', 'grip', .05], ['Əyləclər', 'Dayanma yolu', 'brake', .16], ['Sürətlər qutusu', 'Ötürücünün cəldliyi', 'shift', .5], ['Asqı', 'Dönmə cəldliyi', 'turn', .06], ['Yüngül kuzov', 'Çəki azalır', 'mass', -.05], ['Nitro təzyiqi', 'Nitronun gücü', 'nos', .09], ['Aerodinamika', 'Sürətdə tutuş', 'aero', .6], ['Nitro doldurucu', 'Balon tez dolur', 'regen', .35], ['Egzoz', 'Dartı və səs', 'acc', .035]];
// Hər təkmilləşdirmənin kiçik əvəzi var: [göstərici, bir mərhələdə dəyişmə]
const TRADE = [['mass', .012], ['mass', .008], ['mass', .012], ['top', -.005], ['mass', .006], null, null, ['armor', .06], ['tank', -.04], ['top', -.008], ['mass', .008], null];
// Sürücünün öz ayarı (look.e): beş rəqəm, hər biri 0–4, ortası 2. 0 hündürlük, 1 ön amortizator, 2 arxa amortizator, 3 ağırlıq mərkəzi (arxa ↔ ön), 4 ağırlıq mərkəzi (aşağı ↔ yuxarı)
export const digit5 = (v, i) => Math.floor(v / 5 ** i) % 5 - 2, SET0 = 1562, WING0 = 12;
export const withDigit = (v, i, d) => v + (d + 2 - Math.floor(v / 5 ** i) % 5) * 5 ** i;
export const SETUP = [['Hündürlük', 'Aşağı: asfaltda yaxşı tutur. Yuxarı: qumda və qarda rahat gedir', 'Aşağı', 'Yuxarı'], ['Ön amortizator', 'Yumşaq: burun yaxşı dönür. Sərt: burun az əyilir', 'Yumşaq', 'Sərt'], ['Arxa amortizator', 'Yumşaq: arxa möhkəm tutur. Sərt: arxa asan sürüşür', 'Yumşaq', 'Sərt'], ['Ağırlıq mərkəzi: ön və arxa', 'Arxada: arxa ötürücü güclü qopur, drift asandır. Öndə: maşın sabit gedir', 'Arxa', 'Ön'], ['Ağırlıq mərkəzi: hündürlük', 'Aşağı: döngədə az əyilir, amma ağırdır. Yuxarı: yüngüldür, amma yellənir', 'Aşağı', 'Yuxarı']];
export const WINGSET = [['Spoylerin ölçüsü', 'Böyük spoyler sürətdə maşını yerə basır, son sürəti bir az azaldır', 'Kiçik', 'Nəhəng'], ['Spoylerin uzunluğu', 'Uzun qanad daha çox tutuş verir', 'Qısa', 'Uzun']];
// Ötürücü növü: 0 arxa təkərlər (RWD), 1 ön təkərlər (FWD), 2 dörd təkər (AWD). Sıra MODELS ilə eynidir
export const DRIVE = [0, 2, 0, 2, 0, 1, 0, 0, 2, 0, 1, 2, 0, 0, 2, 2, 1, 0, 2, 2, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 1, 0, 1, 2, 2, 2, 2, 0, 2, 0, 0, 2];
// Hər maşının öz qutusu: [ötürücü sayı, növ]. Növlər physics.js-dəki BOX ilə eynidir
export const BOXES = [[7, 3], [8, 3], [8, 0], [6, 0], [5, 0], [5, 2], [4, 2], [4, 2], [6, 4], [7, 4], [5, 2], [4, 0], [8, 4], [4, 2], [6, 2], [4, 0], [5, 1], [9, 0], [6, 0], [6, 4], [6, 2], [7, 3], [9, 0], [6, 1], [8, 0], [6, 0], [8, 1], [5, 0], [5, 4], [4, 2], [6, 3], [4, 4], [7, 1], [5, 2], [9, 1], [9, 3], [7, 2], [4, 2], [9, 1], [8, 3], [7, 4], [9, 3]];
export const BOXN = [['Avtomat', 'Yumşaq keçir, dartı kəsilmir'], ['Robot qutu', 'Keçəndə qaz kəsilir və maşın silkələnir'], ['Mexanika', 'Mufta basılır, təkan hiss olunur'], ['İkili mufta', 'Göz qırpımında keçir, dartı itmir'], ['Sekvental', 'Yarış qutusu: sərt və çox cəld']];
export const DRIVES = [['RWD', 'arxa ötürücü'], ['FWD', 'ön ötürücü'], ['AWD', 'dörd çəkər']];
export const stageOf = (n, k) => n >> k * 2 & 3;
export const withStage = (n, k, v) => n & ~(3 << k * 2) | v << k * 2;
export const tuneCost = (m, v) => Math.round((200 + PRICE[m] * .035) * [1, 2, 3.5][v - 1] / 50) * 50; // v: alınan mərhələ
export function statOf(l) { const s = { nos: 1, brake: 1, shift: 1, turn: 1, aero: 1, regen: 1, armor: 1, ...MODELS[l.m].stat, drive: DRIVE[l.m] }; TRADE.forEach((x, i) => { if (x) s[x[0]] *= 1 + x[1] * stageOf(l.n || 0, i); }); TUNE.forEach(([, , k, p], i) => { s[k] *= 1 + p * stageOf(l.n || 0, i); }); s.nos *= 1 + .05 * stageOf(l.n || 0, 2); s.bar = .8 + .35 * stageOf(l.n || 0, 1); { const e = Number.isInteger(l.e) ? l.e : SET0, z = Number.isInteger(l.z) ? l.z : WING0, h = digit5(e, 0), f = digit5(e, 1), r = digit5(e, 2), cz = digit5(e, 3), cy = digit5(e, 4), a = digit5(z, 0), b = digit5(z, 1);
    s.grip *= 1 - .01 * h + .006 * (f + r) / 2 - .012 * cy; s.aero *= 1 - .12 * h; s.turn *= 1 + .014 * (r - f) - .01 * h - .008 * cy; s.mass *= 1 - .015 * cy; s.ride = h; s.stiff = (f + r) / 2; s.tail = -cz; s.roll = cy;
    if (l.w ? l.w !== 1 : MODELS[l.m].form.wing) { s.aero *= 1 + .1 * a + .07 * b; s.top *= 1 - .006 * a - .004 * b; }
    if (l.ff) s.grip *= 1.006; if (l.rf) s.grip *= 1.006; if (l.fb && l.fb !== 4) s.aero *= 1.1; if (l.rb && l.rb < 3) s.aero *= 1.1; if (l.fb === 4) s.armor *= .94; s.cool = [1, 2, 4].includes(l.hd) ? .8 : 1; } s.tyre = l.q || 0; if (l.wh) { const w = [0, 1, 2, 3].map(i => wheelOf(l, i)[1]); if (w.some(q => q !== w[0])) s.tmix = w; else s.tyre = w[0] || 0; } const [g, b] = BOXES[l.m] || [6, 0]; s.gears = gearsOf(g); s.pull = pullOf(g); s.box = b; return l.en ? engineStat(s, l.en, l.m) : s; }
// Mühərrik, turbo və ya egzoz 2-ci mərhələyə çatanda egzoz çırtıldayır və alov atır
export const popsOf = n => { const m = Math.max(stageOf(n || 0, 0), stageOf(n || 0, 1), stageOf(n || 0, 11)); return m < 2 ? 0 : m - 1; };
// Təkərlər: sıra physics.js-dəki TYRES ilə eynidir. Qiymət bir dəfə ödənilir
export const TYRE_SETS = [['Yay təkəri', 'Quru asfalt üçün. Qarda və buzda sürüşür'], ['Qış təkəri', 'Qarda möhkəm tutur, quru yolda bir az yumşaqdır'], ['Ralli təkəri', 'Torpaq, qum və ot üçün iri naxış'], ['Slik', 'Quru asfaltda ən güclü tutuş. Yağışda çox sürüşkəndir'], ['Yağış təkəri', 'Dərin kanallar suyu qovur'], ['Sünbüllü təkər', 'Buz üçün metal sünbüllər'], ['Bütün sezon təkəri', 'Hər yolda tutur: asfalt, yağış, torpaq, qar və buz. Qarda sürüşmür, bir dəfə alırsan']];

export const PAINTS = [['Komanda rəngi', -1], ['Gecə qarası', 0x0b0d11], ['Sədəf ağı', 0xf1f3f5], ['Qan qırmızısı', 0xb00712], ['Alov narıncısı', 0xff5a08], ['Günəş sarısı', 0xffc400], ['Turş yaşıl', 0x7fd000], ['Zümrüd', 0x00703c], ['Firuzə', 0x00a9a5], ['Xəzər mavisi', 0x0072ce], ['Tünd göy', 0x0b1f66], ['Bənövşəyi', 0x5b1fa6], ['Çəhrayı', 0xf0459a], ['Bürünc', 0x8a5a2b], ['Gümüşü', 0xb9bfc7], ['Qrafit', 0x3a3f47], ['Nar', 0x7a0626], ['Mərcan', 0xff6f61], ['Nanə', 0x8fe3c0], ['Buz mavisi', 0x9ad7ff], ['Lavanda', 0xa99af0], ['Zeytun', 0x5c6628], ['Şampan', 0xd8c49a], ['Neon yaşıl', 0x39ff14],
  ['Qızıl', 0xd4a017], ['Yaqut', 0xe0115f], ['Safir', 0x0f3fbf], ['Şokolad', 0x4b2a17], ['Kapuçino', 0xa78b6f], ['Limon', 0xe8f24a], ['Şaftalı', 0xffb385], ['Okean', 0x006d8f], ['Orman', 0x1f4d2b], ['Şərab', 0x5a0f2e], ['Elektrik mavisi', 0x1e90ff], ['Neon çəhrayı', 0xff10a0], ['Neon narıncı', 0xff6a00], ['Poladı', 0x6d7f91], ['Kül', 0x8c9196], ['Qum', 0xd9b88a], ['Gavalı', 0x3d1a4f], ['Tünd zeytun', 0x3a4020], ['Aqua', 0x2fe0d0], ['Sirab', 0x7af0c0], ['Kərpic', 0x9c3b22], ['Fil sümüyü', 0xf3ead3], ['Gecə bənövşəsi', 0x241546], ['Mis', 0xb8622e]];
export const FINISHES = [['Metallik', .55, .32, 1], ['Parlaq', .05, .3, 1], ['Mat', .15, .72, 0], ['Sədəfli', .45, .28, 1], ['Xrom', 1, .06, 0], ['Karbon', .3, .4, 1], ['Xameleon', .5, .25, 1], ['Saten', .35, .5, .3], ['Qızıl varaq', 1, .22, 1], ['Ulduz tozu', .5, .3, 1], ['Yaqut daşı', .35, .1, 1], ['Brilyant', .55, .07, 1]];
export const DECALS = ['Yoxdur', 'Qoşa zolaq', 'Yan zolaq', 'Alov', 'Altıbucaqlı', 'Damalı', 'Üçrəngli', 'Kamuflyaj', 'İki tonlu', 'Pələng zolağı', 'Nöqtəli', 'İldırım', 'Göy qurşağı', 'Qrafik tor', 'Üç cızıq', 'Xalça naxışı', 'Dalğalar', 'Piksel', 'Yarış dairəsi', 'Çat', 'Neon konturlar', 'Buta', 'Günəş şüaları', 'Rəng sıçrantısı'];
export const RIMS = ['Qoşa beşlik', 'Klassik beşlik', 'Torlu', 'Turbo disk', 'Üçbucaq', 'Onluq', 'Bıçaq', 'Retro qapaq', 'Altılıq', 'Ulduz', 'Yeddilik', 'Qoşa altılıq', 'Burulğan', 'Tam disk', 'Tor plus', 'Pərvanə', 'On beşlik', 'Ox', 'Yaqut disk', 'Brilyant disk'];
export const TRAILS = [['Komanda', -1], ['Mavi alov', 0x3f8bff], ['Narıncı alov', 0xff7a1a], ['Yaşıl plazma', 0x39ff5a], ['Bənövşəyi', 0xa64dff], ['Qızıl', 0xffc83a], ['Buz', 0xbfeaff], ['Göy qurşağı', -2], ['Qırmızı lazer', 0xff1a3c], ['Çəhrayı neon', 0xff4fd0], ['Firuzə plazma', 0x18f0e0], ['Ağ alov', 0xffffff], ['Nar alovu', 0xc4002f], ['Gün batımı', 0xff5f45], ['Elektrik', 0x2060ff], ['Limon alovu', 0xe6ff3a], ['Orkide', 0xd070ff], ['Zümrüd alovu', 0x00d070], ['Mis alovu', 0xd07030], ['Kosmik', 0x6040ff], ['Yaqut nitro', 0xff0a3a], ['Brilyant nitro', 0xc8f4ff]];
export const GLOWS = [['Komanda', -1], ['Sönülü', 0], ['Ağ', 0xffffff], ['Mavi', 0x2f74ff], ['Qırmızı', 0xff2020], ['Yaşıl', 0x2dff5a], ['Bənövşəyi', 0xa63dff], ['Göy qurşağı', -2], ['Firuzə', 0x18f0e0], ['Sarı', 0xffd23c], ['Çəhrayı', 0xff4fd0], ['Narıncı', 0xff7a1a], ['Turş yaşıl', 0xb9f227], ['Buz', 0xbfeaff], ['Nar', 0xc4002f], ['Tünd göy', 0x1030ff], ['Qızıl', 0xffb020], ['Nanə', 0x60ffb0], ['Yaqut işığı', 0xff0c3c]];
export const BOOMS = ['Klassik partlayış', 'Fişəng', 'Buz fırtınası', 'Qızıl yağışı', 'Qara dəlik', 'Göy qurşağı', 'İldırım', 'Vulkan', 'Tornado', 'Ürəklər', 'Neon halqalar', 'Meteor'];
export const HORNS = ['Klassik', 'Yük maşını', 'Qoşa ton', 'Retro', 'Melodiya', 'Sirena', 'Qatar', 'Lazer', 'Gəmi', 'Robot', 'Fanfar', 'Ördək', 'Gur bas', 'Kosmos', 'Zurna', 'Xoruz', 'Arkada', 'Zəng', 'Qoşa bas', 'Marş'];
// Spoyler növləri: 0 maşının öz spoyleri. Rəngli hissələr PAINTS sırasını işlədir, 0 = hissənin öz rəngi
export const WINGS = ['Zavod', 'Yoxdur', 'GT', 'Alçaq', 'Ralli', 'Le Man', 'Ördək quyruğu', 'Qoşa', 'Nəhəng GT', 'Üç qat', 'Köpək balığı', 'Qanadlar'];
export const TYRE_NAMES = TYRE_SETS.map(x => x[0]);
export const TOPS = ['Yoxdur', 'Tac', 'Bayraq', 'Buynuzlar', 'Taksi lövhəsi', 'Mayak', 'Raket mühərriki', 'Pişik qulaqları', 'Silindr papaq', 'Şarlar', 'Antena', 'Qılınc', 'Yaqut tac'];
// Kuzovun hissələri: hər biri ayrıca alınır və taxılır
export const FBUMP = ['Zavod', 'Splitter', 'Qanadcıqlı', 'İri hava girişi', 'Qoruyucu çərçivə', 'Uzun dodaq'], RBUMP = ['Zavod', 'Diffuzor', 'İri diffuzor', 'Boru çərçivə', 'Hava çıxışlı'], FFEND = ['Zavod', 'Enli', 'Pərçimli', 'Jalüzlü', 'Yarış'], RFEND = ['Zavod', 'Enli', 'Pərçimli', 'Hava girişli', 'Yarış'], HOODS = ['Zavod', 'Hava qəbuledici', 'Jalüzlü', 'Hündür', 'Turbo boğaz', 'Karbon'], LIGHTS = ['Zavod', 'Qoşa yumru', 'LED zolaq', 'Qəzəbli', 'Dördlü projektor', 'Sarı yarış'];
export const SKIRTS = ['Zavod', 'Sport', 'Karbon bıçaq', 'Hava kanallı', 'Boru pillə'], MIRRORS = ['Zavod', 'Sport', 'Karbon', 'Yarış', 'Kameralı'], GRILLES = ['Zavod', 'Torlu', 'Şaquli dilimli', 'Üfüqi dilimli', 'Arı şanı', 'Bağlı panel'], TAILS = ['Zavod', 'LED zolaq', 'Dördlü yumru', 'Nazik xətlər', 'Üç bölməli', 'Qəzəbli'], ROOFS = ['Zavod', 'Hava qəbuledici', 'Köndələn relslər', 'Üzgəc antena', 'LED işıq çubuğu', 'Yük qutusu'], LOUVERS = ['Yoxdur', 'Tünd qara', 'Kuzov rəngində', 'Naxış rəngində'], FLAPS = ['Yoxdur', 'Tünd qara', 'Qırmızı', 'Naxış rəngində', 'Xrom'], HOOKS = ['Yoxdur', 'Ön', 'Arxa', 'Ön və arxa', 'Yarış kəməri'], MOULDS = ['Yoxdur', 'Tünd qara', 'Xrom', 'Naxış rəngində'], PINS = ['Yoxdur', 'Sancaqlı', 'Dəri kəmərli'], EXTIPS = ['Zavod', 'İri yumru', 'Qoşa', 'Çəp kəsik', 'Oval', 'Dördkünc', 'Yuxarı baxan', 'Üçlük'];
export const SMOKES = [['Adi', 0], ['Ağ', 0xffffff], ['Qırmızı', 0xff2a2a], ['Mavi', 0x2f7bff], ['Yaşıl', 0x2dff5a], ['Sarı', 0xffd23c], ['Bənövşəyi', 0xa63dff], ['Çəhrayı', 0xff4fd0], ['Firuzə', 0x18f0e0], ['Narıncı', 0xff7a1a], ['Qara', 0x101216], ['Göy qurşağı', -2]];
export const PARTS = [['p', 'Kuzov'], ['s', 'Spoyler'], ['k', 'Disk'], ['a', 'Naxış'], ['c', 'Əyləc'], ['v', 'Şüşə'], ['j', 'Dəbilqə'], ['u', 'Geyim']];
export const BALLS = ['Klassik', 'Müasir', 'Final gecəsi', 'Qızıl', 'Retro dəri', 'Basketbol', 'Çimərlik', 'Karbon', 'Neon', 'Buz', 'Qarpız', 'Ay'];

// Hava: işıq, səma və sürtünmə bir yerdə
export const WEATHERS = [
  { name: 'Gecə matçı', key: [0xf3f6ff, 3.1], pos: [26, 60, -22], fill: [0xbfd3ff, 1.1], hemi: [0xaec6ff, 0x2c4a22, .55], top: 0x030a26, hor: 0x1d3a78, star: 1.1, cloud: .3, fog: [0x0a1322, .0011], exp: 1.05, crowd: [1, 1, 1], lamp: 1, env: .9, grip: 1 },
  { name: 'Gün batımı', key: [0xffb070, 3.6], pos: [-52, 30, -34], fill: [0xb9b4ff, 1.7], hemi: [0xffd3b0, 0x59633a, 1.7], top: 0x23407c, hor: 0xff8a4a, star: .1, cloud: .55, fog: [0xc9825e, .0013], exp: 1.08, crowd: [1.35, 1.1, .95], lamp: .7, sun: 1, env: 1, grip: 1 },
  { name: 'Günəşli gün', key: [0xfff3dc, 4.2], pos: [34, 62, 24], fill: [0xa9c8ff, .7], hemi: [0xbfdcff, 0x4a6a2c, 1.3], top: 0x2467c4, hor: 0xa9d3f5, star: 0, cloud: .42, fog: [0xa9cdf0, .0009], exp: .86, crowd: [1.7, 1.65, 1.55], lamp: 0, sun: 1, env: 1.1, grip: 1.02 },
  { name: 'Yağışlı gecə', key: [0xdfe8ff, 2.5], pos: [20, 60, -26], fill: [0xa9c0ff, 1], hemi: [0x93abd8, 0x1f3320, .6], top: 0x05080f, hor: 0x18243a, star: 0, cloud: .9, fog: [0x18243a, .0032], exp: 1.1, crowd: [.85, .9, 1.05], lamp: 1, env: 1, rain: 1, wet: 1, wind: 1.1, grip: .84 },
  { name: 'Qarlı axşam', key: [0xeef4ff, 2.7], pos: [-24, 60, 22], fill: [0xc5d6ff, 1.2], hemi: [0xcfe0ff, 0x8a97a8, 1], top: 0x111a2e, hor: 0x4d6080, star: 0, cloud: .85, fog: [0x6a7d99, .0036], exp: 1, crowd: [1, 1.02, 1.12], lamp: 1, env: .95, snow: 1, wind: .8, grip: .74 },
  { name: 'Tufan', key: [0xcfdcff, 2.1], pos: [18, 60, -18], fill: [0x8ea6e6, .9], hemi: [0x7f95c4, 0x17261c, .55], top: 0x04060c, hor: 0x202b40, star: 0, cloud: 1, fog: [0x141d2d, .0042], exp: 1.12, crowd: [.75, .8, 1], lamp: 1, env: .95, rain: 1.7, wet: 1, storm: 1, wind: 2.4, grip: .8 },
  { name: 'Dumanlı səhər', key: [0xffe9cf, 2.6], pos: [-46, 40, 30], fill: [0xc2d4ee, 1.1], hemi: [0xd6e2ee, 0x55663c, 1.2], top: 0x7d9cbf, hor: 0xd9dfe2, star: 0, cloud: .7, fog: [0xc4cfd8, .0085], exp: .92, crowd: [1.3, 1.3, 1.3], lamp: .4, env: 1, grip: .94 },
  { name: 'Şimal işığı', key: [0xd6fff0, 2.6], pos: [24, 60, 22], fill: [0x9fd8ff, 1], hemi: [0x9ae6d0, 0x24404a, .65], top: 0x01060c, hor: 0x06232c, star: 1.2, cloud: 0, aurora: 1, fog: [0x061a20, .0012], exp: 1.08, crowd: [.9, 1.05, 1.05], lamp: 1, env: .95, grip: .97 },
  { name: 'Mavi saat', key: [0xe8eeff, 2.9], pos: [22, 60, 26], fill: [0x9db8ff, 1.4], hemi: [0x9fb6ff, 0x33513a, .95], top: 0x0a1a4a, hor: 0x4a6bb8, star: .5, cloud: .35, fog: [0x2c4274, .0014], exp: 1.05, crowd: [1.05, 1.1, 1.25], lamp: 1, env: 1, grip: 1 },
  { name: 'Qum küləyi', key: [0xffd9a0, 2.9], pos: [40, 48, -20], fill: [0xe0b98a, 1.1], hemi: [0xe8c79a, 0x7a6238, 1.3], top: 0x9a7a50, hor: 0xd9b27c, star: 0, cloud: .6, wind: 2, fog: [0xcfa670, .0072], exp: .92, crowd: [1.4, 1.25, 1], lamp: .4, env: 1, grip: .9 },
  { name: 'Küləkli gün', key: [0xfff0d8, 3.8], pos: [-36, 52, 30], fill: [0xa9c8ff, .9], hemi: [0xc4daf2, 0x4f6a34, 1.4], top: 0x3a6fb4, hor: 0xc2d8ea, star: 0, cloud: .75, wind: 2.6, fog: [0xb9cfe2, .0016], exp: .88, crowd: [1.6, 1.6, 1.55], lamp: 0, sun: 1, env: 1.05, grip: 1 },
];

// Stadionlar. n: tribuna mərtəbələri, roof: dam, bg: mənzərə, surf: örtük, a/b: zolaq rəngləri
export const STADIUMS = [
  { name: 'Bakı Arena', info: 'Dörd mərtəbə, dam və alov qüllələr', n: 4, roof: 1, bg: 'city', surf: 'grass', a: '#2a6121', b: '#3d7a2d', edge: '#23262b', line: 'rgba(246,250,244,.94)', conc: 0x5b636e },
  { name: 'Xəzər Sahili', info: 'Dəniz kənarı, palmalar və buruqlar', n: 3, roof: 0, bg: 'sea', surf: 'grass', a: '#1f6a3c', b: '#2f8450', edge: '#c9b48a', line: 'rgba(255,255,255,.95)', conc: 0x8d9aa6, ground: 0xb8a273 },
  { name: 'Qobustan', info: 'Qayalar arasında səhra meydanı', n: 2, roof: 0, bg: 'desert', surf: 'grass', a: '#6b7a2c', b: '#82903a', edge: '#a5835a', line: 'rgba(255,248,232,.95)', conc: 0xa08460, ground: 0xa07c50 },
  { name: 'Neon Arena', info: 'Qaranlıq zəmin, parlayan xətlər', n: 4, roof: 1, bg: 'neon', surf: 'neon', a: '#0d1230', b: '#141b42', edge: '#070a18', line: '#36e6ff', conc: 0x2a2f55, ground: 0x080a16 },
  { name: 'Şahdağ', info: 'Qarlı zirvələr və şam meşəsi', n: 3, roof: 0, bg: 'mount', surf: 'grass', a: '#256b34', b: '#338244', edge: '#d9e2ea', line: 'rgba(255,255,255,.95)', conc: 0x6a5a4a, ground: 0xcfd9e2 },
  { name: 'Məhəllə', info: 'Binaların arasında həyət meydançası', n: 1, roof: 0, rows: 11, bg: 'blocks', surf: 'court', a: '#2b5f8f', b: '#2b5f8f', edge: '#8c3b2e', line: 'rgba(255,255,255,.95)', conc: 0x7c7f84, ground: 0x4a4d50 },
  { name: 'İçərişəhər', info: 'Qala divarları və qədim qüllə', n: 3, roof: 0, bg: 'castle', surf: 'grass', a: '#33702f', b: '#43853b', edge: '#b99d6c', line: 'rgba(255,255,255,.95)', conc: 0xa8926a, ground: 0xa48c62 },
  { name: 'Vulkan', info: 'Qara daş, lava gölü və odlu dağ', n: 2, roof: 0, bg: 'volcano', surf: 'lava', a: '#2b2422', b: '#352b28', edge: '#140d0b', line: '#ffa347', conc: 0x3a3230, ground: 0x1c1412 },
  { name: 'Ay Bazası', info: 'Kraterlər, günbəzlər və göydə Yer', n: 2, roof: 0, bg: 'moon', surf: 'dust', a: '#74777e', b: '#80838a', edge: '#4e5157', line: 'rgba(255,255,255,.95)', conc: 0x9aa0a8, ground: 0x6d7076 },
  { name: 'Piramidalar', info: 'Nəhəng ehramlar və qızılı qum', n: 2, roof: 0, bg: 'pyramids', surf: 'sand', a: '#b48d4c', b: '#c29a57', edge: '#8f6d3a', line: 'rgba(255,252,240,.96)', conc: 0xb59662, ground: 0xb8924f },
  { name: 'Yapon Bağı', info: 'Çiçəkli albalılar və paqodalar', n: 2, roof: 0, bg: 'sakura', surf: 'grass', a: '#3c7a3a', b: '#4d9049', edge: '#d9c9c4', line: 'rgba(255,255,255,.95)', conc: 0x7a4a44, ground: 0x6f8a55 },
  { name: 'Buz Dünyası', info: 'Aysberqlər arasında donmuş göl', n: 2, roof: 0, bg: 'ice', surf: 'ice', a: '#5b93b8', b: '#6ba3c6', edge: '#dcebf5', line: '#0b3f9e', conc: 0xa9c4d6, ground: 0xc9dbe8 },
  { name: 'Liman', info: 'Konteynerlər, kranlar və gəmilər', n: 3, roof: 0, bg: 'port', surf: 'asphalt', a: '#3b4148', b: '#444b53', edge: '#23272c', line: '#ffd23c', conc: 0x6f7a86, ground: 0x4b5056 },
  { name: 'Cəngəllik', info: 'Sıx meşə, palmalar və şəlalə', n: 3, roof: 0, bg: 'jungle', surf: 'grass', a: '#1d5a22', b: '#2a6f2c', edge: '#5b4a30', line: 'rgba(255,255,255,.95)', conc: 0x5f6a4c, ground: 0x2c4a26 },
  { name: 'Göygöl', info: 'Dağların arasında mavi göl', n: 2, roof: 0, bg: 'lake', surf: 'grass', a: '#2f7a34', b: '#3f9142', edge: '#8a7a5a', line: 'rgba(255,255,255,.95)', conc: 0x7d6a52, ground: 0x4f7a40 },
  { name: 'Meqapolis', info: 'Göydələnlər və gecə işıqları', n: 4, roof: 1, bg: 'metro', surf: 'grass', a: '#25642a', b: '#347a37', edge: '#1b1f27', line: 'rgba(255,255,255,.95)', conc: 0x4d5664, ground: 0x1a1d23 },
  { name: 'Şirniyyat Diyarı', info: 'Konfet ağacları və şəkər təpələri', n: 2, roof: 0, bg: 'candy', surf: 'candy', a: '#d06a9f', b: '#dc7cae', edge: '#fff0d8', line: '#ffffff', conc: 0xf0c9a4, ground: 0xb7e3c3 },
  { name: 'Avtodrom', info: 'Yarış yolu və hava şarları', n: 3, roof: 0, bg: 'race', surf: 'grass', a: '#2a6b2c', b: '#3a803a', edge: '#c9252b', line: 'rgba(255,255,255,.95)', conc: 0x858d97, ground: 0x4d6f3e },
  { name: 'Lunapark', info: 'Şeytan çarxı, attraksion və çadırlar', n: 2, roof: 0, bg: 'park', surf: 'court', a: '#33407e', b: '#33407e', edge: '#d9822b', line: 'rgba(255,255,255,.95)', conc: 0x7d6f98, ground: 0x4a4458 },
  { name: 'Göy Adaları', info: 'Buludların üstündə uçan adalar', n: 2, roof: 0, bg: 'islands', surf: 'grass', a: '#3a8a45', b: '#4b9f54', edge: '#8c7452', line: 'rgba(255,255,255,.95)', conc: 0x9a8a72, ground: 0xe4edf6 },
];
export const FIELD_NAMES = ['Avtomatik', 'Kiçik', 'Standart', 'Böyük', 'Nəhəng', 'Meqa']; const FIELD_ID = [-1, 1, 0, 2, 3, 4];
export const fieldOf = c => (c.field ? FIELD_ID[c.field] : [0, 0, 0, 2, 3][c.size]); // çox maşın üçün meydan özü böyüyür

export const SIZES = [['1 × 1 (2 oyunçu)', 1], ['2 × 2 (4 oyunçu)', 2], ['3 × 3 (6 oyunçu)', 3], ['4 × 4 (8 oyunçu)', 4], ['5 × 5 (10 oyunçu)', 5]];
export const TIMES = [['2 dəqiqə', 120], ['3 dəqiqə', 180], ['5 dəqiqə', 300], ['10 dəqiqə', 600], ['1 dəqiqə', 60], ['7 dəqiqə', 420]];
export const MUTATORS = [
  { name: 'Klassik', info: 'Adi qaydalar', mod: {} },
  { name: 'Nəhəng top', info: 'Top iki dəfə böyükdür', mod: { ballR: 2.7, ballMass: 1.5 } },
  { name: 'Ay futbolu', info: 'Cazibə zəifdir, hər şey uzağa uçur', mod: { grav: .45, ballGrav: .4 } },
  { name: 'Sonsuz nitro', info: 'Balon heç vaxt boşalmır', mod: { nitro: 1 } },
  { name: 'Nitrosuz', info: 'Yalnız mühərrik', mod: { nitro: 2 } },
  { name: 'Xokkey', info: 'Top yerdə sürüşür, meydan buz kimidir', mod: { ballGrav: 3, ballE: .1, ballRoll: 0, grip: .7 } },
  { name: 'Çimərlik topu', info: 'Yüngül və yavaş düşən top', mod: { ballMass: .35, ballGrav: .4, ballDrag: 4, ballR: 2.3 } },
  { name: 'Ağır top', info: 'Topu yerindən tərpətmək çətindir', mod: { ballMass: 3, ballE: .45 } },
  { name: 'Turbo top', info: 'Hər sıçrayışda daha sürətli', mod: { ballE: 1.02, ballMass: .8 } },
  { name: 'Kiçik top', info: 'Top kiçik və cəlddir', mod: { ballR: 1.05, ballMass: .7 } },
  { name: 'Ağır cazibə', info: 'Tullanış alçaq, top tez düşür', mod: { grav: 1.6, ballGrav: 1.7 } },
  { name: 'Buz meydanı', info: 'Təkərlər çətinliklə tutur', mod: { grip: .45, ballRoll: .3 } },
  { name: 'Dəmir top', info: 'Çox ağırdır və az sıçrayır', mod: { ballMass: 5, ballE: .2, ballR: 1.4 } },
  { name: 'Uçan top', info: 'Top havada uzun qalır, nitro sonsuzdur', mod: { ballGrav: .3, nitro: 1 } },
  { name: 'Partlayış', info: 'Zəif zərbə də rəqibi partladır', mod: { fast: 24, nitro: 1 } },
];
export const BOTS = [['Asan', { sp: .62, aim: .35, nitro: 0, air: 0 }], ['Orta', { sp: .85, aim: .16, nitro: .5, air: .4 }], ['Çətin', { sp: 1, aim: .06, nitro: .85, air: .8 }], ['Əfsanə', { sp: 1, aim: 0, nitro: 1, air: 1 }]];
export const CHATS = ['Əla qol!', 'Qapıya qayıt!', 'Topu mənə ver!', 'Bağışla!', 'Az qala!', 'Əla qurtarış!', 'Vay!', 'Yaxşı oyun!', 'Mən hücumdayam!', 'Müdafiədəyəm!', 'Nitro lazımdır!', 'Hazıram!', '👍', '😂', '😮', '😡', '👏', '🔥'];
export const BOTNAMES = ['Rüzgar', 'Elçin', 'Nihad', 'Aysel', 'Tural', 'Günel', 'Samir', 'Ləman', 'Orxan', 'Nigar'];

export const DEFAULT_LOOK = { m: 0, p: 0, f: 0, d: 1, r: 0, t: 0, g: 0, b: 0, h: 0, w: 0, s: 0, k: 0, a: 0, c: 0, v: 0, j: 0, u: 0, x: 0, y: 0, n: 0, q: 0, fb: 0, rb: 0, ff: 0, rf: 0, hd: 0, hl: 0, yb: 0, gz: 0, rq: 0, fn: 0, dm: 0, jl: 0, pq: 0, qr: 0, ml: 0, kf: 0, nz: 0, e: 1562, z: 12, wh: '--------' };
// Hər təkər ayrıca seçilə bilər: dörd disk, sonra dörd təkər (ön sol, ön sağ, arxa sol, arxa sağ). «-»: maşının ümumi seçimi
export const wheelOf = (l, i) => { const w = l.wh || '--------', r = w[i], q = w[i + 4]; return [r === '-' ? l.r : parseInt(r, 36), q === '-' ? l.q : +q]; };
const LIM = { m: MODELS, p: PAINTS, f: FINISHES, d: DECALS, r: RIMS, t: TRAILS, g: GLOWS, b: BOOMS, h: HORNS, w: WINGS, s: PAINTS, k: PAINTS, a: PAINTS, c: PAINTS, v: PAINTS, j: PAINTS, u: PAINTS, x: TOPS, y: SMOKES, q: TYRE_NAMES, n: { length: 1 << 24 }, fb: FBUMP, rb: RBUMP, ff: FFEND, rf: RFEND, hd: HOODS, hl: LIGHTS, yb: SKIRTS, gz: MIRRORS, rq: GRILLES, fn: TAILS, dm: ROOFS, jl: LOUVERS, pq: FLAPS, qr: HOOKS, ml: MOULDS, kf: PINS, nz: EXTIPS, e: { length: 3125 }, z: { length: 25 } };
// Mağaza: hər bəzək bir dəfə alınır. Rənglər bütün hissələr üçün ortaqdır. Baza qiymət və pulsuz olan nömrələr
const SHOP = { p: [180, [0, 1, 2]], f: [600, [0]], d: [420, [0, 1]], r: [550, [0]], t: [420, [0]], g: [380, [0, 1]], b: [650, [0]], h: [280, [0]], w: [750, [0, 1]], x: [900, [0]], y: [360, [0]], q: [1100, [0]], fb: [900, [0]], rb: [800, [0]], ff: [1100, [0]], rf: [1100, [0]], hd: [950, [0]], hl: [850, [0]], yb: [700, [0]], gz: [450, [0]], rq: [520, [0]], fn: [780, [0]], dm: [620, [0]], jl: [560, [0]], pq: [260, [0]], qr: [240, [0]], ml: [280, [0]], kf: [300, [0]], nz: [640, [0]] };
export const kindOf = k => ('skacvju'.includes(k) ? 'p' : k), KINDS = Object.keys(SHOP);
export const gemOf = (k, i) => GEM[kindOf(k)]?.[i] || 0;
export const bareKey = k => k.length === 1 && 'mnez'.includes(k); // bəzək olmayan sahələr: maşın, tuning, ayar, spoylerin ölçüsü
export function costOf(k, i) { k = kindOf(k); const [b, free] = SHOP[k]; if (k === 'q' && i === 6) return 12000; return free.includes(i) ? 0 : Math.round(b * (.7 + 1.5 * i / (k === 'q' ? 6 : LIM[k].length) + (i * 5 % 7) * .06) / 10) * 10; }
export const sizeOf = k => LIM[kindOf(k)].length;
const int = (v, n, d = 0) => (Number.isInteger(v) && v >= 0 && v < n ? v : d);
// Başqa oyunçudan gələn hər dəyər yoxlanır
export function cleanLook(l) { const o = {}; for (const k in LIM) o[k] = int(l?.[k], LIM[k].length, DEFAULT_LOOK[k]); o.wh = typeof l?.wh === 'string' && /^[0-9a-j-]{4}[0-6-]{4}$/.test(l.wh) ? l.wh : '--------'; const pl = cleanPlate(l?.pl), lv = cleanLiv(l?.lv); if (pl) o.pl = pl; if (lv) o.lv = lv; if (l?.en) o.en = cleanEng(l.en); return o; } // en: sürücünün öz yığdığı mühərrik
export const DEFAULT_CFG = { size: 4, time: 2, mut: 0, weather: 0, ball: 0, bot: 1, cap: 0, replay: 1, demo: 1, arena: 0, field: 0, fl: 0, ref: 1, tm: 1, rb: 1 };
export const CAPS = [['Limitsiz', 0], ['3 qol', 3], ['5 qol', 5], ['7 qol', 7], ['10 qol', 10], ['1 qol', 1]];
export function cleanCfg(c) {
  return { size: int(c?.size, SIZES.length), time: int(c?.time, TIMES.length, 2), mut: int(c?.mut, MUTATORS.length), weather: int(c?.weather, WEATHERS.length), ball: int(c?.ball, BALLS.length), bot: int(c?.bot, 4, 1), cap: int(c?.cap, CAPS.length), arena: int(c?.arena, STADIUMS.length), field: int(c?.field, 6), fl: int(c?.fl, 60), on: int(c?.on, 3), replay: int(c?.replay, 2, 1), demo: int(c?.demo, 2, 1), ref: int(c?.ref, 2, 1), tm: c?.rb === undefined ? 1 : int(c.tm, 2, 1), rb: int(c?.rb, 2, 1) }; // tm: dostlar mənim komandamda; rb: otaqda botlar
}
export function worldOptions(cfg, looks) {
  const w = WEATHERS[cfg.weather], m = MUTATORS[cfg.mut].mod;
  return { n: SIZES[cfg.size][1] * 2, field: fieldOf(cfg), time: TIMES[cfg.time][1], cap: CAPS[cfg.cap][1], replay: cfg.replay, demo: cfg.demo, ref: cfg.ref, wet: w.wet ? 1 : 0, snow: w.snow ? 1 : 0, surf: STADIUMS[cfg.arena].surf, ...m, grip: w.grip * (m.grip || 1), stats: looks.map(statOf) };
}
export const cleanName = s => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, 14) : '');
