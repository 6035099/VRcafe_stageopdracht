# VRCafe Haarlem Todo App 🎮

Een moderne, responsieve todo-applicatie gebouwd met Astro voor de stage-opdracht van VRCafe Haarlem. De app heeft een donker gaming/VR-thema met neon-accenten en biedt een complete taakbeheer-ervaring.

![VRCafe Haarlem Todo App](public/logo.svg)

## 📋 Over het Project

Deze todo-app is speciaal ontworpen voor VRCafe Haarlem en combineert functionaliteit met een stijlvolle, moderne uitstraling die past bij de gaming/VR-industrie. De app werkt volledig client-side met LocalStorage, waardoor geen backend nodig is.

## 🛠️ Gebruikte Technieken

- **[Astro](https://astro.build/)** - Modern web framework voor snelle, content-gerichte websites
- **HTML5** - Semantische markup met header, main, section, aside, en footer
- **CSS3** - Custom properties, flexbox, grid, animaties, en responsive design
- **JavaScript (ES6+)** - Vanilla JS voor alle interactieve functionaliteit
- **LocalStorage API** - Voor persistente data-opslag
- **Google Fonts (Inter)** - Moderne, leesbare typografie

## ✨ Functionaliteiten

### Taken Beheren
- ✅ Taken toevoegen met beschrijving
- ✅ Categorie toewijzen aan taken
- ✅ Optionele deadline (datum) instellen
- ✅ Taken markeren als voltooid
- ✅ Taken verwijderen met animatie
- ✅ Alle voltooide taken in één keer verwijderen

### Categorieën
- ✅ 4 standaard categorieën: Werk, Persoonlijk, School, Vrije tijd
- ✅ Nieuwe categorieën toevoegen
- ✅ Badge met aantal openstaande taken per categorie
- ✅ Progressiebalk per categorie

### Filteren & Sorteren
- ✅ Filter op: Alle taken, Onvoltooide, Voltooide
- ✅ Sorteer op: Nieuwste eerst, Oudste eerst, Op datum
- ✅ Filter per categorie via sidebar of dropdown

### Data Persistentie
- ✅ Taken worden opgeslagen in LocalStorage
- ✅ Categorieën worden opgeslagen in LocalStorage
- ✅ Data blijft behouden na herladen van de pagina

### Responsive Design
- ✅ Desktop: Sidebar voor categorieën
- ✅ Tablet/Mobiel: Dropdown voor categorieën
- ✅ Alle elementen zijn klikbaar en leesbaar op kleine schermen

## 🎨 Creatieve Verbeteringen

1. **VR-Geïnspireerd Logo** - Custom SVG logo met VR-headset design in neon-kleuren
2. **Glow Effects** - Subtiele neon-glows op actieve elementen
3. **Smooth Animaties** - Slide-in/out animaties bij toevoegen/verwijderen van taken
4. **Dynamische Achtergrond** - Gradient achtergrond met radiale glows
5. **Datum Highlighting** - Vandaag/morgen/verlopen datums worden anders weergegeven
6. **Custom Scrollbar** - Gestylede scrollbar passend bij het thema
7. **Keyboard Shortcuts** - Ctrl/Cmd + Enter om snel taken toe te voegen
8. **Collapsible Categorieën** - Categorieën kunnen in/uitgeklapt worden
9. **Empty States** - Vriendelijke berichten wanneer er geen taken zijn
10. **Focus Styles** - Accessibility-vriendelijke focus indicators

## 🚀 Lokaal Starten

### Vereisten
- Node.js 18 of hoger
- npm of yarn

### Installatie

```bash
# Clone of navigeer naar de project folder
cd stageopdracht

# Installeer dependencies
npm install

# Start de development server
npm run dev
```

De app is nu beschikbaar op `http://localhost:4321`

### Andere Commando's

```bash
# Bouw voor productie
npm run build

# Preview productie build
npm run preview
```

## 📁 Project Structuur

```
stageopdracht/
├── public/
│   ├── favicon.ico
│   ├── favicon.svg
│   └── logo.svg              # VRCafe logo (VR headset)
├── src/
│   ├── pages/
│   │   └── index.astro       # Hoofdpagina met HTML structuur
│   ├── scripts/
│   │   └── todo.js           # Alle JavaScript logica
│   └── styles/
│       └── global.css        # Alle CSS styling
├── astro.config.mjs          # Astro configuratie
├── package.json
├── tsconfig.json
└── README.md
```

## 🌐 Deployment

De app is geoptimaliseerd voor deployment op:

### Netlify
```bash
npm run build
# Upload de 'dist' folder naar Netlify
```

### Vercel
```bash
npm run build
# Vercel detecteert automatisch Astro projecten
```

### GitHub Pages
```bash
# Voeg in astro.config.mjs toe:
# site: 'https://username.github.io',
# base: '/repo-name',

npm run build
# Push de 'dist' folder naar gh-pages branch
```

## 📱 Browser Ondersteuning

- Chrome (laatste 2 versies)
- Firefox (laatste 2 versies)
- Safari (laatste 2 versies)
- Edge (laatste 2 versies)

## 🎓 Stage-opdracht

Dit project is gemaakt als onderdeel van een stage-opdracht voor **VRCafe Haarlem**. Het demonstreert:

- Frontend development vaardigheden
- Werken met moderne web frameworks (Astro)
- Responsief webdesign
- JavaScript DOM manipulatie
- Lokale data opslag met Web APIs
- Clean code principes

## 📄 Licentie

Dit project is gemaakt voor educatieve doeleinden als onderdeel van een stage-opdracht.

---

Gemaakt met ❤️ voor VRCafe Haarlem
