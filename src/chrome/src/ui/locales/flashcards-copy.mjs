function labels(cards, table, reveal, hide, previous, next) {
  return {
    'sp.flashcards.cards': cards,
    'sp.flashcards.table': table,
    'sp.flashcards.reveal': reveal,
    'sp.flashcards.hide': hide,
    'sp.flashcards.previous': previous,
    'sp.flashcards.next': next,
  };
}

export const flashcardTranslations = {
  ar: labels('بطاقات', 'جدول', 'إظهار الإجابة', 'إخفاء الإجابة', 'البطاقة السابقة', 'البطاقة التالية'),
  bn: labels('কার্ড', 'সারণি', 'উত্তর দেখুন', 'উত্তর লুকান', 'আগের কার্ড', 'পরের কার্ড'),
  de: labels('Karten', 'Tabelle', 'Antwort zeigen', 'Antwort verbergen', 'Vorherige Karte', 'Nächste Karte'),
  es: labels('Tarjetas', 'Tabla', 'Ver respuesta', 'Ocultar respuesta', 'Tarjeta anterior', 'Tarjeta siguiente'),
  fa: labels('کارت‌ها', 'جدول', 'نمایش پاسخ', 'پنهان کردن پاسخ', 'کارت قبلی', 'کارت بعدی'),
  fr: labels('Cartes', 'Tableau', 'Voir la réponse', 'Masquer la réponse', 'Carte précédente', 'Carte suivante'),
  he: labels('כרטיסיות', 'טבלה', 'הצגת התשובה', 'הסתרת התשובה', 'הכרטיסייה הקודמת', 'הכרטיסייה הבאה'),
  hi: labels('कार्ड', 'तालिका', 'उत्तर दिखाएँ', 'उत्तर छिपाएँ', 'पिछला कार्ड', 'अगला कार्ड'),
  id: labels('Kartu', 'Tabel', 'Lihat jawaban', 'Sembunyikan jawaban', 'Kartu sebelumnya', 'Kartu berikutnya'),
  ja: labels('カード', '表', '答えを見る', '答えを隠す', '前のカード', '次のカード'),
  ko: labels('카드', '표', '정답 보기', '정답 숨기기', '이전 카드', '다음 카드'),
  ms: labels('Kad', 'Jadual', 'Tunjukkan jawapan', 'Sembunyikan jawapan', 'Kad sebelumnya', 'Kad seterusnya'),
  nl: labels('Kaarten', 'Tabel', 'Antwoord tonen', 'Antwoord verbergen', 'Vorige kaart', 'Volgende kaart'),
  pl: labels('Fiszki', 'Tabela', 'Pokaż odpowiedź', 'Ukryj odpowiedź', 'Poprzednia fiszka', 'Następna fiszka'),
  pt: labels('Cartões', 'Tabela', 'Ver resposta', 'Ocultar resposta', 'Cartão anterior', 'Próximo cartão'),
  ru: labels('Карточки', 'Таблица', 'Показать ответ', 'Скрыть ответ', 'Предыдущая карточка', 'Следующая карточка'),
  th: labels('บัตรคำ', 'ตาราง', 'แสดงคำตอบ', 'ซ่อนคำตอบ', 'บัตรก่อนหน้า', 'บัตรถัดไป'),
  tl: labels('Mga kard', 'Talahanayan', 'Ipakita ang sagot', 'Itago ang sagot', 'Nakaraang kard', 'Susunod na kard'),
  tr: labels('Kartlar', 'Tablo', 'Yanıtı göster', 'Yanıtı gizle', 'Önceki kart', 'Sonraki kart'),
  uk: labels('Картки', 'Таблиця', 'Показати відповідь', 'Сховати відповідь', 'Попередня картка', 'Наступна картка'),
  vi: labels('Thẻ', 'Bảng', 'Xem đáp án', 'Ẩn đáp án', 'Thẻ trước', 'Thẻ tiếp theo'),
  zh: labels('卡片', '表格', '显示答案', '隐藏答案', '上一张', '下一张'),
};
