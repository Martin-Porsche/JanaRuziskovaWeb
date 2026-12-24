# Jana Ruzickova - blueprint webu

Staticky, mobile-first web v HTML, CSS a vanilla JavaScriptu. Bez buildu, instalace balicku a vlastniho backendu. Prime odesilani poptavek je napojene na EmailJS s vlastni ceskou ruzovou sablonou.

## Otevreni

Otevrete `index.html` v prohlizeci. Stranky funguji i pres `file://`, ale prime odesilani formulare vyzaduje HTTP/HTTPS a internet. Pri otevreni z disku formular nabidne stazeni poptavky nebo otevreni e-mailove aplikace. Pisma Cormorant Garamond a Manrope jsou ulozena lokalne ve slozce `fonts/` vcetne licenci.

Pro mistni zkouseni spustte z korenove slozky `python3 -m http.server 8765 --bind 127.0.0.1` a otevrete `http://127.0.0.1:8765/`. Na hostingu neni Python potreba.

## Soubory

- `index.html`: domovska stranka, sluzby, tri ukazky liceni (posuvne srovnani a dve karty s lightboxem) a samostatne predstaveni Jany.
- `sluzby.html`: prehled sluzeb, poptavka ceny a nejcastejsi otazky. Ceny cekaji na potvrzeni od Jany.
- `galerie.html`: deset skutecnych ukazek liceni, filtry podle prilezitosti, lightbox s rezimy Pred, Po a Vedle sebe, sipky, Escape a swipe.
- `kontakt.html`: validace a odeslani poptavky pres EmailJS, e-mailova alternativa, informace o soukromi.
- `email-template.html`: ceska ruzova HTML sablona pro EmailJS, take samostatny nahled v prohlizeci.
- `styles.css`: sdilene styly a responzivni layout.
- `script.js`: menu, animace, galerie a formular.
- `Images/`: portret Jany a fotografie pro portfolio; puvodni `placeholder.svg` zustava jako rezerva.

## Doplneni fotografii

Adresar `Images/responsive/` obsahuje mensi WebP kopie pro ruzne displeje. Portret ma sirky 640, 960, 1280 a 1920 px, nahledy v galerii 480, 640 a 840 px, posuvne porovnani 840 a 1280 px. Pri vymene fotky aktualizujte i soubory v `srcset`. U ukazek liceni ukazuje `src` na puvodni JPEG pro zvetseni, `srcset` na lehke nahledy. Pri pridani nove ukazky ponechte `loading="lazy"` a `fetchpriority="low"`.

Fotografie jsou ve slozce `Images/` (velke I zachovejte i na hostingu). `jana upsacale.jpeg` je zdroj portretu v banneru; `svatba1.jpeg` az `svatba4.jpeg` jsou svatebni ukazky, `Večerní.jpeg` a `vecerni-2.jpeg` vecerni, `Ples.jpeg` plesova, `denni .jpeg` denni a `fotoproměna.jpeg` s `fotopoměna 2.jpeg` jsou dalsi promeny. Domovska stranka v sekci Ukazky liceni zobrazuje tri promeny: denni liceni v posuvnem srovnani, svatebni liceni a liceni na foceni ve dvou kartach. Galerie obsahuje vsech deset promen a pet kategorii plus Vse.

Pri pridani dalsi fotografie doplnte prislusne `.gallery-item` v `galerie.html`, nastavte `data-category`, `src`, `alt`, skutecne rozmery a popisky. Samotne pridani souboru do slozky novou polozku nevytvori. Nahledy galerie pouzivaji orez s `object-fit: cover`; teziste lze nastavit pres `--focus`. V sekci Ukazky liceni posuvnik prekryva dve poloviny souboru `denni .jpeg` a umoznuje posouvat delici caru i klavesnici. U dvojic v galerii slouzi `data-pair` a `data-caption` k nastaveni rezimu a popisku. Pouzijte optimalizovane WebP nebo AVIF s JPEG zalohou podle potreby.

V galerii odkaz `.gallery-item` vede i bez JavaScriptu na original podle `href`. Pro jiny zdroj uvnitr lightboxu muzete k odkazu pridat `data-full="Images/fotografie-ve-vetsim-rozliseni.webp"`. Lightbox jinak pouzije zdroj z `src`; do nacteni muze zobrazit dostupny nahled. Nabizi Pred, Po a Vedle sebe; na uzkem displeji se pri otevreni zobrazi rezim Po. Sipky a swipe listuji jen ve zvolene kategorii, Escape zavre okno a vrati fokus na puvodni kartu. Na skutecne fotky nepridavejte barevne tridy `tone-sage` a `tone-deep`, aby se nemenily barvy make-upu.

## Kontakt a odesilani

Odkazy na Instagram a Facebook jsou v kontaktni sekci a v zapati vsech ctyr stranek. Pri zmene profilu aktualizujte vsechna umisteni. E-mail a telefon doplnte po potvrzeni s Janou. Pevnou lokalitu liceni neuvadejte; misto se domlouva individualne.

Formular pouziva primo REST API [EmailJS](https://www.emailjs.com/docs/rest-api/send/), bez dalsi knihovny nebo buildu. V `kontakt.html` je vyplnena sluzba `service_dk5npqe`, sablona `template_lke91nn` a verejny klic uctu. Docasny prijemce je v EmailJS dokumentovany jako `sekerabka@gmail.com`; konecnou schranku a doruceni je jeste treba potvrdit. Pri nedostupnosti sluzby lze poptavku stahnout nebo otevrit v e-mailove aplikaci a samostatne odeslat. Pokud nektery verejny identifikator chybi, data se do API neposilaji a nabidne se tato alternativa.

Historicke overeni 6. 11. 2026: skutecny test z mistniho webu vratil `200 OK`, historie EmailJS zaznamenala `OK` a prijemce potvrdil doruceni i spravny ruzovy cesky vzhled. Soucasne lokalni testy odesilani pouze simuluji. Skutecne doruceni z hostingu znovu overte po schvaleni konecneho prijemce.

Pri odesilani zustane navstevnice na kontaktni strance. Ruzove potvrzeni se objevi pouze po odpovedi `200 OK` s telem `OK`, podle kontraktu API. Potvrzeni znamena prijeti sluzbou, nikoli zarucene doruceni do schranky nebo rezervaci terminu. Pri chybe, preruseni spojeni nebo cekani delsim nez 20 sekund se zachovaji vyplnene udaje a nabidne se e-mailova alternativa. Opakovani po nepotvrzenem odeslani muze vytvorit duplicitni poptavku. Behem odesilani jsou pole a tlacitko zablokovane proti opakovanemu kliknuti.

### Pripojeni uctu EmailJS

1. Prihlaste se nebo zalozte ucet v [EmailJS dashboardu](https://dashboard.emailjs.com/sign-up). Hesla a autorizaci schranky zadavejte vyhradne na strankach poskytovatele, nikdy do chatu nebo zdrojoveho kodu.
2. V `Email Services` pridejte odesilaci sluzbu, pripojte schranku a provedte test spojeni. Poznamenejte si `Service ID`.
3. V `Email Templates` vytvorte sablonu, v editoru HTML vlozte obsah `email-template.html` a ulozte ji. Nastavte `To Email` napevno na `sekerabka@gmail.com`, `From Name` na `Jana Ruzickova | Web`, adresu odesilatele ponechte podle pripojene sluzby, `Reply To` na `{{reply_to}}` a predmet na `Nova poptavka liceni: {{service}}` (diakritiku lze v dashboardu pouzit). Poznamenejte si `Template ID`.
4. V nastaveni uctu najdete `Public Key`. Do atributu formulare v `kontakt.html` vyplnte `data-emailjs-service`, `data-emailjs-template` a `data-emailjs-public-key`. Jde o verejne identifikatory urcene pro prohlizec, nikoli soukromy API klic. Do webu nikdy nevkladejte `Private Key`, heslo ani pristupovy token.
5. Publikujte zmeny na GitHub Pages a odeslete vlastni test. Overte doruceni, cesky obsah, vzhled e-mailu a adresu, ktera se pouzije po kliknuti na Odpovedet. Samotne mistni testy s nasimulovanym API neprokazuji skutecne dorucovani.

Prijemce nastavujte napevno v EmailJS, ne pomoci promenne z prohlizece. API dostava pouze `client_name`, `reply_to`, `phone`, `service`, `date`, `place` a `message`; tyto nazvy odpovidaji HTML sablone. Pouzivejte escapovane promenne `{{promenna}}`, nikoli neescapovane trojite zavorky. Odpovedi klientek smeruji pres `Reply To` na jejich adresu, nikoli pres zmenu adresy odesilatele.

### Vzhled a ochrana proti spamu

Sablona ma ceske popisky a ruzovou paletu webu. Pouziva e-mailove tabulky, vlozene styly a systemove zalozni fonty, takze nepotrebuje nacitat CSS ani Google Fonts. Otevreni samotneho HTML zobrazi promenne v zavorkach; EmailJS je nahradi pri odeslani. Bezplatny tarif muze k e-mailu pridat logo sluzby. Limity a branding overte v aktualnim ceniku.

Formular ma honeypot a ochranu proti dvojimu kliknuti; nejde o serverovou ochranu proti spamu. Pred verejnym pouzitim nastavte ochrany v uctu, sledujte kvotu a dorucitelnost. Pokud tarif podporuje seznam povolenych domen, povolte `https://martin-porsche.github.io` a vyvojovou adresu. K dalsimu zabezpeceni lze zapojit [reCAPTCHA v2](https://www.emailjs.com/docs/user-guide/adding-captcha-verification/); soucasny formular token CAPTCHA neposila, takze zapnuti povinne CAPTCHA v sablone vyzaduje soucasne doplnit widget a token do formulare. Tajny klic CAPTCHA patri jen do nastaveni poskytovatele, ne do webu.

### Nahradni odesilani a soukromi

Bez funkcniho JavaScriptu je formular zablokovany a stranka nabidne primy e-mailovy odkaz. Pri otevreni pres `file://` JavaScript pripravi text a e-mailovou alternativu, ale do EmailJS nic neposila. Pri zmene prijemce upravte pevne `To Email` v EmailJS, `data-recipient`, e-mail v zalohovem odkazu a text soukromi v `kontakt.html`.

Web neuklada obsah poptavky do localStorage ani cookies. Pri primem odeslani se udaje predaji EmailJS, pripojenemu poskytovateli e-mailu a prijemci. Pred definitivnim zverejnenim ověřte, zda je na sablone zapnuto odpovidajici nastaveni uchovavani udaju (napr. `Do not save private data`); aktualni stav nebyl v tomto auditu overen. Provozni metadata se ridi podminkami poskytovatele, dorucena zprava zustava ve schrance. Pred zverejnenim doplnte udaje spravce a finalni informace o zpracovani osobnich udaju a overte vhodnost sluzby pro zamyslene pouziti.

## Pred zverejnenim

Lokalni nahled z predavky: `python -m http.server 18942 --bind 127.0.0.1` z korenove slozky. Na skutecnem telefonu v Safari zkontrolujte portret na uvodu, menu, posuvne srovnani, fotografii na vysku i na sirku a formular. Klavesnici overte otevirani a zavirani menu, sipky, Escape a navrat fokusu; podle dostupnosti overte i VoiceOver. Pri mistnim overovani simulujte formular, neposilejte skutecnou poptavku bez potvrzeni prijemce.

K potvrzeni od Jany: dojezd a cena cesty (misto po domluve); sluzby, trvani, ceny a podminky zkousky; verejny kontakt a cilova schranka; originaly fotografii bez ramecku a svoleni ke zverejneni; udaje pro zpracovani poptavek. Po potvrzeni sladte web, nastaveni EmailJS a e-mailovou alternativu.

- Potvrdte cenik, popisy sluzeb a vsechny obchodni podminky s Janou. Dokud nejsou ceny potvrzeny, web ciselnou cenu neslibuje.
- Overte souhlasy ke zverejneni fotografii a doplnte skutecne kontakty.
- Dokoncete nastaveni EmailJS, ochranu proti spamu a skutecny test dorucovani z hostingu. Dokoncete pravni informace.
- Zkontrolujte web na mobilu, ovladani klavesnici a obsah s realnymi fotografiemi.

Web respektuje `prefers-reduced-motion`. Menu ma ovladani klavesnici; lightbox pouziva nativni dialog a vraci fokus na otevreny nahled.
## Regresni prohlizecove testy

`node scripts/verify-portfolio.mjs` (vyzaduje dostupny Playwright a Chromium; lze nastavit `JANA_PLAYWRIGHT_MODULE` a `JANA_BROWSER_EXECUTABLE`). Skript si spusti izolovany HTTP server pod cestou ve stylu GitHub Pages a overi vsechny ctyri stranky na telefonu i pocitaci pri 100/200 % textu, filtr a lightbox, validaci formulare, simulovanou chybu a opakovani odeslani i zalohu pri nedostupnem JavaScriptu. Neodesila zadny realny e-mail ani skutecne udaje mimo test.

### Obchodní podmínky – pracovní návrh (24. 12. 2026)

Stránka `obchodni-podminky.html` obsahuje potvrzené obchodní údaje, dopravu 15 Kč/km tam i zpět a bankovní převod. Martin výslovně schválil zveřejnění označeného pracovního návrhu. Odkazy v zápatí jsou označeny jako návrh; stránka má noindex. **Neoznačovat návrh jako účinné podmínky:** chybí úplné sídlo, ceník, detaily zálohy a storna, reklamační postup, úplné poučení/formulář odstoupení a schválení Janou. Datum účinnosti zatím není určeno. Zásady ochrany osobních údajů musí samostatně popisovat skutečné zpracování a zákonné doby uchování; neuvádět plošné uchovávání navždy. Nový kontaktní e-mail je uveden v návrhu, ale skutečný příjemce formuláře EmailJS nebyl změněn ani ověřen. Před publikací ověřit doručení a soulad kontaktních informací, podmínky předávat v potvrzení rezervace. Finální právní podmínky nezveřejňovat bez dalšího schválení.
