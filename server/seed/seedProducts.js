require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB } = require('../config/database');
const Product = require('../models/Product');

const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

const products = [
  {
    name: 'Oversized Training T-Shirt',
    price: 899,
    description:
      'Volnější tréninkové tričko s pokleslými rameny a těžší bavlnou. Střih nechává prostor při dřepu i shybu a po tréninku drží tvar.',
    image: '/assets/images/tee-oversized.jpg',
    category: 'Trička',
    details: {
      badge: 'Skladem',
      fit: 'Volný střih',
      collectionTitle: 'Řada Hala',
      collectionText: 'Trička na delší sérii. Ramena zůstávají volná a lem se po praní nekroutí.',
      color: 'Černá',
      sku: 'GS-OV-041',
      headline: 'Místo na další opakování.',
      features: [
        'Pokleslá ramena, která netáhnou při shybu',
        'Těžší bavlna drží tvar pod činkou',
        'Rovný lem, který se po praní nekroutí',
      ],
      featureFacts: ['Volný střih', 'Těžší bavlna', 'Rovný lem'],
      modelInfo: 'Model měří 186 cm a nosí velikost L.',
      material: '100 % bavlna',
      care: 'Prát naruby na 30 °C. Nebělit. Sušit zavěšené.',
      sizes,
    },
  },
  {
    name: 'Essential Performance Tee',
    price: 749,
    description:
      'Přiléhavější tričko z prodyšné směsi, které odvádí pot a neslepí se na tělo. Vhodné pod mikinu i samostatně na intervaly.',
    image: '/assets/images/tee-essential.jpg',
    category: 'Trička',
    details: {
      badge: 'Skladem',
      fit: 'Přiléhavý střih',
      collectionTitle: 'Řada Interval',
      collectionText: 'Kratší a lehčí trička na tempo, která schnou dřív, než dojdete do šatny.',
      color: 'Tmavě šedá',
      sku: 'GS-PF-018',
      headline: 'Na těle, ale netísní.',
      features: [
        'Přiléhavý střih bez zipů a sítí',
        'Směs, která odvádí pot od těla',
        'Krátký rukáv končí nad bicepsem',
      ],
      featureFacts: ['Přiléhavý střih', 'Odvádí pot', 'Rychle schne'],
      modelInfo: 'Model měří 180 cm a nosí velikost M.',
      material: '88 % polyester, 12 % elastan',
      care: 'Prát na 30 °C. Nežehlit. Nesušit v bubnové sušičce.',
      sizes,
    },
  },
  {
    name: 'Classic Gym T-Shirt',
    price: 649,
    description:
      'Rovný střih a hustší úplet na každodenní posilovnu. Výstřih drží tvar i po opakovaném praní a švy netlačí pod činkou.',
    image: '/assets/images/tee-classic.jpg',
    category: 'Trička',
    details: {
      badge: 'Skladem',
      fit: 'Rovný střih',
      collectionTitle: 'Řada Denně',
      collectionText: 'Jednoduchá trička do haly, která vypadají stejně v pondělí i po měsíci praní.',
      color: 'Antracit',
      sku: 'GS-CL-007',
      headline: 'Na každý trénink v týdnu.',
      features: [
        'Rovný střih bez zúžení v pase',
        'Hustší úplet drží výstřih',
        'Ploché švy pod činkou netlačí',
      ],
      featureFacts: ['Rovný střih', 'Hustší úplet', 'Ploché švy'],
      modelInfo: 'Model měří 183 cm a nosí velikost L.',
      material: '92 % bavlna, 8 % elastan',
      care: 'Prát na 40 °C naruby. Žehlit na střední stupeň. Nebělit.',
      sizes,
    },
  },
  {
    name: 'Lightweight Training Shirt',
    price: 799,
    description:
      'Lehké tričko na běh a teplejší halu. Tkanina rychle schne, rukávy končí nad bicepsem a nepřekáží při opakování.',
    image: '/assets/images/tee-lightweight.jpg',
    category: 'Trička',
    details: {
      badge: 'Skladem',
      fit: 'Lehký tréninkový střih',
      collectionTitle: 'Řada Tempo',
      collectionText: 'Tenčí trička na běh a teplou halu. Málo látky, málo věcí, které překáží.',
      color: 'Bílá',
      sku: 'GS-LT-022',
      headline: 'Méně látky, víc vzduchu.',
      features: [
        'Lehký úplet schne po běhu',
        'Rukáv končí nad bicepsem',
        'Prodyšná záda bez síťovaných panelů',
      ],
      featureFacts: ['Lehký úplet', 'Krátký rukáv', 'Rychle schne'],
      modelInfo: 'Model měří 176 cm a nosí velikost S.',
      material: '70 % polyester, 30 % bavlna',
      care: 'Prát na 30 °C. Nesušit na přímém topení. Nežehlit potisk, tričko je bez potisku.',
      sizes,
    },
  },
  {
    name: 'Everyday Sports Tee',
    price: 599,
    description:
      'Jednoduché sportovní tričko na cestu do haly i na volný den. Neutrální střih se dá nosit samostatně a snadno se vrství.',
    image: '/assets/images/tee-everyday.jpg',
    category: 'Trička',
    details: {
      badge: 'Skladem',
      fit: 'Neutrální střih',
      collectionTitle: 'Řada Mimo halu',
      collectionText: 'Trička, která jdou z tréninku rovnou ven. Bez loga přes celá prsa.',
      color: 'Písková',
      sku: 'GS-ED-003',
      headline: 'Z haly rovnou ven.',
      features: [
        'Neutrální střih na vrstvení',
        'Měkčí bavlna na celý den',
        'Žádný velký potisk',
      ],
      featureFacts: ['Neutrální střih', 'Měkká bavlna', 'Bez potisku'],
      modelInfo: 'Model měří 182 cm a nosí velikost M.',
      material: '100 % česaná bavlna',
      care: 'Prát na 30 °C s podobnými barvami. Sušit zavěšené. Žehlit naruby.',
      sizes,
    },
  },
];

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error('Chybí MONGO_URI v souboru .env');
  }
  await connectDB(process.env.MONGO_URI);
  await Product.deleteMany({});
  const inserted = await Product.insertMany(products);
  console.log(`Vloženo ${inserted.length} produktů.`);
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error('Seed selhal.');
  console.error(error.message);
  process.exit(1);
});
