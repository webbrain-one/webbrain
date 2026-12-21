---
title: >
  WebBrain artık bir Stripe yardımcı pilotu: iptal, kuponlar, fiyatlar ve tahsilat hatırlatmaları
slug: stripe-suggested-actions
sortOrder: -510
date: 2026-12-14
readTime: 5 min read
description: >
  Stripe panelini açın ve WebBrain'in yan paneli artık bulunduğunuz görünüme göre somut, yüksek etkili faturalama işlemleri öneriyor: iptal oranını düşürmek için ayarları optimize edin, iptal eden müşterilerin e-postalarını bulun, ürün veya kupon ekleyin, değişmez bir fiyatı güncelleyin, samimi veya katı bir tonda tahsilat hatırlatma e-postası taslak edin ve gecikmiş faturaları takip edin — taslaklar için salt okunur, değişiklikler için onay şartlı.
excerpt: >
  WebBrain'in önerilen işlemleri artık Stripe'ı kapsıyor. Jenerik e-posta taslakları yerine faturalama için bir yardımcı pilot gibi davranıyor: iptal optimizasyonu, geri kazanım listeleri, ürün ve kupon oluşturma, değişmez fiyat güncellemeleri, ton seçenekli tahsilat hatırlatma e-postaları ve fatura takipleri — mümkün olan yerde salt okunur ve paraya dokunmadan önce her zaman sorarak.
titleTag: >
  WebBrain artık bir Stripe yardımcı pilotu: iptal, kuponlar, fiyatlar ve tahsilat hatırlatmaları - WebBrain Blogu
ogTitle: >
  WebBrain artık bir Stripe yardımcı pilotu
ogDescription: >
  dashboard.stripe.com üzerinde tek tıkla, bağlama duyarlı faturalama işlemleri — iptal optimizasyonu, geri kazanım listeleri, kuponlar, fiyat güncellemeleri, tahsilat hatırlatma e-postaları ve fatura takipleri. Salt okunur veya onay şartlı. Chrome ve Firefox.
twitterTitle: >
  WebBrain artık bir Stripe yardımcı pilotu
twitterDescription: >
  Stripe paneli işlemleri: iptali azaltın, iptal eden müşterileri bulun, ürün ve kupon ekleyin, fiyatları güncelleyin, tahsilat hatırlatma e-postaları taslak edin, faturaların peşine düşün. Onay şartlı. Chrome ve Firefox.
keywords:
  - WebBrain
  - Stripe
  - billing
  - churn
  - dunning
  - smart retries
  - coupon
  - payment link
  - subscriptions
  - invoices
  - browser agent
  - Chrome extension
tags:
  - Stripe
  - billing
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335)'in yeni bir dilimi WebBrain'i Stripe'a taşıyor — ve bu jenerik e-posta taslaklarıyla ilgili değil.** `dashboard.stripe.com` üzerinde yan panel artık tam olarak bulunduğunuz görünüme göre somut, yüksek etkili hamleler öneriyor: **Faturalamayı optimize edip iptali azaltın** (Smart Retries, yenileme ve başarısız kart e-postaları, tahsilat aralıkları, Customer Portal iptal önleme), geri kazanım listesi için **iptal eden müşterilerin e-postalarını bulun** ve **yeni ürün ekleyin**. Bir üründe: **kupon ekleyin**, **bu ürünün fiyatını güncelleyin** (Stripe fiyatları değişmez olduğundan WebBrain eskisini arşivler, yenisini varsayılan yapar) ve **ödeme bağlantısı oluşturun**. Bir müşteri veya abonelikte: samimi-sıcak veya katı-resmi tonda **tahsilat / geri kazanım e-postası taslak edin**, **iptali önlemek için indirim teklif edin** ve **deneme süresini uzatın veya aboneliği duraklatın**. Bir faturada: **gecikmiş bir faturayı takip edin** ve **faturayı iptal edin veya silin**. Okuyan veya taslaklayan her şey salt okunur bir Ask çalışmasıdır; parayı değiştiren her şey Act modunda çalışır ve tam değişikliği gösterir, bir şey oluşturmadan, kaydetmeden, tahsil etmeden veya iade etmeden önce onayınızı bekler.
---

## Taslaklardan yardımcı pilota

issue #335'teki tekrarlanan geri bildirim, bir ödemeler panelinin "jenerik bir e-posta taslağı hazırla"dan fazlasını hak ettiğiydi. Stripe, bir işletmenin iptalle gerçekten savaştığı ve parayı tahsil ettiği yer olduğundan, WebBrain artık bir operasyon yardımcı pilotu gibi davranıyor: mevcut görünümü okuyor ve o görünümün gerektirdiği spesifik, yüksek değerli işlemi öneriyor.

Tespit `dashboard.stripe.com` üzerinde rota biçimlidir — panelin ana sayfası ve faturalama ayarları, `/products/*`, `/customers/*`, `/subscriptions/*` ve `/invoices/*` her biri kendi kartlarını gösterir. Pazarlama sitesi ve benzer görünen hostlar hiçbir şey almaz.

## Ekrana göre neler öneriyor

- **Panel ve faturalama ayarları** — *Faturalamayı optimize edip iptali azaltın* sizi Smart Retries, yaklaşan yenilemeler ve başarısız kartlar için müşteri e-postaları, makul tahsilat/yeniden deneme aralıkları ve Customer Portal iptal önleme ile duraklatma seçenekleri boyunca gezdirir. *İptal eden müşterilerin e-postalarını bulun* yakın zamanda iptal edilen abonelikleri tarar ve bir geri kazanım tablosu üretir (e-posta, plan, tutar, iptal tarihi, risk altındaki gelir). *Yeni ürün ekleyin* ürünü, fiyatını ve bir ödeme bağlantısını oluşturur.
- **Bir ürün** — *Kupon / promosyon kodu ekle* (yüzde veya sabit, tek seferlik / tekrarlayan / süresiz), *Bu ürünün fiyatını güncelle* — eski fiyatı arşivleyip yenisini oluşturarak ve varsayılan yaparak Stripe'ın değişmez fiyatlarını ele alır — ve *Ödeme bağlantısı oluştur*.
- **Bir müşteri veya abonelik** — sizin seçtiğiniz iki tonda *tahsilat / geri kazanım e-postası taslak edin*: tüketici/SaaS için **samimi ve sıcak**, kurumsal için **katı ve resmi**; *İptali önlemek için indirim teklif edin*; ve *Deneme süresini uzatın veya aboneliği duraklatın*.
- **Bir fatura** — tutar, son ödeme tarihi ve barındırılan ödeme bağlantısıyla *gecikmiş bir faturayı takip edin* ve *faturayı iptal edin veya silin*.

## Mümkün olan yerde salt okunur, olmayan yerde onay şartlı

Tarama ve taslak işlemleri (iptal eden e-postaları bulmak, tahsilat veya fatura e-postası taslak etmek) salt okunur Ask çalışmalarıdır: WebBrain paneli `read_page` ile okur ve asla göndermez, iade yapmaz veya tıklamaz. Rehberli değişiklikler (ayarları optimize etmek, ürün veya kupon eklemek, fiyat güncellemek, indirim uygulamak, uzatmak veya duraklatmak, fatura iptal etmek) Act modunda çalışır — ve her biri mevcut değeri, tam değişikliği ve yapmak üzere olduğu tıklamayı söyler, ardından bir şey oluşturulmadan, kaydedilmeden, tahsil edilmeden veya iade edilmeden önce **onayınızı bekler**. Para sizin kararınız olarak kalır.

## Kullanılabilirlik

Chrome ve Firefox, WebBrain 50 ve sonrasında. Bu, [issue #335](https://github.com/webbrain-one/webbrain/issues/335)'in Stripe dilimidir; bilimsel, programcı, öğrenci, hukuk, tıp, finans, patent, iş ilanları, emlak, haber, seyahat ve destek dilimleri ondan önce yayınlandı.
