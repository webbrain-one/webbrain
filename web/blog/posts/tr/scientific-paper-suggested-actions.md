---
title: >
  WebBrain artık makaleleri sizinle okuyor: arXiv, PubMed ve PDF'ler için önerilen işlemler
slug: scientific-paper-suggested-actions
sortOrder: -300
date: 2026-12-14
readTime: 6 min read
description: >
  Bir arXiv ön baskısı, PubMed özeti veya makale PDF'i açın; WebBrain'in yan paneli artık tek tıkla işlemler sunuyor: makaleyi özetle, yazarları h-index ve sosyal profilleriyle araştır, makalenin geri çekilip çekilmediğini kontrol et, BibTeX'i al, ilgili çalışmaları bul ve kodu tespit et. Açık PDF'lerde de çalışıyor.
excerpt: >
  WebBrain'in önerilen işlem baloncukları artık arXiv, PubMed, bioRxiv, Semantic Scholar, OpenReview ve büyük yayıncılardaki araştırma makalelerini tanıyor. Tek tık makaleyi özetler, her yazarın h-index'ine ve LinkedIn ya da X profiline iner, geri çekme ve düzeltmeleri kontrol eder, BibTeX'i çeker, atıf yapan çalışmaları bulur veya kodu tespit eder; makale ham bir PDF olarak açıkken bile.
titleTag: >
  WebBrain artık makaleleri sizinle okuyor: arXiv, PubMed ve PDF'ler için önerilen işlemler - WebBrain Blogu
ogTitle: >
  WebBrain makaleleri okuyor: arXiv, PubMed ve PDF için önerilen işlemler
ogDescription: >
  Tek tıkla makale özetleri, yazar h-index'i ve sosyal araştırma, geri çekme ve bildirim kontrolleri, BibTeX, ilgili çalışmalar ve kod bağlantıları; makale sayfalarında ve açık PDF'lerde, Chrome ve Firefox'ta.
twitterTitle: >
  WebBrain artık makaleleri sizinle okuyor
twitterDescription: >
  Bir arXiv sayfası veya makale PDF'i açın; tek tıkla özetler, yazar h-index'i ve sosyal profiller, geri çekme kontrolü, BibTeX, ilgili çalışmalar ve kod bağlantıları alın. Chrome ve Firefox.
keywords:
  - WebBrain
  - arXiv
  - PubMed
  - bioRxiv
  - Semantic Scholar
  - OpenAlex
  - Crossref
  - Google Scholar
  - ORCID
  - h-index
  - BibTeX
  - retraction
  - research paper
  - PDF
  - suggested actions
  - browser agent
  - Chrome extension
tags:
  - arXiv
  - Semantic Scholar
  - Google Scholar
  - PubMed
  - OpenAlex
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **PubMed aynı makale için iki geri çekme bildirimi listeliyor.** Hangisi tüm çalışmayı geri çekti? Kaydetmeden veya atıf vermeden önce WebBrain'de bunu nasıl kontrol edeceğiniz burada.
html: true
intro: |
  <figure class="intro-video">
    <video controls playsinline preload="none" width="1440" height="1080"
           aria-label="WebBrain'de PubMed üzerinde bir makalenin geri çekme durumunu kontrol edin" aria-describedby="demo-caption"
           poster="/assets/pubmed-retraction.jpg">
      <source type="video/mp4" src="/assets/pubmed-retraction.mp4">
      <a href="/assets/pubmed-retraction.mp4">30 saniyelik PubMed demosunu izleyin</a>
    </video>
    <figcaption id="demo-caption">30 saniye · İngilizce altyazılar · <a href="https://pubmed.ncbi.nlm.nih.gov/9500320/">Makaleyi PubMed'de açın</a></figcaption>
  </figure>

  Bir arXiv ön baskısı, PubMed kaydı veya makale PDF'i açın. WebBrain'in yan panelinde **Düzeltme ve geri çekmeleri kontrol et** seçeneğini seçerek geri çekmeleri, düzeltmeleri ve endişe bildirimlerini arayın. Yanıttaki bağlantıları izleyerek bildirimleri kendiniz okuyun.

  Ayrıca yazarların ORCID kimliklerini ve h-index'lerini arayabilir, bir BibTeX atıfı dışa aktarabilir, makaleyi özetleyebilir, ilgili çalışmalar bulabilir ya da kod ve veri setlerini arayabilirsiniz.
---

## /paper ve /lit ile kaynakları kontrol edin

[Attention Is All You Need](https://arxiv.org/pdf/1706.03762v7) makalesini açıp `/paper --verify Tablo 2, ConvS2S Ensemble [9], EN-DE` yazın. Makalede 26,36 BLEU olarak verilen sonuç, atıf yapılan kaynağın [ikinci sürümüyle](https://arxiv.org/pdf/1705.03122v2#page=7) eşleşiyor. [Üçüncü sürümde](https://arxiv.org/pdf/1705.03122v3#page=7) ise sonuç 26,43. Farkı hata olarak yorumlamadan önce kaynakçada belirtilen sürümü kontrol edin.

Bir iddiayı seçip **Diğer → Bu iddiayı doğrula** seçeneğini de kullanabilirsiniz. Bu işlem seçtiğiniz metni kullandığınız modele gönderir. Model sayfayı okuyabilir ve herkese açık kaynaklara bakabilir. Yanıttaki bağlantıları açıp modelin metnin ne kadarına erişebildiğini kontrol edin.

Eleştirel bir değerlendirme için `/paper --review`, yayımlanmış kodu makaleyle karşılaştırmak için `/paper --audit` yazın. WebBrain bu inceleme sırasında kodu çalıştırmaz. Daha geniş bir tarama için `/lit makine çevirisinde dikkat mekanizmaları` veya `/lit --author Ashish Vaswani` komutlarını deneyin. Tüm seçenekleri `/paper --help` ve `/lit --help` ile görebilirsiniz.

## Makale sayılan şey

Tespit URL biçiminde, dolayısıyla hiçbir şey kazınmadan önce çalışıyor:

- **arXiv**: `/abs/`, `/pdf/` (`.pdf` sonekiyle veya olmadan, sürümlü id'ler dahil) ve `/html/` altındaki HTML gösterimleri.
- **Ön baskılar ve indeksler**: bioRxiv ve medRxiv, PubMed hem kanonik `pubmed.ncbi.nlm.nih.gov/<pmid>/` biçiminde hem eski `/pubmed/<pmid>` yolunda, Europe PMC, Semantic Scholar makale sayfaları, `doi.org` üzerinden çözülen DOI'lar.
- **Yayıncılar**: Nature, Science, ScienceDirect, Springer, PLOS, MDPI, Frontiers, ACM Digital Library, IEEE Xplore, OpenReview, ResearchGate, Cell, The Lancet, NEJM, BMJ, Oxford ve Cambridge University Press, Hindawi, Copernicus, SAGE, Taylor & Francis, Wiley, Academia.edu, eLife, ACS, PNAS, Karger, SPIE, BioMed Central, SciELO, APA PsycNet ve Lens. Ayrıca ClinicalTrials.gov çalışma kayıtları ve Connected Papers grafikleri.
- **Kişiler**: Google Scholar profilleri (`citations?user=…`), ORCID kayıtları, Semantic Scholar yazar sayfaları, ResearchGate profilleri.

Benzer görünen hostlar (`arxiv.org.evil.test`) ve makale olmayan yollar (bir arXiv `/list/` indeksi, ham bir yayıncı kökü) bilinçli olarak reddedilir ve her makale işlemi, modülün Chrome ve Firefox kopyalarına birebir aynı şekilde çalışan regresyon testleriyle doğrulanır.

## Bir makale sayfasındaki altı işlem

| Baloncuk | Ne yapar |
| --- | --- |
| **Makaleyi özetle** | Sayfayı veya PDF'i okur ve araştırma sorusunu, yöntemi, somut rakamlarla öne çıkan sonuçları ve yazarların belirttiği kısıtları döndürür; bir geri çekme veya editoryal bildirim varsa onunla başlar. arXiv'de prompt PDF'i ve export-API uç noktalarını zaten bildiği için başıboş dolaşmayı atlar. |
| **Yazarları araştır** | En çok istediğimiz işlem. Yazar listesini çıkarır, ardından her yazar için h-index, toplam atıf, ORCID ve kurum bilgilerini önce herkese açık [OpenAlex yazar API'sinden](https://api.openalex.org/authors), sonra [Semantic Scholar](https://api.semanticscholar.org/graph/v1/author/search)'dan çeker ve her yazarın herkese açık sosyal ve profil sayfalarını arayarak Google Scholar, **X/Twitter**, LinkedIn, kişisel site ve ORCID bağlantılarını sıralayabilir. İki farklı araştırmacıya ait olabilecek bir isim, olgu olarak sunulmak yerine olası eşleşme olarak etiketlenir. |
| **Düzeltme ve geri çekmeleri kontrol et** | Asta/Scite'ın geri çekme rozetleri örnek alınarak: makaleyi OpenAlex'te çözer (`is_retracted`, `pull_notice_works`) ve Crossref'in `updates`/`update-type` bildirimleriyle çapraz kontrol eder; ardından geri çekmeleri, düzeltmeleri, errata ve endişe bildirimlerini bağlantılarıyla raporlar. Bir kaynakta kayıt yoksa tahmin etmek yerine bunu söyler. |
| **Atıf ve BibTeX al** | arXiv'de resmi BibTeX'i `arxiv.org/bibtex/<id>` adresinden çeker. Bir DOI yönlendirmesinde `doi.org` içerik pazarlığını kullanır. Diğer yerlerde girdiyi görünen metaverilerden kurar ve çekildiğini değil türetildiğini belirtir. |
| **İlgili ve atıf yapan makaleleri bul** | Semantic Scholar'ın atıf ve kaynak uç noktaları; bağlantılarla gruplanmış ve her çalışmanın nasıl ilişkili olduğuna dair tek satırla. |
| **Kod ve veri kümelerini bul** | Önce sayfa üstü bağlantılar: GitHub, Papers with Code, Hugging Face, ek arşivler; sonra arXiv id'siyle Papers with Code API'si. Her bağlantı raporlanmadan önce makaleye karşı kontrol edilir. |

Araştırmacı profil sayfaları **Bu araştırmacıyı özetle** alır: göründüğü haliyle kurum, alanlar, h-index ve toplam atıflar, en çok atıf alan makaleler ve aynı OpenAlex/Scholar/X/LinkedIn profil bağlantıları. Bir Google Scholar arama sayfası **Bu arama sonuçlarını sırala** alır; ön baskı ve dergi kopyalarını birleştirir ve önce ne okunacağını önerir.

## Neden önce OpenAlex, sadece Semantic Scholar değil

Yazar işleminin ilk sürümü tamamen Semantic Scholar'a yaslanıyordu. Bir arXiv PDF'inde gerçek bir izi hikâyeyi anlattı: agent aynı anda dört yazar araması ateşledi, ikisi paylaşılan kimliksiz havuzdan **HTTP 429** döndü, agent bozuk bir OpenAlex çağrısı uydurdu, **400** aldı, onu tekrarladı ve çalışmanın loop guard'ı Google veya sosyal profillere ulaşmadan onu durdurdu. Bu yüzden metrikler artık önce OpenAlex'ten geliyor; güvenilir ve Semantic Scholar'ın 429 verdiği yerde h-index, atıf, ORCID ve kurum döndürüyor. Semantic Scholar ikincil kaynak olarak korunuyor ve açık bir kural var: 429'da OpenAlex'in verdiklerini al ve devam et, aynı başarısız uç noktayı asla yeniden deneme. Aynı dürüstlük kuralı geri çekme kontrolüne de şekil veriyor: bir makale tek bir kaynaktan asla temiz ilan edilmez.

## PDF'ler zor kısım

Bir PDF sekmesi, tarayıcı eklentisi için olabilecek en kötü hedef. Chrome artık PDF'leri WebBrain'in kendi görüntüleyici sayfasında açıyor ve Firefox onları content script'lerin erişemediği ayrıcalıklı bir pdf.js belgesinde gösteriyor. Her iki durumda da olağan sayfa yoklaması hiçbir şey döndürmez, dolayısıyla saf bir uygulama önerileri tam da en çok istediğiniz anda göstermez.

İki şey bunu çözer. Yan panel, URL'nin kendisi bir belgeyi tanımladığında sekmenin URL'sine ve başlığına geri düşer: bir `.pdf`, bir arXiv `/pdf/` yolu veya gerçek URL'yi sarmalayan ve sarmalanan bağlantıda `.pdf` olmasa bile çalışan WebBrain görüntüleyici sayfası; böylece ham bir PDF sekmesinde makale işlemleri belirir. Ve promptlar agent'ın mevcut yönlendirmesine yaslanır: bir PDF sekmesinde `read_page`, `read_pdf`'e devreder; o da binary'yi çeker ve metni `fromPage`/`toPage` ile sayfalandırarak sayfa sayfa çıkarır. Çıkarılabilir metni olmayan taranmış bir PDF, dosya adından sessizce özetlenmek yerine taranmış olarak raporlanır. Diğer açık PDF'ler; bir fatura, bir kılavuz, bir sözleşme; düz bir **Bu PDF'i özetle** işlemi alır.

## Varsayılan olarak salt okunur

Her makale işlemi Ask modunda çalışır. Hiçbir şey giriş yapmaz, takip etmez, mesaj atmaz veya değişiklik yapmaz; promptlar bunu açıkça söyler, çünkü "yazarları araştır", LinkedIn'de beş profesöre özel mesaj atan bir agent'tan tek kötü talimat uzaklıkta. Çalışmanın okuduğu her şey; sayfa, PDF baytları, API yanıtları; güvenilmez içerik olarak sarılır, böylece özeti emir kipi bir metin sızdıran bir makale agent'ı yönlendiremez. Ve promptlar tam araç çağrılarını adlandırdığı (OpenAlex ve Semantic Scholar uç noktaları, arXiv BibTeX yolu) için küçük bir yerel model tüm akışı sınır modeli planı olmadan yürütebilir.

## Kullanılabilirlik

İlk makale işlemleri Chrome ve Firefox için WebBrain 50.9.0 ile yayınlandı. **Düzeltme ve geri çekmeleri kontrol et** 50.10.0 veya sonrası gerektiriyor. #335'in bilimsel kısmı aşamalarla geldi: tespit ve ilk makale işlemleri [PR #728](https://github.com/esokullu/webbrain/pull/728)'de, sosyal ve X bağlantılarıyla OpenAlex-önce yazar araması [PR #730](https://github.com/esokullu/webbrain/pull/730)'da ve daha geniş yayıncı kapsamıyla geri çekme ve durum kontrolü [PR #731](https://github.com/esokullu/webbrain/pull/731)'de. #335'in Stripe kısmı ayrıca ele alınıyor.

Eğer tarayıcıda makale okuyorsanız, baloncuk sırası artık sonunda odayı okumuş gibi hissettirmeli.
