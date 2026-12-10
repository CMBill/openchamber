import type { PetLineMood } from './behavior.ts';

export type PetCopy = {
  name: string;
  size: string;
  small: string;
  medium: string;
  large: string;
  chatter: string;
  off: string;
  quiet: string;
  chatty: string;
  show: string;
  hide: string;
  close: string;
};

type Lines = Record<PetLineMood, readonly [string, string]>;

const LOCALES = ['en', 'de', 'fr', 'nl', 'zh-CN', 'zh-TW', 'uk', 'es', 'pt-BR', 'ko', 'pl', 'ja', 'tr', 'ar', 'he', 'it', 'gl'] as const;
type PetLocale = (typeof LOCALES)[number];

const isLocale = (value: string): value is PetLocale => (LOCALES as readonly string[]).includes(value);

const copy: Record<PetLocale, PetCopy> = {
  en: { name: 'Desk pet', size: 'Size', small: 'Small', medium: 'Medium', large: 'Large', chatter: 'Chatter', off: 'Off', quiet: 'Quiet', chatty: 'Chatty', show: 'Show', hide: 'Hide', close: 'Close' },
  de: { name: 'Schreibtisch-Tier', size: 'Größe', small: 'Klein', medium: 'Mittel', large: 'Groß', chatter: 'Gerede', off: 'Aus', quiet: 'Leise', chatty: 'Gesprächig', show: 'Zeigen', hide: 'Verstecken', close: 'Schließen' },
  fr: { name: 'Animal de bureau', size: 'Taille', small: 'Petit', medium: 'Moyen', large: 'Grand', chatter: 'Bavardage', off: 'Arrêt', quiet: 'Calme', chatty: 'Bavard', show: 'Afficher', hide: 'Masquer', close: 'Fermer' },
  nl: { name: 'Bureaudier', size: 'Grootte', small: 'Klein', medium: 'Middel', large: 'Groot', chatter: 'Geklets', off: 'Uit', quiet: 'Stil', chatty: 'Praatgraag', show: 'Tonen', hide: 'Verbergen', close: 'Sluiten' },
  'zh-CN': { name: '桌宠', size: '大小', small: '小', medium: '中', large: '大', chatter: '话多话少', off: '不说', quiet: '少说', chatty: '多说', show: '出现', hide: '躲开', close: '关闭' },
  'zh-TW': { name: '桌寵', size: '大小', small: '小', medium: '中', large: '大', chatter: '話多話少', off: '不說', quiet: '少說', chatty: '多說', show: '出現', hide: '躲開', close: '關閉' },
  uk: { name: 'Настільний улюбленець', size: 'Розмір', small: 'Малий', medium: 'Середній', large: 'Великий', chatter: 'Балачки', off: 'Вимкнено', quiet: 'Тихіше', chatty: 'Балакучий', show: 'Показати', hide: 'Сховати', close: 'Закрити' },
  es: { name: 'Mascota de escritorio', size: 'Tamaño', small: 'Pequeño', medium: 'Mediano', large: 'Grande', chatter: 'Charla', off: 'No', quiet: 'Poca', chatty: 'Mucha', show: 'Mostrar', hide: 'Ocultar', close: 'Cerrar' },
  'pt-BR': { name: 'Bichinho de mesa', size: 'Tamanho', small: 'Pequeno', medium: 'Médio', large: 'Grande', chatter: 'Fala', off: 'Nada', quiet: 'Pouco', chatty: 'Bastante', show: 'Mostrar', hide: 'Esconder', close: 'Fechar' },
  ko: { name: '책상 펫', size: '크기', small: '작게', medium: '보통', large: '크게', chatter: '수다', off: '끄기', quiet: '조금만', chatty: '많이', show: '보이기', hide: '숨기기', close: '닫기' },
  pl: { name: 'Pupil biurka', size: 'Rozmiar', small: 'Mały', medium: 'Średni', large: 'Duży', chatter: 'Gadanie', off: 'Wyłącz', quiet: 'Cicho', chatty: 'Gadatliwie', show: 'Pokaż', hide: 'Schowaj', close: 'Zamknij' },
  ja: { name: 'デスクペット', size: '大きさ', small: '小', medium: '中', large: '大', chatter: 'おしゃべり', off: 'なし', quiet: '少なめ', chatty: '多め', show: '表示', hide: '隠す', close: '閉じる' },
  tr: { name: 'Masa hayvanı', size: 'Boyut', small: 'Küçük', medium: 'Orta', large: 'Büyük', chatter: 'Sohbet', off: 'Kapalı', quiet: 'Az', chatty: 'Çok', show: 'Göster', hide: 'Gizle', close: 'Kapat' },
  ar: { name: 'حيوان المكتب', size: 'الحجم', small: 'صغير', medium: 'متوسط', large: 'كبير', chatter: 'الكلام', off: 'بدون', quiet: 'قليل', chatty: 'كثير', show: 'إظهار', hide: 'إخفاء', close: 'إغلاق' },
  he: { name: 'חיית שולחן', size: 'גודל', small: 'קטן', medium: 'בינוני', large: 'גדול', chatter: 'פטפוט', off: 'כבוי', quiet: 'שקט', chatty: 'פטפטן', show: 'הצג', hide: 'הסתר', close: 'סגור' },
  it: { name: 'Cucciolo da scrivania', size: 'Dimensione', small: 'Piccolo', medium: 'Medio', large: 'Grande', chatter: 'Chiacchiere', off: 'No', quiet: 'Poche', chatty: 'Tante', show: 'Mostra', hide: 'Nascondi', close: 'Chiudi' },
  gl: { name: 'Mascota de escritorio', size: 'Tamaño', small: 'Pequeno', medium: 'Mediano', large: 'Grande', chatter: 'Charla', off: 'Non', quiet: 'Pouca', chatty: 'Molta', show: 'Mostrar', hide: 'Agochar', close: 'Pechar' },
};

const lines: Record<PetLocale, Lines> = {
  en: { idle: ['I am here.', 'Quiet for a bit.'], work: ['On it.', 'Still going.'], wait: ['Your turn.', 'I am waiting.'], done: ['That is done.', 'Nice.'], fail: ['That one failed.', 'Something broke.'], tap: ['Hey.', 'Hi.'] },
  de: { idle: ['Ich bin da.', 'Kurz still.'], work: ['Bin dran.', 'Läuft noch.'], wait: ['Du bist dran.', 'Ich warte.'], done: ['Fertig.', 'Gut.'], fail: ['Das ist schiefgegangen.', 'Da ist etwas kaputt.'], tap: ['Hey.', 'Hallo.'] },
  fr: { idle: ['Je suis là.', 'Un moment au calme.'], work: ['Je m’en occupe.', 'Ça continue.'], wait: ['À toi.', 'J’attends.'], done: ['C’est fait.', 'Bien.'], fail: ['Celui-là a échoué.', 'Quelque chose a cassé.'], tap: ['Hé.', 'Salut.'] },
  nl: { idle: ['Ik ben er.', 'Even stil.'], work: ['Ik doe het.', 'Nog bezig.'], wait: ['Jij bent aan de beurt.', 'Ik wacht.'], done: ['Klaar.', 'Mooi.'], fail: ['Die is mislukt.', 'Er ging iets stuk.'], tap: ['Hé.', 'Hoi.'] },
  'zh-CN': { idle: ['我在。', '先待一会儿。'], work: ['在做。', '还在忙。'], wait: ['轮到你了。', '我等着。'], done: ['做完了。', '不错。'], fail: ['这次没成。', '出了点问题。'], tap: ['嘿。', '你好。'] },
  'zh-TW': { idle: ['我在。', '先待一會兒。'], work: ['在做。', '還在忙。'], wait: ['輪到你了。', '我等著。'], done: ['做完了。', '不錯。'], fail: ['這次沒成。', '出了點問題。'], tap: ['嘿。', '你好。'] },
  uk: { idle: ['Я тут.', 'Трохи тиші.'], work: ['Роблю.', 'Ще триває.'], wait: ['Твоя черга.', 'Я чекаю.'], done: ['Готово.', 'Добре.'], fail: ['Це не вийшло.', 'Щось зламалось.'], tap: ['Гей.', 'Привіт.'] },
  es: { idle: ['Estoy aquí.', 'Un rato en calma.'], work: ['En ello.', 'Sigo.'], wait: ['Te toca.', 'Espero.'], done: ['Listo.', 'Bien.'], fail: ['Ese falló.', 'Algo se rompió.'], tap: ['Oye.', 'Hola.'] },
  'pt-BR': { idle: ['Estou aqui.', 'Um tempo quieto.'], work: ['Fazendo.', 'Ainda vai.'], wait: ['Sua vez.', 'Estou esperando.'], done: ['Pronto.', 'Legal.'], fail: ['Essa falhou.', 'Algo quebrou.'], tap: ['Ei.', 'Oi.'] },
  ko: { idle: ['여기 있어요.', '잠깐 조용히.'], work: ['하는 중.', '아직이에요.'], wait: ['당신 차례예요.', '기다리고 있어요.'], done: ['끝났어요.', '좋아요.'], fail: ['이번엔 안 됐어요.', '뭔가 깨졌어요.'], tap: ['헤이.', '안녕.'] },
  pl: { idle: ['Jestem.', 'Chwilę ciszy.'], work: ['Robię.', 'Jeszcze trwa.'], wait: ['Twoja kolej.', 'Czekam.'], done: ['Zrobione.', 'Dobrze.'], fail: ['To się nie udało.', 'Coś się zepsuło.'], tap: ['Hej.', 'Cześć.'] },
  ja: { idle: ['ここにいるよ。', '少し静かにしてる。'], work: ['やってる。', 'まだ続いてる。'], wait: ['あなたの番。', '待ってる。'], done: ['終わった。', 'いいね。'], fail: ['これは失敗。', '何か壊れた。'], tap: ['ねえ。', 'こんにちは。'] },
  tr: { idle: ['Buradayım.', 'Biraz sessiz.'], work: ['Üzerindeyim.', 'Sürüyor.'], wait: ['Sıra sende.', 'Bekliyorum.'], done: ['Bitti.', 'Güzel.'], fail: ['Bu olmadı.', 'Bir şey bozuldu.'], tap: ['Hey.', 'Merhaba.'] },
  ar: { idle: ['أنا هنا.', 'هدوء قليل.'], work: ['أعمل عليه.', 'ما زال يجري.'], wait: ['دورك.', 'أنتظر.'], done: ['تم.', 'جميل.'], fail: ['هذه فشلت.', 'شيء انكسر.'], tap: ['مرحبا.', 'أهلا.'] },
  he: { idle: ['אני כאן.', 'שקט לרגע.'], work: ['עובד על זה.', 'עדיין נמשך.'], wait: ['תורך.', 'אני מחכה.'], done: ['נגמר.', 'יפה.'], fail: ['זה נכשל.', 'משהו נשבר.'], tap: ['היי.', 'שלום.'] },
  it: { idle: ['Sono qui.', 'Un po’ di quiete.'], work: ['Ci sto.', 'Va avanti.'], wait: ['Tocca a te.', 'Aspetto.'], done: ['Fatto.', 'Bene.'], fail: ['Questo è fallito.', 'Qualcosa si è rotto.'], tap: ['Ehi.', 'Ciao.'] },
  gl: { idle: ['Estou aquí.', 'Un pouco de calma.'], work: ['Niso.', 'Sigo.'], wait: ['Tócache.', 'Espero.'], done: ['Feito.', 'Ben.'], fail: ['Este fallou.', 'Algo rompeu.'], tap: ['Ei.', 'Ola.'] },
};

const localeOf = (value: string): PetLocale => (isLocale(value) ? value : 'en');

export const petCopy = (locale: string): PetCopy => copy[localeOf(locale)];

export const petLine = (locale: string, mood: PetLineMood, salt: number): string => {
  const pair = lines[localeOf(locale)][mood];
  return pair[Math.abs(salt) % pair.length] ?? pair[0];
};

export const isRightToLeftLocale = (locale: string): boolean => locale === 'ar' || locale === 'he';
