import { LiturgyPart, LiturgyCategory } from './types';

export const STATIC_LITURGY: LiturgyPart[] = [
  // --- RITOS INICIALES (ENTRANCE) ---
  {
    id: "opening-doxology",
    category: LiturgyCategory.Entrance,
    section: "Bendición del Reino",
    speaker: "Priest",
    ukrainian: "Благословенне Царство Отця, і Сина, і Святого Духа, нині, і повсякчас, і на віки віків.",
    transliteration: "Blajo-sloven-ne Tsar-stvo Ot-tsiá, i Sí-na, i Svia-tó-jo Dú-ja, ní-ni i po-vsiak-chás, i na ví-ki vi-kív.",
    spanish: "Bendito sea el Reino del Padre, y del Hijo, y del Espíritu Santo, ahora y siempre, y por los siglos de los siglos.",
    isVariable: false
  },
  {
    id: "opening-amen",
    category: LiturgyCategory.Entrance,
    section: "Bendición del Reino",
    speaker: "Choir",
    ukrainian: "Амінь.",
    transliteration: "A-mín.",
    spanish: "Amén.",
    isVariable: false
  },
  {
    id: "great-litany-1",
    category: LiturgyCategory.Entrance,
    section: "Gran Letanía de Paz",
    speaker: "Deacon",
    ukrainian: "В мирі Господу помолімся.",
    transliteration: "V mí-ri Jós-po-du po-mo-lím-sia.",
    spanish: "En paz, roguemos al Señor.",
    isVariable: false
  },
  {
    id: "great-litany-resp-1",
    category: LiturgyCategory.Entrance,
    section: "Gran Letanía de Paz",
    speaker: "Choir",
    ukrainian: "Господи, помилуй.",
    transliteration: "Jós-po-di, po-mí-lui.",
    spanish: "Señor, ten piedad.",
    isVariable: false
  },
  {
    id: "great-litany-2",
    category: LiturgyCategory.Entrance,
    section: "Gran Letanía de Paz",
    speaker: "Deacon",
    ukrainian: "За мир з висот і спасіння душ наших Господу помолімся.",
    transliteration: "Za mir z vi-sót i spa-sín-nia dush ná-shyj Jós-po-du po-mo-lím-sia.",
    spanish: "Por la paz que viene de lo alto y por la salvación de nuestras almas, roguemos al Señor.",
    isVariable: false
  },
  {
    id: "antiphon-1",
    category: LiturgyCategory.Entrance,
    section: "Primeras Antífonas",
    speaker: "Choir",
    ukrainian: "Благослови, душе моя, Господа, і вся внутрівність моя — ім'я святеє Його.",
    transliteration: "Bla-jo-slo-ví, du-shé mo-yá, Jós-po-da, i vsia vnu-tri-vnist mo-yá — im-yá svia-té-ye Yo-jó.",
    spanish: "Bendice, alma mía, al Señor, y todo mi ser a su santo Nombre.",
    isVariable: false
  },
  {
    id: "small-entrance",
    category: LiturgyCategory.Entrance,
    section: "Pequeña Entrada",
    speaker: "Priest",
    ukrainian: "Премудрість, прості!",
    transliteration: "Pre-mú-drist, prós-ti!",
    spanish: "¡Sabiduría! ¡De pie!",
    isVariable: false
  },
  {
    id: "entrance-hymn",
    category: LiturgyCategory.Entrance,
    section: "Himno de Entrada",
    speaker: "Choir",
    ukrainian: "Прийдіть, поклонімось і припадім до Христа.",
    transliteration: "Pryi-dít, po-klo-ní-mos i pry-pa-dím do Jris-tá.",
    spanish: "Venid, adoremos y postrémonos ante Cristo.",
    isVariable: false
  },
  {
    id: "trisagion",
    category: LiturgyCategory.Entrance,
    section: "Trisagio",
    speaker: "Choir",
    ukrainian: "Святий Боже, Святий Кріпкий, Святий Безсмертний, помилуй нас.",
    transliteration: "Svia-tíy Bó-zhe, Svia-tíy Kríp-kiy, Svia-tíy Bez-smért-niy, po-mí-lui nas.",
    spanish: "Santo Dios, Santo Fuerte, Santo Inmortal, ten piedad de nosotros.",
    isVariable: false
  },

  // --- LITURGIA DE LA PALABRA (WORD) ---
  {
    id: "prokimenon",
    category: LiturgyCategory.Word,
    section: "Prokimenon",
    speaker: "Reader",
    ukrainian: "Будьмо уважні! Мир всім. Премудрість.",
    transliteration: "Búd-mo u-vázh-ni! Mir vsim. Pre-mú-drist.",
    spanish: "¡Estemos atentos! Paz a todos. Sabiduría.",
    isVariable: false
  },
  {
    id: "variable-readings-placeholder",
    category: LiturgyCategory.Word,
    section: "Lecturas del Día",
    speaker: "Reader",
    ukrainian: "[Генерувати змінні частини: Апостол та Євангеліє]",
    spanish: "[Las lecturas de la Epístola y el Evangelio varían según el día]",
    isVariable: true
  },
  {
    id: "gospel-response",
    category: LiturgyCategory.Word,
    section: "Evangelio",
    speaker: "Choir",
    ukrainian: "Слава Тобі, Господи, слава Тобі.",
    transliteration: "Slá-va To-bí, Jós-po-di, slá-va To-bí.",
    spanish: "Gloria a Ti, Señor, gloria a Ti.",
    isVariable: false
  },

  // --- LITURGIA EUCARISTICA (EUCHARIST) ---
  {
    id: "cherubic-hymn",
    category: LiturgyCategory.Eucharist,
    section: "Himno de los Querubines",
    speaker: "Choir",
    ukrainian: "Ми, що херувимів тайно являємо, і животворчій Тройці трисвятую пісню співаємо...",
    transliteration: "Mi, shcho je-ru-ví-miv tái-no yav-liá-ye-mo, i zhy-vo-tvór-chiy Tróy-tsi try-svia-tú-yu pís-niu spi-vá-ye-mo...",
    spanish: "Nosotros, que místicamente representamos a los Querubines, y cantamos el himno tres veces santo a la Trinidad vivificante...",
    isVariable: false
  },
  {
    id: "great-entrance",
    category: LiturgyCategory.Eucharist,
    section: "Gran Entrada",
    speaker: "Priest",
    ukrainian: "Всіх вас, православних християн, нехай пом’яне Господь Бог у Царстві Своїм...",
    transliteration: "Vsij vas, pra-vo-sláv-nyj jrys-ti-yán, ne-jái pom-iá-ne Jos-pód Boj u Tsár-stvi svo-ím...",
    spanish: "Que el Señor Dios se acuerde de todos vosotros, cristianos ortodoxos, en su Reino...",
    isVariable: false
  },
  {
    id: "creed",
    category: LiturgyCategory.Eucharist,
    section: "El Credo",
    speaker: "People",
    ukrainian: "Вірую в єдиного Бога Отця, Вседержителя, Творця неба і землі...",
    transliteration: "Ví-ru-yu v ye-dí-no-jo Bó-ja Ot-tsiá, Vse-der-zhí-te-lia, Tvor-tsiá né-ba i zem-lí...",
    spanish: "Creo en un solo Dios, Padre Todopoderoso, Creador del cielo y de la tierra...",
    isVariable: false
  },
  {
    id: "anaphora-intro",
    category: LiturgyCategory.Eucharist,
    section: "Anáfora Eucarística",
    speaker: "Priest",
    ukrainian: "Станьмо гідно, станьмо зі страхом, будьмо уважні, щоб святе приношення в мирі приносити.",
    transliteration: "Stán-mo jíd-no, stán-mo zi strá-jom, búd-mo u-vázh-ni, shchob svia-té pry-nó-shen-nia v mí-ri pry-no-sí-ty.",
    spanish: "Estemos de pie con dignidad, estemos con temor, estemos atentos para ofrecer en paz la santa ofrenda.",
    isVariable: false
  },
  {
    id: "anaphora-response",
    category: LiturgyCategory.Eucharist,
    section: "Anáfora Eucarística",
    speaker: "Choir",
    ukrainian: "Милість миру, жертву хвалення.",
    transliteration: "Mí-list mí-ru, zhér-tvu jvá-len-nia.",
    spanish: "La misericordia de la paz, el sacrificio de alabanza.",
    isVariable: false
  },
  {
    id: "epiclesis",
    category: LiturgyCategory.Eucharist,
    section: "Consagración",
    speaker: "Priest",
    ukrainian: "Твоє від Твоїх Тобі приносимо за всіх і за все.",
    transliteration: "Tvo-yé vid Tvo-yíj To-bí pry-nó-si-mo za vsij i za vse.",
    spanish: "Lo Tuyo de lo Tuyo te ofrecemos, por todos y por todo.",
    isVariable: false
  },
  {
    id: "lords-prayer",
    category: LiturgyCategory.Eucharist,
    section: "Padre Nuestro",
    speaker: "People",
    ukrainian: "Отче наш, що єси на небесах...",
    transliteration: "Ót-che nash, shcho ye-sí na ne-be-sáj...",
    spanish: "Padre nuestro, que estás en los cielos...",
    isVariable: false
  },
  {
    id: "communion-call",
    category: LiturgyCategory.Eucharist,
    section: "Comunión",
    speaker: "Priest",
    ukrainian: "Зі страхом Божим і вірою приступіть.",
    transliteration: "Zi strá-jom Bó-zhym i ví-ro-yu prys-tu-pít.",
    spanish: "Acercaos con temor de Dios y con fe.",
    isVariable: false
  },

  // --- RITOS DE CONCLUSION (CONCLUSION) ---
  {
    id: "thanksgiving",
    category: LiturgyCategory.Conclusion,
    section: "Acción de Gracias",
    speaker: "Choir",
    ukrainian: "Ми бачили світло істинне, ми прийняли Духа небесного...",
    transliteration: "Mi bá-chy-ly svít-lo ís-tyn-ne, mi pryi-niá-ly Dú-ja ne-bés-no-jo...",
    spanish: "Hemos visto la luz verdadera, hemos recibido el Espíritu celestial...",
    isVariable: false
  },
  {
    id: "dismissal",
    category: LiturgyCategory.Conclusion,
    section: "Despedida",
    speaker: "Priest",
    ukrainian: "Слава Тобі, Христе Боже, уповання наше, слава Тобі.",
    transliteration: "Slá-va To-bí Jris-té Bó-zhe, u-po-ván-nia ná-she, slá-va To-bí.",
    spanish: "Gloria a Ti, Cristo Dios, esperanza nuestra, gloria a Ti.",
    isVariable: false
  },
  {
    id: "final-blessing",
    category: LiturgyCategory.Conclusion,
    section: "Bendición Final",
    speaker: "Priest",
    ukrainian: "Благословення Господнє на вас...",
    transliteration: "Bla-jo-slo-vén-nia Jos-pód-nie na vas...",
    spanish: "La bendición del Señor descienda sobre vosotros...",
    isVariable: false
  }
];