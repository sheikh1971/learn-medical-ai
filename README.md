# Learn Medical AI — Arif's Advanced Notebook

An animated, bilingual (English + বাংলা) notebook on medical-imaging AI, from a single convolution to a model running in a hospital. 18 public chapters, 21 animated model families, 8 animated code walkthroughs, story-based "Basics" pop-ups for every formula, and a searchable glossary.

<p>
  <a href="https://sheikh1971.github.io/learn-medical-ai/"><img alt="Open the website" src="https://img.shields.io/badge/Website-open-0b1f4b?style=for-the-badge"></a>
  <a href="https://github.com/sheikh1971/learn-medical-ai/releases/download/latest/ArifsNotebook.apk"><img alt="Download Android APK" src="https://img.shields.io/badge/Android%20APK-download-e0115f?style=for-the-badge"></a>
</p>

- **Website:** https://sheikh1971.github.io/learn-medical-ai/
- **Android APK:** https://github.com/sheikh1971/learn-medical-ai/releases/download/latest/ArifsNotebook.apk

## Chapters

| # | Chapter |
|---|---|
| 1–6 | Convolution, training, U-Net → UNet++, SE attention, Dice/IoU/NSD, CT & NIfTI |
| 7–10 | Vertebrae post-processing, the BodyMaps annotation loop, transfer learning (SuPreM), data leakage |
| 11 | Model zoo: 21 model families animated (MLP → ResNet → Transformers → detection → GAN/diffusion → CLIP/SAM → LoRA/LLM) |
| 12–14 | Choosing a model, experiments done right, deployment |
| 15 | BodyMaps end to end: research to production |
| 16 | Code every researcher must know, each block animated line by line |
| 17–18 | How researchers work, glossary |

Every chapter has its own English/বাংলা switch.

## Private section

The lock button in the header opens a few personal chapters. They are stored only as `web/vault.enc.json`, encrypted with AES-256-GCM (key derived from the password with PBKDF2-SHA256, 310,000 iterations), so the public repository does not reveal them. The readable source of the private chapters is never committed.

To change the password or the private content:

```bash
VAULT_PASSWORD='new password' node tools/encrypt-vault.mjs /path/to/vault.src.js
git add web/vault.enc.json && git commit -m "Update private section" && git push
```

## Use it on your phone

- **Android:** open the [latest release](../../releases/latest) on the phone, download `ArifsNotebook.apk`, tap it, allow "install unknown apps" for your browser once, and install.
- **iPhone (or any phone without installing):** open the website → Share → **Add to Home Screen**. It opens full-screen like an app and works offline after the first visit.

## How it is built and published

```
web/                     the notebook (plain HTML/CSS/JS, no build step)
  index.html             layout and styles
  data.js, data2.js      chapter text (English + Bangla), models, glossary
  zoo.js, codeanim.js    model-zoo and code-walkthrough animations
  app.js                 rendering, animations, language switch, private-section unlock
  vault.enc.json         encrypted private chapters
  manifest.webmanifest   installable web app
  sw.js                  offline cache
tools/encrypt-vault.mjs  encrypts the private chapters
assets/                  app icon and splash images
capacitor.config.json    wraps web/ into an Android app
.github/workflows/
  (website)              GitHub Pages serves the repo: / redirects to web/
  android.yml            push to main → APK on the "latest" release
```

Push to `main` and GitHub Actions publishes both the website and the APK.

## Run locally

```bash
npm run serve            # http://localhost:8080
npm install && npx cap add android && npm run android:build   # needs Android SDK + Java 21
```

Some numbers inside animations are illustrative and are marked as such; facts in the text come from the published papers and pages linked in the chapters.

— Md. Ariful Islam
