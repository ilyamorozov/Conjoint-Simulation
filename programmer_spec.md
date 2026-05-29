# Conjoint Analysis Simulation: VoltEdge E-Scooter Launch

## Programmer Specification

**Client:** Professor Ilya Morozov, Kellogg School of Management  
**Course:** MKTG-465: Launching New Products and Services  
**Usage:** In-class exercise, Spring 2026 (Weeks 4–5)

---

## 1. Overview

Build an interactive web application that simulates a conjoint analysis market for electric scooters. Students act as product managers at "VoltEdge," designing a product to compete against two existing competitors. The app must support three guided tasks (detailed in Section 6) where students configure products, set prices, and observe market outcomes in real time.

The application should run in a modern web browser with no backend required — all computation happens client-side. Students will access it on their laptops via a URL provided in class (host on a static site like Vercel, Netlify, or GitHub Pages).

---

## 2. Dataset Specification

### 2.1 Product Attributes and Levels

| Attribute     | Levels              | Base Level |
|---------------|---------------------|------------|
| Max Speed     | 15 mph, 20 mph, 25 mph | 15 mph     |
| Battery Range | 20 miles, 40 miles, 60 miles | 20 miles   |
| Weight        | 25 lbs, 30 lbs, 35 lbs | 25 lbs     |
| Price         | Continuous ($600–$2,000) | $800       |

### 2.2 Consumer Segments

**Total sample:** 100 respondents (used for market share calculations)  
**Market size:** 10,000 potential buyers (used for unit/revenue/profit calculations)

| Segment            | N (respondents) | Market % | Description                              |
|--------------------|-----------------|----------|------------------------------------------|
| Urban Commuters    | 55              | 55%      | Daily riders, prioritize range and weight |
| Performance Riders | 45              | 45%      | Thrill seekers, prioritize speed          |

### 2.3 Partworth Parameters (Segment-Level Means)

**Urban Commuters:**

| Attribute × Level   | Mean Partworth |
|----------------------|----------------|
| Speed 15 mph         | 0 (base)       |
| Speed 20 mph         | +1.8           |
| Speed 25 mph         | **−0.4**       |
| Battery 20 miles     | 0 (base)       |
| Battery 40 miles     | +2.4           |
| Battery 60 miles     | +3.6           |
| Weight 25 lbs        | 0 (base)       |
| Weight 30 lbs        | −1.6           |
| Weight 35 lbs        | −3.0           |
| Price per +$400      | **−3.2**       |

**Performance Riders:**

| Attribute × Level   | Mean Partworth |
|----------------------|----------------|
| Speed 15 mph         | 0 (base)       |
| Speed 20 mph         | +1.5           |
| Speed 25 mph         | **+5.0**       |
| Battery 20 miles     | 0 (base)       |
| Battery 40 miles     | +1.0           |
| Battery 60 miles     | +1.5           |
| Weight 25 lbs        | 0 (base)       |
| Weight 30 lbs        | −0.3           |
| Weight 35 lbs        | −0.5           |
| Price per +$400      | **−0.5**       |

Key data features that the application must preserve:
- Commuters have a **non-monotonic** speed preference: 20 mph > 15 mph > 25 mph
- Performance Riders are **6.4× less price-sensitive** than Commuters (−0.5 vs −3.2)
- These patterns must be clearly visible in the simulation outcomes

### 2.4 Individual-Level Consumer Generation

Each of the 100 simulated consumers has individual partworths drawn from their segment distribution. Use the following procedure:

```
For each consumer in segment S:
    For each attribute A in {speed, battery, weight}:
        For each non-base level L:
            partworth[A][L] = segment_mean[A][L] + Normal(0, σ=0.5)
        Base level partworth = 0 (always)
    
    price_partworth_per_400 = segment_mean_pp4 × max(0.3, Normal(1, σ=0.15))
```

**Use random seed = 42 for reproducibility.** The exact same 100 consumers must be generated every time the app loads, so results are deterministic and match the teaching note.

### 2.5 Utility Calculation

For a consumer `c` evaluating a product `p`:

```
utility(c, p) = c.pw.speed[p.speed] 
              + c.pw.battery[p.battery] 
              + c.pw.weight[p.weight]
              + c.pw.price_per_400 × (p.price - 800) / 400
```

### 2.6 Market Simulation

Given VoltEdge's product configuration and the two competitors:

1. For each of 100 consumers, compute utility for all 3 products (VoltEdge, SwiftRide, CityGlide)
2. Each consumer "buys" the product with the highest utility (break ties randomly)
3. Market share = count of consumers choosing each product / 100
4. Scale to market size: units = market_share × 10,000

### 2.7 Competitors (Fixed)

| Competitor      | Speed  | Battery  | Weight | Price   |
|-----------------|--------|----------|--------|---------|
| SwiftRide Pro   | 25 mph | 40 miles | 30 lbs | $1,100  |
| CityGlide       | 15 mph | 60 miles | 25 lbs | $900    |

Competitors do NOT change. They are always present in every simulation.

### 2.8 Manufacturing Cost Structure

| Component   | Level             | Added Cost |
|-------------|-------------------|------------|
| Base chassis | —                | $350       |
| Speed       | 15 mph            | +$0        |
| Speed       | 20 mph            | +$60       |
| Speed       | 25 mph            | +$140      |
| Battery     | 20 miles          | +$0        |
| Battery     | 40 miles          | +$90       |
| Battery     | 60 miles          | +$170      |
| Weight      | 25 lbs            | +$100      |
| Weight      | 30 lbs            | +$40       |
| Weight      | 35 lbs            | +$0        |

Total unit cost = $350 + speed_cost + battery_cost + weight_cost

### 2.9 Expected Simulation Outcomes

These are the outcomes the simulation MUST produce (verify during development):

| Configuration at $1,000 | Total Share | Commuters | Enthusiasts |
|--------------------------|-------------|-----------|-------------|
| 25/60/25                 | ~43%        | ~0/55     | ~43/45      |
| 20/60/25                 | ~54%        | ~54/55    | ~0/45       |

| Configuration at optimal price | Price  | Share | Profit      |
|--------------------------------|--------|-------|-------------|
| 20/60/25 (commuter focus)      | $1,000 | ~54%  | ~$1,728,000 |
| 25/60/25 (enthusiast focus)    | $1,700 | ~30%  | ~$2,820,000 |

Small variations (±2–3 percentage points) are acceptable due to random noise, but the qualitative patterns must hold.

---

## 3. Application Structure

The application has **four screens/tabs**:

1. **Market Data** — displays partworth tables, segment descriptions, attribute importance, and WTP calculations (read-only reference)
2. **Simulator** — the main interactive screen where students configure products and see results
3. **Task Guide** — shows the current task instructions and dynamically generated discussion prompts based on the student's configuration
4. **Price Explorer** (optional but recommended) — shows a chart of profit vs. price for the currently selected product, helping students visualize the profit-maximizing price

---

## 4. Screen Specifications

### 4.1 Market Data Screen

**Purpose:** Reference data that students consult while working on tasks.

**Content (all read-only):**

**Segment profiles:** For each segment, show a card with name, size (N and %), a 1-sentence description, and the full partworth table (attribute × level → partworth value). Highlight the non-monotonic speed preference for commuters (e.g., red text or a warning icon on "Speed 25 mph: −0.4").

**Attribute importance chart:** For each attribute, show a horizontal bar comparing importance (= range of partworths) across the two segments. This makes it visually obvious that speed matters most to enthusiasts (range = 5.0) while battery matters most to commuters (range = 3.6).

**WTP table:** Show willingness to pay for key upgrades, computed as:

```
WTP = partworth_change / abs(price_partworth_per_dollar)
    = partworth_change / (abs(pp4) / 400)
```

Key WTP values to display:

| Upgrade           | Commuter WTP | Enthusiast WTP |
|-------------------|--------------|----------------|
| Speed 15→20 mph   | $225         | $1,200         |
| Speed 15→25 mph   | −$50         | $4,000         |
| Speed 20→25 mph   | −$275        | $2,800         |
| Battery 20→60 mi  | $450         | $1,200         |
| Weight 35→25 lbs  | $375         | $400           |

**Competitor cards:** Show each competitor's configuration and price.

**Cost table:** Show manufacturing cost breakdown.

### 4.2 Simulator Screen

**Purpose:** Students configure a VoltEdge product and observe real-time market outcomes.

**Left panel — Product Configuration (sticky/fixed):**

Three attribute selectors (one per attribute). Each selector shows 3 options (the attribute levels). For each option, display:
- The level label (e.g., "20 mph")
- The manufacturing cost addition (e.g., "+$60")
- The partworth for each segment, abbreviated (e.g., "C: +1.8 | P: +1.5")

Use radio buttons, toggle buttons, or cards — whatever is most intuitive. The selected option should be visually highlighted.

Below the attribute selectors, a **price slider**:
- Range: $600 to $2,000
- Step: $50
- Show the current price prominently
- Default: $1,000

Below the price slider, show **competitor summaries** (compact cards showing SwiftRide and CityGlide configs and prices).

**Right panel — Results (updates in real time as student changes inputs):**

**Metrics row:** Show 5 key metrics in a horizontal row of cards:
- Market Share (e.g., "54%")
- Units Sold (e.g., "5,400 of 10,000")
- Revenue (e.g., "$5,400,000")
- Profit (e.g., "$1,728,000") — highlight green if positive, red if negative
- Unit Margin (e.g., "$320/unit") — show unit cost below

**Market share bars:** Three horizontal bars (one per product) showing share of total market. Color-coded: VoltEdge in teal/blue, SwiftRide in orange, CityGlide in purple. Update with smooth animation (300–400ms transition).

**Segment breakdown:** Below the total market share, show two additional bar charts: one for "Urban Commuters" segment and one for "Performance Riders" segment. This is critical — students must be able to see WHERE their share comes from (which segment).

**Dynamic insight box:** A highlighted callout box at the bottom that changes based on the current configuration. Example logic:
- If VoltEdge captures >80% of commuters and <20% of enthusiasts: "Your product dominates with commuters but barely registers with enthusiasts. Consider: is this the most profitable segment to target?"
- If VoltEdge captures >80% of enthusiasts and <20% of commuters: "You're winning the enthusiast segment. These customers are much less price-sensitive — have you explored higher price points?"
- If share is split roughly evenly: "You're a compromise product — not the best for either segment. Could you sharpen your positioning?"

### 4.3 Task Guide Screen

**Purpose:** Show task-specific instructions and dynamic prompts.

Display three task panels (collapsed/expanded accordion style). Each panel contains:

**Task 1 — "Maximize Market Share"**
- Instruction text: "Your price is fixed at $1,000. Choose the product attributes that maximize your total market share."
- When task is active, the price slider on the Simulator screen should be locked to $1,000 (or show a notice that price is fixed for this task)
- After the student has a configuration, show 3 discussion questions that reference their specific numbers:
  1. "You captured {X}% of commuters and {Y}% of enthusiasts. Which segment is driving your share?"
  2. "What is the average partworth of your chosen speed level? Is it the highest available? If so, why didn't it win the most share?"
  3. "Calculate: what is the utility of your product for an average commuter? What is CityGlide's utility for the same commuter?"

**Task 2 — "Maximize Profit"**
- Instruction text: "Choose any product AND any price. Maximize total profit."
- Price slider is unlocked
- Discussion questions:
  1. "Your profit is ${P}. Your margin is ${M}/unit on {U} units. If you raised the price by $100, how many customers would you lose, and would the extra margin compensate?"
  2. "Compare the price partworths: commuters lose {X} utility per $400, enthusiasts lose {Y}. What does this mean for pricing strategy?"
  3. "Which segment would you present this strategy to your board as targeting? Why?"

**Task 3 — "Design for a Segment"**
- Instruction text: "Design the product that captures the most customers from [Commuters / Enthusiasts]."
- Show a segment selector toggle (Commuters vs Enthusiasts) so students can switch which segment they're targeting
- Discussion questions:
  1. "Your commuter product and enthusiast product differ in speed by {X} mph. What drives this difference?"
  2. "If you could only launch one, which would you choose? Use your profit numbers from Task 2 to argue your case."

### 4.4 Price Explorer Screen (Recommended)

**Purpose:** Visualize how profit changes with price for a given product configuration.

Show a line chart with:
- X-axis: Price ($600 to $2,000)
- Y-axis: Total profit
- Plot two lines: one for the current product config, one for an "alternative" config (e.g., if current is 20/60/25, show 25/60/25 as alternative)
- Mark the profit-maximizing price point with a dot and label
- Mark the current price with a vertical dashed line

This screen helps students visually discover that the profit curve for the enthusiast product peaks at a much higher price than the commuter product.

---

## 5. Design Requirements

### 5.1 Visual Design

- Clean, professional design appropriate for a business school classroom projected on screen
- High contrast for readability on projectors (avoid light gray text)
- Color scheme: use distinct colors for the three products (VoltEdge: teal/cyan, SwiftRide: orange, CityGlide: purple) and for the two segments (Commuters: blue, Enthusiasts: amber/gold)
- Font: use a clean sans-serif (Manrope, DM Sans, or similar); ensure numbers are tabular (monospace or tabular numerals)
- All numbers should update smoothly (use CSS transitions, not jarring re-renders)

### 5.2 Responsiveness

- Primary target: laptop screens (1366×768 and above)
- The simulator screen should not require scrolling to see the key results — configuration panel and results should be visible simultaneously (use a side-by-side layout)
- Should also work on tablets in landscape mode for students using iPads

### 5.3 Performance

- Market simulation (100 consumers × 3 products) must complete in <10ms to feel instantaneous
- Use memoization for consumer generation (generate once on load, not on every interaction)
- Debounce price slider updates if needed (though with 100 consumers, computation should be trivial)

---

## 6. Task Flow and Interaction

### 6.1 Task Mode

The app should support a "task mode" concept where the professor can advance through tasks. This could be:

**Option A (simpler):** A dropdown or button bar at the top that says "Current Task: Task 1 / Task 2 / Task 3 / Free Explore." When a task is selected, the Task Guide panel highlights the relevant instructions and the Simulator screen may apply constraints (e.g., Task 1 locks price to $1,000).

**Option B (preferred):** Each student independently selects which task they're working on. The task doesn't change the simulator behavior — it just changes what guidance/questions are shown. Task 1's price-lock is a suggestion, not a hard constraint.

### 6.2 State

No persistence required. Each page load starts fresh. No login, no saving.

---

## 7. Technical Requirements

- **Framework:** React (preferred) or vanilla HTML/CSS/JS
- **Deployment:** Static site (no backend). All computation is client-side.
- **Charting:** Recharts, Chart.js, or D3 for the Price Explorer chart
- **No external API calls.** All data is embedded in the application code.
- **Deterministic results:** The random seed (42) must produce identical consumers on every load. Use a seeded PRNG (e.g., a simple linear congruential generator or mulberry32), NOT `Math.random()`.

---

## 8. Seeded Random Number Generator

Use the following PRNG to ensure deterministic results:

```javascript
// Mulberry32 seeded PRNG
function createRNG(seed) {
    return function() {
        let t = seed += 0x6D2B79F5;
        t = Math.imul(t ^ t >>> 15, t | 1);
        t ^= t + Math.imul(t ^ t >>> 7, t | 61);
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}

// Box-Muller transform for normal distribution
function normalRandom(rng) {
    return Math.sqrt(-2 * Math.log(rng())) * Math.cos(2 * Math.PI * rng());
}

// Usage:
const rng = createRNG(42);
const normalSample = normalRandom(rng); // → deterministic normal(0,1) sample
```

---

## 9. Validation Checklist

Before delivery, verify these outcomes with the simulation:

- [ ] At $1,000: product 20/60/25 captures ~54% share (mostly commuters)
- [ ] At $1,000: product 25/60/25 captures ~43% share (mostly enthusiasts)
- [ ] The 20 mph product wins MORE share than the 25 mph product at $1,000
- [ ] Commuter product (20/60/25) profit peaks around $1,000 at ~$1.73M
- [ ] Enthusiast product (25/60/25) profit peaks around $1,700 at ~$2.82M
- [ ] Enthusiast product has higher peak profit than commuter product
- [ ] Market Data screen correctly shows negative PW for commuter speed 25 mph (−0.4)
- [ ] WTP table shows negative commuter WTP for speed 15→25 (about −$50)
- [ ] All 100 consumers are generated deterministically (same results on every page load)
- [ ] Price slider smoothly updates all results
- [ ] Segment-level share bars update correctly

---

## 10. File Deliverables

1. Source code (React app or HTML bundle)
2. Deployed URL (static hosting)
3. Brief README with build/deploy instructions
4. Screenshot walkthrough of all 4 screens

---

## 11. Timeline and Contact

- **Deadline:** Before Week 4 of Spring 2026 quarter (first conjoint class is Tue Apr 21 / Sat Apr 25)
- **Contact:** Professor Ilya Morozov
