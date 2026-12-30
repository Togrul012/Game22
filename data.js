// Oyunun bütün seçimləri bir yerdə. Şəbəkədə yalnız sıra nömrələri göndərilir, ona görə sıranı dəyişmə: yenisini sona əlavə et.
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
  { name: 'Boğa', kind: 'Masl-kar', stat: { top: 1.02, acc: 1.07, grip: .95, mass: 1.1, tank: 1.05 },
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

export const PAINTS = [['Komanda rəngi', -1], ['Gecə qarası', 0x0b0d11], ['Sədəf ağı', 0xf1f3f5], ['Qan qırmızısı', 0xb00712], ['Alov narıncısı', 0xff5a08], ['Günəş sarısı', 0xffc400], ['Turş yaşıl', 0x7fd000], ['Zümrüd', 0x00703c], ['Firuzə', 0x00a9a5], ['Xəzər mavisi', 0x0072ce], ['Tünd göy', 0x0b1f66], ['Bənövşəyi', 0x5b1fa6], ['Çəhrayı', 0xf0459a], ['Bürünc', 0x8a5a2b], ['Gümüşü', 0xb9bfc7], ['Qrafit', 0x3a3f47], ['Nar', 0x7a0626], ['Mərcan', 0xff6f61], ['Nanə', 0x8fe3c0], ['Buz mavisi', 0x9ad7ff], ['Lavanda', 0xa99af0], ['Zeytun', 0x5c6628], ['Şampan', 0xd8c49a], ['Neon yaşıl', 0x39ff14]];
export const FINISHES = [['Metallik', .55, .32, 1], ['Parlaq', .05, .3, 1], ['Mat', .15, .72, 0], ['Sədəfli', .45, .28, 1], ['Xrom', 1, .06, 0], ['Karbon', .3, .4, 1]];
export const DECALS = ['Yoxdur', 'Qoşa zolaq', 'Yan zolaq', 'Alov', 'Altıbucaqlı', 'Damalı', 'Üçrəngli', 'Kamuflyaj', 'İki tonlu', 'Yarış nömrəsi', 'Nöqtəli', 'İldırım', 'Göy qurşağı', 'Qrafik tor'];
export const RIMS = ['Qoşa beşlik', 'Klassik beşlik', 'Torlu', 'Turbo disk', 'Üçbucaq', 'Onluq', 'Bıçaq', 'Retro qapaq', 'Altılıq', 'Ulduz'];
export const TRAILS = [['Komanda', -1], ['Mavi alov', 0x3f8bff], ['Narıncı alov', 0xff7a1a], ['Yaşıl plazma', 0x39ff5a], ['Bənövşəyi', 0xa64dff], ['Qızıl', 0xffc83a], ['Buz', 0xbfeaff], ['Göy qurşağı', -2], ['Qırmızı lazer', 0xff1a3c], ['Çəhrayı neon', 0xff4fd0], ['Firuzə plazma', 0x18f0e0], ['Ağ alov', 0xffffff]];
export const GLOWS = [['Komanda', -1], ['Sönülü', 0], ['Ağ', 0xffffff], ['Mavi', 0x2f74ff], ['Qırmızı', 0xff2020], ['Yaşıl', 0x2dff5a], ['Bənövşəyi', 0xa63dff], ['Göy qurşağı', -2], ['Firuzə', 0x18f0e0], ['Sarı', 0xffd23c], ['Çəhrayı', 0xff4fd0]];
export const BOOMS = ['Klassik partlayış', 'Fişəng', 'Buz fırtınası', 'Qızıl yağışı', 'Qara dəlik', 'Göy qurşağı', 'İldırım', 'Vulkan'];
export const HORNS = ['Klassik', 'Yük maşını', 'Qoşa ton', 'Retro', 'Melodiya', 'Sirena', 'Qatar', 'Lazer'];
export const BALLS = ['Klassik', 'Müasir', 'Final gecəsi', 'Qızıl', 'Retro dəri', 'Basketbol', 'Çimərlik', 'Karbon', 'Neon', 'Buz', 'Qarpız', 'Ay'];

// Hava: işıq, səma və sürtünmə bir yerdə
export const WEATHERS = [
  { name: 'Gecə matçı', key: [0xf3f6ff, 3.1], pos: [26, 60, -22], fill: [0xbfd3ff, 1.1], hemi: [0xaec6ff, 0x2c4a22, .55], top: 0x01030a, hor: 0x0b1630, star: 1, cloud: .12, fog: [0x0a1322, .0011], exp: 1.05, crowd: [1, 1, 1], lamp: 1, env: .9, grip: 1 },
  { name: 'Gün batımı', key: [0xffb070, 3.6], pos: [-52, 30, -34], fill: [0xb9b4ff, 1.7], hemi: [0xffd3b0, 0x59633a, 1.7], top: 0x23407c, hor: 0xff8a4a, star: .1, cloud: .55, fog: [0xc9825e, .0013], exp: 1.08, crowd: [1.35, 1.1, .95], lamp: .7, sun: 1, env: 1, grip: 1 },
  { name: 'Günəşli gün', key: [0xfff3dc, 4.2], pos: [34, 62, 24], fill: [0xa9c8ff, .7], hemi: [0xbfdcff, 0x4a6a2c, 1.3], top: 0x2467c4, hor: 0xa9d3f5, star: 0, cloud: .42, fog: [0xa9cdf0, .0009], exp: .86, crowd: [1.7, 1.65, 1.55], lamp: 0, sun: 1, env: 1.1, grip: 1.02 },
  { name: 'Yağışlı gecə', key: [0xdfe8ff, 2.5], pos: [20, 60, -26], fill: [0xa9c0ff, 1], hemi: [0x93abd8, 0x1f3320, .6], top: 0x05080f, hor: 0x18243a, star: 0, cloud: .9, fog: [0x18243a, .0032], exp: 1.1, crowd: [.85, .9, 1.05], lamp: 1, env: 1, rain: 1, wet: 1, grip: .84 },
  { name: 'Qarlı axşam', key: [0xeef4ff, 2.7], pos: [-24, 60, 22], fill: [0xc5d6ff, 1.2], hemi: [0xcfe0ff, 0x8a97a8, 1], top: 0x111a2e, hor: 0x4d6080, star: 0, cloud: .85, fog: [0x6a7d99, .0036], exp: 1, crowd: [1, 1.02, 1.12], lamp: 1, env: .95, snow: 1, grip: .74 },
  { name: 'Tufan', key: [0xcfdcff, 2.1], pos: [18, 60, -18], fill: [0x8ea6e6, .9], hemi: [0x7f95c4, 0x17261c, .55], top: 0x04060c, hor: 0x202b40, star: 0, cloud: 1, fog: [0x141d2d, .0042], exp: 1.12, crowd: [.75, .8, 1], lamp: 1, env: .95, rain: 1.7, wet: 1, storm: 1, grip: .8 },
  { name: 'Dumanlı səhər', key: [0xffe9cf, 2.6], pos: [-46, 40, 30], fill: [0xc2d4ee, 1.1], hemi: [0xd6e2ee, 0x55663c, 1.2], top: 0x7d9cbf, hor: 0xd9dfe2, star: 0, cloud: .7, fog: [0xc4cfd8, .0085], exp: .92, crowd: [1.3, 1.3, 1.3], lamp: .4, env: 1, grip: .94 },
  { name: 'Şimal işığı', key: [0xd6fff0, 2.6], pos: [24, 60, 22], fill: [0x9fd8ff, 1], hemi: [0x9ae6d0, 0x24404a, .65], top: 0x01060c, hor: 0x06232c, star: 1.2, cloud: 0, aurora: 1, fog: [0x061a20, .0012], exp: 1.08, crowd: [.9, 1.05, 1.05], lamp: 1, env: .95, grip: .97 },
  { name: 'Mavi saat', key: [0xe8eeff, 2.9], pos: [22, 60, 26], fill: [0x9db8ff, 1.4], hemi: [0x9fb6ff, 0x33513a, .95], top: 0x0a1a4a, hor: 0x4a6bb8, star: .5, cloud: .35, fog: [0x2c4274, .0014], exp: 1.05, crowd: [1.05, 1.1, 1.25], lamp: 1, env: 1, grip: 1 },
  { name: 'Qum küləyi', key: [0xffd9a0, 2.9], pos: [40, 48, -20], fill: [0xe0b98a, 1.1], hemi: [0xe8c79a, 0x7a6238, 1.3], top: 0x9a7a50, hor: 0xd9b27c, star: 0, cloud: .6, fog: [0xcfa670, .0072], exp: .92, crowd: [1.4, 1.25, 1], lamp: .4, env: 1, grip: .9 },
];

// Stadionlar. n: tribuna mərtəbələri, roof: dam, bg: mənzərə, surf: örtük, a/b: zolaq rəngləri, sign: divardakı ad
export const STADIUMS = [
  { name: 'Bakı Arena', info: 'Üç mərtəbə, dam və alov qüllələr', n: 3, roof: 1, bg: 'city', surf: 'grass', a: '#2a6121', b: '#3d7a2d', edge: '#23262b', line: 'rgba(246,250,244,.94)', conc: 0x5b636e, sign: 'BAKI ARENA' },
  { name: 'Xəzər Sahili', info: 'Dəniz kənarı, palmalar və buruqlar', n: 2, roof: 0, bg: 'sea', surf: 'grass', a: '#1f6a3c', b: '#2f8450', edge: '#c9b48a', line: 'rgba(255,255,255,.95)', conc: 0x8d9aa6, sign: 'XƏZƏR SAHİLİ', ground: 0xb8a273 },
  { name: 'Qobustan', info: 'Qayalar arasında səhra meydanı', n: 1, roof: 0, bg: 'desert', surf: 'grass', a: '#6b7a2c', b: '#82903a', edge: '#a5835a', line: 'rgba(255,248,232,.95)', conc: 0xa08460, sign: 'QOBUSTAN', ground: 0xa07c50 },
  { name: 'Neon Arena', info: 'Qaranlıq zəmin, parlayan xətlər', n: 3, roof: 1, bg: 'neon', surf: 'neon', a: '#0d1230', b: '#141b42', edge: '#070a18', line: '#36e6ff', conc: 0x2a2f55, sign: 'NEON ARENA', ground: 0x080a16 },
  { name: 'Şahdağ', info: 'Qarlı zirvələr və şam meşəsi', n: 2, roof: 0, bg: 'mount', surf: 'grass', a: '#256b34', b: '#338244', edge: '#d9e2ea', line: 'rgba(255,255,255,.95)', conc: 0x6a5a4a, sign: 'ŞAHDAĞ', ground: 0xcfd9e2 },
  { name: 'Məhəllə', info: 'Binaların arasında həyət meydançası', n: 1, roof: 0, rows: 7, bg: 'blocks', surf: 'court', a: '#2b5f8f', b: '#2b5f8f', edge: '#8c3b2e', line: 'rgba(255,255,255,.95)', conc: 0x7c7f84, sign: 'MƏHƏLLƏ', ground: 0x4a4d50 },
];
export const FIELD_NAMES = ['Avtomatik', 'Kiçik', 'Standart', 'Böyük', 'Nəhəng']; const FIELD_ID = [-1, 1, 0, 2, 3];
export const fieldOf = c => (c.field ? FIELD_ID[c.field] : [0, 0, 0, 2, 3][c.size]); // çox maşın üçün meydan özü böyüyür

export const SIZES = [['1 × 1', 1], ['2 × 2', 2], ['3 × 3', 3], ['4 × 4', 4], ['5 × 5', 5]];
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
export const CHATS = ['Əla qol!', 'Qapıya qayıt!', 'Topu mənə ver!', 'Bağışla!', 'Az qala!', 'Əla qurtarış!', 'Vay!', 'Yaxşı oyun!', 'Mən hücumdayam!', 'Müdafiədəyəm!', 'Nitro lazımdır!', 'Hazıram!'];
export const BOTNAMES = ['Rüzgar', 'Elçin', 'Nihad', 'Aysel', 'Tural', 'Günel', 'Samir', 'Ləman', 'Orxan', 'Nigar'];

export const DEFAULT_LOOK = { m: 0, p: 0, f: 0, d: 1, r: 0, t: 0, g: 0, b: 0, h: 0, n: 10 };
const LIM = { m: MODELS, p: PAINTS, f: FINISHES, d: DECALS, r: RIMS, t: TRAILS, g: GLOWS, b: BOOMS, h: HORNS };
const int = (v, n, d = 0) => (Number.isInteger(v) && v >= 0 && v < n ? v : d);
// Başqa oyunçudan gələn hər dəyər yoxlanır
export function cleanLook(l) { const o = {}; for (const k in LIM) o[k] = int(l?.[k], LIM[k].length, DEFAULT_LOOK[k]); o.n = int(l?.n, 100, 10); return o; }
export const DEFAULT_CFG = { size: 0, time: 2, mut: 0, weather: 0, ball: 0, bot: 1, cap: 0, replay: 1, demo: 1, arena: 0, field: 0 };
export const CAPS = [['Limitsiz', 0], ['3 qol', 3], ['5 qol', 5], ['7 qol', 7], ['10 qol', 10], ['1 qol', 1]];
export function cleanCfg(c) {
  return { size: int(c?.size, SIZES.length), time: int(c?.time, TIMES.length, 2), mut: int(c?.mut, MUTATORS.length), weather: int(c?.weather, WEATHERS.length), ball: int(c?.ball, BALLS.length), bot: int(c?.bot, 4, 1), cap: int(c?.cap, CAPS.length), arena: int(c?.arena, STADIUMS.length), field: int(c?.field, 5), replay: int(c?.replay, 2, 1), demo: int(c?.demo, 2, 1) };
}
export function worldOptions(cfg, looks) {
  const w = WEATHERS[cfg.weather], m = MUTATORS[cfg.mut].mod;
  return { n: SIZES[cfg.size][1] * 2, field: fieldOf(cfg), time: TIMES[cfg.time][1], cap: CAPS[cfg.cap][1], replay: cfg.replay, demo: cfg.demo, wet: w.wet ? 1 : 0, ...m, grip: w.grip * (m.grip || 1), stats: looks.map(l => MODELS[l.m].stat) };
}
export const cleanName = s => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, 14) : '');
