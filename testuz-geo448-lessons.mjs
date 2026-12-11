// Original teaching explanations based on the cited textbook topics.
const S=(title,screen,spoken,note,visual)=>({title,screen,spoken,note,visual});
export const customs={
  'g5:t1':[
    S('Geografiya nimani o‘rganadi?','Yer yuzidagi tabiat, aholi va xo‘jalik.','Assalomu alaykum! Mana bu Yerning kichraytirilgan modeli, globus. Geografiyada undagi joylarning tabiatini, u yerda kimlar yashashini va odamlar nima bilan shug‘ullanishini o‘rganamiz.','Geografiya tabiat, aholi va xo‘jalikni bir-biriga bog‘lab o‘rganadi.','earth'),
    S('Tabiiy geografiya','Tog‘, daryo, ob-havo va iqlim.','Globusda suv va quruqlikning qanday joylashganini kuzating. Tog‘lar qayerda, daryolar qayerga oqadi, ayrim joylarga nega ko‘proq yomg‘ir yog‘adi? Bularni tabiiy geografiya o‘rganadi.','Tabiiy geografiya Yer yuzidagi tabiatni o‘rganadi.','earth'),
    S('Aholi va xo‘jalik','Odamlar qayerda yashaydi va nima bilan shug‘ullanadi?','Endi odamlar yashaydigan joyni tasavvur qiling. Nega bitta joyda qishloq, boshqasida katta shahar paydo bo‘lgan? Bu savolga aholi va xo‘jalik geografiyasi javob izlaydi.','Aholi va xo‘jalik geografiyasi odamlarning yashash joyi va faoliyatini o‘rganadi.'),
    S('Bitta misol','Daryo → sug‘orish → ekin maydoni','Daryo bo‘yidagi vodiyda suv va tekis yer borligini tasavvur qiling. Bunday joyda ekinlarni sug‘orish osonroq bo‘lishi mumkin. Daryo tabiatga kiradi, dehqonchilik esa odamlarning faoliyati.','Daryo suvi sug‘orishga yordam berishi mumkin.'),
    S('Eslab qoling','Tabiat va odamlarning hayoti bir-biriga bog‘liq.','Xulosa: geografiya tabiat va odamlarning hayotini bog‘lab o‘rganadi. O‘zingiz yashaydigan joyda tabiat odamlarning hayotiga qanday ta’sir qiladi? Bitta misol aytib ko‘ring.','Mavzuni yashash joyingiz misolida tushuntirib ko‘ring.')
  ],
  'g5:t4':[
    S('Yerning modeli — globus','Yer katta, globus esa uning kichraytirilgan modeli.','Yerning hamma tomonini bir joydan turib ko‘ra olmaymiz. Globusni aylantirsak, quruqlik bilan okeanlarning bir-biriga nisbatan qanday joylashganini ko‘ramiz.','Globus — Yerning kichraytirilgan modeli.','earth'),
    S('Yerning shakli','Yer shar shakliga yaqin, qutblarda biroz yassiroq.','Yer shar shakliga yaqin. Lekin uning qutblar orasidagi diametri ekvator bo‘ylab o‘lchangan diametridan biroz kichik. Globusda bu farq ko‘zga unchalik tashlanmaydi.','Qutblarda Yer biroz yassi.','poles'),
    S('Ekvator va qutblar','Ekvator Yerni shimoliy va janubiy yarimsharlarga ajratadi.','Globusning o‘rtasidagi oltin rang chiziqqa qarang. Bu ekvator. Chiziqning bir tomonida shimoliy yarimshar, ikkinchi tomonida janubiy yarimshar bor.','Ekvator ikki yarimsharning chegarasidir.','equator'),
    S('Sinab ko‘ring','Globusni aylantirib quruqlik va okeanni ko‘rsating.','Endi globusni barmog‘ingiz bilan aylantirib ko‘ring. Afrika qit’asini toping. Ekvator Afrikadan o‘tadimi? Ko‘rganingizni darslikdagi rasm bilan solishtiring.','Globusni aylantiring va Afrikada ekvator qayerdan o‘tishini toping.','equator')
  ],
  'g5:t11':[
    S('Joyning koordinatasi','Kenglik va uzunlik joyning manzilini beradi.','Globusda bir joyni aniq topish uchun ikkita koordinata kerak: geografik kenglik va geografik uzunlik. Ikkalasini joyning xaritadagi manzili deb tasavvur qiling.','Geografik joylashuv ikki koordinata bilan ifodalanadi.','earth'),
    S('Geografik kenglik','Ekvator: nol daraja.','Ekvator geografik kenglikni o‘lchashning boshlanish chizig‘i. Undan shimoldagi joylar shimoliy kenglikda, janubdagilari janubiy kenglikda joylashgan. Bir xil kenglikdagi joylarni parallel chiziqlar birlashtiradi.','Kenglik ekvatordan shimolga yoki janubga o‘lchanadi.','equator'),
    S('Geografik uzunlik','Boshlang‘ich meridian: nol daraja.','Qutbdan qutbgacha o‘tadigan chiziqlar meridianlar deyiladi. Boshlang‘ich meridiandan sharqqa ketganimizda sharqiy uzunlikni, g‘arbga ketganimizda g‘arbiy uzunlikni o‘lchaymiz.','Uzunlik boshlang‘ich meridiandan o‘lchanadi.','meridian')
  ],
  'g6:t2':[
    S('Globus, xarita va atlas','Globus — hajmli model. Xarita — tekis tasvir.','Globusda Yer hajmli shaklda ko‘rinadi. Xaritada esa Yer yuzi yoki uning bir qismi tekis qog‘ozda aks etadi. Atlas bir tartibga solingan xaritalar to‘plamidir.','Globus, xarita va atlas bir-biridan farq qiladi.','earth'),
    S('Xarita nimani ko‘rsatadi?','Tabiat, davlatlar yoki bitta mavzu.','Hamma xarita bir xil emas. Tabiiy xaritada relyef va suvlar ko‘rsatilishi mumkin. Siyosiy xaritada davlatlar va ularning chegaralari, mavzuli xaritada esa iqlim yoki aholi kabi tanlangan ma’lumot tasvirlanadi.','Xaritani unda qanday ma’lumot kerakligiga qarab tanlang.','atlas'),
    S('Xaritani qanday o‘qiymiz?','Avval nomi, so‘ng masshtab va shartli belgilar.','Xaritani ochganingizda avval nomini o‘qing. Keyin masshtab va shartli belgilarni tekshiring. Shartli belgilar rang va chiziqlar nimani anglatishini tushunishga yordam beradi.','Xaritaning nomi, masshtabi va shartli belgilari muhim.','atlas')
  ]
};
