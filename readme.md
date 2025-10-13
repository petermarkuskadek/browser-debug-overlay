# Browser Debug Overlay

Tento projekt poskytuje jednoduchý JavaScriptový overlay pre debugovanie priamo v prehliadači. Umožňuje zobrazovať diagnostické informácie, logy alebo iné dôležité správy priamo na stránke počas vývoja.

## Použitie

1. Skopírujte súbor `on-screen-debugger.js` do vášho projektu.
2. Pridajte tento skript do vašej HTML stránky <b>ako prvý priamo za otvárací <head> tag</b>:

```html
<head>
	<script src="on-screen-debugger.js"></script>
	<!-- ostatné tagy -->
</head>
```
3. Používajte API overlayu na zobrazovanie správ podľa potreby (viď dokumentáciu v kóde).

## Funkcionalita
- Zobrazenie debug správ priamo na stránke
- Možnosť prispôsobenia vzhľadu overlayu
- Jednoduchá integrácia bez závislostí

## Príklad použitia

```js
window.debugOverlay.log('Ahoj svet!');
```

## Autor
Peter Markuška DEK

## Licencia
MIT
