---
title: >
  Compass planınız artık bir kodlama ajanı çalıştırabilir
slug: deepseek-harness-webbrain-compass
sortOrder: 100
date: 2026-12-13
readTime: 7 min read
description: >
  WebBrain Companion, Compass aboneliğinizi bilgisayarınızdaki programlara sunabilir; böylece tarayıcınızda soruları yanıtlayan plan artık DeepSeek Harness'in arkasındaki model de oluyor. Tek abonelik, bir tarayıcı ajanı ve bir kodlama ajanı.
excerpt: >
  Bir Compass aboneliği eskiden tarayıcının içinde bir asistan demekti. Artık makinenizdeki kodlama ajanı için bir model de demek — aynı plan, aynı haftalık kota, iki iş.
titleTag: >
  Compass planınız artık bir kodlama ajanı çalıştırabilir - WebBrain Blogu
ogTitle: >
  Compass planınız artık bir kodlama ajanı çalıştırabilir
ogDescription: >
  Companion, Compass'ı 127.0.0.1 üzerinde OpenAI uyumlu bir model olarak sunuyor, böylece DeepSeek Harness zaten ödediğiniz planla kod yazabiliyor. Tarayıcı entegrasyonu çalışmaya devam ediyor ve artık düşünmek için ayrıca ödeme yapmak zorunda değil.
twitterTitle: >
  Compass planı, kodlama ajanı dahil
twitterDescription: >
  Aynı haftalık kota artık hem tarayıcı asistanınızı hem de makinenizdeki ajanı kapsıyor. İşte bunun neyi değiştirdiği ve neyi değiştirmediği.
keywords:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - dsh
  - coding agent
  - MCP
  - browser agent
  - local model endpoint
  - OpenAI-compatible
tags:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - MCP
lede: >
  Bir Compass aboneliği bugüne kadar tek bir şey ifade ediyordu: tarayıcınızın içinde bir asistan. Yeni Companion bunu değiştiriyor. Ücretli bir planda artık Compass'ı bilgisayarınızdaki programlara sıradan bir OpenAI uyumlu model olarak sunabiliyor, yani ödediğiniz plan bir kodlama ajanının arkasındaki model de olabilir. Aynı kota, aynı plan, ikinci bir iş.
---

Manşet bu ve aboneliğin ne işe yaradığını değiştirdiği için düzgünce söylemeye değer. Compass eskiden sekmeyle sınırlıydı: gezinirken faydalı, günün geri kalanında boşta. Onu loopback üzerinde sunmak, yerelde çalıştırdığınız her şeyin modeli haline getirir — ve yerelde çalıştırmanın en bariz yolu bir kodlama ajanıdır.

## Aslında ne değişti

WebBrain Companion her zaman aboneliklerinizi yerel bir adrese koyan bir tepsi uygulamasıydı. Bu sürümden itibaren Compass'in kendisi için de aynısını yapabiliyor: ücretli bir planda paneli açın, **Bu bilgisayardaki uygulamalara WebBrain Compass sun** seçeneğini açın ve `compass` ile `compass-max`, `http://127.0.0.1:8327/v1` üzerinde diğer her şeyin yanında belirir. Anahtar varsayılan olarak kapalıdır, yalnızca loopback üzerinde dinler, ağ erişimi kapalı kalmalıdır ve hizmet bu trafik için ücretsiz planları reddeder, dolayısıyla bu herkese açık bir ayar değil, ücretli bir plan özelliğidir.

Makinedeki herhangi bir OpenAI uyumlu istemci bunu kullanabilir, yalnızca bu harness değil: OpenCode, Goose, Kilo Code, Aider ve Pi aynı temel URL ve model adını alır ve [kodlama ajanları rehberi](/docs/coding-agents/) her biri için tam ayarları içerir. DeepSeek Harness bunlardan biridir ve öncelikle bir kodlama ajanıdır: planlar, dosyaları düzenler, komutları ve testleri çalıştırır.

## Tek plan, iki iş

| İş | Kim yapar | Ne harcar |
| --- | --- | --- |
| Bulunduğunuz sayfa hakkında soruları yanıtlamak, formları okumak, doldurmak | WebBrain eklentisi, Compass | Haftalık kotanız |
| Kod yazmak ve değiştirmek, paketi çalıştırmak, depoyu okumak | DeepSeek Harness, aynı plan | Aynı haftalık kota |

Önceden bir kodlama ajanı ikinci bir fatura demekti: bir API anahtarı, ayrı bir abonelik ya da boyutlandırıp kurmanız gereken yerel bir model. Artık tarayıcınızı zaten kapsayan plan, gündelik kodlama işini de kapsıyor ve siz bunu yaparken tarayıcı asistanı çalışmaya devam ediyor. Ücretli plan konusunda kararsız olanlar için işte argüman: aynı para, bir yerine iki yüzey satın alır.

DeepSeek Harness bunun için iyi bir eşlikçidir çünkü küçüktür ve ne olduğu konusunda dürüsttür. İçindeki her şey bir eklentidir, model adaptörü dahil, dolayısıyla onu yerel bir OpenAI uyumlu uç noktaya yöneltmek bir çatallama değil, bir ayar değişikliğidir. Ve oturum günlüğü her araç çağrısını incelenebilir tutar; bu, model ölçümlü bir plandayken önem taşır.

## Kodlama yarısı konusunda dürüst olun

İki şey aynı anda doğrudur. Küçük değişikliklerden oluşan bir iş günü için gerçekten faydalıdır: betikler, testli bir hata düzeltmesi, yabancı bir depoyu okumak, iki dosyayı birbirine bağlamak, bir paragrafla tarif edebileceğiniz bir yeniden düzenleme. Sınırda bir kodlama modeli değildir ve adanmış bir kodlama aboneliğinin yaptığı gibi büyük, çok dosyalı bir değişikliği taşımayacaktır. İşinizin çoğu ikinci türe benziyorsa, harness'i daha güçlü bir modele yöneltin ve Compass'i Compass'in iyi olduğu şey için kullanın.

Kota da paylaşılır, iki katına çıkmaz. Ücretli Compass haftalık ölçülür ve bir kodlama ajanı her turda bağlamını yeniden gönderir, dolayısıyla uzun bir oturum gezintinizin çıktığı aynı havuzu harcar. Paneldeki ölçere dikkat edin; eklentinin 402 hatası haftanın bittiğini söyleyen hizmettir, yerel bir tahmin değil.

Adil kullanım hâlâ geçerlidir ve olağan dışı yüksek hacimli otomatik kullanıma karşı kaleme alınmıştır. Bütün gün bir ajanla çalışan bir kişi hedef değildir; bir sürü ajan hedef olurdu.

## Tarayıcı yarısı hâlâ daha zarif numara

Compass'i bir model olarak sunmak yeni olan şey. Daha eski entegrasyon hâlâ insanların hafife aldığı şeydir: küçük bir eklenti, `@webbrain/dsh-local`, WebBrain'in MCP sunucusunu yerel bir stdio araç seti olarak kaydeder, böylece aynı harness zaten oturum açtığınız tarayıcıyı sürebilir.

```
dsh plugin --profile web add @webbrain/dsh-local@0.1.0
```

Onu bir kez **Ayarlar → Bridge → DeepSeek Harness** bölümünde, `npx -y @webbrain/mcp-server@0.1.2 pairing-key` komutunun yazdırdığı anahtarla eşleştirin, ardından harness'ten `mcp__webbrain__webbrain_connection` çağırmasını isteyin. Altı araç belirir; hiçbiri ham bir tıklama değildir, çünkü eklentinin izin kapısı ve durdur düğmesi döngüde kalır. WebBrain sayfa işini Compass ile yürütür, harness sonucu okur ve iki yarısı aynı sayfa için iki kez ödeme yapmayı bırakır.

## Kotayı uzatan beş alışkanlık

1. **Bir kez çıkarın, harness içinde akıl yürütün.** Bir şema ile `webbrain_extract` isteyin, ardından harness içinde karşılaştırıp özetleyin. Her sonraki adım için bir tarayıcı turunu yeniden çalıştırmak pahalı alışkanlıktır.
2. **Sekmeyi adlandırın.** Bir çalıştırma aramasın, tahmin etmesin ve yanlış sayfayı yeniden okumasın diye `tab_id` geçirin.
3. **Uzun işlerde bekleyip kalmayın.** `wait: false` ile başlatın, çalışmaya devam edin, `webbrain_status` sorgulayın.
4. **Erken durdurun.** `webbrain_abort`, beş kafası karışık tıklamadan daha ucuzdur.
5. **Soruyu kendiniz yanıtlayın.** Bir çalıştırma `needs_user_input` döndürdüğünde, iletin ve `webbrain_respond` ile yanıtlayın; en ucuz jeton bir insan cümlesidir.

## Hâlâ pürüzlü olan ne

DeepSeek Harness bir geliştirici önizlemesidir ve bunu büyük harflerle söyler: sürümler uyumluluğu kırar ve kendi güvenlik belgesi denetlenmediğini açıkça belirtir. Bir yükseltmeden sonra kırılan şey model değil, bağlantıdır — eklentiyi sabitleyin, onay ilkesini `ask` konumunda tutun ve zamanlanmış bir işe güvenmeden önce `webbrain_connection`'ı yeniden kontrol edin.

Eklenti ayrıca tam olarak tek bir giden köprü soketi tutar: `17373` üzerinde WebBrain Cloud, `17374` üzerinde MCP, `17375` üzerinde LM Studio eklentisi. Onu harness'e yöneltin ve diğer ikisi siz geri alana kadar sessiz kalır. Ve bir Compass aboneliği bir cihaz kimliğine bağlıdır, dolayısıyla eklentiyi yeniden kurun ya da makine değiştirin, ücretli bir planı yeniden bağlıyor olursunuz.

## On dakikada deneyin

```
npx @deepseek-ai/dsh web                                # 1. the harness
dsh plugin --profile web add @webbrain/dsh-local@0.1.0  # 2. the browser bridge
npx -y @webbrain/mcp-server@0.1.2 pairing-key           # 3. the pairing key
# 4. Companion panel → Serve WebBrain Compass → compass
# 5. Settings → Bridge → DeepSeek Harness → paste → Save & test
```

Ardından harness'ten her iki yarıya da ihtiyaç duyan bir şey isteyin: "depomdaki açık issue'ları oku, dışa aktarma düğmesiyle ilgili olanı yeniden üret ve başarısız olan bir test yaz." Harness Compass ile planlar ve kodlar, WebBrain sayfayı aynı planla okur ve hiçbir yarısı bunu yapmak için ikinci bir fatura ödemez.

Tam kurulum, model seçenekleri, koruma önlemleri ve bir sorun giderme tablosu rehberde: [DeepSeek Harness ile WebBrain](/docs/deepseek-harness/).

Etiketler: #WebBrain #Compass #DeepSeekHarness #CodingAgent #MCP #BrowserAgent #OpenSource
