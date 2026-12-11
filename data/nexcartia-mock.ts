/**
 * Nexcartia Local Mock Catalog Data
 * Rich product data for Pet, Smart Home, and Travel Gear categories
 * Used when USE_MOCK_CATALOG=true (local development, offline)
 */

import type { NexcartiaProduct, NexcartiaCollection } from '../types/nexcartia';

export const NEXCARTIA_MOCK_PRODUCTS: NexcartiaProduct[] = [
  // ========== PET CATEGORY ==========
  {
    id: 'pet-001',
    handle: 'smart-pet-feeder',
    title: 'Smart Pet Feeder Pro',
    category: 'pet',
    headline: 'Never miss a meal, even when you\'re away',
    subtitle: 'Wi-Fi scheduled feeding with portion control and app alerts',
    description: 'The Smart Pet Feeder Pro keeps your pet on a consistent feeding schedule whether you\'re at work or on vacation. With 6L capacity, dual power supply, and real-time notifications, you\'ll never wonder if they\'ve eaten.',
    price: 149.00,
    compareAtPrice: 179.00,
    image: 'https://images.unsplash.com/photo-1584103375221-1d3c5b5b5b5b?w=800',
    galleryImages: [
      'https://images.unsplash.com/photo-1584103375221-1d3c5b5b5b5b?w=800',
      'https://images.unsplash.com/photo-1583496661160-4b5b5b5b5b5b?w=800',
      'https://images.unsplash.com/photo-1593642634315-48f5414c3ad9?w=800'
    ],
    benefits: [
      '6L capacity holds up to 30 days of food',
      'App-controlled scheduling & portion sizes',
      'Low food & jam alerts to your phone',
      'Dual power: AC adapter + battery backup',
      'Desiccant box keeps kibble fresh'
    ],
    variants: [
      { id: 'v1', title: 'White / 6L', sku: 'SPF-WHT-6L', price: 149.00, available: true, options: { color: 'White', capacity: '6L' }, image: 'https://images.unsplash.com/photo-1584103375221-1d3c5b5b5b5b?w=800' },
      { id: 'v2', title: 'Graphite / 6L', sku: 'SPF-GPH-6L', price: 149.00, available: true, options: { color: 'Graphite', capacity: '6L' }, image: 'https://images.unsplash.com/photo-1584103375221-1d3c5b5b5b5b?w=800' },
      { id: 'v3', title: 'White / 4L', sku: 'SPF-WHT-4L', price: 129.00, available: true, options: { color: 'White', capacity: '4L' }, image: 'https://images.unsplash.com/photo-1584103375221-1d3c5b5b5b5b?w=800' },
    ],
    specs: {
      sizeWeightRange: '12" × 8" × 14" / 3.2 lbs (1.45 kg)',
      washableDurableMaterials: 'BPA-free ABS housing, stainless steel bowl (dishwasher safe)',
      waterBatterySpecs: '100-240V AC adapter, 3× D-cell battery backup (up to 30 days)'
    } as import('../types/nexcartia').PetSpecs,
    tags: ['smart', 'wifi', 'scheduled-feeding', 'app-controlled'],
    productGid: 'gid://shopify/Product/1001',
    metafields: { brand: 'PetTech', warrantyMonths: 24 }
  },
  {
    id: 'pet-002',
    handle: 'self-cleaning-litter-box',
    title: 'Self-Cleaning Litter Box',
    category: 'pet',
    headline: 'Hands-free litter management, zero odor',
    subtitle: 'Automatic sifting, carbon filtration, and health monitoring',
    description: 'The Self-Cleaning Litter Box transforms a daily chore into a set-it-and-forget-it system. Quiet sifting cycles, triple carbon filtration, and the companion app tracks usage patterns for early health insights.',
    price: 349.00,
    compareAtPrice: 399.00,
    image: 'https://images.unsplash.com/photo-1583496661160-4b5b5b5b5b5b?w=800',
    galleryImages: [
      'https://images.unsplash.com/photo-1583496661160-4b5b5b5b5b5b?w=800',
      'https://images.unsplash.com/photo-1584103375221-1d3c5b5b5b5b?w=800'
    ],
    benefits: [
      'Automatic sifting after every use',
      'Triple carbon filter eliminates odors',
      'Health tracking: frequency, duration, weight',
      'Works with any clumping litter',
      'Whisper-quiet motor (< 40 dB)'
    ],
    variants: [
      { id: 'v1', title: 'Pearl White', sku: 'SCLB-PRL', price: 349.00, available: true, options: { color: 'Pearl White' }, image: 'https://images.unsplash.com/photo-1583496661160-4b5b5b5b5b5b?w=800' },
      { id: 'v2', title: 'Slate Gray', sku: 'SCLB-SLT', price: 349.00, available: true, options: { color: 'Slate Gray' }, image: 'https://images.unsplash.com/photo-1583496661160-4b5b5b5b5b5b?w=800' },
    ],
    specs: {
      sizeWeightRange: '24" × 18" × 16" / 18.5 lbs (8.4 kg)',
      washableDurableMaterials: 'High-impact ABS, antimicrobial coating, removable tray',
      waterBatterySpecs: '12V DC adapter (included), no battery needed'
    } as import('../types/nexcartia').PetSpecs,
    tags: ['automatic', 'self-cleaning', 'health-monitoring', 'odor-control'],
    productGid: 'gid://shopify/Product/1002',
    metafields: { brand: 'PetTech', warrantyMonths: 24 }
  },
  {
    id: 'pet-003',
    handle: 'gps-pet-tracker',
    title: 'GPS Pet Tracker Collar',
    category: 'pet',
    headline: 'Real-time location, anywhere they roam',
    subtitle: 'LTE-M + GPS, geofencing alerts, 7-day battery',
    description: 'Track your pet\'s exact location in real-time with LTE-M cellular coverage and GPS precision. Set safe zones, get instant escape alerts, and monitor activity levels — all from your phone.',
    price: 99.00,
    compareAtPrice: 129.00,
    image: 'https://images.unsplash.com/photo-1593642634315-48f5414c3ad9?w=800',
    galleryImages: [
      'https://images.unsplash.com/photo-1593642634315-48f5414c3ad9?w=800',
      'https://images.unsplash.com/photo-1583496661160-4b5b5b5b5b5b?w=800'
    ],
    benefits: [
      'LTE-M + GPS dual positioning',
      'Virtual fence alerts in seconds',
      'Activity & sleep monitoring',
      'IP67 waterproof & shockproof',
      '7-day battery, USB-C charging'
    ],
    variants: [
      { id: 'v1', title: 'Small (10-25 lbs)', sku: 'GPS-SM', price: 99.00, available: true, options: { size: 'Small' }, image: 'https://images.unsplash.com/photo-1593642634315-48f5414c3ad9?w=800' },
      { id: 'v2', title: 'Medium (25-55 lbs)', sku: 'GPS-MD', price: 99.00, available: true, options: { size: 'Medium' }, image: 'https://images.unsplash.com/photo-1593642634315-48f5414c3ad9?w=800' },
      { id: 'v3', title: 'Large (55+ lbs)', sku: 'GPS-LG', price: 99.00, available: true, options: { size: 'Large' }, image: 'https://images.unsplash.com/photo-1593642634315-48f5414c3ad9?w=800' },
    ],
    specs: {
      sizeWeightRange: 'Small: 1.2 oz, Medium: 1.5 oz, Large: 1.8 oz',
      washableDurableMaterials: 'TPU casing, hypoallergenic silicone strap, stainless steel hardware',
      waterBatterySpecs: 'Rechargeable Li-ion, 7 days typical, USB-C, IP67 rated'
    } as import('../types/nexcartia').PetSpecs,
    tags: ['gps', 'tracker', 'lte-m', 'geofencing', 'activity-monitor'],
    productGid: 'gid://shopify/Product/1003',
    metafields: { brand: 'PetTech', subscriptionRequired: true, monthlyFee: 4.99 }
  },

  // ========== SMART HOME CATEGORY ==========
  {
    id: 'sh-001',
    handle: 'matter-smart-switch',
    title: 'Matter Smart Light Switch',
    category: 'smart-home',
    headline: 'Universal control, works with everything',
    subtitle: 'Matter/Thread, no hub needed, rocker or dimmer styles',
    description: 'Replace any standard switch with Matter-native control. Works with Apple Home, Google Home, Alexa, and SmartThings out of the box — no proprietary hub required. Thread mesh ensures instant, reliable response.',
    price: 44.99,
    compareAtPrice: 54.99,
    image: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=800',
    galleryImages: [
      'https://images.unsplash.com/photo-1558002038-1055907df827?w=800',
      'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800'
    ],
    benefits: [
      'Matter 1.2 certified over Thread',
      'No hub required — direct to phone',
      'Works with HomeKit, Alexa, Google, SmartThings',
      'Energy monitoring built-in',
      'Screwless snap-on faceplate'
    ],
    variants: [
      { id: 'v1', title: 'Rocker / White', sku: 'MSW-R-WHT', price: 44.99, available: true, options: { style: 'Rocker', color: 'White' }, image: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=800' },
      { id: 'v2', title: 'Rocker / Light Almond', sku: 'MSW-R-ALM', price: 44.99, available: true, options: { style: 'Rocker', color: 'Light Almond' }, image: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=800' },
      { id: 'v3', title: 'Dimmer / White', sku: 'MSW-D-WHT', price: 49.99, available: true, options: { style: 'Dimmer', color: 'White' }, image: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=800' },
      { id: 'v4', title: 'Dimmer / Light Almond', sku: 'MSW-D-ALM', price: 49.99, available: true, options: { style: 'Dimmer', color: 'Light Almond' }, image: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=800' },
    ],
    specs: {
      connectivity: 'Matter over Thread, Bluetooth LE for setup',
      powerHubNotes: '120V/277V AC, neutral wire required, 600W incandescent / 150W LED',
      rangeCompatibility: 'Thread mesh extends range automatically; works with any Matter controller'
    } as import('../types/nexcartia').SmartHomeSpecs,
    tags: ['matter', 'thread', 'no-hub', 'light-switch', 'energy-monitoring'],
    productGid: 'gid://shopify/Product/2001',
    metafields: { brand: 'HomeCore', certifications: ['Matter', 'Thread', 'UL'] }
  },
  {
    id: 'sh-002',
    handle: 'smart-thermostat',
    title: 'Smart Thermostat with Room Sensors',
    category: 'smart-home',
    headline: 'Perfect temperature, every room, automatically',
    subtitle: 'Matter + Thread, learning schedule, 3 wireless sensors included',
    description: 'The Smart Thermostat learns your preferences and uses wireless room sensors to balance temperature across your home. Matter/Thread native, no C-wire adapter needed for most installs, and local control works even if internet goes down.',
    price: 229.00,
    compareAtPrice: 279.00,
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800',
    galleryImages: [
      'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800',
      'https://images.unsplash.com/photo-1558002038-1055907df827?w=800'
    ],
    benefits: [
      'Matter/Thread native — no hub, no cloud dependency',
      '3 wireless room sensors included (2-year battery)',
      'Auto-schedule learning + geofencing',
      'Works without C-wire (power stealing)',
      'Local control via Matter even offline'
    ],
    variants: [
      { id: 'v1', title: 'Matte Black', sku: 'ST-BLK', price: 229.00, available: true, options: { color: 'Matte Black' }, image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800' },
      { id: 'v2', title: 'Snow White', sku: 'ST-WHT', price: 229.00, available: true, options: { color: 'Snow White' }, image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800' },
      { id: 'v3', title: 'Silver Mirror', sku: 'ST-SLV', price: 249.00, available: true, options: { color: 'Silver Mirror' }, image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800' },
    ],
    specs: {
      connectivity: 'Matter over Thread, Wi-Fi 2.4 GHz backup, Bluetooth LE setup',
      powerHubNotes: '24V AC (C-wire preferred, power-stealing supported), no hub required',
      rangeCompatibility: 'Thread mesh covers 4000+ sq ft; sensors 50 ft range through walls'
    } as import('../types/nexcartia').SmartHomeSpecs,
    tags: ['matter', 'thread', 'thermostat', 'room-sensors', 'learning'],
    productGid: 'gid://shopify/Product/2002',
    metafields: { brand: 'HomeCore', certifications: ['Matter', 'Thread', 'Energy Star'] }
  },
  {
    id: 'sh-003',
    handle: 'smart-water-leak-sensor',
    title: 'Smart Water Leak & Freeze Sensor (3-Pack)',
    category: 'smart-home',
    headline: 'Catch leaks before they become floods',
    subtitle: 'Thread-enabled, 5-year battery, instant phone alerts',
    description: 'Place under sinks, near water heaters, behind toilets — anywhere water shouldn\'t be. Thread mesh relays alerts instantly to your phone and smart home automations. 5-year battery means install and forget.',
    price: 59.99,
    compareAtPrice: 74.99,
    image: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=800',
    galleryImages: [
      'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=800',
      'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800'
    ],
    benefits: [
      'Thread-enabled — extends your smart home mesh',
      'Detects water, freeze risk, and humidity spikes',
      '5-year replaceable coin cell battery',
      'Loud 85 dB local siren + phone push',
      'IP67 rated for wet locations'
    ],
    variants: [
      { id: 'v1', title: '3-Pack White', sku: 'WLS-3PK-WHT', price: 59.99, available: true, options: { pack: '3-Pack', color: 'White' }, image: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=800' },
      { id: 'v2', title: 'Single White', sku: 'WLS-1PK-WHT', price: 22.99, available: true, options: { pack: 'Single', color: 'White' }, image: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=800' },
      { id: 'v3', title: '6-Pack White', sku: 'WLS-6PK-WHT', price: 109.99, available: true, options: { pack: '6-Pack', color: 'White' }, image: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=800' },
    ],
    specs: {
      connectivity: 'Matter over Thread, Bluetooth LE for setup',
      powerHubNotes: 'CR2450 coin cell (user replaceable, 5+ year life)',
      rangeCompatibility: 'Thread mesh relays through other devices; 100+ ft in open air'
    } as import('../types/nexcartia').SmartHomeSpecs,
    tags: ['matter', 'thread', 'leak-detector', 'freeze-sensor', 'water-sensor'],
    productGid: 'gid://shopify/Product/2003',
    metafields: { brand: 'HomeCore', certifications: ['Matter', 'Thread', 'IP67'] }
  },

  // ========== TRAVEL GEAR CATEGORY ==========
  {
    id: 'tg-001',
    handle: 'carry-on-pro',
    title: 'Carry-On Pro Spinner',
    category: 'travel-gear',
    headline: 'The last carry-on you\'ll ever need',
    subtitle: 'Aerospace polycarbonate, 360° silent wheels, lifetime warranty',
    description: 'Designed for the modern traveler: fits every major airline overhead, expands 2" for extra capacity, and features a TSA-approved lock, USB-C pass-through charging, and modular interior organization. Built to survive 100+ flights.',
    price: 285.00,
    compareAtPrice: 325.00,
    image: 'https://images.unsplash.com/photo-1584464491033-06628f3a6b7c?w=800',
    galleryImages: [
      'https://images.unsplash.com/photo-1584464491033-06628f3a6b7c?w=800',
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800'
    ],
    benefits: [
      'Meets 99% airline carry-on specs (22" × 14" × 9")',
      'Aerospace-grade polycarbonate shell',
      '360° Hinomoto Lisof® silent spinner wheels',
      'USB-C 30W pass-through charging port',
      'Lifetime warranty — we repair or replace'
    ],
    variants: [
      { id: 'v1', title: 'Matte Black', sku: 'COP-BLK', price: 285.00, available: true, options: { color: 'Matte Black' }, image: 'https://images.unsplash.com/photo-1584464491033-06628f3a6b7c?w=800' },
      { id: 'v2', title: 'Sandstone', sku: 'COP-SND', price: 285.00, available: true, options: { color: 'Sandstone' }, image: 'https://images.unsplash.com/photo-1584464491033-06628f3a6b7c?w=800' },
      { id: 'v3', title: 'Navy Blue', sku: 'COP-NVY', price: 285.00, available: true, options: { color: 'Navy Blue' }, image: 'https://images.unsplash.com/photo-1584464491033-06628f3a6b7c?w=800' },
      { id: 'v4', title: 'Sage Green', sku: 'COP-SGE', price: 285.00, available: true, options: { color: 'Sage Green' }, image: 'https://images.unsplash.com/photo-1584464491033-06628f3a6b7c?w=800' },
      { id: 'v5', title: 'Aluminum Silver', sku: 'COP-ALU', price: 385.00, available: true, options: { color: 'Aluminum Silver' }, image: 'https://images.unsplash.com/photo-1584464491033-06628f3a6b7c?w=800' },
    ],
    specs: {
      capacityL: 38,
      dimensionsWeight: '22" × 14" × 9" (expands to 11") / 7.2 lbs (3.3 kg)',
      carryOnWeatherNotes: 'Water-resistant YKK zippers, polycarbonate shell sheds rain, fits overhead on all major airlines'
    } as import('../types/nexcartia').TravelGearSpecs,
    tags: ['carry-on', 'spinner', 'lifetime-warranty', 'usb-c', 'expandable'],
    productGid: 'gid://shopify/Product/3001',
    metafields: { brand: 'Voyageur', warranty: 'Lifetime' }
  },
  {
    id: 'tg-002',
    handle: 'travel-backpack-35l',
    title: 'Travel Backpack 35L',
    category: 'travel-gear',
    headline: 'Carry-on backpack that opens like a suitcase',
    subtitle: 'Clamshell access, laptop sleeve, water-resistant 1680D',
    description: 'The 35L Travel Backpack transitions seamlessly from overhead bin to city streets. Full clamshell opening packs like a suitcase, dedicated 16" laptop compartment, and external water bottle pockets. Carry-on compliant on virtually every airline.',
    price: 195.00,
    compareAtPrice: 225.00,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800',
    galleryImages: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800',
      'https://images.unsplash.com/photo-1584464491033-06628f3a6b7c?w=800'
    ],
    benefits: [
      'Clamshell opening — packs flat like a suitcase',
      '16" laptop sleeve + tablet pocket',
      '1680D ballistic nylon, water-resistant coating',
      'Hideaway backpack straps + luggage pass-through',
      'Lifetime warranty'
    ],
    variants: [
      { id: 'v1', title: 'Black', sku: 'TB35-BLK', price: 195.00, available: true, options: { color: 'Black' }, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800' },
      { id: 'v2', title: 'Charcoal', sku: 'TB35-CHR', price: 195.00, available: true, options: { color: 'Charcoal' }, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800' },
      { id: 'v3', title: 'Olive', sku: 'TB35-OLV', price: 195.00, available: true, options: { color: 'Olive' }, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800' },
      { id: 'v4', title: 'Slate Blue', sku: 'TB35-SLT', price: 195.00, available: true, options: { color: 'Slate Blue' }, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800' },
    ],
    specs: {
      capacityL: 35,
      dimensionsWeight: '21" × 13" × 9" / 3.1 lbs (1.4 kg)',
      carryOnWeatherNotes: 'Water-resistant 1680D ballistic nylon, YKK AquaGuard zippers, fits overhead on all major airlines'
    } as import('../types/nexcartia').TravelGearSpecs,
    tags: ['backpack', 'carry-on', 'clamshell', 'laptop', 'water-resistant'],
    productGid: 'gid://shopify/Product/3002',
    metafields: { brand: 'Voyageur', warranty: 'Lifetime' }
  },
  {
    id: 'tg-003',
    handle: 'packing-cube-set',
    title: 'Compression Packing Cube Set (6-Piece)',
    category: 'travel-gear',
    headline: 'Fit 40% more in every bag',
    subtitle: 'Double-zip compression, ultra-light 30D ripstop, modular sizes',
    description: 'The 6-piece set includes every size you need: two large, two medium, one small compression cubes, plus a waterproof laundry/shoe bag. Double-zip compression reduces volume by up to 40% while keeping clothes wrinkle-free.',
    price: 54.99,
    compareAtPrice: 69.99,
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
    galleryImages: [
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800'
    ],
    benefits: [
      'Double-zip compression saves 40% space',
      'Ultra-light 30D ripstop nylon (set weighs 11 oz)',
      '6 pieces: 2× Large, 2× Medium, 1× Small, 1× Waterproof bag',
      'Mesh top panels for visibility & breathability',
      'Lifetime warranty'
    ],
    variants: [
      { id: 'v1', title: 'Stealth Black', sku: 'PC6-BLK', price: 54.99, available: true, options: { color: 'Stealth Black' }, image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800' },
      { id: 'v2', title: 'Sandstone', sku: 'PC6-SND', price: 54.99, available: true, options: { color: 'Sandstone' }, image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800' },
      { id: 'v3', title: 'Sage Green', sku: 'PC6-SGE', price: 54.99, available: true, options: { color: 'Sage Green' }, image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800' },
      { id: 'v4', title: 'Navy', sku: 'PC6-NVY', price: 54.99, available: true, options: { color: 'Navy' }, image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800' },
    ],
    specs: {
      capacityL: 0, // Compression cubes don't have a single capacity
      dimensionsWeight: 'Large: 17"×12"×4", Medium: 13"×9"×4", Small: 10"×7"×3" / Set: 11 oz (310g)',
      carryOnWeatherNotes: 'Water-resistant 30D ripstop nylon, waterproof laundry bag (PU coated), fits any carry-on or checked bag'
    } as import('../types/nexcartia').TravelGearSpecs,
    tags: ['packing-cubes', 'compression', 'organization', 'lightweight', 'waterproof-bag'],
    productGid: 'gid://shopify/Product/3003',
    metafields: { brand: 'Voyageur', warranty: 'Lifetime' }
  },
];

export const NEXCARTIA_MOCK_COLLECTIONS: NexcartiaCollection[] = [
  {
    id: 'pet',
    handle: 'pet',
    title: 'Pet Essentials',
    category: 'pet',
    description: 'Smart feeding, automated care, and GPS peace of mind for your four-legged family.',
    image: 'https://images.unsplash.com/photo-1583496661160-4b5b5b5b5b5b?w=800',
    productCount: 3
  },
  {
    id: 'smart-home',
    handle: 'smart-home',
    title: 'Smart Home',
    category: 'smart-home',
    description: 'Matter-native switches, thermostats, and sensors that work with every platform — no hub required.',
    image: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=800',
    productCount: 3
  },
  {
    id: 'travel-gear',
    handle: 'travel-gear',
    title: 'Travel Gear',
    category: 'travel-gear',
    description: 'Carry-ons, backpacks, and organizers built for a lifetime of journeys.',
    image: 'https://images.unsplash.com/photo-1584464491033-06628f3a6b7c?w=800',
    productCount: 3
  },
];

export const CATEGORIES: { id: string; label: string; handle: string }[] = [
  { id: 'all', label: 'All', handle: '' },
  { id: 'pet', label: 'Pet', handle: 'pet' },
  { id: 'smart-home', label: 'Smart Home', handle: 'smart-home' },
  { id: 'travel-gear', label: 'Travel Gear', handle: 'travel-gear' },
];
