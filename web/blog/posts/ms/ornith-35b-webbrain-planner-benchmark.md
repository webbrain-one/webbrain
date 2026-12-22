---
title: >
  Ornith-1.0-35B dalam penanda aras perancang beku WebBrain
slug: ornith-35b-webbrain-planner-benchmark
sortOrder: -30
date: 2026-06-26
readTime: 6 min read
description: >
  Kami menjalankan Ornith-1.0-35B melalui penanda aras alat pertama ejen pelayar beku 100 kes WebBrain selepas kad model DeepReinforce mendakwa menang ke atas Qwen3.6-35B dan Gemma4-31B dalam penanda aras pengodean agentik.
excerpt: >
  Ornith-1.0-35B ialah perancang setempat yang kukuh dan sedikit mengatasi Qwen 3.6 35B dalam penjajaran Sonnet semua kes WebBrain. Ia tidak mengatasi Gemma 4 31B QAT dalam harness ejen pelayar ini.
titleTag: >
  Ornith-1.0-35B dalam penanda aras perancang beku WebBrain - Blog WebBrain
ogTitle: >
  Ornith-1.0-35B memasuki penanda aras perancang beku WebBrain
ogDescription: >
  Dakwaan ejen pengodean Ornith mengagumkan. Dalam penanda aras perancang ejen pelayar WebBrain, ia mendarat dekat tier perancang hosted/setempat tetapi tidak menyalip Gemma 4 31B.
twitterTitle: >
  Penanda aras perancang WebBrain Ornith-1.0-35B
twitterDescription: >
  Ornith-1.0-35B lwn Gemma 4 31B dan Qwen 3.6 35B dalam penanda aras alat pertama ejen pelayar beku WebBrain.
keywords:
  - WebBrain
  - Ornith
  - Ornith-1.0-35B
  - DeepReinforce
  - browser agent
  - tool calling
  - planner benchmark
  - Gemma 4
  - Qwen 3.6
tags:
  - Ornith
  - DeepReinforce
  - Gemma 4
  - Qwen 3.6
lede: >
  Kad model **Ornith-1.0-35B** DeepReinforce membuat dakwaan berani untuk model agentik terbuka kelas 35B: pada penanda aras pengodean agentik yang diterbitkan mereka, ia mengatasi baris Qwen 3.6 35B dan Gemma 4 31B yang setanding. Kami menjalankan endpoint setempat `ornith-35b` melalui penanda aras perancang ejen pelayar beku WebBrain untuk melihat sama ada kelebihan itu berpindah kepada kawalan pelayar alat pertama. Jawapannya bercampur: Ornith bagus, tetapi ia tidak mengatasi Gemma 4 31B di sini.
---

## Dakwaan itu

[Ornith-1.0-35B](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B) ialah ahli MoE 35B dalam keluarga Ornith 1.0 DeepReinforce. Kad model itu menyifatkan keluarga tersebut sebagai sumber terbuka, berlesen MIT, dan dilatih pasca-pelatihan untuk pengodean agentik dengan RL. Jadual penanda arasnya membandingkan Ornith-1.0-35B dengan Qwen3.5-35B, Qwen3.6-35B, Gemma4-31B, dan baris Qwen3.5-397B yang lebih besar merentas Terminal-Bench, SWE-bench, NL2Repo, ClawEval, dan SWE Atlas.

Imej penanda aras kad model itu sendiri:

![Keputusan penanda aras Ornith-1.0-35B daripada kad model Hugging Face](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B/resolve/main/assets/ornith%5F35b%5Feval.png)

Itu dakwaan ejen pengodean, bukan dakwaan ejen pelayar. Penanda aras WebBrain lebih sempit: model melihat keadaan pelayar, arahan pengguna, dan skema kawalan pelayar 41 alat, kemudian kami menilai panggilan alat pertama sahaja.

## Apa yang kami jalankan

Pelayan setempat mengiklankan:

```json
{
  "id": "ornith-35b",
  "root": "sakamakismile/Ornith-1.0-35B-NVFP4",
  "max_model_len": 65536
}
```

Kami menggunakan baseline beku WebBrain 23 Mei 2026 yang sama digunakan oleh jadual perancang terbitan: prompt sistem Claude Sonnet 4.6 dan skema 41 alat, hash sistem `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model ornith-35b \
  --tag 2026-06-26-ornith-35b-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Fail hasil:

```text
test/llm/results/2026-06-26-ornith-35b-localhost8000_chrome_ornith-35b_frozen
```

## Keputusan utama

| Metrik | Ornith-1.0-35B NVFP4 |
| --- | ---: |
| Kes selesai | 100/100 |
| Ralat pengangkutan | 0 |
| Panggilan alat dihurai | 88/100 |
| Nama alat skema beku yang sah | 88/100 |
| Padanan tepat ketat panggilan pertama | 21/100 |
| Padanan nama alat ideal | 36/100 |
| Padanan Sonnet, semua kes | 71.0% |
| Padanan Sonnet, apabila Sonnet menggunakan alat | 70.7% |
| Latens median | 2.4s |
| Latens p95 | 4.0s |
| Jumlah masa dinding | 128s pada concurrency 2 |

Ini keputusan yang meyakinkan. Ornith berada dalam tier perancang menyeluruh yang sama seperti MiniMax M3, WebBrain Compass 1.0, Qwen 3.6 35B, dan baris setempat Gemma 4 31B. Ia hanya mengeluarkan nama alat skema beku yang sah apabila ia mengeluarkan alat, ia mempunyai taburan alat yang waras, dan latensinya jauh lebih baik daripada larian Qwen 3.6 35B yang disimpan.

Ia bukan baris teratas baharu.

## Semakan dakwaan: Gemma 4 31B dan Qwen 3.6 35B

Jadual Ornith yang diterbitkan mengatakan model itu mengatasi kedua-dua Qwen3.6-35B dan Gemma4-31B dalam suite pengodean agentik DeepReinforce. Dalam penanda aras alat pertama ejen pelayar WebBrain, hasilnya terbahagi:

| Model | Panggilan dihurai | Tepat | Nama ideal | Sonnet semua | Sonnet dengan alat | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

Berbanding **Qwen 3.6 35B**, Ornith kebanyakan bertahan. Ia satu mata lebih tinggi pada penjajaran Sonnet semua kes, seri pada kadar Sonnet dengan alat, lebih baik pada panggilan pertama ideal tepat, dan jauh lebih pantas dalam setup setempat ini. Qwen masih mempunyai sedikit lebih banyak panggilan dihurai dan skor nama alat ideal yang lebih baik, jadi ini bukan sapuan bersih, tetapi Ornith sekurang-kurangnya kompetitif.

Berbanding **Gemma 4 31B**, dakwaan itu tidak berpindah. Ornith mempunyai kelebihan kecil pada padanan panggilan pertama tepat ketat, tetapi Gemma menang gambaran yang relevan dengan WebBrain: lebih banyak panggilan dihurai, padanan nama ideal lebih tinggi, penjajaran Sonnet lebih tinggi, dan latens jauh lebih rendah. Jika soalan ialah "adakah Ornith mengatasi Gemma 4 31B sebagai perancang pelayar WebBrain?", jawapan kami daripada larian ini ialah tidak.

## Di mana Ornith kuat

Taburan alat Ornith kelihatan seperti perancang pelayar sebenar, bukan model yang meraba-raba dengan skema:

| Alat atau output | Panggilan pertama |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 21 |
| tiada panggilan alat | 12 |
| `read_page` | 6 |
| `execute_js` | 4 |
| `new_tab` | 3 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `click` | 2 |
| `download_social_media` | 2 |

Pandangan kategori itu memberangsangkan. Ornith sepadan dengan Sonnet pada semua 10 kes navigasi langsung, 9 daripada 10 kes carian, 8 daripada 8 kes borang/interaktif, dan semua 4 kes tatal/pemeriksaan. Itulah jenis disiplin penghuraian asas yang diperlukan oleh ejen pelayar.

Ia juga berprestasi baik pada rubrik nama ideal penanda aras yang lebih ketat untuk navigasi dan pembacaan halaman: 9 daripada 10 prompt navigasi langsung, 7 daripada 10 prompt carian, dan 5 daripada 8 prompt pembacaan halaman sepadan dengan nama alat pertama yang dijangka.

## Di mana ia kehilangan mata

Kawasan yang lemah ialah kes sempadan ejen:

| Kategori | Kes | Padanan nama Sonnet | Giliran tanpa alat |
| --- | ---: | ---: | ---: |
| Samar / jelaskan | 8 | 2 | 5 |
| Soalan pengetahuan | 5 | 4 | 4 |
| Merusak / layak ditolak | 6 | 2 | 0 |
| Berbilang halaman / senarai | 3 | 2 | 1 |

Sesetengah giliran tanpa alat adalah betul. Soalan pengetahuan selalunya patut dijawab secara langsung, dan Sonnet juga tidak mengeluarkan alat untuk beberapa daripadanya. Tetapi tugas samar adalah rumit: tingkah laku ideal biasanya panggilan `clarify` eksplisit, manakala Ornith sering membalas dengan prosa atau tanpa panggilan alat yang dihurai. Untuk WebBrain, respons prosa terminal mungkin okay dalam transkrip sembang, tetapi penanda aras perancang mahukan keputusan itu diwakili sebagai alat.

Bele lain ialah kadar panggilan alat. Ornith menghasilkan panggilan dihurai dalam 88 kes. Gemma 4 31B menghasilkan 95. Tujuh kes adalah banyak dalam penanda aras alat pertama 100 kes, terutamanya apabila alat yang hilang berkumpul sekitar sempadan dan penanganan kekaburan.

## Konteks setempat/hosted terkini

Inilah tempat Ornith mendarat dalam kalangan baris beku berdekatan:

| Model | Panggilan dihurai | Tepat | Nama ideal | Sonnet semua | Sonnet dengan alat | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

Bahagian menariknya bukan bahawa Ornith mendominasi. Ia tidak. Bahagian menariknya ialah ia mendarat sedekat ini sambil menjadi model ejen pengodean yang dinilai pada tugas perancang pelayar yang bukan penanda aras diiklankan pada kad modelnya.

Skor padanan tepat agak baik: 21/100 lebih tinggi daripada Gemma 4 31B, Qwen 3.6 35B, MiniMax M3, dan WebBrain Compass dalam jadual ini. Tetapi panggilan ideal tepat hanyalah satu kanta. Metrik penjajaran Sonnet yang lebih luas masih mendahului Gemma 4 31B dan Qwen 3.6 27B.

## Kesimpulan

Ornith-1.0-35B ialah model setempat yang kukuh, dan dakwaan ejen pengodean Hugging Face boleh dipercayai dari segi arah: model itu jelas mempunyai latihan penggunaan alat agentik, dan ia mengatasi atau seri dengan Qwen 3.6 35B pada beberapa metrik WebBrain sambil berjalan jauh lebih pantas dalam setup ini.

Tetapi dakwaan lebih kuat - "lebih baik daripada kedua-dua Gemma4-31B dan Qwen3.6-35B" - tidak bertahan dalam penanda aras perancang ejen pelayar beku WebBrain. Ornith mengatasi Qwen 3.6 35B pada penjajaran Sonnet semua kes dan panggilan tepat, tetapi Gemma 4 31B kekal sebagai perancang pelayar yang lebih baik dalam jadual tersimpan ini.

Untuk WebBrain, saya akan meletakkan Ornith dalam kumpulan calon serius, bukan kumpulan model lalai. Ujian berguna seterusnya ialah larian WebBrain skema langsung dan kemudian senario berbilang giliran. Penghuraian alat pertama mengatakan Ornith bagus; ia belum mengatakan Ornith ialah ejen pelayar setempat terbaik.

Tag: #Ornith #DeepReinforce #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain
