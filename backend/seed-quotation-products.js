import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

dotenv.config({ path: new URL('.env', import.meta.url) });

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  charset: 'utf8mb4',
});

const categories = [
  ['Indoor Plants', null],
  ['Air Purifying Plants', null],
  ['Outdoor Plants', null],
  ['Flowering Plants', null],
  ['Hanging Plants', null],
  ['Palms & Landscaping', null],
  ['Fruit Plants', null],
  ['Groundcovers & Hedges', null],
];

const products = [
  ['Snake Plant (Sansevieria Green)', 'QTN-001', 'Air Purifying Plants', 'Indoor Foliage', '6" Bag', 40, 60],
  ['Snake Plant (Laurentii / Variegated)', 'QTN-002', 'Air Purifying Plants', 'Indoor Foliage', '6" Bag', 60, 90],
  ['Snake Plant (Dwarf Hahnii)', 'QTN-003', 'Air Purifying Plants', 'Indoor Foliage', '4" Bag', 35, 50],
  ['ZZ Plant (Zamioculcas)', 'QTN-004', 'Indoor Plants', 'Indoor Foliage', '6" Bag', 90, 140],
  ['Peace Lily (Desi)', 'QTN-005', 'Air Purifying Plants', 'Indoor Foliage', '4"–6" Bag', 25, 45],
  ['Peace Lily (Imported / Large)', 'QTN-006', 'Indoor Plants', 'Indoor Foliage', '6"–8" Bag', 120, 180],
  ['Spider Plant (Chlorophytum)', 'QTN-007', 'Air Purifying Plants', 'Indoor Foliage', '4"–6" Bag', 30, 60],
  ['Money Plant (Golden Pothos)', 'QTN-008', 'Hanging Plants', 'Indoor Foliage', '4" Bag', 20, 35],
  ['Marble Queen Pothos', 'QTN-009', 'Hanging Plants', 'Indoor Foliage', '4"–6" Bag', 40, 60],
  ['Neon Pothos', 'QTN-010', 'Hanging Plants', 'Indoor Foliage', '4"–6" Bag', 40, 60],
  ['Syngonium (Green / White Butterfly)', 'QTN-011', 'Indoor Plants', 'Indoor Foliage', '4" Bag', 25, 40],
  ['Syngonium (Pink)', 'QTN-012', 'Indoor Plants', 'Indoor Foliage', '4"–6" Bag', 45, 70],
  ['Philodendron Xanadu', 'QTN-013', 'Indoor Plants', 'Indoor Foliage', '6" Bag', 60, 80],
  ['Philodendron Oxycardium (Heartleaf)', 'QTN-014', 'Hanging Plants', 'Indoor Foliage', '4"–6" Bag', 40, 60],
  ['Philodendron Birkin', 'QTN-015', 'Indoor Plants', 'Indoor Foliage', '6" Bag', 150, 220],
  ['Aglaonema (Lipstick / Red)', 'QTN-016', 'Indoor Plants', 'Indoor Foliage', '6" Bag', 120, 180],
  ['Aglaonema (Snow White)', 'QTN-017', 'Indoor Plants', 'Indoor Foliage', '6" Bag', 110, 160],
  ['Dieffenbachia (Dumb Cane)', 'QTN-018', 'Indoor Plants', 'Indoor Foliage', '6"–8" Bag', 80, 120],
  ['Dracaena (Song of India)', 'QTN-019', 'Indoor Plants', 'Indoor Foliage', '6" Bag', 30, 60],
  ['Dracaena (Mahatma / Red)', 'QTN-020', 'Indoor Plants', 'Indoor Foliage', '6" Bag', 40, 70],
  ['Dracaena (Golden Milky)', 'QTN-021', 'Indoor Plants', 'Indoor Foliage', '6"–8" Bag', 120, 150],
  ['China Doll (Radermachera)', 'QTN-022', 'Indoor Plants', 'Indoor Foliage', '4"–10" Bag', 25, 110],
  ['Coleus (Assorted Colors)', 'QTN-023', 'Flowering Plants', 'Indoor Foliage', '4" Bag (1 ft)', 15, 20],
  ['Croton Petra', 'QTN-024', 'Indoor Plants', 'Indoor Foliage', '6"–8" Bag', 80, 250],
  ['Lucky Bamboo (2/3 Layer Stalk)', 'QTN-025', 'Indoor Plants', 'Indoor Foliage', 'Pot / Hydro', 80, 150],
  ['Hibiscus (Desi Red / Pink)', 'QTN-026', 'Flowering Plants', 'Outdoor Flowering Shrub', '1–1.5 ft Bag', 25, 35],
  ['Hibiscus (Pune / Hybrid Varieties)', 'QTN-027', 'Flowering Plants', 'Outdoor Flowering Shrub', '1.5–2 ft Bag', 45, 80],
  ['Ixora / Rongon (Dwarf Red/Pink/Yellow)', 'QTN-028', 'Flowering Plants', 'Outdoor Flowering Shrub', '1 ft Bag', 35, 45],
  ['Ixora / Rongon (Tall)', 'QTN-029', 'Flowering Plants', 'Outdoor Flowering Shrub', '1.5–2 ft Bag', 40, 60],
  ['Tagar (Single / Pinwheel)', 'QTN-030', 'Flowering Plants', 'Outdoor Flowering Shrub', '1 ft Bag', 15, 20],
  ['Tagar (Double / Chandni)', 'QTN-031', 'Flowering Plants', 'Outdoor Flowering Shrub', '1.5 ft Bag', 25, 35],
  ['Chinese Tagar (Dwarf)', 'QTN-032', 'Flowering Plants', 'Outdoor Flowering Shrub', '6"–1 ft Bag', 15, 20],
  ['Kamini (Murraya Paniculata)', 'QTN-033', 'Outdoor Plants', 'Hedge Shrub', '1 ft Bag', 15, 25],
  ['Dwarf Table Kamini', 'QTN-034', 'Outdoor Plants', 'Hedge Shrub', '4"–6" Bag', 35, 50],
  ['Bougainvillea (Desi Colors)', 'QTN-035', 'Flowering Plants', 'Climber', '1.5–2 ft Bag', 35, 50],
  ['Bougainvillea (Hybrid / Multi-graft)', 'QTN-036', 'Flowering Plants', 'Climber', '2–3 ft Bag', 150, 250],
  ['Gardenia (Gandharaj)', 'QTN-037', 'Flowering Plants', 'Outdoor Flowering Shrub', '1.5 ft Bag', 35, 50],
  ['Jasmine (Beli / Mogra)', 'QTN-038', 'Flowering Plants', 'Climber', '1 ft Bag', 25, 40],
  ['Night-Blooming Jasmine (Shiuli / Parijat)', 'QTN-039', 'Flowering Plants', 'Outdoor Flowering Shrub', '1.5–2 ft Bag', 30, 45],
  ['Madhumalti (Rangoon Creeper)', 'QTN-040', 'Flowering Plants', 'Climber', '1.5–2 ft Bag', 30, 45],
  ['Allamanda (Yellow / Purple Bush)', 'QTN-041', 'Flowering Plants', 'Outdoor Flowering Shrub', '1.5 ft Bag', 35, 50],
  ['Tecoma (Yellow / Orange Bells)', 'QTN-042', 'Flowering Plants', 'Outdoor Flowering Shrub', '1.5–2 ft Bag', 30, 45],
  ['Plumeria / Champa (White / Pink / Red)', 'QTN-043', 'Flowering Plants', 'Outdoor Flowering Shrub', '2–3 ft Bag', 120, 350],
  ['Oleander / Karabi', 'QTN-044', 'Flowering Plants', 'Outdoor Flowering Shrub', '1.5–2 ft Bag', 35, 80],
  ['Mussanda (Pink / White / Red)', 'QTN-045', 'Flowering Plants', 'Outdoor Flowering Shrub', '1.5–2 ft Bag', 60, 100],
  ['Jatropha', 'QTN-046', 'Outdoor Plants', 'Outdoor Shrub', '1.5 ft Bag', 30, 45],
  ['Lantana (Assorted Colors)', 'QTN-047', 'Flowering Plants', 'Groundcover', '6"–1 ft Bag', 15, 25],
  ['Aparajita (Blue / White Clitoria)', 'QTN-048', 'Flowering Plants', 'Climber', '1 ft Bag', 20, 30],
  ['Rose (Hybrid Tea / Dutch Varieties)', 'QTN-049', 'Flowering Plants', 'Rose Bush', '1–1.5 ft Bag', 40, 60],
  ['Rose (Miniature / Button Rose)', 'QTN-050', 'Flowering Plants', 'Rose Bush', '1 ft Bag', 35, 50],
  ['Marigold (Inca / African)', 'QTN-051', 'Flowering Plants', 'Seasonal Flower', 'Sapling / 4" Bag', 12, 18],
  ['Marigold (French)', 'QTN-052', 'Flowering Plants', 'Seasonal Flower', 'Sapling / 4" Bag', 12, 18],
  ['Petunia', 'QTN-053', 'Flowering Plants', 'Seasonal Flower', '4" Bag', 15, 25],
  ['Chrysanthemum (Chandramallika)', 'QTN-054', 'Flowering Plants', 'Seasonal Flower', '4"–6" Bag', 20, 35],
  ['Dahlia', 'QTN-055', 'Flowering Plants', 'Seasonal Flower', '4"–6" Bag', 25, 40],
  ['Dianthus', 'QTN-056', 'Flowering Plants', 'Seasonal Flower', '4" Bag', 15, 25],
  ['Salvia', 'QTN-057', 'Flowering Plants', 'Seasonal Flower', '4" Bag', 15, 25],
  ['Vinca / Nayantara (Hybrid)', 'QTN-058', 'Flowering Plants', 'Seasonal Flower', '4" Bag', 15, 25],
  ['Portulaca / Moss Rose', 'QTN-059', 'Flowering Plants', 'Groundcover', '4" Bag', 15, 20],
  ['Zinnia', 'QTN-060', 'Flowering Plants', 'Seasonal Flower', '4" Bag', 15, 25],
  ['Duranta (Golden / Green Hedge)', 'QTN-061', 'Groundcovers & Hedges', 'Hedge', 'Sapling Bag', 10, 12],
  ['Alternanthera (Red / Green Hedge)', 'QTN-062', 'Groundcovers & Hedges', 'Hedge', 'Sapling Bag', 10, 15],
  ['Rhoeo (Boat Lily / Oyster Plant)', 'QTN-063', 'Groundcovers & Hedges', 'Groundcover', '4"–6" Bag', 20, 35],
  ['Wedelia (Yellow Groundcover)', 'QTN-064', 'Groundcovers & Hedges', 'Groundcover', '4" Bag', 12, 18],
  ['Ribbon Grass / Ophiopogon', 'QTN-065', 'Groundcovers & Hedges', 'Groundcover', '4" Bag', 15, 25],
  ['Areca Palm (Garden Size)', 'QTN-066', 'Palms & Landscaping', 'Palm', '3–4 ft Bag', 120, 150],
  ['Areca Palm (Table / Dwarf)', 'QTN-067', 'Palms & Landscaping', 'Palm', '1–1.5 ft Bag', 60, 90],
  ['Foxtail Palm', 'QTN-068', 'Palms & Landscaping', 'Palm', '5–7 ft+ Bag', 400, 1100],
  ['Bottle Palm', 'QTN-069', 'Palms & Landscaping', 'Palm', '4–6 ft Bag', 350, 600],
  ['Raphis (Lady) Palm', 'QTN-070', 'Palms & Landscaping', 'Palm', '2–3 ft Bag', 200, 350],
  ['Cycas (Sago) Palm', 'QTN-071', 'Palms & Landscaping', 'Palm', '1.5–2 ft Bag', 250, 450],
  ['Bismarckia (Silver) Palm', 'QTN-072', 'Palms & Landscaping', 'Palm', '3–4 ft Bag', 600, 1200],
  ['Phoenix Palm', 'QTN-073', 'Palms & Landscaping', 'Palm', '3–4 ft Bag', 250, 450],
  ['Thuja / Morpankhi', 'QTN-074', 'Palms & Landscaping', 'Conifer', '2–3 ft Bag', 120, 200],
  ['Araucaria Cookii (Christmas Tree)', 'QTN-075', 'Palms & Landscaping', 'Conifer', '2–3 ft Bag', 250, 400],
  ['Golden Juniperus', 'QTN-076', 'Palms & Landscaping', 'Conifer', '2–3 ft Bag', 200, 300],
  ['Ficus Panda', 'QTN-077', 'Palms & Landscaping', 'Ficus', '1–1.5 ft Bag', 35, 60],
  ['Ficus Benjamina (Green / Black)', 'QTN-078', 'Palms & Landscaping', 'Ficus', '3–5 ft Bag', 150, 800],
  ['Ficus Starlight (Variegated)', 'QTN-079', 'Palms & Landscaping', 'Ficus', '2–3 ft Bag', 150, 250],
  ['Eugenia (Topiary / Hedge)', 'QTN-080', 'Palms & Landscaping', 'Topiary / Hedge', '2–4 ft Bag', 150, 650],
  ['Mango (Himsagar / Langra / Amrapali)', 'QTN-081', 'Fruit Plants', 'Grafted Mango', '2–3 ft Grafted', 120, 220],
  ['Mango (All-Time / Katimon / Thai)', 'QTN-082', 'Fruit Plants', 'Grafted Mango', '2–3 ft Grafted', 180, 300],
  ['Mango (Miyazaki / Ambika / Banana)', 'QTN-083', 'Fruit Plants', 'Grafted Mango', '2–3 ft Grafted', 250, 499],
  ['Guava (Allahabad Safeda / L49)', 'QTN-084', 'Fruit Plants', 'Grafted Guava', '2–3 ft Grafted', 120, 250],
  ['Guava (Thai Pink / Red Diamond)', 'QTN-085', 'Fruit Plants', 'Grafted Guava', '2–3 ft Grafted', 200, 350],
  ['Lemon (Kagzi / Pati / Gandharaj)', 'QTN-086', 'Fruit Plants', 'Grafted Citrus', '1.5–2 ft Grafted', 60, 120],
  ['Sweet Malta / Mosambi', 'QTN-087', 'Fruit Plants', 'Grafted Citrus', '2–3 ft Grafted', 150, 299],
  ['Apple Ber (Ball Sundari / Miss India)', 'QTN-088', 'Fruit Plants', 'Grafted Fruit', '2–3 ft Grafted', 120, 249],
  ['Litchi (Muzaffarpur / Shahi)', 'QTN-089', 'Fruit Plants', 'Grafted Fruit', '2–3 ft Grafted', 200, 349],
  ['Jackfruit (Vietnam All-Time)', 'QTN-090', 'Fruit Plants', 'Grafted Fruit', '2–3 ft Grafted', 250, 399],
  ['Sapota / Chikoo (Kalipatti)', 'QTN-091', 'Fruit Plants', 'Grafted Fruit', '2–3 ft Grafted', 150, 250],
  ['Water Apple / Jamrul (Red / White)', 'QTN-092', 'Fruit Plants', 'Grafted Fruit', '2 ft Grafted', 60, 150],
  ['Black Jamun (Seedless / Thai)', 'QTN-093', 'Fruit Plants', 'Grafted Fruit', '1.5–2 ft Grafted', 49, 120],
  ['Dragon Fruit (Red / White Flesh)', 'QTN-094', 'Fruit Plants', 'Rooted Cutting', 'Cutting / Rooted', 15, 150],
  ['Coconut (Kerala Dwarf / Malaysian Hybrid)', 'QTN-095', 'Fruit Plants', 'Palm Fruit', '3–4 ft Bag', 300, 599],
  ['Supari / Areca Nut (Mohitnagar / Mangala)', 'QTN-096', 'Fruit Plants', 'Palm Fruit', '2–3 ft Bag', 60, 120],
  ['Krishnachura / Radhachura', 'QTN-097', 'Outdoor Plants', 'Ornamental Tree', '3–5 ft Bag', 40, 120],
  ['Bakul / Neem / Mahogany', 'QTN-098', 'Outdoor Plants', 'Ornamental Tree', '2–4 ft Bag', 25, 80],
  ['Natural Lawn Grass (Doob / Bermuda)', 'QTN-099', 'Groundcovers & Hedges', 'Lawn Grass', 'Per Sq. Ft. Slab', 3, 7],
  ['Natural Lawn Grass (Mexican / Selection 1)', 'QTN-100', 'Groundcovers & Hedges', 'Lawn Grass', 'Per Sq. Ft. Slab', 10, 15],
];

try {
  for (const [name, parent] of categories) {
    await pool.execute(
      'INSERT IGNORE INTO categories (name, parent_id) VALUES (?, ?)',
      [name, parent],
    );
  }

  for (const [name, sku, category, subcategory, size, low, high] of products) {
    const description = `${subcategory} | Approx. size: ${size} | Indicative rate: Rs ${low} – Rs ${high}`;
    await pool.execute(
      `INSERT INTO products
        (name, sku, category, subcategory, description, price, stock, is_bestseller, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 25, 0, 1)
       ON DUPLICATE KEY UPDATE
        name = VALUES(name),
        category = VALUES(category),
        subcategory = VALUES(subcategory),
        description = VALUES(description),
        price = VALUES(price),
        is_active = VALUES(is_active)`,
      [name, sku, category, subcategory, description, low],
    );
  }

  console.log(`Seeded ${products.length} quotation products.`);
} finally {
  await pool.end();
}
