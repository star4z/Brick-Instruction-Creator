[Naudotojo vadovas](../README.md) › Nustatymai ir žinynas

# Trikčių šalinimas ir modelio problemos

Diagnozuokite kabančias detales, trūkstamas LDraw formas ir fizinio spausdinimo mastelio įspėjimus – bei sužinokite, kaip iš naujo sugeneruoti šio vadovo ekrano kopijas.

---

## Modelio problemų tikrintuvas

Kai **Brick Instruction Works** aptinka diagnostinį įspėjimą – pavyzdžiui, tikrai kabančias (nesujungtas) detales, trūkstamas detalių formas, jungčių paklaidos įspėjimus arba žingsnius, kurie yra per maži jūsų pasirinktam fiziniam popieriaus dydžiui – kairiajame šoniniame meniu ant mygtuko **Modelio problemos** (ir ant sutraukto meniu piktogramos) pasirodo ženkliukas.

Atidarykite **Modelio problemos**, kad:

- Peržiūrėtumėte pagal kategorijas suskirstytą visų aptiktų problemų sąrašą.
- Iškart pereitumėte prie paveikto žingsnio ar detalės.
- Atidarytumėte [Kaladėlių biblioteką](../library-and-export/bricks-library.md) arba [Puslapio sąranką](../styling-and-layout/page-setup.md) įspėjimui išspręsti.

---

## Dažniausios problemos ir sprendimai

### Detalės atrodo kaip kubai arba jų trūksta

Jei modelyje naudojamos retos, neoficialios arba neseniai išleistos detalės, kurių dar nėra jūsų naršyklės talpykloje:

![Trūkstamų detalių langas su nepasiekiamų detalių sąrašu prieš žingsnių generavimą](../../../../images/guide/desktop/missing-parts.png)

1. Importavimo metu paraginti spustelėkite **Atsisiųsti trūkstamas detales internetu**, **arba**
2. Atidarykite **Kaladėlių biblioteka → Atsisiųsti ir importuoti**, kad atsisiųstumėte trūkstamas aktyvaus modelio detales, pradinius rinkinius arba importuotumėte vietinį LDraw `complete.zip` / `.dat` failą.

### Kabančių detalių įspėjimai

**Brick Instruction Works** sudaro hibridinį fizinį jungčių grafą (smeigtukai, apatinės pusės jungtys, SNOT šoniniai smeigtukai, strypai / spaustukai, Technic kaiščiai / ašys ir lankstai). Jei detalė pažymėta kaip kabanti:

- Programoje BrickLink Studio arba savo LDraw redaktoriuje patikrinkite, ar detalė tiksliai prijungta (nepaslinkta per dalį smeigtuko), ir importuokite iš naujo per [Išmanųjį pakartotinį importavimą](../library-and-export/saving-and-reimporting.md).
- Sąmoningai atskirtus priedus ar figūrėles **Brick Instruction Works** automatiškai išskiria į atskirus nuoseklius konstravimo žingsnius.

### Žingsniai per maži spausdinimui

Kai perjungiate iš `Pagal ekraną` į fizinį popieriaus dydį (`Letter`, `A4` ir pan.), puslapio sąranka patikrina, ar kiekvienas žingsnis atitinka patogų spausdinimo smeigtukų mastelį (`>= 0,5 cm` vienam smeigtukui). Jei pasirodo įspėjimas:

- Sumažinkite tinklelio tankį (pvz., iki `1-up` arba `2-up`) visoje instrukcijoje skiltyje [Puslapio sąranka](../styling-and-layout/page-setup.md) arba tik konkrečioje vietoje naudodami **Žingsnių intervalo grupę**, **arba**
- Pasirinkite didesnį popieriaus formatą (pvz., `Tabloid` arba `A3`).

---

## Vadovo ekrano kopijų regeneravimas (prisidedantiems)

Kiekviena ekrano kopija aplanke `docs/images/manual/` yra deterministiškai užfiksuojama iš tiesioginio gamybinio rinkinio naudojant Playwright. Sukompiliavę (`npm run build`), atnaujinkite visas 23 ekrano kopijas komanda:

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## Susijusios temos

- [Kaladėlių biblioteka](../library-and-export/bricks-library.md)
- [Puslapio sąranka ir brošiūros maketas](../styling-and-layout/page-setup.md)
- [Projektų išsaugojimas ir išmanusis pakartotinis importavimas](../library-and-export/saving-and-reimporting.md)

---

[← Ankstesnis: Mobilusis ir lietimo patogumas](./mobile-and-touch.md) · [Naudotojo vadovas](../README.md)
