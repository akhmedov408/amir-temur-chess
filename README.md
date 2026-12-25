# Amir Temur Shaxmati — 3D Shatranji Kabir

XIV asr Samarqand Timuriy me’morchiligi muhitida yaratilgan, to‘liq tarixiy qoidalar asosida ishlaydigan **3D & 2D Amir Temur shaxmati (*Shatranji Kabir* / *Grand Shatranj*)** veb-o‘yini.

> **Interactive 3D & 2D Amir Temur Chess** (*Grand Shatranj* / *Шахматы Амира Темура*) set in a Samarkand Timurid courtyard with ribbed turquoise domes, 2-story madrasa arcades, custom-sculpted Timurid warrior pieces, 3 languages (UZ / RU / EN), and a Chess.com-style Arena panel (AI, local 2-player, and serverless P2P/2-tab online play).

## Asosiy imkoniyatlar

- **Samarqand Timuriy saroyi (3D):** Go‘ri Amir uslubidagi qovurg‘ali firuza gumbazlar, 2 qavatli *panjara* darchali madrasa galereyalari, *islimiy* va *girih* koshin frizlari, o‘yma marmar ustunlar, *peshtoq* darvozalari, sarv daraxtlari va mis mangallar.
- **10×11 doska + 2 ta Qal’a (112 katak):** Buxoro fil suyagi marmari, oltin pirit tomirli lojuvard-shifer kataklar, `a–k` / `1–10` koordinatalari va 4 minorachali *Rub el Hizb* Qal’alar.
- **12 xil Temuriy 3D dona (56 figura):** Shoh (Sohibqiron), Shahzoda, Vazir, General, Rux, Ot (og‘ir suvoriy), Fil (havdajli jangovar fil), Tuya (sahro suvoriysi), Zarofa, Dabboba (qamal mashinasi), Tal’ia (bayroqdor) va 11 xil *Sarboz* piyodalar.
- **Haqiqiy qoidalar:** Qal’a durangi, **Pat = mag‘lubiyat**, **Shohni almashtirish (1×)**, piyodaning o‘z figurasiga aylanishi (Shoh piyodasi → Shahzoda), rokirovka va 2 katak piyoda sakrashi yo‘q.
- **O‘yin Paneli (Chess.com uslubida):**
  - **Bot bilan:** 3 daraja (*Shogird*, *Sarkarda*, *Sohibqiron*).
  - **2 O‘yinchi:** 1 qurilmada navbatma-navbat (kamerani avtomatik aylantirish bilan).
  - **Onlayn Do‘st bilan:** Server-siz! `TEMUR-XXXX` xona kodi + nusxalanadigan taklif havolasi (`?join=TEMUR-XXXX`). Bir brauzerning 2 tabida `BroadcastChannel`, turli qurilmalar o‘rtasida `PeerJS` WebRTC P2P orqali ishlaydi.
  - **Taymerlar:** `∞`, `3+2`, `10+0`, `15+10`, material balans chizig‘i, 2 ustunli yurishlar tarixi, `Orqaga`, `Maslahat`, `Durang`, `Taslim` va Web Audio ovoz effektlari.

## Lokal ishga tushirish

```bash
npm install
npm run dev
```

## Test va build

```bash
node --test test/applet.test.mjs test/tamerlaneRules.test.mjs
npm run lint
npm run build
```

## GitHub Pages’ga joylash

1. GitHub’da yangi bo‘sh repozitoriy yarating.
2. Loyiha papkasida push qiling:
   ```bash
   git add .
   git commit -m "Amir Temur Shaxmati 3D — Samarqand & Arena"
   git branch -M main
   git remote add origin https://github.com/<USERNAME>/<REPO>.git
   git push -u origin main
   ```
3. GitHub’da **Settings → Pages → Build and deployment → Source: GitHub Actions** ni tanlang. Avtomatik workflow (`.github/workflows/deploy.yml`) saytni build va deploy qiladi.
