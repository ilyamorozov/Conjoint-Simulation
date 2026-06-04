import { useState } from 'react';
import { useSimulation } from '../../context/SimulationContext';
import AttributeSelector from './AttributeSelector';
import PriceSlider from './PriceSlider';
import SegmentBars from './SegmentBars';
import CandidateCard from './CandidateCard';
import PortfolioTable from './PortfolioTable';
import { LEVEL_LABELS, PRODUCT_NAMES, GOALS } from '../../data/constants';
import { formatCurrency, formatPercent } from '../../utils/formatters';

export default function SimulatorScreen() {
  const { goal } = useSimulation();
  const goalMeta = GOALS.find((g) => g.id === goal) ?? GOALS[0];

  return (
    <div className="h-full overflow-y-auto">
      <div className="px-6 py-4 border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl font-bold text-gray-900">{goalMeta.title}</h2>
            <span className="text-sm text-gray-500">Goal {goal} of 4</span>
          </div>
          {goalMeta.bullets ? (
            <ul className="list-disc ml-5 text-sm text-gray-600 mt-2 space-y-1">
              {goalMeta.bullets.map((b, i) => <li key={i}>{b}</li>)}
            </ul>
          ) : (
            <p className="text-sm text-gray-600 mt-1">{goalMeta.blurb}</p>
          )}
          {goalMeta.questions && (
            <div className="mt-3 text-sm text-gray-700">
              <p className="font-semibold mb-1">{goalMeta.questionsIntro}</p>
              <ol className="list-decimal ml-5 space-y-0.5 text-gray-600">
                {goalMeta.questions.map((q, i) => <li key={i}>{q}</li>)}
              </ol>
            </div>
          )}
        </div>
      </div>
      <div className="max-w-7xl mx-auto p-6">
        {goal === 1 && <Goal1View />}
        {goal === 2 && <Goal2View />}
        {goal === 3 && <Goal3View />}
        {goal === 4 && <Goal4View />}
      </div>
    </div>
  );
}

// ---------------- Goal 1 ---------------- //

function Goal1View() {
  const {
    speed, setSpeed, battery, setBattery, weight, setWeight,
    price, setPrice, results, goal1Market,
    saveCandidate, savedCandidates, removeCandidate,
  } = useSimulation();

  const [label, setLabel] = useState('');
  const canSave = savedCandidates.length < 3;

  const voltisSegShares = {
    core:    results.segmentShares.core?.voltis    ?? 0,
    broad:   results.segmentShares.broad?.voltis   ?? 0,
    premium: results.segmentShares.premium?.voltis ?? 0,
  };

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-4">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          Product design <span className="text-gray-500 font-normal">(Voltis)</span>
        </h3>
        <AttributeSelector attribute="speed" selected={speed} onChange={setSpeed} />
        <AttributeSelector attribute="battery" selected={battery} onChange={setBattery} />
        <AttributeSelector attribute="weight" selected={weight} onChange={setWeight} />
        <PriceSlider value={price} onChange={setPrice} />
      </div>

      <div className="col-span-8 space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <Kpi label="Total market share" value={formatPercent(results.share)} />
          <Kpi
            label="Product profit"
            value={formatCurrency(results.profit)}
            tone={results.profit >= 0 ? 'pos' : 'neg'}
          />
          <Kpi label="Units sold" value={results.units.toLocaleString()} />
        </div>

        <SegmentBars segmentShares={voltisSegShares} title="Your appeal by segment" />

        <PortfolioTable portfolio={goal1Market} />

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Save this design as a candidate</h4>
          <p className="text-xs text-gray-500 mb-3">
            Save three candidates in Goal 1 (one for each objective: max share, max profit, best for Core).
            You'll compare them in Goal 2.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder={`Candidate ${savedCandidates.length + 1} (e.g. "Max share")`}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-voltedge"
              disabled={!canSave}
              maxLength={40}
            />
            <button
              onClick={() => {
                saveCandidate(label || `Candidate ${savedCandidates.length + 1}`);
                setLabel('');
              }}
              disabled={!canSave}
              className={`px-4 py-2 rounded-lg text-sm font-semibold text-white transition-colors ${
                canSave ? 'bg-voltedge hover:bg-voltedge-dark' : 'bg-gray-300 cursor-not-allowed'
              }`}
            >
              Save ({savedCandidates.length}/3)
            </button>
          </div>
          {!canSave && (
            <p className="text-xs text-amber-700 mt-2">
              You've saved 3 candidates. Remove one to save a new design, or move on to Goal 2 to compare them.
            </p>
          )}
        </div>

        {savedCandidates.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-2">Your saved candidates</h4>
            <div className="grid grid-cols-3 gap-3">
              {savedCandidates.map((c) => (
                <CandidateCard
                  key={c.id}
                  candidate={c}
                  onRemove={() => removeCandidate(c.id)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------- Goal 2 ---------------- //

function Goal2View() {
  const {
    savedCandidates, chosenStrategy, strategyCommitted,
    selectStrategy, commitStrategy, setGoal,
  } = useSimulation();

  if (savedCandidates.length < 3) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
        <h3 className="text-lg font-bold text-gray-900 mb-2">Goal 2 needs three saved candidates</h3>
        <p className="text-gray-600 mb-4">
          Go back to Goal 1 and save three product designs: one that maximizes market share, one that
          maximizes profit, and one that best serves the Core segment.
        </p>
        <p className="text-sm text-gray-500 mb-4">
          You currently have <strong>{savedCandidates.length} of 3</strong> candidates saved.
        </p>
        <button
          onClick={() => setGoal(1)}
          className="px-4 py-2 bg-voltedge text-white rounded-lg hover:bg-voltedge-dark"
        >
          Go to Goal 1
        </button>
      </div>
    );
  }

  const committedCandidate = savedCandidates.find((c) => c.id === chosenStrategy);

  return (
    <div className="space-y-4">
      {/* Candidate cards */}
      <div className="grid grid-cols-3 gap-4">
        {savedCandidates.map((c) => (
          <CandidateCard
            key={c.id}
            candidate={c}
            selectable={!strategyCommitted}
            selected={chosenStrategy === c.id}
            onSelect={() => selectStrategy(c.id)}
          />
        ))}
      </div>

      {/* Commit button or confirmation */}
      {!strategyCommitted ? (
        <div className="flex items-center justify-between bg-white rounded-lg border border-gray-200 p-4">
          <div className="text-sm text-gray-600">
            {chosenStrategy
              ? <>Selected: <strong>{committedCandidate?.label}</strong>. You can still change your mind until you click commit.</>
              : <>Pick a candidate above, then click commit to lock in your recommendation.</>}
          </div>
          <button
            onClick={commitStrategy}
            disabled={!chosenStrategy}
            className={`px-5 py-2 rounded-lg text-sm font-semibold text-white transition-colors ${
              chosenStrategy
                ? 'bg-voltedge hover:bg-voltedge-dark'
                : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            Commit to recommendation
          </button>
        </div>
      ) : (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-sm text-emerald-900">
          <div>
            <strong>Recommendation committed: {committedCandidate?.label}.</strong>
          </div>
          <div className="mt-2 text-xs text-emerald-800">
            To change your recommendation, use <em>Reset exercise</em> on the Task Guide tab.
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------- Goal 3 ---------------- //

function Goal3View() {
  return <PortfolioView showCharging={false} mode="goal3" />;
}

// ---------------- Goal 4 ---------------- //

function Goal4View() {
  const { goal3Design } = useSimulation();
  return (
    <div className="space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-900 leading-relaxed">
        <strong>Reference: your Goal 3 Voltis Two design.</strong>
        {goal3Design ? (
          <span className="ml-1">
            {LEVEL_LABELS.speed[goal3Design.speed]} ·{' '}
            {LEVEL_LABELS.battery[goal3Design.battery]} ·{' '}
            {LEVEL_LABELS.weight[goal3Design.weight]} at {formatCurrency(goal3Design.price)}
            {' '}(standard charging). Decide whether to redesign in light of the new
            conjoint data your team has collected.
          </span>
        ) : (
          <span className="ml-1 text-blue-800">
            You did not save a design in Goal 3. Go back to Goal 3, settle on a Voltis Two
            design, click <em>Save this as your Voltis Two design</em>, and return here.
          </span>
        )}
      </div>
      <PortfolioView showCharging={true} mode="goal4" />
    </div>
  );
}

function PortfolioView({ showCharging, mode }) {
  const {
    incumbentConfig, newProductConfig, setNewProductConfig,
    portfolio, cannibalization,
    goal3Design, saveCurrentAsGoal3Design,
  } = useSimulation();

  if (!portfolio || !cannibalization) return null;

  const set = (field) => (value) => setNewProductConfig({ ...newProductConfig, [field]: value });

  const voltisTwo = portfolio.perProduct.find((p) => p.id === 'voltis_two');
  const voltisTwoSegmentShares = voltisTwo?.segmentShares ?? { core: 0, broad: 0, premium: 0 };

  // For Goal 3 save UI: detect if the current sliders match the saved design.
  const matchesSaved = goal3Design
    && goal3Design.speed === newProductConfig.speed
    && goal3Design.battery === newProductConfig.battery
    && goal3Design.weight === newProductConfig.weight
    && goal3Design.price === newProductConfig.price;

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-4">
        <IncumbentCard config={incumbentConfig} />

        <h3 className="text-lg font-bold text-gray-900 mt-5 mb-3">Voltis Two (new)</h3>
        <AttributeSelector attribute="speed" selected={newProductConfig.speed} onChange={set('speed')} />
        <AttributeSelector attribute="battery" selected={newProductConfig.battery} onChange={set('battery')} />
        <AttributeSelector attribute="weight" selected={newProductConfig.weight} onChange={set('weight')} />
        {showCharging && (
          <AttributeSelector
            attribute="charging"
            selected={newProductConfig.charging ?? 'standard'}
            onChange={set('charging')}
          />
        )}
        <PriceSlider value={newProductConfig.price} onChange={set('price')} />

        {mode === 'goal3' && (
          <div className="bg-white rounded-lg border border-gray-200 p-3 mt-3">
            <button
              onClick={saveCurrentAsGoal3Design}
              className="w-full px-3 py-2 rounded-lg text-sm font-semibold text-white bg-voltedge hover:bg-voltedge-dark"
            >
              {goal3Design ? 'Update saved Voltis Two design' : 'Save this as your Voltis Two design'}
            </button>
            {goal3Design && (
              <div className="mt-2 text-xs text-gray-600 leading-relaxed">
                Saved: {LEVEL_LABELS.speed[goal3Design.speed]} ·{' '}
                {LEVEL_LABELS.battery[goal3Design.battery]} ·{' '}
                {LEVEL_LABELS.weight[goal3Design.weight]} at {formatCurrency(goal3Design.price)}
                {!matchesSaved && (
                  <span className="block text-amber-700 mt-1">
                    Sliders differ from saved. Click above to update.
                  </span>
                )}
              </div>
            )}
            {!goal3Design && (
              <div className="mt-2 text-xs text-gray-500">
                Once your group settles on a Voltis Two design, save it. Goal 4 will show
                this as your reference.
              </div>
            )}
          </div>
        )}
      </div>

      <div className="col-span-8 space-y-4">
        <div className="grid grid-cols-4 gap-3">
          <Kpi label="Company share" value={formatPercent(portfolio.totals.companyShare)} />
          <Kpi
            label="Company profit"
            value={formatCurrency(portfolio.totals.companyProfit)}
            tone={portfolio.totals.companyProfit >= 0 ? 'pos' : 'neg'}
          />
          <Kpi
            label="Cannibalization"
            value={`${cannibalization.incumbentUnitsLost.toLocaleString()} (${(cannibalization.cannibalizationRate * 100).toFixed(0)}%)`}
            hint="Units lost by Voltis One after launching Voltis Two"
          />
          <Kpi
            label="Incremental profit"
            value={formatCurrency(cannibalization.incrementalPortfolioProfit)}
            tone={cannibalization.incrementalPortfolioProfit >= 0 ? 'pos' : 'neg'}
            hint="Portfolio profit change vs. not launching Voltis Two"
          />
        </div>

        <SegmentBars
          segmentShares={voltisTwoSegmentShares}
          title="Voltis Two: appeal by segment"
        />

        <PortfolioTable portfolio={portfolio} />
      </div>
    </div>
  );
}

function IncumbentCard({ config }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-1">
        Incumbent — already in market
      </div>
      <div className="font-bold text-gray-900">{PRODUCT_NAMES.voltis_one}</div>
      <div className="text-sm text-gray-600 mt-1">
        {LEVEL_LABELS.speed[config.speed]} · {LEVEL_LABELS.battery[config.battery]} · {LEVEL_LABELS.weight[config.weight]}
      </div>
      <div className="font-mono text-sm font-semibold text-gray-900 mt-0.5">{formatCurrency(config.price)}</div>
    </div>
  );
}

function Kpi({ label, value, tone = 'neutral', hint }) {
  const toneClass = tone === 'pos' ? 'text-emerald-600' : tone === 'neg' ? 'text-red-600' : 'text-gray-900';
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-3">
      <div className="text-xs text-gray-500 font-medium">{label}</div>
      <div className={`mt-0.5 text-lg font-bold font-mono tabular-nums ${toneClass}`}>{value}</div>
      {hint && <div className="text-xs text-gray-400 mt-0.5 leading-snug">{hint}</div>}
    </div>
  );
}
