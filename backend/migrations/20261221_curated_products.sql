INSERT IGNORE INTO products
  (name, sku, category, subcategory, description, price, sale_price, stock, image_url, is_bestseller)
VALUES
  ('Red Diamond Guava (Grafted)', 'MRN-001', 'Fruit Plants', 'Grafted Guava', 'Grafted red-flesh guava sapling for a home garden or small orchard.', 1199, 439, 0, NULL, 0),
  ('Gurmar (Gymnema sylvestre)', 'MRN-002', 'Outdoor Plants', 'Medicinal Climber', 'A tropical climbing plant for warm outdoor gardens.', 999, 350, 0, NULL, 0),
  ('Neem Tree (Azadirachta indica)', 'MRN-003', 'Outdoor Plants', 'Shade Tree', 'A hardy neem tree for sunny gardens and outdoor landscapes.', 899, 350, 0, NULL, 0),
  ('Clove Tree (Laung)', 'MRN-004', 'Outdoor Plants', 'Spice Tree', 'An aromatic clove tree suited to warm, humid growing conditions.', 1199, 470, 0, NULL, 0),
  ('Green Cardamom (Elaichi)', 'MRN-005', 'Outdoor Plants', 'Spice Plant', 'A shade-loving cardamom plant for warm, humid gardens or sheltered pots.', 999, 310, 0, NULL, 0),
  ('Coconut Palm (Cocos nucifera)', 'MRN-006', 'Fruit Plants', 'Tropical Palm', 'A tropical coconut palm for spacious gardens in suitable warm climates.', 1999, 770, 0, NULL, 0),
  ('Zebra Haworthia Succulent', 'MRN-007', 'Succulents & Cactus', 'Haworthia', 'A compact, striped succulent for bright indoor spaces and easy-care collections.', 999, 350, 0, NULL, 0),
  ('Zebra Haworthia with Pot', 'MRN-008', 'Succulents & Cactus', 'Haworthia', 'A compact zebra-striped Haworthia presented with a pot for a desk or shelf.', 999, 330, 0, NULL, 0),
  ('Philodendron Birkin with Pot', 'MRN-009', 'Indoor Plants', 'Foliage Plant', 'A patterned foliage houseplant presented with a pot for bright, indirect light.', 1199, 370, 0, NULL, 0),
  ('Pink Syngonium (Arrowhead Plant)', 'MRN-010', 'Indoor Plants', 'Foliage Plant', 'Pink arrowhead foliage for a bright indoor corner or sheltered balcony.', 999, 260, 0, NULL, 0),
  ('Sansevieria Laurentii with Self-Watering Pot', 'MRN-011', 'Indoor Plants', 'Snake Plant', 'A variegated, upright snake plant presented with a self-watering pot.', 2999, 950, 0, NULL, 0),
  ('Golden Snake Plant with Pot', 'MRN-012', 'Indoor Plants', 'Snake Plant', 'A golden-edged snake plant presented with a pot for a home or office.', 1199, 430, 0, NULL, 0),
  ('Night Queen (Epiphyllum oxypetalum)', 'MRN-013', 'Flowering Plants', 'Night-Blooming Cactus', 'A night-blooming epiphyllum known for its large, fragrant flowers.', 999, 270, 0, NULL, 0),
  ('Bird of Paradise (Strelitzia reginae)', 'MRN-014', 'Flowering Plants', 'Tropical Ornamental', 'A tropical ornamental plant with bold foliage and distinctive flowers.', 1199, 330, 0, NULL, 0),
  ('Blue Hibiscus', 'MRN-015', 'Flowering Plants', 'Hibiscus', 'A flowering hibiscus variety for bright gardens in warm conditions.', 999, 240, 0, NULL, 0),
  ('Multicolour Lisianthus (Pack of 1)', 'MRN-016', 'Flowering Plants', 'Lisianthus', 'A multicolour lisianthus plant for adding soft seasonal colour to a garden.', 899, 239, 0, NULL, 0),
  ('Multicolour Lisianthus (Pack of 2)', 'MRN-017', 'Flowering Plants', 'Lisianthus', 'Two multicolour lisianthus plants for a coordinated seasonal display.', 1499, 399, 0, NULL, 0),
  ('Bright Pink Lisianthus Nandini (Pack of 1)', 'MRN-018', 'Flowering Plants', 'Lisianthus', 'A bright pink Nandini lisianthus plant for a colourful seasonal display.', 999, 250, 0, NULL, 0);

INSERT IGNORE INTO products
  (name, sku, category, subcategory, description, price, stock)
VALUES
  ('Alphonso Mango Sapling', 'FRU-001', 'Fruit Plants', 'Grafted Mango', 'Grafted Alphonso mango sapling for a warm home garden.', 399, 25),
  ('Himsagar Mango Sapling', 'FRU-002', 'Fruit Plants', 'Grafted Mango', 'Grafted Himsagar mango sapling for outdoor planting.', 299, 25),
  ('Amrapali Mango Sapling', 'FRU-003', 'Fruit Plants', 'Grafted Mango', 'Dwarf Amrapali mango sapling suitable for home orchards.', 349, 25),
  ('Banana Plant (G9)', 'FRU-004', 'Fruit Plants', 'Tropical Fruit', 'High-yielding G9 banana plant for warm climates.', 199, 25),
  ('Red Flesh Guava Sapling', 'FRU-005', 'Fruit Plants', 'Grafted Guava', 'Grafted red-flesh guava sapling for home gardens.', 249, 25),
  ('Allahabad Safeda Guava Sapling', 'FRU-006', 'Fruit Plants', 'Grafted Guava', 'Traditional Allahabad Safeda guava sapling.', 249, 25),
  ('Kagzi Lemon Sapling', 'FRU-007', 'Fruit Plants', 'Grafted Citrus', 'Grafted Kagzi lemon sapling for pots or gardens.', 199, 25),
  ('Sweet Orange Sapling', 'FRU-008', 'Fruit Plants', 'Grafted Citrus', 'Grafted sweet orange sapling for suitable warm regions.', 299, 25),
  ('Mosambi Sapling', 'FRU-009', 'Fruit Plants', 'Grafted Citrus', 'Grafted Mosambi citrus sapling for home growing.', 299, 25),
  ('Pomegranate Sapling', 'FRU-010', 'Fruit Plants', 'Grafted Fruit', 'Grafted pomegranate sapling with ornamental flowers.', 349, 25),
  ('Papaya Plant (Red Lady)', 'FRU-011', 'Fruit Plants', 'Tropical Fruit', 'Fast-growing Red Lady papaya plant for warm locations.', 199, 25),
  ('Litchi Sapling', 'FRU-012', 'Fruit Plants', 'Grafted Fruit', 'Grafted litchi sapling for a spacious garden.', 399, 25),
  ('Jackfruit Sapling', 'FRU-013', 'Fruit Plants', 'Grafted Fruit', 'Grafted jackfruit sapling for tropical climates.', 349, 25),
  ('Sapota (Chikoo) Sapling', 'FRU-014', 'Fruit Plants', 'Grafted Fruit', 'Kalipatti variety sapota sapling for home orchards.', 299, 25),
  ('Black Jamun Sapling', 'FRU-015', 'Fruit Plants', 'Grafted Fruit', 'Seedless or Thai black jamun sapling for outdoor planting.', 249, 25),
  ('Dragon Fruit Plant (Red Flesh)', 'FRU-016', 'Fruit Plants', 'Rooted Cutting', 'Rooted red-flesh dragon fruit cutting.', 199, 25),
  ('Dragon Fruit Plant (White Flesh)', 'FRU-017', 'Fruit Plants', 'Rooted Cutting', 'Rooted white-flesh dragon fruit cutting.', 149, 25),
  ('Amla (Indian Gooseberry) Sapling', 'FRU-018', 'Fruit Plants', 'Grafted Fruit', 'Hardy amla sapling for sunny Indian gardens.', 249, 25),
  ('Custard Apple Sapling', 'FRU-019', 'Fruit Plants', 'Grafted Fruit', 'Grafted custard apple sapling for warm regions.', 299, 25),
  ('Apple Ber Sapling', 'FRU-020', 'Fruit Plants', 'Grafted Fruit', 'Grafted apple ber sapling for home fruit gardens.', 249, 25),
  ('Indian Tamarind Sapling', 'FRU-021', 'Fruit Plants', 'Fruit Tree', 'Indian tamarind sapling for large outdoor gardens.', 299, 25),
  ('Cashew Sapling', 'FRU-022', 'Fruit Plants', 'Grafted Fruit', 'Grafted cashew sapling suitable for tropical climates.', 399, 25),
  ('Pineapple Plant', 'FRU-023', 'Fruit Plants', 'Tropical Fruit', 'Compact pineapple plant for pots or warm garden beds.', 249, 25),
  ('Mulberry Plant', 'FRU-024', 'Fruit Plants', 'Fruit Shrub', 'Fast-growing mulberry plant for garden or container growing.', 199, 25),
  ('Coconut (Dwarf) Sapling', 'FRU-025', 'Fruit Plants', 'Palm Fruit', 'Dwarf coconut sapling for tropical and coastal regions.', 599, 25);

INSERT IGNORE INTO products
  (name, sku, category, subcategory, description, price, stock)
VALUES
  ('Doob Grass (Bermuda Grass)', 'GRASS-001', 'Groundcovers & Hedges', 'Lawn Grass', 'Popular warm-season lawn grass, supplied for outdoor lawn establishment.', 6, 25),
  ('Mexican Grass (Mexican Carpet Grass)', 'GRASS-002', 'Groundcovers & Hedges', 'Lawn Grass', 'Dense ornamental lawn grass suited to well-maintained garden areas.', 15, 25),
  ('Zoysia Grass', 'GRASS-003', 'Groundcovers & Hedges', 'Lawn Grass', 'Slow-growing, dense lawn grass with low maintenance needs.', 25, 25),
  ('Korean Grass', 'GRASS-004', 'Groundcovers & Hedges', 'Lawn Grass', 'Soft carpet-forming grass commonly used in lawns and landscapes.', 20, 25),
  ('St. Augustine Grass', 'GRASS-005', 'Groundcovers & Hedges', 'Lawn Grass', 'Broad-leaf warm-season lawn grass for humid regions.', 20, 25),
  ('Buffalo Grass', 'GRASS-006', 'Groundcovers & Hedges', 'Lawn Grass', 'Water-efficient warm-season lawn grass for sunny gardens.', 22, 25),
  ('Bahia Grass', 'GRASS-007', 'Groundcovers & Hedges', 'Lawn Grass', 'Hardy low-maintenance grass suitable for open, sunny areas.', 18, 25),
  ('Centipede Grass', 'GRASS-008', 'Groundcovers & Hedges', 'Lawn Grass', 'Slow-growing lawn grass that requires moderate upkeep.', 25, 25),
  ('Carpet Grass', 'GRASS-009', 'Groundcovers & Hedges', 'Lawn Grass', 'Soft spreading grass for moist or partially shaded lawns.', 18, 25),
  ('Kentucky Bluegrass', 'GRASS-010', 'Groundcovers & Hedges', 'Lawn Grass', 'Cool-season lawn grass for suitable temperate climates.', 30, 25),
  ('Tall Fescue Grass', 'GRASS-011', 'Groundcovers & Hedges', 'Lawn Grass', 'Deep-rooted cool-season lawn grass with year-round usability.', 28, 25),
  ('Perennial Ryegrass', 'GRASS-012', 'Groundcovers & Hedges', 'Lawn Grass', 'Fast-establishing cool-season grass for lawns and overseeding.', 24, 25),
  ('Lemon Grass', 'GRASS-013', 'Medicinal Plants', 'Herbal Grass', 'Aromatic culinary and herbal grass with upright green foliage.', 119, 25);
