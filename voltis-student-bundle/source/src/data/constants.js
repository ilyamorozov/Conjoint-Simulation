export const MARKET_SIZE = 10000;
export const BASE_PRICE = 800;
export const PRICE_STEP = 400;
export const PRICE_MIN = 600;
export const PRICE_MAX = 2000;
export const PRICE_SLIDER_STEP = 50;

// Per-segment market sizing (used to display units and revenue by segment).
// Shares sum to MARKET_SIZE and match the n=100 respondent split.
export const SEGMENT_MARKET_SIZE = {
  core: 3500,
  broad: 4000,
  premium: 2500,
};

export const PRODUCT_COLORS = {
  voltis:     { bg: '#0d9488', light: '#ccfbf1', text: '#115e59' },
  voltis_one: { bg: '#14b8a6', light: '#ccfbf1', text: '#115e59' },
  voltis_two: { bg: '#0d9488', light: '#ccfbf1', text: '#115e59' },
  altro:      { bg: '#ea580c', light: '#ffedd5', text: '#9a3412' },
  drivon:     { bg: '#7c3aed', light: '#ede9fe', text: '#5b21b6' },
};

export const SEGMENT_COLORS = {
  core:    { bg: '#2563eb', light: '#dbeafe', text: '#1e40af' },
  broad:   { bg: '#059669', light: '#d1fae5', text: '#065f46' },
  premium: { bg: '#d97706', light: '#fef3c7', text: '#92400e' },
};

export const PRODUCT_NAMES = {
  voltis: 'Voltis',
  voltis_one: 'Voltis One',
  voltis_two: 'Voltis Two',
  altro: 'Altro',
  drivon: 'Drivon',
};

export const SEGMENT_NAMES = {
  core: 'Urban Young Professionals',
  broad: 'Value Shoppers',
  premium: 'Performance Enthusiasts',
};

export const SEGMENT_SHORT = {
  core: 'Core',
  broad: 'Value',
  premium: 'Premium',
};

export const ATTRIBUTE_LABELS = {
  speed:    { name: 'Max Speed',     unit: 'mph',   icon: '⚡' },
  battery:  { name: 'Battery Range', unit: 'miles', icon: '🔋' },
  weight:   { name: 'Weight',        unit: 'lbs',   icon: '⚖️' },
  charging: { name: 'Charging',      unit: '',      icon: '🔌' },
};

export const LEVEL_LABELS = {
  speed:    { '15': '15 mph', '20': '20 mph', '25': '25 mph' },
  battery:  { '20': '20 miles', '40': '40 miles', '60': '60 miles' },
  weight:   { '25': '25 lbs', '30': '30 lbs', '35': '35 lbs' },
  charging: { 'standard': 'Standard charging', 'ultra': 'Ultra-fast charging' },
};

export const DEFAULT_CONFIG = {
  speed: '20',
  battery: '40',
  weight: '30',
  price: 1000,
  charging: 'standard',
};

// Goal 3/4 default starting config for the "new" Voltis product
export const DEFAULT_NEW_PRODUCT_CONFIG = {
  speed: '25',
  battery: '60',
  weight: '25',
  price: 1500,
  charging: 'standard',
};

export const GOALS = [
  {
    id: 1,
    title: 'Goal 1: Find three candidate strategies',
    blurb:
      'Voltis has not launched a scooter yet. Use the Simulator to design three candidate ' +
      'products: one that maximizes market share, one that maximizes profit, and one that ' +
      'best serves the Core segment (Urban Young Professionals). Save each as a candidate.',
    unlocks: [
      'Product attribute controls (speed, battery, weight)',
      'Price slider',
      'Total market share, product profit',
      'Segment-level appeal (Core / Value / Premium)',
    ],
    hidden: ['Total portfolio profit', 'Cannibalization'],
  },
  {
    id: 2,
    title: 'Goal 2: Choose one strategy to pursue',
    blurb:
      'You can only launch one product. Compare your three saved candidates and pick the ' +
      'one you would recommend to management.',
    questionsIntro:
      "Before you commit, re-read the company background on the Task Guide tab and think " +
      "carefully about Voltis's situation. Then discuss in your group:",
    questions: [
      'What is the right objective for the firm to maximize?',
      'Is this strategy sustainable in the long term?',
      'What future options does this strategy open or close?',
      'What are we giving up by picking this strategy over others?',
    ],
    unlocks: [
      'Side-by-side comparison of all three Goal 1 candidates',
      'Radio selection to commit to one recommendation',
    ],
    hidden: ['Attribute sliders are disabled in Goal 2'],
  },
  {
    id: 3,
    title: 'Goal 3: Design a second product for the portfolio',
    blurb:
      "Voltis management decided to prioritize the brand's loyal Core base and launched " +
      'the Core-focused design as Voltis One (20 mph / 40 mi / 25 lb at $1,000), which ' +
      'is now in market. Assume this is your starting point, regardless of your Goal 2 ' +
      'pick.' +
      '\n\n' +
      'Your task: design Voltis Two to maximize total company profit (Voltis One plus ' +
      'Voltis Two combined).',
    bullets: [
      'Voltis management decided to prioritize the loyal Core base and launched the ' +
        'Core-focused design as Voltis One (20 mph / 40 mi / 25 lb at $1,000), which is ' +
        'now in market.',
      'Assume this is your starting point, regardless of your Goal 2 pick.',
      'Your task: design Voltis Two to maximize total company profit (Voltis One plus ' +
        'Voltis Two combined).',
    ],
    questionsIntro: 'Once you settle on a Voltis Two design, discuss with your group:',
    questions: [
      'What segment does this design cater to? Is that a good thing or a bad thing?',
      'Would your answer change if you knew that Altro or Drivon were about to enter ' +
        'the premium segment of the market?',
      'Your Voltis Two cannibalizes some Voltis One sales. Is that a problem, an ' +
        'acceptable cost, or even desirable?',
      'Is this a defensive launch (preempting a competitor), an expansion launch ' +
        '(reaching a new segment), or a repositioning launch (shifting the brand)?',
    ],
    unlocks: [
      'Incumbent Voltis One (read-only)',
      'New Voltis Two (editable)',
      'Company share + total portfolio profit',
      'Cannibalization (units + %)',
      'Incremental portfolio profit vs. not launching',
    ],
    hidden: [],
  },
  {
    id: 4,
    title: 'Goal 4: Re-decide after a technology shift',
    blurb:
      'A new technology was introduced to the market: ultra-fast charging. Your team ' +
      'ran a fresh conjoint survey with 500 additional consumers (not the same ' +
      'respondents as before) to learn about their preferences for this feature. The ' +
      'Average Partworths, Individual Partworths, and Willingness to Pay tabs now ' +
      'reflect the updated survey. Ultra charging adds $160 to unit cost.' +
      '\n\n' +
      'Your task: decide whether to redesign Voltis Two.',
    bullets: [
      'A new technology was introduced to the market: ultra-fast charging.',
      'Your team collected new conjoint data from 500 additional consumers (a fresh ' +
        'survey, not the same respondents as before) to learn about their preferences ' +
        'for this feature. The Average Partworths, Individual Partworths, and ' +
        'Willingness to Pay tabs now reflect the updated survey.',
      'Ultra charging adds $160 to unit cost.',
      'Your task: decide whether to redesign Voltis Two.',
    ],
    unlocks: [
      'New binary attribute: charging (standard / ultra-fast)',
      'Updated partworths across Partworths and WTP tabs',
    ],
    hidden: [],
  },
];
