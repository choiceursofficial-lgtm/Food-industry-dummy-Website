export type PalletVariant =
  | 'heavy-duty'
  | 'hygienic'
  | 'rackable'
  | 'nestable'
  | 'export'
  | 'custom';

export interface PalletProduct {
  id: PalletVariant;
  index: string;
  name: string;
  shortName: string;
  category: string;
  tagline: string;
  description: string;
  dimensionsMm: string;
  staticLoadKg: string;
  dynamicLoadKg: string;
  rackingLoadKg: string;
  weightKg: string;
  entryType: string;
  deckStyle: string;
  material: string;
  defaultColor: string;
  keyApplications: string[];
}

export interface AnatomyFeature {
  id: string;
  index: string;
  title: string;
  summary: string;
  detail: string;
  explodeTarget: number;
  anchorLocal: [number, number, number];
  cameraPreset: 'iso' | 'top' | 'entry' | 'under';
}

export interface IndustryApplication {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  recommendedPallets: string[];
  imageUrl?: string;
  accentHex: string;
  handlingFocus: string;
}

export interface ManufacturingStage {
  id: number;
  stepLabel: string;
  title: string;
  description: string;
  durationNote: string;
  controlNote: string;
}

export const GENERATED_IMAGES = {
  heroFallback: '/src/assets/images/hero_fallback_crate_1797709071031.jpg',
  produce: '/src/assets/images/industry_produce_1797709074240.jpg',
  dairyCold: '/src/assets/images/industry_dairy_cold_1797709073246.jpg',
  meatSeafood: '/src/assets/images/industry_meat_seafood_1797709074097.jpg',
  bakeryBeverage: '/src/assets/images/industry_bakery_beverage_1797709074851.jpg',
  companyFacility: '/src/assets/images/company_facility_1797709073691.jpg',
} as const;

export const PALLET_FINISHES = [
  { id: 'forest', label: 'Forest HDPE', hex: '#1d4436' },
  { id: 'charcoal', label: 'Industrial Charcoal', hex: '#2b312e' },
  { id: 'signal-blue', label: 'Line Blue', hex: '#1d4f7a' },
  { id: 'cream', label: 'Cleanroom Off-White', hex: '#d8d6cb' },
] as const;

export const JOURNEY_CHAPTERS = [
  {
    id: 'intro',
    number: '01',
    label: 'Introduction',
    range: [0, 0.14] as const,
    headline: 'Every great supply chain starts with care.',
    subtext: 'Smart plastic handling solutions engineered for the modern food industry.',
    instruction: 'Scroll to explore the journey',
    align: 'center' as const,
  },
  {
    id: 'fill',
    number: '02',
    label: 'Fresh Produce',
    range: [0.14, 0.34] as const,
    headline: 'Built to cushion harvest at peak freshness.',
    subtext:
      'Ventilated, smooth-edged reusable crates receive tomatoes, apples, oranges, bell peppers, and field greens with reduced bruising.',
    instruction: '',
    align: 'left' as const,
  },
  {
    id: 'conveyor',
    number: '03',
    label: 'Conveyor Line',
    range: [0.34, 0.50] as const,
    headline: 'Precision dimensions keep automated lines moving.',
    subtext:
      'Consistent moulding tolerances prevent jams on high-speed roller and modular belt conveyors throughout production.',
    instruction: '',
    align: 'right' as const,
  },
  {
    id: 'processing',
    number: '04',
    label: 'Processing',
    range: [0.50, 0.66] as const,
    headline: 'Moisture-resistant handling through washdown and sorting.',
    subtext:
      'Non-absorbent polymer surfaces move seamlessly past optical grading arches, spray tunnels, and inspection stations.',
    instruction: '',
    align: 'left' as const,
  },
  {
    id: 'palletizing',
    number: '05',
    label: 'Palletizing',
    range: [0.66, 0.80] as const,
    headline: 'Engineered structural ribs carry stacked loads reliably.',
    subtext:
      'Filled crates interlock cleanly onto reinforced plastic pallets designed for stable vertical stacking and forklift control.',
    instruction: '',
    align: 'right' as const,
  },
  {
    id: 'warehouse',
    number: '06',
    label: 'Logistics',
    range: [0.80, 0.91] as const,
    headline: 'Seamless racking, cold storage, and dispatch flow.',
    subtext:
      'Dimensional repeatability supports automated warehousing, narrow-aisle forklifts, and organized outbound staging.',
    instruction: '',
    align: 'left' as const,
  },
  {
    id: 'reveal',
    number: '07',
    label: 'Full Chain',
    range: [0.91, 1.0] as const,
    headline: 'Protecting every move from farm to market.',
    subtext: 'Engineered plastic pallet solutions for modern food supply chains.',
    instruction: '',
    align: 'center' as const,
  },
] as const;

export const PALLET_PRODUCTS: PalletProduct[] = [
  {
    id: 'heavy-duty',
    index: '01',
    name: 'Heavy Duty Plastic Pallet',
    shortName: 'Heavy Duty',
    category: 'High-Load Handling',
    tagline: 'Three-runner reinforced platform for high-throughput facilities.',
    description:
      'Designed for demanding multi-shift handling with internal reinforcement channels, chamfered forklift entry guides, and anti-slip elastomer deck grommets. All dimensions and load ratings shown below are illustrative demonstration values pending project verification.',
    dimensionsMm: '1200 × 1000 × 160 mm',
    staticLoadKg: '5,000 kg (demo)',
    dynamicLoadKg: '1,800 kg (demo)',
    rackingLoadKg: '1,250 kg (demo)',
    weightKg: '22.5 kg (demo)',
    entryType: '4-Way Forklift & Pallet Truck',
    deckStyle: 'Closed ribbed top deck',
    material: 'HDPE / Optional virgin or recycled blend',
    defaultColor: '#1d4436',
    keyApplications: ['Fruit & vegetable staging', 'Beverage distribution', 'Bulk ingredient transfers'],
  },
  {
    id: 'hygienic',
    index: '02',
    name: 'Hygienic Plastic Pallet',
    shortName: 'Hygienic',
    category: 'Washdown Environments',
    tagline: 'Smooth, sealed-deck geometry engineered for rapid cleaning.',
    description:
      'Heat-welded closed deck and runner cavities minimize moisture traps and recessed crevices to simplify routine facility washdowns. Specifications shown are demonstration placeholders; contact engineering for documented material data.',
    dimensionsMm: '1200 × 800 × 160 mm',
    staticLoadKg: '4,500 kg (demo)',
    dynamicLoadKg: '1,500 kg (demo)',
    rackingLoadKg: '1,000 kg (demo)',
    weightKg: '18.5 kg (demo)',
    entryType: '4-Way Forklift & Pallet Truck',
    deckStyle: 'Smooth completely sealed deck',
    material: 'Virgin HDPE polymer (doc. on request)',
    defaultColor: '#d8d6cb',
    keyApplications: ['Dairy production', 'Meat & poultry handling', 'Seafood processing'],
  },
  {
    id: 'rackable',
    index: '03',
    name: 'Rackable Plastic Pallet',
    shortName: 'Rackable',
    category: 'High-Bay Warehousing',
    tagline: 'Cross-ribbed perimeter runners built for selective beam racking.',
    description:
      'Engineered with deep structural under-deck webbing and optional steel stiffeners to reduce deflection during elevated beam storage and cold-room automated retrieval. Values below are illustrative demonstration figures.',
    dimensionsMm: '1200 × 1000 × 165 mm',
    staticLoadKg: '5,500 kg (demo)',
    dynamicLoadKg: '1,600 kg (demo)',
    rackingLoadKg: '1,500 kg (demo)',
    weightKg: '24.0 kg (demo)',
    entryType: '4-Way Full Perimeter Base',
    deckStyle: 'Ventilated grid with steel channels',
    material: 'High-impact HDPE / PP copolymer',
    defaultColor: '#1d4f7a',
    keyApplications: ['Cold storage high-bay', 'Automated AS/RS lines', 'Regional food distribution'],
  },
  {
    id: 'nestable',
    index: '04',
    name: 'Nestable Plastic Pallet',
    shortName: 'Nestable',
    category: 'Space-Saving Return',
    tagline: 'Tapered nine-leg profile cuts empty return volume dramatically.',
    description:
      'Lightweight single-piece construction allows empty pallets to nest inside one another, maximizing trailer cube utilization and floor space between harvest cycles. Values below are illustrative demonstration figures.',
    dimensionsMm: '1200 × 800 × 140 mm',
    staticLoadKg: '2,800 kg (demo)',
    dynamicLoadKg: '1,000 kg (demo)',
    rackingLoadKg: 'Floor stack only (demo)',
    weightKg: '9.8 kg (demo)',
    entryType: '4-Way Open Foot Entry',
    deckStyle: 'Perforated airflow deck',
    material: 'Recycled-content HDPE / PP options',
    defaultColor: '#2b312e',
    keyApplications: ['Closed-loop crate returns', 'Retail backroom staging', 'Light bakery distribution'],
  },
  {
    id: 'export',
    index: '05',
    name: 'Export Plastic Pallet',
    shortName: 'Export',
    category: 'One-Way & Freight',
    tagline: 'Moisture-free, splinter-free lightweight footprint for global shipping.',
    description:
      'Consistent tare weight simplifies air and sea freight planning while open-grid ribbing balances stiffness with material efficiency. Does not absorb ambient humidity during long container transits. Demo placeholder values shown.',
    dimensionsMm: '1200 × 1000 × 135 mm',
    staticLoadKg: '2,200 kg (demo)',
    dynamicLoadKg: '900 kg (demo)',
    rackingLoadKg: 'Not for racking (demo)',
    weightKg: '7.6 kg (demo)',
    entryType: '4-Way Standard Entry',
    deckStyle: 'Open mesh ribbed lightweight deck',
    material: 'Reprocessed industrial PP / HDPE blend',
    defaultColor: '#2b312e',
    keyApplications: ['International dry food export', 'Air-freight perishables', 'Multi-leg container moves'],
  },
  {
    id: 'custom',
    index: '06',
    name: 'Custom Food Industry Pallet',
    shortName: 'Custom Build',
    category: 'Tailored Engineering',
    tagline: 'Configurable lip heights, RFID recesses, color coding, and embossing.',
    description:
      'Built to match proprietary conveyor widths, crate interlock patterns, zone color systems, and robotic gripper clearances. All structural targets are finalized jointly with your engineering team during tooling specification.',
    dimensionsMm: 'Custom (e.g., 1100 × 1100 mm demo)',
    staticLoadKg: 'Project-specified (demo)',
    dynamicLoadKg: 'Project-specified (demo)',
    rackingLoadKg: 'Project-specified (demo)',
    weightKg: 'Application-dependent',
    entryType: '2-Way or 4-Way Configurable',
    deckStyle: 'Perimeter-lipped crate locator deck',
    material: 'Application-matched polymer grade',
    defaultColor: '#1d4436',
    keyApplications: ['Dedicated crate footprints', 'Zone-coded facilities', 'Automated robotic lines'],
  },
];

export const ANATOMY_FEATURES: AnatomyFeature[] = [
  {
    id: 'deck',
    index: '01',
    title: 'Deck Surface',
    summary: 'Low-flex moulded top deck with optional perimeter lip and anti-slip inserts.',
    detail:
      'Designed with consistent flatness to stabilize multi-tier food crate stacks while allowing smooth wipe-down or drainage channels based on facility requirements.',
    explodeTarget: 0.72,
    anchorLocal: [0.35, 0.42, 0.25],
    cameraPreset: 'top',
  },
  {
    id: 'reinforcement',
    index: '02',
    title: 'Reinforced Support Structure',
    summary: 'Internal steel stiffening bars integrated beneath primary load paths.',
    detail:
      'Optional enclosed reinforcement profiles increase beam-rack bending resistance while remaining protected from direct washdown exposure.',
    explodeTarget: 1.0,
    anchorLocal: [0.0, 0.08, 0.42],
    cameraPreset: 'iso',
  },
  {
    id: 'entry',
    index: '03',
    title: 'Forklift Entry Points',
    summary: 'Wide four-way chamfered guides prevent fork impact and speed turnaround.',
    detail:
      'Beveled entry ramps guide manual pallet jacks and counterbalance forks cleanly into the base frame, reducing accidental edge strikes during busy shifts.',
    explodeTarget: 0.35,
    anchorLocal: [-0.72, -0.04, 0.58],
    cameraPreset: 'entry',
  },
  {
    id: 'ribs',
    index: '04',
    title: 'Structural Ribs',
    summary: 'Honeycomb and cross-brace ribbing distributes compressive loads evenly.',
    detail:
      'Engineered rib intersections maximize strength-to-weight efficiency, helping prevent point-load fatigue under dense produce bins or beverage cases.',
    explodeTarget: 0.85,
    anchorLocal: [0.55, -0.18, -0.35],
    cameraPreset: 'under',
  },
  {
    id: 'corners',
    index: '05',
    title: 'Corner Construction',
    summary: 'Thick-walled radiused corner blocks absorb conveyor and rack contact.',
    detail:
      'Rounded exterior bumpers help avoid snagging on stretch-wrap film and soften glancing impacts against stainless guide rails.',
    explodeTarget: 0.25,
    anchorLocal: [0.95, 0.14, 0.74],
    cameraPreset: 'iso',
  },
  {
    id: 'finish',
    index: '06',
    title: 'Material Finish',
    summary: 'Non-porous micro-textured HDPE/PP finish resists moisture uptake.',
    detail:
      'Matte industrial micro-grain balances friction for stacked plastic crates with easy rinsing. Material documentation is provided per project specification.',
    explodeTarget: 0.0,
    anchorLocal: [-0.4, 0.24, -0.45],
    cameraPreset: 'iso',
  },
];

export const INDUSTRY_APPLICATIONS: IndustryApplication[] = [
  {
    id: 'produce',
    title: 'Fruit & Vegetable Processing',
    subtitle: 'Field-to-packhouse handling',
    description:
      'Ventilated crates and moisture-resistant pallets supporting harvesting, washing, optical grading, and cool-chain staging.',
    recommendedPallets: ['Heavy Duty', 'Nestable', 'Custom Build'],
    imageUrl: GENERATED_IMAGES.produce,
    accentHex: '#7CB342',
    handlingFocus: 'Airflow, impact buffering, and rapid rinsing after soil exposure.',
  },
  {
    id: 'dairy',
    title: 'Dairy Production',
    subtitle: 'Chilled & washdown lines',
    description:
      'Closed-deck handling solutions suited for refrigerated bottling halls, milk crate stacking, and frequent sanitation cycles.',
    recommendedPallets: ['Hygienic', 'Rackable'],
    imageUrl: GENERATED_IMAGES.dairyCold,
    accentHex: '#7CB342',
    handlingFocus: 'Sealed surfaces to minimize trapped condensation and spillage.',
  },
  {
    id: 'meat',
    title: 'Meat & Poultry Processing',
    subtitle: 'Color-coded zone handling',
    description:
      'Consistent-weight plastic pallets supporting tote transfers, chill tunnels, and clearly separated raw vs. finished plant zones.',
    recommendedPallets: ['Hygienic', 'Heavy Duty'],
    imageUrl: GENERATED_IMAGES.meatSeafood,
    accentHex: '#F29A38',
    handlingFocus: 'Low moisture absorption and uniform tare weights for line scales.',
  },
  {
    id: 'seafood',
    title: 'Seafood Processing',
    subtitle: 'High-humidity & brine environments',
    description:
      'Corrosion-free polymer platforms built to handle wet docks, crushed-ice insulated tubs, and frequent hose-down operations.',
    recommendedPallets: ['Hygienic', 'Heavy Duty'],
    imageUrl: GENERATED_IMAGES.meatSeafood,
    accentHex: '#F29A38',
    handlingFocus: 'Zero splintering or waterlogging across repeated wet-freeze cycles.',
  },
  {
    id: 'bakery',
    title: 'Bakery & Food Manufacturing',
    subtitle: 'Ingredient & tray logistics',
    description:
      'Splinter-free reusable pallets keeping flour sacks, dry ingredients, and nested bread trays moving smoothly from mixer to depot.',
    recommendedPallets: ['Nestable', 'Hygienic', 'Custom Build'],
    imageUrl: GENERATED_IMAGES.bakeryBeverage,
    accentHex: '#7CB342',
    handlingFocus: 'Clean dry surfaces compatible with automated tray stackers.',
  },
  {
    id: 'beverage',
    title: 'Beverage Manufacturing',
    subtitle: 'High-density case staging',
    description:
      'Rigid reinforced runner geometry built for dense bottled and canned case loads across palletizers and outbound shuttle trailers.',
    recommendedPallets: ['Heavy Duty', 'Rackable'],
    imageUrl: GENERATED_IMAGES.bakeryBeverage,
    accentHex: '#F29A38',
    handlingFocus: 'High dynamic load stability and anti-slip deck friction.',
  },
  {
    id: 'cold-storage',
    title: 'Cold Storage',
    subtitle: 'Chilled & deep-freeze racking',
    description:
      'Cold-tolerant polymer formulations engineered to retain structural integrity in sub-zero high-bay storage aisles.',
    recommendedPallets: ['Rackable', 'Heavy Duty'],
    imageUrl: GENERATED_IMAGES.dairyCold,
    accentHex: '#7CB342',
    handlingFocus: 'Predictable deflection under static high-bay beam loading.',
  },
  {
    id: 'distribution',
    title: 'Food Distribution',
    subtitle: 'Hub-to-market dispatch',
    description:
      'Repeatable footprints designed for cross-dock conveyors, multi-stop route trucks, and efficient empty pallet return stacking.',
    recommendedPallets: ['Nestable', 'Export', 'Heavy Duty'],
    imageUrl: GENERATED_IMAGES.produce,
    accentHex: '#F29A38',
    handlingFocus: 'Trailer cube efficiency, RFID readiness, and long service cycles.',
  },
];

export const MANUFACTURING_STAGES: ManufacturingStage[] = [
  {
    id: 1,
    stepLabel: 'Stage 01',
    title: 'Raw Material Selection',
    description:
      'Application-matched HDPE or PP resin pellets are inspected for melt-flow index, impact strength, and color consistency prior to staging.',
    durationNote: 'Batch verification',
    controlNote: 'Moisture & grade check',
  },
  {
    id: 2,
    stepLabel: 'Stage 02',
    title: 'Material Preparation',
    description:
      'Pellets are precision-blended with color masterbatch and conditioned in dehumidified drying hoppers to ensure uniform mould filling.',
    durationNote: 'Controlled dosing',
    controlNote: 'Thermal conditioning',
  },
  {
    id: 3,
    stepLabel: 'Stage 03',
    title: 'Injection Moulding',
    description:
      'High-tonnage clamping presses inject molten polymer into precision CNC-machined steel moulds forming ribs, decks, and runner cavities in one cycle.',
    durationNote: 'High-pressure cycle',
    controlNote: 'Multi-zone temperature',
  },
  {
    id: 4,
    stepLabel: 'Stage 04',
    title: 'Cooling & Finishing',
    description:
      'Moulded parts cool inside fixtures to maintain flatness, then undergo automated robotic trimming, steel bar insertion, and optional welding.',
    durationNote: 'Dimensional stabilization',
    controlNote: 'Robotic de-gating',
  },
  {
    id: 5,
    stepLabel: 'Stage 05',
    title: 'Quality Inspection',
    description:
      'Sample pallets undergo flatness measurement, visual surface checks, tare-weight verification, and structural load validation tests.',
    durationNote: 'QA gate review',
    controlNote: 'Dimensional tolerance check',
  },
  {
    id: 6,
    stepLabel: 'Stage 06',
    title: 'Final Product Dispatch',
    description:
      'Approved pallets are nested or stacked uniformly, wrapped for transit protection, and staged for outbound fleet or container dispatch.',
    durationNote: 'Ready for delivery',
    controlNote: 'Lot traceability label',
  },
];

export const WHY_PLASTIC_BENEFITS = [
  {
    index: '01',
    title: 'Reusable Handling Solutions',
    description:
      'Engineered for repeated closed-loop circulation between growers, processors, cold stores, and regional retail depots.',
  },
  {
    index: '02',
    title: 'Easy-to-Clean Surfaces',
    description:
      'Smooth polymer decks and rounded intersections wipe down and rinse quickly without splintering or loose fasteners.',
  },
  {
    index: '03',
    title: 'Moisture Resistance',
    description:
      'Non-absorbent plastic bodies do not swell, warp, or gain tare weight in humid packhouses, washdown halls, or chilled depots.',
  },
  {
    index: '04',
    title: 'Consistent Dimensions',
    description:
      'Injection-moulded repeatability keeps automated conveyors, palletizers, optical sensors, and racking operating reliably.',
  },
  {
    index: '05',
    title: 'Efficient Storage',
    description:
      'Nestable profiles and predictable stack heights reduce floor footprint and maximize return trailer utilization.',
  },
  {
    index: '06',
    title: 'Durable Construction',
    description:
      'Thick corner blocks and cross-ribbed decks withstand daily forklift handling and multi-tier static stacking demands.',
  },
];
