import { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { simulate, simulateProducts } from '../engine/simulation';
import { simulatePortfolio, calcCannibalization } from '../engine/portfolio';
import { DEFAULT_CONFIG, DEFAULT_NEW_PRODUCT_CONFIG } from '../data/constants';
import { incumbentVoltis, competitors as baseCompetitors } from '../data/dataset';
import { loadState, saveState } from '../utils/safeStorage';

const SimulationContext = createContext(null);

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export function SimulationProvider({ children }) {
  // Goal 1 design under test (not persisted — fresh each session).
  const [speed, setSpeed] = useState(DEFAULT_CONFIG.speed);
  const [battery, setBattery] = useState(DEFAULT_CONFIG.battery);
  const [weight, setWeight] = useState(DEFAULT_CONFIG.weight);
  const [price, setPrice] = useState(DEFAULT_CONFIG.price);

  // Persisted pedagogical state — hydrated lazily from safeStorage on first render.
  const [goal, setGoal] = useState(() => loadState()?.goal ?? 1);
  const [savedCandidates, setSavedCandidates] = useState(() => loadState()?.savedCandidates ?? []);
  const [chosenStrategy, setChosenStrategy] = useState(() => loadState()?.chosenStrategy ?? null);
  const [strategyCommitted, setStrategyCommitted] = useState(() => loadState()?.strategyCommitted ?? false);
  const [newProductConfig, setNewProductConfig] = useState(
    () => loadState()?.newProductConfig ?? DEFAULT_NEW_PRODUCT_CONFIG
  );
  // The Goal 3 final design: a single saved Voltis Two config that the student
  // settles on at the end of Goal 3. Shown for reference in Goal 4 so students
  // know what they're considering redesigning.
  const [goal3Design, setGoal3Design] = useState(() => loadState()?.goal3Design ?? null);

  // Goal 4 → charging-shock dataset; everything else uses base.
  const datasetVersion = goal === 4 ? 'charging' : 'base';

  useEffect(() => {
    saveState({ goal, savedCandidates, chosenStrategy, strategyCommitted, newProductConfig, goal3Design });
  }, [goal, savedCandidates, chosenStrategy, strategyCommitted, newProductConfig, goal3Design]);

  const config = useMemo(
    () => ({ speed, battery, weight, price, charging: 'standard' }),
    [speed, battery, weight, price]
  );

  // Goal 1 (and legacy tabs) results — against the active dataset.
  const results = useMemo(() => simulate(config, datasetVersion), [config, datasetVersion]);

  // Goal 1 full market (Voltis + Altro + Drivon) — shown as per-product table
  // so students can see how much each competitor captures too.
  const goal1Market = useMemo(() => {
    const voltis = { id: 'voltis', owner: 'voltis', ...config };
    const comps = baseCompetitors.map((c) => ({ ...c, owner: 'competitor' }));
    return simulateProducts([voltis, ...comps], datasetVersion);
  }, [config, datasetVersion]);

  // Goal 3/4 portfolio results
  const portfolio = useMemo(
    () => (goal >= 3 ? simulatePortfolio(newProductConfig, datasetVersion) : null),
    [goal, newProductConfig, datasetVersion]
  );
  const cannibalization = useMemo(
    () => (goal >= 3 ? calcCannibalization(newProductConfig, datasetVersion) : null),
    [goal, newProductConfig, datasetVersion]
  );

  function saveCandidate(label) {
    setSavedCandidates((list) => {
      if (list.length >= 3) return list;
      const snapshot = simulate(config, datasetVersion);
      const candidate = {
        id: uid(),
        label: label || `Candidate ${list.length + 1}`,
        config: { ...config },
        savedAt: Date.now(),
        datasetVersion,
        snapshot: {
          share: snapshot.share,
          profit: snapshot.profit,
          units: snapshot.units,
          segmentShares: snapshot.segmentShares,
          margin: snapshot.margin,
          unitCost: snapshot.unitCost,
        },
      };
      return [...list, candidate];
    });
  }

  function removeCandidate(id) {
    setSavedCandidates((list) => list.filter((c) => c.id !== id));
    if (chosenStrategy === id && !strategyCommitted) setChosenStrategy(null);
  }

  function selectStrategy(id) {
    // Provisional radio selection; only effective if not yet committed.
    if (strategyCommitted) return;
    setChosenStrategy(id);
  }

  function commitStrategy() {
    if (!chosenStrategy) return;
    setStrategyCommitted(true);
  }

  function loadCandidateIntoDesign(id) {
    const c = savedCandidates.find((x) => x.id === id);
    if (!c) return;
    setSpeed(c.config.speed);
    setBattery(c.config.battery);
    setWeight(c.config.weight);
    setPrice(c.config.price);
  }

  function loadChosenIntoNewProduct() {
    const c = savedCandidates.find((x) => x.id === chosenStrategy);
    if (!c) return;
    setNewProductConfig({
      ...newProductConfig,
      speed: c.config.speed,
      battery: c.config.battery,
      weight: c.config.weight,
      price: c.config.price,
    });
  }

  function saveCurrentAsGoal3Design() {
    setGoal3Design({ ...newProductConfig, savedAt: Date.now() });
  }

  function clearGoal3Design() {
    setGoal3Design(null);
  }

  function resetExercise() {
    setGoal(1);
    setSavedCandidates([]);
    setChosenStrategy(null);
    setStrategyCommitted(false);
    setNewProductConfig(DEFAULT_NEW_PRODUCT_CONFIG);
    setGoal3Design(null);
  }

  const value = {
    // Goal 1 design state
    speed, setSpeed,
    battery, setBattery,
    weight, setWeight,
    price, setPrice,
    config,
    results,
    goal1Market,

    // Pedagogical state
    goal, setGoal,
    savedCandidates,
    chosenStrategy,
    strategyCommitted,
    selectStrategy,
    commitStrategy,
    saveCandidate,
    removeCandidate,
    loadCandidateIntoDesign,
    resetExercise,

    // Goal 3 / 4
    incumbentConfig: incumbentVoltis,
    newProductConfig, setNewProductConfig,
    goal3Design,
    saveCurrentAsGoal3Design,
    clearGoal3Design,
    loadChosenIntoNewProduct,
    portfolio,
    cannibalization,
    datasetVersion,
  };

  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSimulation() {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error('useSimulation must be used within SimulationProvider');
  return ctx;
}
