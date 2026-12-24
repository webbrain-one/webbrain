---
title: >
  WebBrain for Websites: WordPress eklentisi yayınlandı
slug: webbrain-wordpress-plugin
sortOrder: -570
date: 2026-12-23
readTime: 3 min read
description: >
  WebBrain for Websites, yapay zeka asistanını WordPress sitenize getiriyor. Ziyaretçi onay kontrolleri dahil olmak üzere sürümü ve kurulum talimatlarını inceleyin.
excerpt: >
  WordPress siteniz için yapay zeka asistanı çıktı. Güncellenmiş eklenti ZIP dosyasını nasıl kuracağınızı ve isteğe bağlı ziyaretçi onay kapısını nasıl yapılandıracağınızı görün.
titleTag: >
  WebBrain for Websites: WordPress eklentisi yayınlandı - WebBrain Blogu
ogTitle: >
  WebBrain for Websites: WordPress eklentisi yayınlandı
ogDescription: >
  WebBrain for Websites, WordPress sitenize bir yapay zeka asistanı ekler. Sürümü ve kurulum talimatlarını inceleyin.
twitterTitle: >
  WebBrain for Websites: WordPress eklentisi yayınlandı
twitterDescription: >
  WordPress siteniz için yapay zeka asistanı çıktı. Güncellenmiş eklenti kurulum talimatlarını inceleyin.
keywords:
  - WebBrain for Websites
  - WordPress plugin
  - AI assistant
  - embed.js
  - visitor consent
  - WordPress
tags:
  - release
  - wordpress
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Kendi web sitenizde çalışan yapay zeka asistanı WebBrain for Websites, artık bir WordPress eklentisi olarak kullanılabilir.** Orijinal eklenti 23 Aralık'ta yayınlandı. WordPress.org listelemesi inceleme aşamasındayken aşağıdaki güncellenmiş manuel kurulum talimatlarına göz atın.
---

İlk olarak bunun ne olduğuna dair bir açıklama. Bu, tarayıcı uzantısı **değildir**. WebBrain for Websites, *sizin* sitenize bir yapay zeka asistanı koyan üründür: ziyaretçileriniz ona sayfalarınız hakkında sorular sorar ve o da içeriğinizden yanıtlar verir. WordPress eklentisi, bunu bir WordPress sitesine eklemenin en kolay yoludur.

## Güncellenmiş eklentiyi kurun (ZIP dosyası)

Eklenti listelemesi 23 Aralık'ta WordPress.org dizinine gönderildi. İnceleme sürerken yayınlandığında güncellenmiş ZIP dosyasını kullanın. Düzeltilmiş ziyaretçi onay kapısı için orijinal 1.0.0 paketini kurmak yerine **1.0.1 veya üzerini** bekleyin:

1. [Sürümler sayfasında](https://github.com/webbrain-one/webbrain/releases) WordPress'e özel sürümü bulun. Kullanıma sunulduğunda `webbrain-ai-assistant-for-websites-1.0.1.zip` (veya daha yeni bir WordPress eklentisi sürümünü) indirin ve o sürümün `SHA256SUMS` dosyasıyla doğrulayın. Düzeltilmiş sürüm henüz listelenmemişse yayınlanmasını bekleyin.
2. WordPress yöneticinizde **Plugins → Add New Plugin → Upload Plugin** bölümüne gidin, ZIP dosyasını yükleyin ve etkinleştirin.
3. **Settings → WebBrain** bölümünü açın, [sites.webbrain.one](https://sites.webbrain.one/dashboard) adresinde sitenizi oluşturun, Site ID'nizi yapıştırın, barındırılan işleme bildirimini inceleyin, onay kutusunu işaretleyin ve etkinleştirin.

İlk kurulum için önerilen başlangıç noktası **Ask only** modudur — asistan hiçbir işlem yapmadan sayfalarınız hakkındaki soruları yanıtlar.

## Eklenti ne yapar

- **Yalnızca açık onay (opt-in) ile.** Siz eklentiyi yapılandırıp yönetici panelinde onay verene kadar hiçbir harici istek gönderilmez. Siz aksini söyleyene kadar siteniz sessiz kalır.
- **Resmi yükleyici.** `https://sites.webbrain.one/embed.js` betiğini WordPress betik API'leri (`data-site-id`, `defer`) üzerinden yükler — bilginiz dışında araya sıkıştırılmış üçüncü taraf betik etiketi yoktur.
- **Sayfa hedefleme.** Asistanı tüm herkese açık sayfalarda, yalnızca yazılarda veya seçili sayfalarda gösterin. Varsayılan olarak `wp-admin`, giriş, önizlemeler, özel ve parola korumalı içerikler ile WooCommerce ödeme ve hesap sayfalarını atlar.
- **Ask Button ve kısa kod.** İsteğe bağlı bir **WebBrain Ask Button** Gutenberg bloğu ve `[webbrain_ask]` kısa kodu asistanı tam istediğiniz yere yerleştirmenizi sağlar. İkisi de sayfa yüklenirken yapay zeka isteği göndermez.
- **Onay kapısı.** İsteğe bağlı ziyaretçi onay kapısı 1.0.1 veya üzeri sürümlerde etkinleştirildiğinde, yerel kapı gömülü kodu yüklemeden önce opt-in modunda açık bir ziyaretçi seçimi veya olumlu WordPress Consent API onayı bekler. Varsayılan izin, onay değildir. Güncelledikten sonra sayfa ve betik önbelleklerini temizleyin; onayın geri çekilmesi bir sonraki sayfa yüklemesinde asistanı durdurur.
- **Multisite uyumlu.** WordPress Multisite için site bazlı ayar yalıtımı ve kaldırma sırasında eklenti ayarlarının temiz biçimde silinmesi.

## Dürüst uyarılar

- WordPress.org listelemesi 23 Aralık'ta gönderildi ve onay süreci GitHub sürümünden ayrıdır. Güncellenmiş ZIP dosyasını yalnızca kullanıma sunulduğunda kullanın (yukarıdaki adımlar).
- Asistan **barındırılan işleme (hosted processing)** kullanır: ziyaretçilerinizin soruları WebBrain hizmeti tarafından işlenir. Kurulumun herhangi bir şeyi etkinleştirmeden önce bir bildirimi incelemenizi ve açık onay vermenizi istemesinin tam nedeni budur.
- Sürüm 1.0.0 ilk sürümdü; 1.0.1 düzeltilmiş isteğe bağlı ziyaretçi onay kapısını içerir. 1.0.0 kurduysanız, yeni ZIP kullanıma sunulduğunda güncelleyin. Bir şey bozulursa lütfen [bir sorun bildirin](https://github.com/webbrain-one/webbrain/issues).

## Bağlantılar

- Kaynak: [integrations/wordpress-plugin](https://github.com/webbrain-one/webbrain/tree/main/integrations/wordpress-plugin)
- Dokümantasyon: [webbrain.one/docs/websites](https://www.webbrain.one/docs/websites/)
- [Gizlilik Politikası](https://www.webbrain.one/privacy) · [Hizmet Şartları](https://www.webbrain.one/terms)

## Sonuç

WebBrain for Websites, yönetici opt-in onayı, isteğe bağlı ziyaretçi onay kapısı ve Multisite ayar yalıtımıyla yapay zeka asistanını WordPress sitelerine getiriyor. Kurulum veya güncelleme öncesinde düzeltilmiş WordPress ZIP dosyası (1.0.1 veya üzeri) için sürümler sayfasını kontrol edin.