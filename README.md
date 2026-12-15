# NewWorld Designer

Saját PWA-gyártó Designer, moduláris forrásfájlokkal.

## GitHub Pages telepítés
1. A ZIP tartalmát csomagold ki.
2. A teljes tartalmat töltsd fel a repository gyökerébe.
3. GitHub → Settings → Pages → Deploy from branch → `main` → `/ (root)`.
4. Nyisd meg a Pages URL-t. ES modulok miatt `file://` módban nem működik; HTTPS vagy helyi webszerver szükséges.

## Fő képességek
- Végtelen vászon, node-ok mozgatása, zoom, automatikus görbe kapcsolatok.
- Oldalak, kezdőoldal, kapcsolatok és négy irány szerinti navigáció.
- Szöveg, kép, GIF, videó, gomb, elválasztó; helyi fájlok beágyazása.
- HUD beállítások, mobil előnézet, irány szerinti érintéses navigáció az exportált PWA-ban.
- Mentés IndexedDB-be, JSON export/import, Undo/Redo.
- PWA ZIP export manifesttel, Service Workerrel és frissítési értesítéssel.
- Külső JSON moduljegyzék és telepíthető deklaratív modulok.

## Modultár
A `modules/registry.json` sorolja fel a külső JSON-modulokat. Új modulnál adj hozzá egy fájlt a `modules/` könyvtárban, majd vedd fel a jegyzékbe. Vagy telepítsd a Designer felületén a Modul telepítése funkcióval. A telepített modul az IndexedDB-ben tárolódik.

Példa modul:
```json
{
  "id": "custom.promo-card",
  "name": "Promo kártya",
  "version": "1.0.0",
  "type": "content",
  "description": "Marketing kártya.",
  "element": {"type":"text","text":"Saját szöveg"}
}
```

A kiadás jelenleg biztonságos, deklaratív JSON-modulokat kezel; tetszőleges JavaScript kód automatikus betöltése nincs engedélyezve. A PWA ikonokat a nyilvános kiadás előtt hozzá kell adni a manifesthez.
