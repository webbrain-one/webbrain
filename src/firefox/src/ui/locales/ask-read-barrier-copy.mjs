// Only emitted for a requested protected read bound to this exact document.
const copy = Object.freeze({
  en: ["This tab was redirected to a sign-in form.","The requested information could not be read in this session."],
  ar: ["أُعيد توجيه علامة التبويب إلى نموذج تسجيل الدخول.","تعذرت قراءة المعلومات المطلوبة في هذه الجلسة."],
  bn: ["এই ট্যাবটি সাইন-ইন ফর্মে পুনর্নির্দেশিত হয়েছে।","এই সেশনে অনুরোধ করা তথ্য পড়া যায়নি।"],
  de: ["Dieser Tab wurde zu einem Anmeldeformular weitergeleitet.","Die angeforderten Informationen konnten in dieser Sitzung nicht gelesen werden."],
  es: ["Esta pestaña se redirigió a un formulario de inicio de sesión.","No se pudo leer la información solicitada en esta sesión."],
  fa: ["این زبانه به فرم ورود هدایت شد.","اطلاعات درخواستی در این نشست قابل خواندن نبود."],
  fr: ["Cet onglet a été redirigé vers un formulaire de connexion.","Les informations demandées n’ont pas pu être lues dans cette session."],
  he: ["הלשונית הופנתה לטופס כניסה.","לא ניתן היה לקרוא את המידע המבוקש בהפעלה זו."],
  hi: ["यह टैब साइन-इन फ़ॉर्म पर रीडायरेक्ट हुआ।","इस सत्र में माँगी गई जानकारी नहीं पढ़ी जा सकी।"],
  id: ["Tab ini dialihkan ke formulir masuk.","Informasi yang diminta tidak dapat dibaca dalam sesi ini."],
  it: ["Questa scheda è stata reindirizzata a un modulo di accesso.","Non è stato possibile leggere le informazioni richieste in questa sessione."],
  ja: ["このタブはログインフォームにリダイレクトされました。","このセッションでは、要求された情報を読み取れませんでした。"],
  ko: ["이 탭이 로그인 양식으로 리디렉션되었습니다.","이 세션에서는 요청한 정보를 읽을 수 없었습니다."],
  ms: ["Tab ini dihalakan ke borang log masuk.","Maklumat yang diminta tidak dapat dibaca dalam sesi ini."],
  nl: ["Dit tabblad is doorgestuurd naar een aanmeldformulier.","De gevraagde informatie kon in deze sessie niet worden gelezen."],
  pl: ["Ta karta została przekierowana do formularza logowania.","W tej sesji nie udało się odczytać żądanych informacji."],
  pt: ["Esta aba foi redirecionada para um formulário de login.","Não foi possível ler as informações solicitadas nesta sessão."],
  ru: ["Вкладка была перенаправлена на форму входа.","В этом сеансе не удалось прочитать запрошенные сведения."],
  th: ["แท็บนี้ถูกเปลี่ยนเส้นทางไปยังแบบฟอร์มลงชื่อเข้าใช้","ไม่สามารถอ่านข้อมูลที่ขอได้ในเซสชันนี้"],
  tl: ["Na-redirect ang tab na ito sa isang form sa pag-sign in.","Hindi nabasa ang hiniling na impormasyon sa session na ito."],
  tr: ["Bu sekme bir giriş formuna yönlendirildi.","İstenen bilgiler bu oturumda okunamadı."],
  uk: ["Вкладку переспрямовано на форму входу.","У цьому сеансі не вдалося прочитати запитану інформацію."],
  vi: ["Thẻ này đã được chuyển hướng đến biểu mẫu đăng nhập.","Không thể đọc thông tin được yêu cầu trong phiên này."],
  zh: ["此标签页已被重定向到登录表单。","当前会话无法读取所请求的信息。"],
});

export function askReadBarrierNotice(kind, locale) {
  const language = String(locale || 'en').toLowerCase().split(/[-_]/)[0];
  const [signIn, unavailable] = Object.hasOwn(copy, language) ? copy[language] : copy.en;
  return (kind === 'http_401' ? 'HTTP 401.' : kind === 'http_403' ? 'HTTP 403.' : signIn) + ' ' + unavailable;
}
