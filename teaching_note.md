---
title: "Teaching Note: Voltis Conjoint Simulation"
---

# Introduction

## Purpose

Today we will run a conjoint simulation. You act as a product manager at
Voltis, a consumer brand that has built a loyal following among urban young
professionals in other product categories. Voltis has not launched an
electric scooter yet, and management is evaluating whether to enter the
market. Two competitors (Altro and Drivon) are already there. Investors
support the move but want the new product to grow company profit.

We want to achieve four things today.

1. Translate three different corporate objectives (maximize market share,
   maximize profit, best serve our Core customer segment) into three
   different product designs. See that "best product" depends on what you
   are trying to maximize.
2. Commit to one strategy. Analytics narrow the decision set, but strategy
   chooses among feasible options, and different stakeholders can rationally
   disagree.
3. Think at the portfolio level. Assume the product you picked in Goal 2
   was launched successfully (it becomes Voltis One in the market). Now
   consider whether Voltis should add a second product (Voltis Two) to the
   portfolio, accounting for cannibalization and competition.
4. Adapt when the market shifts. A new technology (ultra-fast charging)
   was introduced to the market. Your team ran a fresh conjoint survey on
   500 additional consumers to learn about preferences for it. We revisit
   the portfolio decision in light of the new data.

You will work in small groups. After each goal we will hear a few
recommendations and discuss as a class.

## Introducing the app (screen-by-screen)

I will walk students through each tab before assigning Goal 1. The notes
below are what to emphasize on each screen.

**Task Guide.** The welcome card sets the backstory. Voltis is the company,
considering a scooter launch. Three segments from the survey: Urban Young
Professionals (Core, 30%), Value Shoppers (40%), Performance Enthusiasts
(30%). The goal selector on the right is how students advance through the
exercise. Set it to Goal 1.

**Average Partworths.** Rows are attribute levels, columns are segments
plus an overall average. Key points to emphasize:

- Core specifically prefers 20 mph (partworth about +3.0) and actively
  dislikes 25 mph (partworth about -2.0). Core prefers moderate battery
  (40 mi is "enough") and light weight (25 lb).
- Value Shoppers are nearly indifferent to attributes (all partworths
  close to zero). What drives their choice is price. Very high price
  sensitivity (-7 per +$400).
- Performance Enthusiasts value 25 mph (+4.0) and 60 mi range (+3.0)
  strongly, and are the least price-sensitive (-1 per +$400).
- Partworths for the base level (speed 15, battery 20, weight 25) are
  anchored at zero. All numbers are relative to that baseline.

**Individual Partworths.** A scatter plot of the 500 survey respondents.
Students pick any two attributes for the X and Y axes. Key points:

- Each dot is one respondent.
- Segments (colored) overlap. Within-segment variation is real.
- The dashed 45 degree line is a reference: points above the line value the
  Y attribute more than the X attribute; points below, the opposite.

**Willingness to Pay.** Histogram of per-consumer WTP for a specific
upgrade, filterable by segment. Key points:

- Performance Enthusiasts have the highest WTP for speed and battery
  upgrades (around $1,600 for the 15-to-25 mph upgrade).
- Value Shoppers have near-zero WTP for attribute upgrades. They just want
  low price.
- Core has strong positive WTP for 20 mph specifically.

**Competitors.** Two products already in the market (Voltis has not
launched yet):

| Product | Speed | Battery | Weight | Price | Role |
|---|---|---|---|---|---|
| Altro (competitor) | 25 mph | 40 mi | 30 lb | $1,200 | Targets Performance Enthusiasts |
| Drivon (competitor) | 15 mph | 40 mi | 30 lb | $800 | Targets Value Shoppers |

Key point: the market has a premium player (Altro) and a budget player
(Drivon). Neither is well-positioned to serve the Core segment (urban
young professionals), which is a gap Voltis can exploit. In Goals 3 and 4
this tab will also show Voltis One as a third product (the one Voltis
launched).

**Simulator.** The main tool. Drag the attribute selectors and the price
slider, see share and profit update live. What is visible depends on the
Goal selected in Task Guide. Do not reveal Goal 3 and Goal 4 panels before
we get there.

\newpage

# Goal 1: Find three candidate strategies

## Statement

Students use the Simulator to design three different Voltis products: one
that maximizes market share, one that maximizes profit, and one that best
serves the Core segment. They save each as a saved candidate.

> "You are not making the final launch decision yet. Your job is to use the
> simulator to find three different product configurations for Voltis: one
> that maximizes market share, one that maximizes profit, and one that best
> serves our Core customer segment. Save each as a candidate. You will
> compare them in Goal 2."

## Purpose

Students discover that the three objectives pull toward three genuinely
different product designs. Value Shoppers want any scooter as long as it
is cheap, so the share-maximizer is broadly appealing at a low price.
Performance Enthusiasts pay a premium for top speed and long range, so
the profit-maximizer is an expensive full-spec build. Core specifically
wants a 20 mph, 40 mi, light scooter, so the Core-aligned design uses
those attributes (and must be priced low to beat Drivon for Core).

## Answer

Each objective produces a different product configuration:

----------------  ----------  -------  ------------  -------  -----------  ------------  --------------
Objective         Design      Price    Market share  Profit   Core share   Value share   Premium share
----------------  ----------  -------  ------------  -------  -----------  ------------  --------------
Max market share  20 mph      $650     65%           $194K    78%          69%           45%
                  60 miles
                  30 lbs

Max profit        20 mph      $1,500   22%           $1.84M   42%          2%            30%
                  60 miles
                  25 lbs

Best for Core     20 mph      $650     63%           $313K    84%          70%           32%
                  40 miles
                  25 lbs
----------------  ----------  -------  ------------  -------  -----------  ------------  --------------

"Core share" means Voltis's share within the Core segment. Same for Value
and Premium.

Observation for the debrief: all three designs use 20 mph (because Core
likes 20 and Value / Premium are not strongly opposed). But the three
designs still differ on battery (60 vs 40), weight (30 vs 25), and price
(a factor of 2.3 across the three). Strategic differentiation is real.

## Intuitions

### Max market share: 20 / 60 / 30 at $650

- Value Shoppers (40% of market) are indifferent to attributes; only price
  drives their choice. Go heavier (30 lb saves $60 vs 25 lb) and pass the
  savings into a lower price.
- 20 mph keeps Core engaged (they hate 25 mph). 60 mi battery is
  universally valued.
- Price $30 above cost: any higher and Value Shoppers leave.

### Max profit: 20 / 60 / 25 at $1,500

- Capture Premium at a big margin ($820/unit) but keep 20 mph so Core
  still partially buys (42%). Going 25 mph would lose Core entirely, and
  Premium alone is not enough volume.
- Premium pays for 60 mi battery and is barely price-sensitive.
- Sweet spot: higher price loses Core; lower price loses margin faster
  than it adds units.

### Best for Core: 20 / 40 / 25 at $650

- Tailored to Core's preferences: 20 mph, light weight, commuter-appropriate.
- 40 mi (not 60) because Core's partworths for 40 and 60 are almost equal
  (+2.0 vs +2.2), but 40 mi saves $80 in manufacturing. That $80 turns
  into a lower price, which is worth much more to Core than 20 extra miles.
- Low price maximizes Core's utility gap over Drivon ($800).

## Questions

1. **Why does the max-share design have a heavier frame (30 lb) than the
   other two? What does that tell you about what Value Shoppers actually
   care about?**

   *Answer to lead them to:* Value Shoppers are flat on weight (partworth
   0 for all three levels, see Average Partworths tab). They only care
   about price. A 30 lb frame costs $40 in manufacturing vs $100 for 25 lb,
   saving $60 per unit. Voltis spends those savings on a lower price,
   which is what Value Shoppers actually respond to. Lesson: for
   price-sensitive segments, cost reductions passed through as price
   drops beat feature upgrades.

2. **The max-profit design captures only 22% of the market. Where does
   the $1.84M come from?**

   *Answer:* Margin, not volume. The design costs $680 to build (25 mph
   and 60 mi are the expensive components) but sells for $1,500, so each
   unit earns $820. 2,247 units × $820 = $1.84M. Performance Enthusiasts
   are the least price-sensitive segment (partworth -1 per +$400) and
   highly value 25 mph + 60 mi, so they pay the premium willingly.

3. **The max-share design ships 2.9x more units than the max-profit
   design, but earns nine times less. When would a CFO prefer the
   max-share play?**

   *Answer:* Almost never in a standalone analysis. The max-profit
   design wins by any pure-profit measure. CFO would only prefer max-share
   when there are strategic reasons not captured in this model: building
   a customer base for future upgrade sales, scale economies that lower
   future unit costs, brand awareness as a gateway to a portfolio, or
   pre-empting a competitor from entering. All of those are real but all
   are bets on future value, not current profit.

4. **The max-share design and the best-for-Core design are both priced
   at $650, but they use different battery and weight. How does each
   design choice shift the customer mix?**

   *Answer:* The 60 mi / 30 lb build has broad appeal because every
   segment values battery range at least a little, and no segment cares
   much about 30 lb. It wins wider (65% total share) but less
   Core-specific (78% of Core). The 40 mi / 25 lb build targets Core's
   specific sweet spot: Core values 40 mi almost as much as 60 mi
   (diminishing returns) and strongly prefers light weight. It captures
   84% of Core but only 32% of Premium (who want 60 mi), so total share
   drops to 63%. Lesson: at the same price, attribute choice shifts WHO
   buys, not just how many.

5. **Did any group try a 25 mph design? Why does 20 mph keep winning
   across the share and Core objectives?**

   *Answer:* 25 mph helps only Performance Enthusiasts; Core actively
   dislikes it (partworth -2). And competing on 25 mph puts Voltis
   head-to-head with Altro (also 25 mph), where Voltis has no structural
   advantage. 20 mph is the only speed level where Voltis can own a
   segment no competitor is well-positioned for (Altro is too fast for
   Core, Drivon is too slow for Core). That is why 20 mph dominates both
   share and Core objectives. 25 mph only wins the profit objective,
   where Voltis prices so high ($1,500) that it is not competing directly
   with Altro on price.

\newpage

# Goal 2: Choose one strategy

## Statement

Students compare the three saved candidates side by side and commit to
one recommendation. The commit is one-way; the only way to change the
choice is to hit Reset exercise on the Task Guide.

Read the following prompt aloud in class. The same prompt is also shown
at the top of the Goal 2 screen in the simulator.

> "You have three credible launch strategies saved. Before you commit to
> one, re-read the company background on the Task Guide tab and think
> carefully about Voltis's situation. Then discuss in your group:
>
> 1. What is the right objective for the firm to maximize?
> 2. Is this strategy sustainable in the long term?
> 3. What future options does this strategy open or close?
> 4. What are we giving up by picking this strategy over others?
>
> Once your group agrees, commit your recommendation."

## Purpose

Analytics narrow the decision set, but strategy picks among feasible
options. Different stakeholders (CEO, CFO, brand team) can rationally
prioritize different objectives. A credible recommendation requires
articulating both the upside and what you are giving up.

## Answer

There is no single right answer. Each of the three candidates is
defensible under a different framing.

| Pick | Framing | Upside | What you give up |
|---|---|---|---|
| Max share ($650, heavier frame) | Scale-first, competitive defense | 65% share, 6,465 units, $194K profit | Only $194K profit, thin margins, bad under any cost shock |
| Max profit ($1,500, full spec) | Financial, CFO-friendly | $1.84M profit, highest absolute return | 22% share, small footprint, vulnerable if a competitor enters |
| Best for Core ($650, 40 mi battery, light) | Brand equity, segment-specific | 84% Core share (highest of the three), $313K profit | Thin margins, only $313K profit, less total share than the 30 lb design |

What matters is whether the group can articulate (1) who they are serving,
(2) what they are giving up, and (3) how they would defend the choice to
a skeptical stakeholder.

## Questions

1. Which candidate did you pick? What did you reject, and why?
2. Would your recommendation sound different if you were presenting to the
   CEO versus the CFO?
3. The max-share design sacrifices $1.6M in profit (vs max-profit) to get
   4,218 extra units. Who is buying those units, and is that customer base
   worth preserving at a loss?
4. The Core-focused design is the only one with a strong brand-equity
   story (Voltis's existing urban young professional customers already
   know the brand). Is that worth real money, and if so how much?
5. Does your choice depend on how long Voltis plans to keep this product
   in market? On whether a competitor is likely to enter the Core segment?

\newpage

# Goal 3: Design a second product for the portfolio

## Statement

Voltis One (20 mph / 40 mi / 25 lb at $1,000), the Core-focused design,
is now in market. Students design a second product, **Voltis Two**, to
maximize total company profit (Voltis One plus Voltis Two combined). The
twist: Voltis Two will steal some Voltis One sales (cannibalization). The
right Voltis Two reaches customers Voltis One does not serve well.

Tell students: once your group settles on a Voltis Two design, click the
**Save this as your Voltis Two design** button under the price slider.
Goal 4 will display this design as the reference baseline so they know
what they are considering redesigning.

Read aloud in class. The same content is shown in the Goal 3 simulator
header.

> "Voltis management decided to prioritize the loyal Core base and
> launched the Core-focused design as Voltis One (20 mph / 40 mi / 25 lb
> at $1,000), which is now in market. Assume this is your starting point,
> regardless of your Goal 2 pick.
>
> Your task: design Voltis Two to maximize total company profit (Voltis
> One plus Voltis Two combined).
>
> Once you settle on a Voltis Two design, discuss with your group:
>
> 1. What segment does this design cater to? Is that a good thing or a
>    bad thing?
> 2. Would your answer change if you knew that Altro or Drivon were about
>    to enter the premium segment of the market?
> 3. Your Voltis Two cannibalizes some Voltis One sales. Is that a
>    problem, an acceptable cost, or even desirable?
> 4. Is this a defensive launch (preempting a competitor), an expansion
>    launch (reaching a new segment), or a repositioning launch (shifting
>    the brand)?"

## Purpose

Single-product optimization is the wrong frame once a firm has an
incumbent. Students learn to compare incremental portfolio profit, not
standalone product profit. Cannibalization is a strategic variable, not
automatically bad.

## Answer

Baseline (Voltis One alone in market): $1.52M profit. Three representative
Voltis Two designs:

| Voltis Two design | V2 profit | V1 profit (after) | Cannibalization rate | Incremental portfolio profit |
|---|---|---|---|---|
| 25 / 60 / 25 at $2,000 (premium SKU, expansion) | $1.41M | $1.39M | 27% | **+$1.29M (best)** |
| 20 / 40 / 25 at $1,000 (clone of Voltis One) | $1.04M | $1.04M | 46% | +$561K |
| 15 / 20 / 35 at $550 (value SKU, downmarket) | $736K | $1.09M | 29% | +$314K |

Winner: 25/60/25 at $2,000. It takes about 307 units from Voltis One
(27% of Voltis Two's new volume) but adds 1,136 new high-margin
Performance-Enthusiast sales at $1,240 margin each, netting $1.29M in
incremental portfolio profit. 25/60/30 and 25/60/35 at $2,000 earn
essentially the same: Performance Enthusiasts barely care about weight.

## Intuitions

Why 25 / 60 / 25 at $2,000 is the right Voltis Two:

- **25 mph speed.** Voltis One is 20 mph (Core's preference). Going to
  25 mph differentiates Voltis Two and appeals to Performance
  Enthusiasts (+4 partworth for 25 mph). The two products now serve
  different segments, so cannibalization stays low.
- **60 mi battery.** Performance Enthusiasts value 60 mi strongly
  (+3 partworth). At a premium price, this is what they are paying for.
- **25 lb weight (also 30 or 35).** Performance Enthusiasts barely care
  about weight (partworths of 0, -0.2, -0.4). Pick whichever; 25 lb is
  fine but the heavier frames cost less to make and earn essentially
  the same incremental profit.
- **$2,000 price.** Performance Enthusiasts have the lowest price
  sensitivity (-1 per +$400). They pay for the spec. Margin at $2,000
  is $1,240 per unit. The slider caps at $2,000, but the curve is still
  rising slightly at the top, so $2,000 is the practical maximum.
- **The portfolio logic.** Voltis Two's job is to reach customers Voltis
  One does not serve. Voltis One wins Core; Voltis Two wins Premium.
  Cannibalization is only 27% because the segments barely overlap.

## Questions

These four are the same questions students see in the Goal 3 simulator
header. The answers below are what good student reasoning should sound
like.

1. **What segment does this design cater to? Is that a good thing or a
   bad thing?**

   *Answer:* The optimal Voltis Two (25/60/25 at $2,000) caters to
   Performance Enthusiasts. This is a good thing because Voltis One
   barely serves Premium (about 16% Premium share). Voltis Two reaches
   customers Voltis One does not. The two products together cover Core
   and Premium with little overlap. If a student instead picks a
   Core-aligned or Value-aligned Voltis Two, ask: "Is that segment
   already covered by Voltis One? If yes, you are competing with
   yourself."

2. **Would your answer change if you knew Altro or Drivon were about to
   enter the premium segment?**

   *Answer:* Yes, in two directions. If Altro (already premium) is about
   to launch a second premium product, Voltis should preempt by
   launching its premium SKU now: every month Voltis delays, Altro locks
   in more loyal Premium customers. If Drivon (currently budget) is
   about to enter Premium, urgency is even higher because Voltis would
   face two premium competitors instead of one. Either way, the
   competitive case for the premium SKU strengthens, not weakens.

3. **Your Voltis Two cannibalizes some Voltis One sales. Is that a
   problem, an acceptable cost, or even desirable?**

   *Answer:* At 27% cannibalization, this is acceptable. The lost ~307
   Voltis One units cost roughly $130K in V1 profit, but the 1,136 new
   Voltis Two units add $1.41M in V2 profit. Net incremental is
   +$1.29M. Cannibalization is good when (a) the new product earns
   higher margin than the incumbent (true here: $1,240 vs $400), and
   (b) most new sales come from outside the existing customer base
   (also true here: most Voltis Two buyers are Premium, who were not
   buying Voltis One). Cannibalization is bad when you just shuffle
   customers between your own products at the same or lower margin
   (the "clone" scenario in the answer table).

4. **Is this a defensive launch, an expansion launch, or a repositioning
   launch?**

   *Answer:* Expansion. The premium SKU reaches a segment (Performance
   Enthusiasts) that Voltis One does not serve well. It adds new
   customers rather than competing with Voltis One. It is not defensive
   (no specific competitor entry is assumed) and not repositioning (the
   Voltis brand still has a Core product alongside the premium one).
   Naming the launch type forces students to articulate the strategic
   role of the new product.

\newpage

# Goal 4: Re-decide after a technology shift

## Statement

A new technology was introduced to the market: ultra-fast charging. The
team ran a fresh conjoint survey on 500 additional consumers (not the
same respondents as before) to learn about preferences for this feature.
The Average Partworths, Individual Partworths, and Willingness to Pay
tabs all reflect the updated survey. Ultra charging adds $160 per unit
in manufacturing cost. Students decide whether to redesign Voltis Two.

The instructor should NOT preemptively tell students which segment values
ultra charging most. The pedagogical point is that students discover the
shift by re-reading the partworth and WTP data themselves.

The Goal 4 simulator shows a blue reference panel at the top displaying
the Voltis Two design students saved in Goal 3. This makes the question
explicit: should Voltis stay with that design, or redesign in light of
the new data? If a group did not save anything in Goal 3, the panel
prompts them to go back and save before proceeding.

Read aloud in class. The same content is shown in the Goal 4 simulator
header.

> "A new technology was introduced to the market: ultra-fast charging.
> Your team collected new conjoint data from 500 additional consumers
> (a fresh survey, not the same respondents as before) to learn about
> their preferences for this feature. The Average Partworths, Individual
> Partworths, and Willingness to Pay tabs now reflect the updated
> survey. Ultra charging adds $160 to unit cost.
>
> Your task: decide whether to redesign Voltis Two."

## Purpose

Optimal decisions are conditional on the environment. A technology shock
can change which segment is most attractive, and a strategy that was
right last quarter may be wrong this quarter. Students practice
re-optimization: re-read the data, notice the shift, recompute. Strategic
consistency matters, but rigidity is dangerous.

The deliberate twist in this case: the new survey shows that Core (urban
young professionals) values ultra-fast charging much more than
Performance Enthusiasts do. The narrative is that city commuters benefit
disproportionately because they top up at work during the day. Students
who blindly repeat the Goal 3 answer (premium 25 mph SKU) get the wrong
answer; students who look at the new partworths discover that the right
Voltis Two has flipped to a Core-aligned design with ultra charging.

## Answer

Baseline (Voltis One alone, updated dataset): $1.52M profit. Four
representative Voltis Two designs:

| Voltis Two design | V2 profit | Incremental portfolio profit | Comment |
|---|---|---|---|
| 20 / 60 / 25 **Ultra** at $2,000 | $2.35M | **+$1.94M (best)** | Core-aligned ultra SKU. Core's WTP for ultra is highest. Heavy cannibalization (~51%), but the new units earn high margin. |
| 25 / 60 / 25 Ultra at $2,000 | $2.07M | +$1.82M | Last quarter's Goal 3 answer with ultra added. Lower cannibalization (31%) but also lower incremental profit. |
| 25 / 60 / 25 Standard at $2,000 | $1.41M | +$1.29M | Same as Goal 3 answer, ignores the new technology. Leaves about $650K on the table. |
| 15 / 20 / 35 Ultra at $700 | $879K | +$109K | Value SKU with ultra charging. Value Shoppers barely value ultra, so Voltis pays $160 cost per unit for nothing. |

Winner: 20/60/25 Ultra at $2,000. Core-aligned, ultra charging, premium
priced. Cannibalization is 51% (much higher than Goal 3's 27%) because
Voltis Two now competes directly with Voltis One for the same Core
customers, but the V2 margin ($1,160 per unit) is so much higher than
V1 ($400 per unit) that the swap is profitable.

## Intuitions

Why 20 / 60 / 25 Ultra at $2,000 is the right Voltis Two:

- **Re-read the Average Partworths tab.** The new survey shows Core's
  ultra-charging partworth is roughly +7 (vs +2 for Performance, +0.3
  for Value). Core values ultra charging the most. That is the key
  signal.
- **20 mph speed.** Core's preferred speed (+3 partworth, same as
  before). The flip vs Goal 3 happens here: 20 mph appeals to the
  segment that now values ultra most.
- **60 mi battery.** Premium also likes 60 mi, and Core's preference
  for big batteries softens slightly when ultra charging is available
  (they can top up anywhere). 60 mi captures both Core and a slice of
  Premium.
- **25 lb weight.** Core's preference. 30 or 35 lb earn similar
  incremental but slightly less because Core dislikes heavier frames.
- **$2,000 price.** Core's price sensitivity (-3 per +$400) is higher
  than Premium's (-1), so this design cannot be priced as high as the
  Goal 3 premium SKU. But ultra charging adds enough Core utility that
  Core will pay $2,000. The peak is between $1,900 and $2,000.
- **The strategic logic.** The technology shock changed which segment
  is most attractive to chase. Last quarter the answer was a Premium
  SKU. This quarter it is a Core-premium SKU. Voltis Two replaces a
  significant chunk of Voltis One's customer base, which is why
  cannibalization jumps to 51%. The instructor should highlight that
  the high cannibalization is a feature, not a bug: those Voltis One
  customers were earning $400 margin; on Voltis Two they earn $1,160.

## Questions

1. **Did your group redesign Voltis Two, or did you keep your Goal 3
   answer? Why?**

   *Answer:* The right move is to redesign. The Goal 3 answer
   (25/60/25) earns about $1.82M with ultra added or $1.29M without.
   The new Goal 4 optimum (20/60/25 ultra at $2,000) earns $1.94M, the
   best of the three. Both ultra designs are much better than ignoring
   the technology. A student who kept the Goal 3 answer without adding
   ultra left around $650K on the table; a student who added ultra to
   the Goal 3 design captured most of the gain but still left about
   $120K compared to the Core-aligned redesign.

2. **Which segment values ultra charging most? Where in the data did
   you see that?**

   *Answer:* Core (urban young professionals). The cleanest place to
   see it is the Average Partworths tab: Core's partworth for
   ultra charging is roughly +7, vs +2 for Performance and +0.3 for
   Value. Willingness to Pay tab shows the same story (Core has the
   highest WTP for the standard-to-ultra upgrade).

3. **Cannibalization jumped from 27% (Goal 3) to 51% in Goal 4. Is
   that a problem?**

   *Answer:* It is by design. Voltis Two now targets the same Core
   segment that Voltis One was serving, so the two products compete
   for the same customers. The cannibalization is acceptable because
   each cannibalized unit moves from V1's $400 margin to V2's $1,160
   margin, a net gain. Cannibalization is bad when you swap customers
   at the same or lower margin; it is good when you move customers
   to a higher-margin product, even of your own.

4. **Should Voltis also retrofit ultra charging onto Voltis One? What
   would happen if both Voltis products had ultra charging?**

   *Answer:* Yes, almost certainly. Voltis One at standard charging is
   now a strictly inferior product for Core (the segment it targets).
   Retrofitting ultra would cost $160 per unit but would let Voltis
   One regain Core customers it is losing to Drivon and (in this
   scenario) to Voltis Two. The simulator does not model this directly
   because Voltis One is fixed as a baseline, but the discussion is
   important: the strategic conclusion of Goal 4 is "the entire Voltis
   product line should now offer ultra charging".

5. **Is ultra-fast charging a permanent structural shift or a fad?
   How does that assumption change your answer?**

   *Answer:* If permanent, retrofit V1 and design V2 with ultra
   charging is the right answer (the long-run portfolio aligns with
   the new technology). If a fad, Voltis should be more cautious:
   redesigning V2 is fine because it is a new product and can change,
   but expensive retrofits to V1 should wait until the technology's
   permanence is clearer. The point: capital investment decisions
   depend on assumptions about the durability of the trend, not just
   on the current data.
