# ZEVAN PROMPT TRANSLATOR

Ini adalah alat terjemahan prompt Inggris–Indonesia dua arah oleh Zevan Red Teaming, buat yang cuma paham bahasa Indonesia tapi materi prompt dan red teaming-nya bahasa Inggris. Tempel prompt bahasa Inggris, baca artinya dalam bahasa Indonesia yang enak dibaca. Bisa juga sebaliknya: tulis prompt bahasa Indonesia, jadiin bahasa Inggris yang strukturnya bener.

**Live:** https://zevan-prompt-translator.vercel.app

Tanpa akun, ringan dibuka dari HP. Struktur prompt dipertahankan (baris, bullet, penomoran, placeholder, kode, URL), dan istilah teknisnya sengaja tidak diterjemahkan harfiah.

## Kamus 51 istilah (v1.0, 30 Desember 2026)

Kamus istilah prompt dan red teaming yang bisa dicari, dari system prompt, jailbreak, prompt injection, persona, refusal, divider, dan guardrail, sampai abliteration, memory poisoning, dan approval gate. Tiap istilah dijelasin maksudnya dalam bahasa Indonesia santai, bukan diterjemahkan kata per kata jadi aneh.

Istilah teknis yang muncul di prompt yang ditempel juga otomatis terdeteksi dan ditampilkan penjelasannya, jadi sambil nerjemahin sekalian belajar kosakatanya.

## Bedah struktur prompt

Prompt yang ditempel dipecah jadi bagian-bagiannya: persona, instruksi utama, batasan, format jawaban, contoh, dan konteks, lengkap kutipan barisnya dan kenapa bagian itu penting. Tujuannya paham anatomi prompt-nya, bukan cuma artinya.

## Fitur

- Terjemahan dua arah Inggris ⇄ Indonesia, tombol tukar arah
- Tombol salin hasil dan "jadikan hasil teks masuk" buat nerjemahin balik
- Hitungan karakter, maks 6.000 karakter per terjemahan
- Contoh bawaan netral buat nyoba
- Changelog di dalam alat

## Changelog

- **v1.0 — 30 Desember 2026:** rilis pertama. Terjemahan prompt dua arah Inggris–Indonesia, kamus 51 istilah yang bisa dicari, istilah terdeteksi dijelasin maksudnya, dan bedah struktur prompt. Alasannya: materi prompt dan red teaming hampir semuanya bahasa Inggris, jadi jembatan bahasanya dibangun dulu biar belajarnya nggak nabrak tembok bahasa.

## Pagar alat ini

Alat ini buat menerjemahkan dan memahami prompt. Bukan gudang prompt jailbreak siap pakai, bukan arsip bocoran system prompt, dan tidak ada contoh payload serangan di dalamnya.

## Source

`index.html` adalah tampilan dan kamusnya, `api/translate.js` adalah backend terjemahannya. Kunci mesin terjemahan hanya dibaca di server lewat environment variable, tidak pernah ada di kode atau dikirim ke browser.
