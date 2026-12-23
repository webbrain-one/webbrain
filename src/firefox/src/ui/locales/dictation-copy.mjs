const labels = {
  en: ['Send microphone audio to {target} for transcription? Usage may count against your quota.', 'Allow and remember', 'Forget permission', 'Use the microphone to dictate an editable message.', 'Use your speech service below, or WebBrain Cloud (OpenAI) if empty.'],
  tr: ['Konuşmayı yazıya dökmek için mikrofon sesi {target} servisine gönderilsin mi? Kullanım kotanızdan düşebilir.', 'İzin ver ve hatırla', 'İzni kaldır', 'Mikrofonla düzenleyebileceğiniz bir mesaj yazın.', 'Aşağıdaki servisi kullanın. Boşsa WebBrain Cloud (OpenAI) kullanılır.'],
  es: ['¿Enviar audio del micrófono a {target} para transcribirlo? Puede consumir tu cuota.', 'Permitir y recordar', 'Olvidar permiso', 'Dicta un mensaje editable con el micrófono.', 'Usa el servicio de abajo o WebBrain Cloud (OpenAI) si está vacío.'],
  fr: ['Envoyer le son du micro à {target} pour transcription ? Cela peut consommer votre quota.', 'Autoriser et mémoriser', 'Oublier l’autorisation', 'Dictez un message modifiable au micro.', 'Utilisez le service ci-dessous ou WebBrain Cloud (OpenAI) par défaut.'],
  zh: ['将麦克风音频发送到 {target} 进行转录？可能会消耗你的额度。', '允许并记住', '撤销授权', '用麦克风口述可编辑的消息。', '使用下方服务，留空时使用 WebBrain Cloud (OpenAI)。'],
  ru: ['Отправить звук микрофона в {target} для расшифровки? Это может израсходовать квоту.', 'Разрешить и запомнить', 'Отозвать разрешение', 'Диктуйте сообщение с возможностью редактирования.', 'Используйте сервис ниже или WebBrain Cloud (OpenAI), если поле пустое.'],
  uk: ['Надіслати звук мікрофона до {target} для розпізнавання? Це може витратити квоту.', 'Дозволити й запам’ятати', 'Скасувати дозвіл', 'Диктуйте повідомлення з можливістю редагування.', 'Нижче виберіть сервіс або залиште поле порожнім для WebBrain Cloud (OpenAI).'],
  ar: ['هل تريد إرسال صوت الميكروفون إلى {target} لنسخه؟ قد يُحتسب من حصتك.', 'السماح والتذكر', 'إلغاء الإذن', 'أملِ رسالة قابلة للتعديل بالميكروفون.', 'استخدم الخدمة أدناه أو WebBrain Cloud (OpenAI) عند تركها فارغة.'],
  ja: ['文字起こしのためにマイク音声を {target} に送信しますか？利用枠が消費される場合があります。', '許可して記憶', '許可を取り消す', 'マイクで編集可能なメッセージを入力します。', '以下のサービスを使います。空欄の場合は WebBrain Cloud (OpenAI) を使います。'],
  ko: ['받아쓰기를 위해 마이크 오디오를 {target}에 보낼까요? 할당량이 차감될 수 있습니다.', '허용 및 기억', '권한 취소', '마이크로 편집 가능한 메시지를 입력합니다.', '아래 서비스를 사용하며 비어 있으면 WebBrain Cloud (OpenAI)를 사용합니다.'],
  id: ['Kirim audio mikrofon ke {target} untuk transkripsi? Kuota Anda mungkin terpakai.', 'Izinkan dan ingat', 'Cabut izin', 'Diktekan pesan yang bisa diedit.', 'Gunakan layanan di bawah atau WebBrain Cloud (OpenAI) jika kosong.'],
  th: ['ส่งเสียงไมโครโฟนไปยัง {target} เพื่อถอดเสียงหรือไม่ อาจใช้โควตาของคุณ', 'อนุญาตและจำไว้', 'เพิกถอนสิทธิ์', 'พูดข้อความที่แก้ไขได้ผ่านไมโครโฟน', 'ใช้บริการด้านล่างหรือ WebBrain Cloud (OpenAI) หากเว้นว่าง'],
  ms: ['Hantar audio mikrofon ke {target} untuk transkripsi? Ini mungkin menggunakan kuota anda.', 'Benarkan dan ingat', 'Tarik balik kebenaran', 'Imlak mesej yang boleh disunting.', 'Gunakan perkhidmatan di bawah atau WebBrain Cloud (OpenAI) jika kosong.'],
  tl: ['Ipadala ang audio ng mikropono sa {target} para isulat? Maaaring mabawasan ang quota mo.', 'Payagan at tandaan', 'Bawiin ang pahintulot', 'Magdikta ng mensaheng puwedeng baguhin.', 'Gamitin ang serbisyo sa ibaba o WebBrain Cloud (OpenAI) kung blangko.'],
  pl: ['Wysłać dźwięk z mikrofonu do {target} w celu transkrypcji? Może to zużyć limit.', 'Zezwól i zapamiętaj', 'Cofnij zgodę', 'Dyktuj wiadomość, którą możesz edytować.', 'Użyj usługi poniżej lub WebBrain Cloud (OpenAI), jeśli pole jest puste.'],
  he: ['לשלוח את שמע המיקרופון אל {target} לתמלול? השימוש עשוי לרדת מהמכסה.', 'אישור ושמירה', 'ביטול הרשאה', 'הכתבת הודעה שניתנת לעריכה.', 'שימוש בשירות למטה או ב-WebBrain Cloud (OpenAI) אם השדה ריק.'],
  hi: ['क्या लिखने के लिए माइक्रोफ़ोन का ऑडियो {target} को भेजें? आपका कोटा खर्च हो सकता है।', 'अनुमति दें और याद रखें', 'अनुमति हटाएँ', 'माइक्रोफ़ोन से संपादन योग्य संदेश लिखें।', 'नीचे दी गई सेवा या खाली होने पर WebBrain Cloud (OpenAI) का उपयोग करें।'],
  pt: ['Enviar o áudio do microfone para {target} para transcrição? Isso pode consumir sua cota.', 'Permitir e lembrar', 'Revogar permissão', 'Dite uma mensagem editável pelo microfone.', 'Use o serviço abaixo ou WebBrain Cloud (OpenAI) se estiver vazio.'],
  vi: ['Gửi âm thanh micrô đến {target} để chuyển thành văn bản? Có thể tốn hạn mức.', 'Cho phép và ghi nhớ', 'Thu hồi quyền', 'Đọc tin nhắn có thể chỉnh sửa qua micrô.', 'Dùng dịch vụ bên dưới hoặc WebBrain Cloud (OpenAI) nếu để trống.'],
  bn: ['লিখতে মাইক্রোফোনের অডিও কি {target}-এ পাঠাবেন? কোটা খরচ হতে পারে।', 'অনুমতি দিন ও মনে রাখুন', 'অনুমতি প্রত্যাহার', 'মাইক্রোফোনে বলে সম্পাদনাযোগ্য বার্তা লিখুন।', 'নিচের পরিষেবা বা ফাঁকা থাকলে WebBrain Cloud (OpenAI) ব্যবহার করুন।'],
  fa: ['صدای میکروفون برای تبدیل به متن به {target} ارسال شود؟ ممکن است از سهمیه شما کم شود.', 'اجازه و یادآوری', 'لغو مجوز', 'با میکروفون پیام قابل ویرایش بنویسید.', 'از سرویس زیر و در صورت خالی بودن از WebBrain Cloud (OpenAI) استفاده کنید.'],
  nl: ['Microfoonaudio naar {target} sturen voor transcriptie? Dit kan quota kosten.', 'Toestaan en onthouden', 'Toestemming intrekken', 'Dicteer een bewerkbaar bericht.', 'Gebruik de dienst hieronder of WebBrain Cloud (OpenAI) als het veld leeg is.'],
  de: ['Mikrofonton zur Transkription an {target} senden? Dies kann Kontingent verbrauchen.', 'Erlauben und merken', 'Berechtigung entfernen', 'Mit dem Mikrofon eine bearbeitbare Nachricht diktieren.', 'Dienst unten verwenden. Bei leerem Feld gilt WebBrain Cloud (OpenAI).'],
  az: ['Mikrofon səsini yazıya çevirmək üçün {target} servisinə göndərək? Kvotanınızdan istifadə oluna bilər.', 'İcazə ver və yadda saxla', 'İcazəni ləğv et', 'Mikrofonla redaktə edilə bilən mesaj diktə edin.', 'Aşağıdakı servisdən istifadə edin; boş qalsa WebBrain Cloud (OpenAI) istifadə olunur.'],
  bg: ['Да изпратя ли аудио от микрофона към {target} за транскрипция? Може да изразходва квотата ви.', 'Разреши и запомни', 'Оттегли разрешението', 'Диктувайте редактируемо съобщение с микрофона.', 'Използвайте услугата по-долу или WebBrain Cloud (OpenAI), ако е празно.'],
  el: ['Να σταλεί ήχος μικροφώνου στο {target} για μεταγραφή; Μπορεί να καταναλώσει το όριό σας.', 'Να επιτρέπεται και να θυμάται', 'Ανάκληση άδειας', 'Υπαγορεύστε ένα επεξεργάσιμο μήνυμα με το μικρόφωνο.', 'Χρησιμοποιήστε την παρακάτω υπηρεσία ή το WebBrain Cloud (OpenAI) αν είναι κενό.'],
  ka: ['გავაგზავნოთ მიკროფონის აუდიო {target}-ში ტრანსკრიფციისთვის? შესაძლოა თქვენი კვოტა დაიხარჯოს.', 'ნებართვა და დამახსოვრება', 'ნებართვის გაუქმება', 'მიკროფონით უკარნახეთ რედაქტირებადი შეტყობინება.', 'გამოიყენეთ ქვემოთ მოცემული სერვისი ან WebBrain Cloud (OpenAI), თუ ცარიელია.'],
  ku: ['Dengê mîkrofonê ji bo nivîsandinê ji {target} re bişînin? Dibe ku kotaya te bi kar bîne.', 'Destûr bide û bi bîr bîne', 'Destûrê rake', 'Bi mîkrofonê peyameke ku dikare bê guherandin bixwîne.', 'Karûbarê li jêr bi kar bîne an jî eger vala be WebBrain Cloud (OpenAI).'],
  ro: ['Trimiți audio de la microfon către {target} pentru transcriere? Poate consuma din cota ta.', 'Permite și reține', 'Revocă permisiunea', 'Dictează un mesaj editabil cu microfonul.', 'Folosește serviciul de mai jos sau WebBrain Cloud (OpenAI) dacă e gol.'],
};

export function dictationCopy(code) {
  const [consent, remember, revoke, description, auto] = labels[code] || labels.en;
  return {
    'dictation.pair': code === 'tr'
      ? 'Companion’da çevrimdışı dikte kısayolunu açıp eşleme anahtarını buraya yapıştırın. Sekme ve kaydırma komutları hemen çalışır. Ask ve Act için WebBrain panelini açık ve mesaj kutusunu boş bırakın.'
      : 'Enable the offline dictation shortcut in Companion, then paste its pairing key here. Tab and scroll commands run immediately. For Ask and Act, keep the panel open with an empty draft to review requests.',
    'dictation.paired': code === 'tr' ? 'Anahtar kaydedildi' : 'Key saved',
    'dictation.install': code === 'tr'
      ? 'WebBrain Companion’ı açıp Modeller → Çevrimdışı dikte bölümünden Whisper’ı yükleyin. Ses bu cihazda kalır.'
      : 'Open WebBrain Companion and install Whisper under Models → Offline dictation. Audio stays on this computer.',
    'dictation.consent': consent, 'dictation.remember': remember,
    'dictation.revoke': revoke, 'dictation.auto': auto,
    'st.display.voice_input.desc': description,
  };
}
