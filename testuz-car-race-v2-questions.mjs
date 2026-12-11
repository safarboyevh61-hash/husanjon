const ink='#edf2ff',blue='#7c9cff',yellow='#ffcf63';
const frame=(body,alt)=>({src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 200"><rect width="380" height="200" rx="16" fill="#101f42"/><g font-family="system-ui,sans-serif" font-weight="700" font-size="18" fill="${ink}">${body}</g></svg>`),alt});
const compass=frame('<circle cx="190" cy="100" r="63" fill="none" stroke="'+blue+'" stroke-width="2"/><path d="M190 40V160M130 100H250" stroke="'+blue+'" stroke-width="1.5"/><path d="M190 97L229 59M218 63L229 59L227 71" fill="none" stroke="'+yellow+'" stroke-width="5" stroke-linecap="round"/><text x="184" y="30">N</text><text x="185" y="183">S</text><text x="105" y="106">W</text><text x="260" y="106">E</text>','N, E, S va W belgilari tushirilgan kompas. Sariq strelka N va E orasini ko‘rsatmoqda.');
const contour=frame('<g fill="none" stroke="'+blue+'" stroke-width="3"><path d="M57 144c-31-55 44-125 124-111 93-22 161 40 147 87-22 63-197 82-271 24Z"/><path d="M105 132c-23-38 28-85 86-75 56-12 105 21 91 52-18 43-120 50-177 23Z"/><path d="M151 113c-16-23 17-49 44-39 36-6 61 13 45 35-17 22-69 24-89 4Z"/></g><text x="65" y="145">100 m</text><text x="115" y="124">200 m</text><text x="173" y="103" fill="'+yellow+'">300 m</text>','Ichma-ich uchta gorizontal chiziq: tashqaridan ichkariga 100, 200, 300 metr.');
const triangle=frame('<path d="M93 148H270L93 40Z" fill="none" stroke="'+blue+'" stroke-width="4"/><path d="M93 124H117V148" fill="none" stroke="'+yellow+'" stroke-width="3"/><text x="36" y="108">3 sm</text><text x="144" y="176">4 sm</text><text x="189" y="80" fill="'+yellow+'">?</text>','3 va 4 santimetr katetli to‘g‘ri burchakli uchburchak.');
const fraction=frame('<g stroke="#b3c1ee" stroke-width="2"><rect x="78" y="64" width="56" height="72" fill="'+yellow+'"/><rect x="134" y="64" width="56" height="72" fill="'+yellow+'"/><rect x="190" y="64" width="56" height="72" fill="'+yellow+'"/><rect x="246" y="64" width="56" height="72" fill="#142237"/></g>','To‘rtta teng bo‘lakka bo‘lingan to‘rtburchak, uchtasi sariq.');
const timeline=frame('<path d="M56 104H328" stroke="'+blue+'" stroke-width="3"/><g fill="'+yellow+'"><circle cx="76" cy="104" r="5"/><circle cx="190" cy="104" r="5"/><circle cx="305" cy="104" r="5"/></g><text x="54" y="81">1370</text><text x="168" y="81">1405</text><text x="283" y="81">1449</text>','1370, 1405 va 1449 yillari belgilangan vaqt chizig‘i.');
const circuit=frame('<path d="M90 55H172M208 55H292V144H205M175 144H90Z" fill="none" stroke="'+blue+'" stroke-width="4"/><path d="M175 130V158M205 122V166" stroke="'+ink+'" stroke-width="4"/><circle cx="190" cy="55" r="18" fill="none" stroke="'+yellow+'" stroke-width="3"/><path d="M177 42L203 68M203 42L177 68" stroke="'+yellow+'" stroke-width="3"/>','Bitta batareya va bitta lampochka ulangan, uzilmagan zanjir.');
const graph=frame('<path d="M65 32V154H331M65 154L300 53" stroke="'+blue+'" stroke-width="3" fill="none"/><path d="M183 154V103H65" stroke="'+yellow+'" stroke-width="2" stroke-dasharray="5 4" fill="none"/><text x="25" y="109">10</text><text x="178" y="179">2</text><text x="295" y="182">t, s</text><text x="76" y="32">s, m</text>','Yo‘l-vaqt grafigida 2 soniyada 10 metr bosib o‘tilgan.');
export const SUBJECTS={geo:'Geografiya',math:'Matematika',history:'Tarix',physics:'Fizika'};
export const BANK={
geo:[
 ['O‘zbekistonning quruqlikdagi qo‘shnilari nechta?',['Uchta','Beshta','Oltita','Yettita'],1],
 ['Tinch okeani, Atlantika okeani, Hind okeani va Shimoliy Muz okeanidan qaysi biri eng katta?',['Hind okeani','Shimoliy Muz okeani','Tinch okeani','Atlantika okeani'],2],
 ['Kompas rasmida sariq strelka qaysi yo‘nalishni ko‘rsatmoqda?',['Janubi-g‘arb','Janubi-sharq','Shimoli-g‘arb','Shimoli-sharq'],3,compass],
 ['Orol dengiziga tarixan qaysi ikki daryo quyilgan?',['Amudaryo va Sirdaryo','Chirchiq va Zarafshon','Nil va Kongo','Volga va Don'],0],
 ['Ekvator geografik kengligining qiymati qancha?',['To‘qson daraja','Nol daraja','Yuz sakson daraja','Qirq besh daraja'],1],
 ['Xaritadagi balandlik qiymatlari markazga tomon ortmoqda. Bu shakl nimani ifodalaydi?',['Soy','Pastqamlik','Tekislik','Tepalik'],3,contour],
 ['Quyosh odatda ufqning qaysi tomonida botadi?',['G‘arb','Sharq','Shimol','Janub'],0],
 ['O‘zbekiston poytaxti qaysi shahar?',['Samarqand','Nukus','Toshkent','Buxoro'],2],
 ['Azimut qaysi yo‘nalishdan boshlab soat strelkasi bo‘yicha o‘lchanadi?',['Janubdan','Shimoldan','G‘arbdan','Sharqdan'],1],
 ['Sahroi Kabir qaysi materikda joylashgan?',['Avstraliya','Janubiy Amerika','Yevrosiyo','Afrika'],3],
],
math:[
 ['Yetti karra sakkiz nechaga teng?',['Qirq sakkiz','Ellik to‘rt','Ellik olti','Oltmish to‘rt'],2],
 ['Yigirmaning yigirma besh foizi necha?',['To‘rt','Besh','Olti','Sakkiz'],1],
 ['Rasmdagi to‘g‘ri burchakli uchburchakning katetlari uch va to‘rt santimetr. Gipotenuzasi necha santimetr?',['Yetti','Uch','Olti','Besh'],3,triangle],
 ['Qirq ikki soni oltiga bo‘linsa, natija necha?',['Yetti','Olti','Sakkiz','To‘qqiz'],0],
 ['Rasmdagi to‘rtburchakning qanday qismi sariq rangda?',['Choragi','Yarmi','To‘rtdan uch qismi','Beshdan ikki qismi'],2,fraction],
 ['Tomoni olti santimetr bo‘lgan kvadratning perimetri qancha?',['O‘n ikki santimetr','O‘n sakkiz santimetr','O‘ttiz olti santimetr','Yigirma to‘rt santimetr'],3],
 ['Ellikning o‘n foizi necha?',['Besh','O‘n','O‘n besh','Yigirma'],0],
 ['O‘n ikki va o‘n sakkizning eng katta umumiy bo‘luvchisi nechaga teng?',['Ikki','Olti','Uch','To‘qqiz'],1],
 ['Uchburchak ichki burchaklari yig‘indisi qancha?',['To‘qson daraja','Ikki yuz yetmish daraja','Yuz sakson daraja','Uch yuz oltmish daraja'],2],
 ['Ikki kvadrat metr necha kvadrat detsimetrga teng?',['Yigirma','Ikki ming','O‘n ikki','Ikki yuz'],3],
],
history:[
 ['Amir Temur davlatining poytaxti qaysi shahar edi?',['Toshkent','Samarqand','Buxoro','Xiva'],1],
 ['O‘zbekiston mustaqilligi bayrami qaysi kuni nishonlanadi?',['Sakkizinchi dekabr','Yigirma birinchi mart','Birinchi sentabr','To‘qqizinchi may'],2],
 ['Rasmdagi yillardan qaysi birida Amir Temur Movarounnahr hukmdori bo‘lgan?',['Ming uch yuz yetmishinchi yil','Ming to‘rt yuz beshinchi yil','Ming to‘rt yuz qirq to‘qqizinchi yil','Ming besh yuzinchi yil'],0,timeline],
 ['Mirzo Ulug‘bek qaysi fan bilan ayniqsa mashhur?',['Botanika','Tibbiyot','Geologiya','Astronomiya'],3],
 ['Boburnoma asarini kim yozgan?',['Alisher Navoiy','Zahiriddin Muhammad Bobur','Ahmad Yassaviy','Beruniy'],1],
 ['Ko‘hna Ichan qal’a qaysi shaharda?',['Nukus','Qo‘qon','Xiva','Termiz'],2],
 ['Samarqanddagi Registon maydonida nechta madrasa bor?',['Uchta','Beshta','Ikkita','Bitta'],0],
 ['Shayboniylar sulolasi Movarounnahrda asosan qaysi asrda hukmronlik qilgan?',['O‘n to‘rtinchi asr','O‘n sakkizinchi asr','Yigirmanchi asr','O‘n oltinchi asr'],3],
 ['Alisher Navoiy qaysi yili tug‘ilgan?',['Ming to‘rt yuz qirq birinchi yil','Ming to‘rt yuz beshinchi yil','Ming to‘rt yuz qirq to‘qqizinchi yil','Ming besh yuz birinchi yil'],0],
 ['Mirzo Ulug‘bek rasadxonasi qaysi shahar yaqinida qurilgan?',['Xiva','Samarqand','Buxoro','Farg‘ona'],1],
],
physics:[
 ['Xalqaro birliklar tizimida elektr tok kuchi nimada o‘lchanadi?',['Volt','Vatt','Amper','Nyuton'],2],
 ['Rasmda batareya va lampochka uzilmagan zanjirga ulangan. Nima sodir bo‘ladi?',['Lampochka yonadi','Tok o‘tmaydi','Zanjir ochilib qoladi','Batareya qutblari almashinadi'],0,circuit],
 ['Havo qarshiligi hisobga olinmasa, erkin tushayotgan toshni nima tezlashtiradi?',['Ishqalanish kuchi','Elastiklik kuchi','Arximed kuchi','Yerning tortishish kuchi'],3],
 ['Rasmdagi grafikda jism ikki soniyada o‘n metr yo‘l bosgan. Uning tezligi qanday?',['Sekundiga ikki metr','Sekundiga besh metr','Sekundiga o‘n metr','Sekundiga yigirma metr'],1,graph],
 ['Tovush vakuumda tarqaladimi?',['Ha, havodagidan tezroq','Ha, faqat baland tovush','Yo‘q, tovushga muhit kerak','Ha, faqat past tovush'],2],
 ['Xalqaro birliklar tizimida energiya qanday birlikda ifodalanadi?',['Joul','Metr','Amper','Paskal'],0],
 ['Oddiy tekis ko‘zguda tasvir qanday kattalikda bo‘ladi?',['Har doim kichikroq','Har doim kattaroq','Buyum bilan bir xil','Har doim ikki baravar katta'],2],
 ['Normal bosimda muz taxminan necha daraja Selsiyda eriydi?',['Bir yuz','O‘n','Manfiy yigirma','Nol'],3],
 ['Tekis harakatda yo‘lni tezlikka bo‘lsak, nimani topamiz?',['Vaqt','Massa','Zichlik','Kuch'],0],
 ['Nyutonning birinchi qonuni qanday nomlanadi?',['Butun olam tortishish qonuni','Inersiya qonuni','Arximed qonuni','Om qonuni'],1],
]};
