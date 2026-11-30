[Kasutusjuhend](../README.md) › Seaded ja viited

# Tõrkeotsing ja mudeli probleemid

Tuvasta hõljuvad osad, puuduvad LDraw kujundid ja füüsilise trükimõõtkava hoiatused — ning vaata, kuidas selle juhendi ekraanipilte uuesti luua.

---

## Mudeli probleemide inspektor

Kui Brick Instruction Works tuvastab diagnostilise hoiatuse — näiteks tegelikult hõljuvad (ühendamata) osad, puuduvad osakujundid, ühendustolerantsi hoiatused või valitud paberiformaadi jaoks liiga väikesed sammud — ilmub vasakus külgmenüüs nupule **Mudeli probleemid** (ja ahendatud menüüikoonile) märgis.

Ava **Mudeli probleemid**, et:

- Vaadata kõigi tuvastatud probleemide kategooriate kaupa loendit.
- Hüpata otse mõjutatud sammu või osa juurde.
- Avada [Klotside kogu](../library-and-export/bricks-library.md) või [Lehekülje seaded](../styling-and-layout/page-setup.md) hoiatuse lahendamiseks.

---

## Levinud probleemid ja lahendused

### Osad näevad välja kandilised või puuduvad

Kui mudel viitab haruldastele, mitteametlikele või hiljuti ilmunud osadele, mida pole veel sinu brauseri vahemälus:

![Dialoog „Puuduvad osad“, mis loetleb puuduvad osad enne sammude loomist](../../../../images/guide/desktop/missing-parts.png)

1. Klõpsa importimisel küsitava akna peal **Laadi puuduvad osad veebist** **või**
2. Ava **Klotside kogu → Laadi ja impordi**, et laadida aktiivse mudeli puuduvad osad, laadida alla algpaketid või importida kohalik LDraw `complete.zip` / `.dat` fail.

### Hõljuvate osade hoiatused

Brick Instruction Works koostab hübriidse füüsilise ühendusgraafi (nupud, vastasnupud, SNOT külgmised nupud, vardad/klambrid, Technic tihvtid/teljed ja hinged). Kui osa märgitakse hõljuvaks:

- Kontrolli BrickLink Studios või oma LDraw redaktoris, kas osa on täpselt ühendatud (mitte murdosa nupu võrra nihkes), ja impordi uuesti [Nutika uuesti importimise](../library-and-export/saving-and-reimporting.md) kaudu.
- Tahtlikult eraldi olevad tarvikud või figuurid eraldab Brick Instruction Works automaatselt oma järjestatud ehitussammudesse.

### Sammud on printimiseks liiga väikesed

Kui lülitud režiimist `Ekraanile sobiv` füüsilisele paberisuurusele (`Letter`, `A4` jne), kontrollib Lehekülje seaded, kas iga samm vastab mugavale trükimõõtkavale (`>= 0,5 cm` nupu kohta). Kui ilmub hoiatus:

- Vähenda ruudustiku tihedust (nt `1-up` või `2-up`) üldiselt [Lehekülje seadetes](../styling-and-layout/page-setup.md) või kohalikult **Sammuvahemiku grupi** kaudu **või**
- Vali suurem paberiformaat (nt `Tabloid` või `A3`).

---

## Juhendi ekraanipiltide uuesti loomine (kaastöötajatele)

Kõik ekraanipildid kaustas `docs/images/manual/` jäädvustatakse deterministlikult toodangujärgust Playwrighti abil. Pärast ehitamist (`npm run build`) värskenda kõik 23 ekraanipilti käsuga:

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## Seotud teemad

- [Klotside kogu](../library-and-export/bricks-library.md)
- [Lehekülje seaded ja brošüüri paigutus](../styling-and-layout/page-setup.md)
- [Projektide salvestamine ja nutikas uuesti importimine](../library-and-export/saving-and-reimporting.md)

---

[← Eelmine: Mobiili- ja puuteergonoomika](./mobile-and-touch.md) · [Kasutusjuhend](../README.md)
