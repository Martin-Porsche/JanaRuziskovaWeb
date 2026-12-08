# YURI.md — pracovní poznámky pro AI agenty

Tenhle soubor je kontext pro AI agenty (jako CLAUDE.md od Claude Code, pojmenováno po agentovi Yuri). Agent, který pracuje v tomto repozitáři, ať už na PC nebo notebooku, by se se sem nově připojil měl ho přečíst a řídit se jím.

## Co to je za projekt

Statický, mobile-first web pro **Janu Ruzičkovou** (make-up & licensing). Žádný build, žádné npm balíčky, žádný backend — čisté HTML, CSS a vanilla JS. Hosting: GitHub Pages (`https://martin-porsche.github.io/JanaRuziskovaWeb/`). Odesílání poptávek: EmailJS REST API přímo z prohlížeče.

## Pravidla práce (důležitá)

1. **Vždy `git pull` na začátku** práce a commit/push na konci — majitel pracuje ze dvou strojů (PC + notebook), strom musí zůstat synchronizovaný.
2. **Nic neměnit bez pročtení README.md** — README je detailní blueprint (EmailJS ID, konvence obrázků, GDPR poznámky). Drž se v něm popsaných konvencí.
3. ** Žádné privátní identifier** (EmailJS private key, hesla, tokeny) nikdy do repozitáře ani do chatu. Ve formuláři patří jen public identifikatory (`data-emailjs-service`, `data-emailjs-template`, `data-emailjs-public-key`).
4. **Texty webu jsou česky**, diakritiku nepřepisovat do ASCII (README je bez diakritiky z historických důvodů, to nevypadej na něm fixovat bez otázky).
5. Commit zprávy od AI agenta mají povinný tvar: **`yuri-(co jsem upravila)`**, např. `yuri-oprava odkazu na obrázek`. Stručně, věcně, česky.

## Struktura

- `index.html` — homepage: představení, služby, výběr portfolia (6 looků)
- `sluzby.html` — ceník + FAQ
- `galerie.html` — 10 skutečných fotek, filtry podle příležitosti, lightbox (klávesy, swipe)
- `kontakt.html` — validace + odeslání přes EmailJS, e-mailová alternativa
- `email-template.html` — česká růžová e-mailová šablona pro EmailJS
- `styles.css` — sdílené styly; `script.js` — menu, animace, galerie, formulář
- `Images/` — fotky; novou fotku přidávat i do `.gallery-item` v `galerie.html` (sám soubor stačí nedělá položku)

## Lokální náhled

```
python -m http.server 8765 --bind 127.0.0.1
```
Pak `http://127.0.0.1:8765/`. Přes `file://` to funguje, ale formulář/EmailJS potřebuje HTTP.

## Konvence obrázků

- Velikost písmen souborů v `Images/` je MIXED (`Jana.png` vs `jana upsacale.jpeg`) — na GitHub Pages je to case-sensitive, odkazy musí přesně odpovídat názvu souboru.
- Některé názvy obsahují diakritiku a mezery (`denni .jpeg`, `fotopoměna 2.jpeg`) — při odkazování escapovat nebo přesně přepsat.
- Skutečné fotky nedostávat barevné třídy `tone-sage` / `tone-deep` (barví make-up).

## Kontakt / EmailJS

- Služba `service_dk5npqe`, šablona `template_lke91nn`, příjemce pevně `sekerabka@gmail.com` (nastaveno v EmailJS, ne v kódu).
- Růžové potvrzeníjen po `200 OK` + tělo `OK`; jinak zachovat data a nabídnout e-mailovou alternativu.

## Jak potvrdit, že je změna hotová

1. Otevřít stránku lokálně přes http.server a projít klikáním (min. homepage, galerie s lightboxem, formulář).
2. `git pull` → commit → `git push origin main`.
3. Po pushi ověřit GitHub Pages deploy (u formuláře reálný test odeslání).
