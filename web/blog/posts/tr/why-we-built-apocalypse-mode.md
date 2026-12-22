---
title: >
  Dünyanın çevrimdışı erişime ihtiyacı var. Apocalypse Mode'u bu yüzden inşa ettik.
slug: why-we-built-apocalypse-mode
sortOrder: -200
date: 2026-08-17
readTime: 6 min read
description: >
  Afetler, savaşlar, altyapı arızaları ve beklenmedik durumlar interneti elimizden alabilir. WebBrain'in Apocalypse Mode'u yerel AI'ı, Wikipedia'yı ve pratik referansları tarayıcıda hazır tutar.
excerpt: >
  İnternet kalıcı gibi hissedilir, ta ki olmayana kadar. Apocalypse Mode, bağlantı kaybolmadan önce kendi kendine yeten yerel bir çekirdek—WebGPU metin ve görü modelleri, çevrimdışı Wikipedia ve pratik belgelerden oluşan bir Emergency Box—hazırlar.
titleTag: >
  Çevrimdışı Erişim İçin Apocalypse Mode'u Neden İnşa Ettik - WebBrain Blogu
ogTitle: >
  Dünyanın çevrimdışı erişime ihtiyacı var. Apocalypse Mode'u bu yüzden inşa ettik.
ogDescription: >
  Afetler, savaşlar, altyapı arızaları ya da beklenmedik durumlar ağı alıp götürmeden önce yerel AI, çevrimdışı Wikipedia ve pratik referansları hazır hale getirin.
twitterTitle: >
  WebBrain Neden Apocalypse Mode'u İnşa Etti
twitterDescription: >
  Yerel WebGPU çıkarımı, çevrimdışı Wikipedia ve bir Emergency Box—ağ sorun olmaya başlamadan önce indirilir.
keywords:
  - Apocalypse Mode
  - offline access
  - offline AI
  - WebGPU
  - disaster preparedness
  - Wikipedia offline
  - local LLM
  - Emergency Box
  - WebBrain
tags:
  - Apocalypse Mode
  - offline AI
  - WebGPU
  - Wikipedia offline
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **İnternet kalıcı gibi hissedilir, ta ki olmayana kadar.** Bir afet elektriği ve fiberi keser. Bir savaş bir bölgeyi tecrit eder. Bir hükümet erişimi engeller. Bir fırtına bir veri merkezini su basar. Bir kablo kopar, bir sağlayıcı çöker ya da sıradan bir aile yalnızca güvendiği bağlantıyı kaybeder. Beklenmedik durum randevu vermez—ve faydalı bilgi sinyalle birlikte kaybolmamalıdır.
---

## Ağ güçlüdür, garantili değil

Modern yazılım, ağın her zaman yanıt vereceğini sessizce varsayar. Belgelerimiz bulutlarda yaşar. Arama kutularımız uzaktır. AI asistanlarımız her soruyu bir veri merkezine gönderir. Basit referans materyali bile çoğu zaman sunucularına ulaşılamayınca boş bir kabuğa dönüşen bir uygulamanın içine sarılır.

Çoğu gün bu tasarım pratiktir. En kötü günlerde ise tek bir arıza noktasıdır.

Afetler ve savaşlar en keskin örneklerdir, ama tek örnekler değildir. Bağlantı seyahat sırasında, kırsal bölgelerde, altyapı hasarından sonra, sansür altında ya da bir hane güvenilir bir bağlantıyı karşılayamadığı için kaybolabilir. Bazen arıza dakikalar sürer. Bazen çok daha uzun sürer. Nedeni ne olursa olsun, temel bilgiye ve akıl yürütme araçlarına erişim tamamen aktif bir hesaba, sağlıklı bir rotaya ve başkasının bilgisayarına bağlı kalmamalıdır.

İşte bu yüzden **Apocalypse Mode**'u yarattık.

## Küçük, kendi kendine yeten bir çekirdek

Apocalypse Mode, buna ihtiyacınız olmadan önce WebBrain içinde çalışan yerel bir çekirdek hazırlar:

- Yerel sohbet ve akıl yürütme için **2,6 milyar parametreli bir metin modeli**.
- Cihazda ekran görüntülerini anlayabilen kompakt bir **görü modeli**.
- Web olmadan tam makaleler açabilen aranabilir bir **Wikipedia arşivi**.
- OpenStax ders kitapları, acil sağlık referansları, saha el kitapları ve diğer pratik PDF'ler için bir **Emergency Box**.

Desteklenen Chromium sistemlerinde iki model **WebGPU** üzerinden çalışır. Tarayıcı bilgisayarda zaten bulunan GPU'yu kullanır; kurulacak ayrı bir çıkarım sunucusu yoktur ve yerel çalıştırma için uzak bir model uç noktası gerekmez. Ekran görüntüleri cihazda kalabilir. Wikipedia ve indirilen belgeler tarayıcı yönetimli depolamadan okunur.

Bu kaynaklar indirildikten sonra çekirdek, tarayıcı profilinde kendi kendine yeter. Yerel çıkarım, arşiv araması, makale okuma ve kurulu PDF'ler bir internet bağlantısına ihtiyaç duymaz.

Hazırlık adımı buna ihtiyaç duyar. Modeller, arşivler ve kitaplar, onlara giden yol gittikten sonra ulaşamaz. Modun amacı budur: ağ henüz sıradanken faydalı baytları sizin kontrol ettiğiniz donanıma taşımak.

## WebGPU, bir tarayıcının neler saklayabileceğini nasıl değiştirir

Yalnızca çevrimdışı bilgi bile değerlidir, ama bir dosya yığını hâlâ baskı altındaki kişiden tam olarak nereye bakacağını ve bulduğunu nasıl yorumlayacağını bilmesini ister.

Yerel çıkarım başka bir katman ekler. Metin modeli, elinde zaten bulunan bilgiden yanıt verebilir ve kurulu Wikipedia arşivinden kompakt, kaynaklı pasajlar getirebilir. Görü modeli bir ekran görüntüsünü yerel olarak inceleyebilir. Birlikte, her soruyu bir ağ isteğine dönüştürmeden mütevazı ama faydalı bir akıl yürütme yüzeyi sağlarlar.

Bilinçli olarak tüketici donanımı için yeterince küçük modelleri seçtik. Bunlar uç düzeyde veri merkezi sistemleri değildir ve biz de onları öyle sunmayız. İşleri dayanıklılıktır: alternatif hiç model olmamasıyken mevcut, gizli ve kullanılabilir olmak.

WebGPU, bu yeteneği tarayıcı üzerinden sunmamızı sağlayan şeydir. Kurulumu erişilebilir tutar—WebBrain'i açın, modu etkinleştirin, indirmelerin bitmesine izin verin—çıkarım için cihaz içi hızlandırmayı kullanırken. Bulut token'ı yok. API bakiyesi yok. Gidiş-dönüş yok.

## Bilgi yalnızca saklanmamalı, okunabilir olmalı

"İndirilmiş", "hazır" demek değildir. Kimsenin açmadığı bir yedek, bir umuttur, plan değil.

Apocalypse Mode, çevrimdışı bir Wikipedia okuyucusu içerir çünkü bir arşiv, ancak bir kişi onu arayabilir ve bir makale açabilirse faydalıdır. Temel kurulum daha küçük, yalnızca metin içeren bir Simple English sürümüyle başlar. Daha fazla alanı olanlar başka bir dil, daha dolu bir sürüm ya da görselli bir arşiv ekleyebilir. WebBrain geçerli arşiv üst verisini kontrol eder ve eski çalışan kopyayı kaldırmadan önce bir yedeği doğrular.

Emergency Box aynı ilkeyi belgelere uygular. Eğitim, sağlık ve saha referanslarından seçilmiş bir rafı düzenler; PDF'leri yerel depolamaya indirir; ve onlara çevrimdışı bir okuyucu verir. İndirmeler durdurulabilir ve yeniden başlatılabilir. Depolama daha önemli hale geldiğinde kaynaklar kaldırılabilir.

Hiçbir koleksiyon her acil durumu önceden öngöremez ve bir belge, bir doktorun, eğitimli bir ilk yardımcının ya da yerel otoritenin yerine geçmez. Tıbbi rehberlik de zamanla eskir. Emergency Box bunu açıkça söyler, çünkü dayanıklılık fantezi değil, dürüst sınırlar gerektirir.

## Çevrimdışı, yenilmez demek değildir

Apocalypse Mode, kurulumdan sonra canlı ağı çekirdek yoldan çıkarır. Fiziksel dünyadaki her bağımlılığı çıkaramaz.

Cihazın hâlâ elektriğe ihtiyacı var. Tarayıcı profilinin ve onun deposunun dayanması gerekiyor. Eklenti verilerini temizlemek kiti silebilir. Donanım arızalanabilir. Canlı haberler, güncel uyarılar, barındırılan sağlayıcılar ve hiç indirmediğiniz web siteleri hâlâ bağlantı gerektirir. Firefox çevrimdışı kütüphaneyi ve Emergency Box'ı sağlar, ancak Chromium'un WebGPU model yığınını sunmaz.

Bunlar vazgeçmek için değil, pratik yapmak için nedenlerdir. Ağı ayırıp yerel sohbeti açın. Wikipedia'da arayın. Kurulu bir PDF okuyun. Tarayıcı geçişleri ve depolama temizliğinden sonra kiti yeniden kontrol edin. Lisans ve koşullar izin verdiğinde kaynak dosyaların harici kopyalarını tutun. WebBrain'i; enerji, iletişim, malzeme ve insan uzmanlığını içeren daha büyük bir hazırlık planında bir katman olarak ele alın.

## Yapabilirken indirin

Yazılım normalde sizi indirmeye çağırır çünkü bir lansman heyecanlıdır. Apocalypse Mode daha ciddi bir neden ister: **yarınki kullanılabilirlik, bugünkü hazırlığa bağlıdır**.

WebBrain'i kurun. Apocalypse Mode'u açın. Metin modelinin, görü modelinin ve Wikipedia arşivinin Ready durumuna ulaşmasına izin verin. Diliniz, bölgeniz, aileniz ve işiniz için mantıklı gelen kitapları ve saha referanslarını seçin. Sonra onları çevrimdışı test edin.

Dünya; afetlere, savaşlara, altyapı arızalarına, sansüre ve beklenmedik durumlara dayanacak bir erişime ihtiyaç duyar. Bir sunucuya ulaşılamadığında bile faydalı kalabilecek araçlara ihtiyaç duyar. Bu bizim ilk pratik yanıtımız: WebGPU üzerinden yerel çıkarım, açık formatlarda yerel bilgi ve ikisini yakın tutmak için tasarlanmış bir tarayıcı deneyimi.

[Apocalypse Mode'un eksiksiz kurulum rehberini okuyun](/docs/apocalypse-mode/), ardından [yapabilirken WebBrain'i indirin](/#download).

WebBrain'i tarayıcınızda tutun. Hazır tutun.

Tags: #WebBrain #ApocalypseMode #OfflineAI #WebGPU #OfflineAccess #LocalAI #Wikipedia #Preparedness
