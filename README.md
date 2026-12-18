# [Arcade 188](https://mirec188.github.io/hry/)

Hry do prehliadača a na stiahnutie. Každá hra má vlastnú stránku. Rozcestník si v prehliadači pamätá len výber obľúbených hier.

[Fallout Mobile](https://mirec188.github.io/fallout-touch/) je neoficiálny dotykový spúšťač pre Fallout 1. Na prvé spustenie potrebuješ vlastné herné súbory. Ak ich máš v priečinku, zbaľ ho do ZIPu spolu so súbormi `MASTER.DAT`, `CRITTER.DAT` a podpriečinkom `DATA`. V spúšťači zvoľ **Vybrať ZIP**.

## Spustenie

Stačí spustiť `python3 -m http.server 8205 --bind 127.0.0.1` v koreňovom priečinku a otvoriť [lokálny web](http://127.0.0.1:8205/). GitHub Pages číta priamo koreň vetvy `main`.

## Pridanie hry

1. V súbore `index.html` skopíruj položku zo zoznamu `.games`. Nastav jedinečné `id`, názov v `alt` loga, žáner, popis a trvalý odkaz na hru.
2. Dostupnosť označ atribútmi `data-browser` alebo `data-download` a zodpovedajúcimi ikonami. Hra môže mať oba atribúty. Voliteľný `data-play` vedie z úvodného tlačidla priamo do hry. Atribút `data-featured` posúva hru na začiatok výberu.
3. Do `assets/art/` ulož obrázky `<id>.webp` a `<id>-small.webp`. Do `assets/logos/` pridaj logo. Skontroluj orezanie obálky a širokého záberu v `style.css`.
4. Vyskúšaj oba filtre, odkazy aj uloženie obľúbených po obnovení stránky. Prever náhľad na telefóne a pri zdieľaní odkazu.

## Písma

Stránka používa lokálne písma [DM Sans](assets/fonts/dmsans-OFL.txt) a [Space Grotesk](assets/fonts/spacegrotesk-OFL.txt). Nápisy Dlháče a Fallout Mobile používajú obrysy písma Barlow Condensed. Nápis KARLOFKA vychádza z písma Permanent Marker.
