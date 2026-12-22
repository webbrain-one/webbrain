---
title: >
  WebBrain ile ders çalışın: dersler, Wikipedia, LMS panelleri ve ders videoları için önerilen işlemler
slug: student-suggested-actions
sortOrder: -302
date: 2026-12-14
readTime: 4 min read
description: >
  Bir Khan Academy dersini, bir Wikipedia makalesini, bir Coursera ya da MIT OCW sayfasını veya Canvas/Classroom panelinizi açın; WebBrain'in yan paneli artık tek tıkla çalışma işlemleri sunuyor: basitçe açıkla, bilgi kartı oluştur, kendine quiz yap, teslim işlerini ve notlarını özetle, bir çalışma planı kur veya bir ders videosunu bilgi kartına dönüştür.
excerpt: >
  WebBrain'in önerilen işlem baloncukları artık öğrenci dikeyini kapsıyor. Derslerde ve Wikipedia makalelerinde Basitçe açıkla, Bilgi kartı oluştur ve Bana quiz yap alıyorsunuz; Google Classroom, Canvas, Schoology, D2L ve Blackboard'da Teslim işleri ve notları özetle ile Çalışma planı oluştur; bir ders videosu da Bu dersten bilgi kartları alıyor — hepsi salt okunur.
titleTag: >
  WebBrain ile ders çalışın: dersler, Wikipedia, LMS panelleri ve ders videoları için önerilen işlemler - WebBrain Blogu
ogTitle: >
  Öğrenciler için WebBrain: açıklama, bilgi kartları, quizler ve çalışma planları
ogDescription: >
  Tek tıkla basit açıklama, bilgi kartları, kendi kendine quiz, LMS son tarih ve not özetleri, çalışma planları ve ders videosu bilgi kartları — Chrome ve Firefox'ta.
twitterTitle: >
  WebBrain artık ders çalışmanıza yardım ediyor
twitterDescription: >
  Khan, Wikipedia, Coursera, MIT OCW, Google Classroom, Canvas, D2L ve ders videoları artık tek tıkla açıklama, bilgi kartı, quiz ve çalışma planı işlemleri alıyor. Chrome ve Firefox.
keywords:
  - WebBrain
  - students
  - Khan Academy
  - Wikipedia
  - Coursera
  - edX
  - MIT OpenCourseWare
  - Google Classroom
  - Canvas
  - flashcards
  - study plan
  - browser agent
  - Chrome extension
tags:
  - Khan Academy
  - Wikipedia
  - Google Classroom
  - Canvas
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335) üçüncü dilimi öğrenciler için.** Bir Khan Academy dersi, bir Wikipedia makalesi, bir Coursera veya MIT OpenCourseWare sayfası açın; yan panel **Basitçe açıkla**, **Bilgi kartı oluştur** ve **Bana quiz yap** sunuyor. Google Classroom, Canvas, Schoology, D2L veya Blackboard panelinizi açın ve **Teslim işleri ve notları özetle** ile **Çalışma planı oluştur** alıyorsunuz. Kaydedilmiş bir ders mi izliyorsunuz? **Bu dersten bilgi kartları** video dökümünü desteye çevirir. Hiçbiri cevabınızı yazmaz, ödevi göndermez, sayfayı değiştirmez — her işlem salt okunur.
---

## Aynı desen, öğrenmeye yöneltilmiş

Bilim insanı ve programcı dilimleri gösterdi ki önerilen bir işlem sadece şu: sayfayı URL'sinden tanımak, orada bir insanın en çok ne yapmak isteyeceğini seçmek ve modele tam araçları adlandıran bir istem vermek. Öğrenciler için araçlar neredeyse her zaman kutuda hazır olanlar — ders için `read_page`, bir okuma için `read_pdf`, ders videosu için `read_youtube_transcript` — bu yüzden bu dikey hiç harici API gerektirmiyor. Bu da onu bugüne kadarki en ucuz ve en az riskli dilim yapıyor.

## Dersler ve makaleler

Khan Academy, Coursera, edX, MIT OpenCourseWare, Brilliant ve Udacity ders sayfalarında ve Wikipedia makalelerinde:

- **Basitçe açıkla** fikri düz bir dille, somut bir benzetmeyle yeniden anlatır, sayfanın varsaydığı ön koşullu terimleri tanımlar ve akılda tutulmaya değer iki-üç şeyle bitirir.
- **Bilgi kartı oluştur** 10-15 soru-cevap çifti üretir, temelden zora sıralı, Anki'ye veya kağıda yapıştırmaya hazır.
- **Bana quiz yap** 6-10 hatırlama ve uygulama sorusu yazar ve cevap anahtarını onların **altına** koyar, böylece gözetlemeden önce kendinizi gerçekten test edebilirsiniz.

## LMS paneliniz

Google Classroom, Canvas/Instructure, Schoology, D2L/Brightspace ve Blackboard'da:

- **Teslim işleri ve notları özetle** görünen ödevleri, tarihleri ve notları okur, geciken veya risk altında olanları işaretler.
- **Çalışma planı oluştur** bu son tarihleri gün gün bir programa çevirir, ağır ve düşük notlu işleri öne alır ve kesinleştirmeden önce günde kaç saatiniz olduğunu sorar.

## Ders videoları

Kaydedilmiş bir ders videosu **Bu dersten bilgi kartları** alır; bu işlem video dökümünü `read_youtube_transcript` ile çeker ve aynı soru-cevap destesine dönüştürür — mevcut *Bu videoyu özetle*'nin hemen yanında. Bir videoda döküm yoksa, uydurmak yerine bunu söyler.

## Bilerek salt okunur

Her öğrenci işlemi Ask modunda çalışır ve asla göndermez, tıklamaz, yazmaz, sayfayı değiştirmez — çünkü isteyeceğiniz son şey, quiz'i *sizin yerinize* cevaplayan veya ödevde Submit'e basan bir ajan. O açıklar, alıştırma yaptırır, planlar; öğrenmeyi siz yaparsınız.

## Kullanılabilirlik

Chrome ve Firefox, WebBrain 50.9.0 ve sonrası. Bu, [issue #335](https://github.com/webbrain-one/webbrain/issues/335) numaralı kaydın öğrenci dilimidir; bilim insanı ve programcı dilimleri ondan önce yayınlandı ve hukuk, finans, tıp ile patentler sıradaki olarak aynı desende planlanıyor.
