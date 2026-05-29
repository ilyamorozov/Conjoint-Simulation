import { useSimulation } from '../../context/SimulationContext';
import { GOALS } from '../../data/constants';

export default function TaskGuideScreen() {
  const { goal, setGoal, savedCandidates, strategyCommitted, resetExercise } = useSimulation();
  const current = GOALS.find((g) => g.id === goal) ?? GOALS[0];

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="flex gap-6 items-start max-w-7xl mx-auto">
        {/* Left: Welcome + overview — 2/3 width */}
        <div className="w-2/3 space-y-4">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Welcome to the Voltis Conjoint Simulator</h2>
            <div className="text-gray-700 space-y-3 leading-relaxed">
              <p>
                You work at <strong>Voltis</strong>, a consumer brand with a strong loyal following
                among <strong>urban young professionals</strong> across other product categories.
                Voltis is now considering entering the <strong>electric-scooter market</strong>.
                Two competitors are already established in this market:
                <strong> Altro</strong> (a premium, speed-focused brand) and
                <strong> Drivon</strong> (a budget option targeting price-sensitive buyers).
                Investors support the move into scooters but want the new product to grow company
                profit, not just revenue.
              </p>
              <p>
                Your team ran a <strong>conjoint-analysis survey</strong> of 500 potential buyers,
                estimating each respondent's individual partworths for three product attributes
                (<em>max speed</em>, <em>battery range</em>, <em>weight</em>) across a range of
                prices. The respondents cluster into three segments:
              </p>
              <ul className="list-disc ml-6 space-y-1">
                <li>
                  <strong>Urban Young Professionals (Core, 30%)</strong>: Voltis's loyal base from
                  other categories. They want a reliable daily-commuter scooter.
                </li>
                <li>
                  <strong>Value Shoppers (40%)</strong>: price-first buyers. They tend to pick
                  whatever is cheapest among products that meet their basic needs.
                </li>
                <li>
                  <strong>Performance Enthusiasts (30%)</strong>: use their scooter for recreation
                  and thrill. They are willing to pay for the right product.
                </li>
              </ul>
              <p>The exercise walks you through four staged goals:</p>
              <ul className="list-disc ml-6 space-y-1">
                <li>
                  <strong>Goal 1</strong>: design several scooters, each optimizing a different
                  objective.
                </li>
                <li>
                  <strong>Goal 2</strong>: commit to one recommendation.
                </li>
                <li>
                  <strong>Goal 3</strong>: assume Voltis has already launched that first product,
                  and design a second scooter for the portfolio.
                </li>
                <li>
                  <strong>Goal 4</strong>: react to a sudden technology shift that changes consumer
                  preferences.
                </li>
              </ul>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-3">What's in each tab</h3>
            <ul className="text-gray-700 space-y-2 leading-relaxed">
              <li>
                <strong>Task Guide</strong>: this page. Pick a goal from the right; each goal
                unlocks what the Simulator shows and frames the managerial question.
              </li>
              <li>
                <strong>Average Partworths</strong>: a table showing the mean partworth per
                attribute level for each of the three segments (plus overall average). Good
                reference for "how much does each segment value each feature".
              </li>
              <li>
                <strong>Individual Partworths</strong>: scatter plot of all 500 survey respondents
                across any two attributes, colored by segment. Shows within-segment variation.
              </li>
              <li>
                <strong>Willingness to Pay</strong>: histogram of individual WTP for each
                attribute upgrade, filterable by segment.
              </li>
              <li>
                <strong>Competitors</strong>: Altro and Drivon product specs and prices (the two
                brands already in market). In Goals 3 and 4 this tab also shows the incumbent
                Voltis One.
              </li>
              <li>
                <strong>Simulator</strong>: the main tool. Design a product, see share and profit
                update live. What is visible here depends on which goal you are working on.
              </li>
            </ul>
          </div>
        </div>

        {/* Right: Goal selector — 1/3 width */}
        <div className="w-1/3">
          <div className="bg-white rounded-lg border border-gray-200 p-5 sticky top-4">
            <label className="text-sm font-semibold text-gray-700 block mb-2">Current exercise goal</label>
            <select
              value={goal}
              onChange={(e) => setGoal(Number(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-voltedge focus:border-voltedge"
            >
              {GOALS.map((g) => (
                <option key={g.id} value={g.id}>{g.title}</option>
              ))}
            </select>

            <div className="mt-4 pt-4 border-t border-gray-100">
              <h4 className="font-semibold text-gray-900 mb-2">{current.title}</h4>
              <div className="text-gray-600 leading-relaxed space-y-3">
                {current.blurb.split('\n\n').map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              {goal <= 2 && (
                <div className="mt-4 text-sm text-gray-500">
                  Saved candidates: <strong>{savedCandidates.length} / 3</strong>
                  {strategyCommitted && (
                    <span className="ml-2 text-emerald-700">· strategy committed</span>
                  )}
                </div>
              )}

              <button
                onClick={() => {
                  if (window.confirm('Reset the exercise? This clears saved candidates and your chosen strategy.')) {
                    resetExercise();
                  }
                }}
                className="mt-4 text-xs text-gray-400 hover:text-red-600 underline"
              >
                Reset exercise
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
