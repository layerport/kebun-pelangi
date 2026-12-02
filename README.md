# Kebun Pelangi — Gardening Game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/layerport/kebun-pelangi/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/layerport/kebun-pelangi/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A make.fun bounty entry: a complete, original gardening game that plays
offline in a desktop browser from its own static files — no network, no
build step. You run a rainbow garden in Indonesian: plant, water, harvest
and sell across four seasons of seven days.

## Cara Main

1. **Pilih benih** di rak benih (klik, atau tombol `1–6`).
2. **Klik petak kosong** untuk menanam. Tanaman butuh air tiap hari.
3. Pilih **💧 Siram** (tombol `W`) lalu klik tanaman — tanah basah tumbuh
   1 langkah per hari, tanah kering tidak tumbuh. Dua hari kering berturut-
   turut dan tanaman layu.
4. Saat tanaman matang (berkilau ✨), pilih **🧺 Panen** (tombol `E`) dan
   klik untuk memanen.
5. **Jual panen** di pasar untuk koin, lalu beli benih baru di toko.
6. Klik **🌙 Akhiri Hari** (tombol `Spasi`) untuk masuk hari berikutnya.
   Musim berganti tiap 7 hari — tanaman favorit musim itu harga jualnya
   naik 50%! Musim dingin memperlambat semua pertumbuhan.
7. Target: panen **12 tanaman** sebelum Musim Dingin tiba. Satu tahun
   berkebun = 28 hari.

Keyboard: `← → ↑ ↓` + `Enter` untuk berkebun tanpa mouse, `H` bantuan,
`M` suara, `R` kebun baru. Suara dan musik disintesis WebAudio — tanpa
file audio.

## Tanaman

| Tanaman | Panen | Musim favorit |
| --- | --- | --- |
| 🥕 Wortel Jingga | 2 hari | 🌸 Semi |
| 🍅 Tomat Ceria | 3 hari | ☀️ Panas |
| 🌻 Bunga Matahari | 3 hari | 🍂 Gugur |
| 🍓 Stroberi Manis | 4 hari | 🌸 Semi |
| 🌽 Jagung Emas | 4 hari | ☀️ Panas |
| 🎃 Labu Raksasa | 5 hari | 🍂 Gugur |

Hujan menyiram semua petak gratis; hari terik mengeringkan tanah lebih
cepat.

## Main

```sh
node serve.ts
# buka http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) menyalin `game/` dan
`screenshots/` ke `/output` dan menulis `/output/dossier.json` dengan
`buildDossier` dari `vendor/makefun-game.ts`. Jalankan dua kali: hasilnya
byte-identical.

## Bounty

[Kebun Pelangi](https://make.fun/bounty/best-gardening-game-20261201-2200)
di make.fun — game berkebun terbaik, 50 entri teratas berbagi $100.
