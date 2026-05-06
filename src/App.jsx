import { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  Check,
  CalendarCheck,
  Flame,
  Gift,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';

const STORAGE_KEY = 'procrastination-hero-state-mascotte-v2';
const DAY_BONUS = 15;
const MILESTONE_BONUS = 50;

const avatarStages = [
  {
    name: 'Mascotte Réveil',
    image: 'assets/avatars/mascot-start.svg',
    color: 'stage-0',
    description: 'Jour 0 à 4 : une mascotte douce inspirée de ton visuel, encore un peu endormie mais prête à démarrer.',
  },
  {
    name: 'Apprenti Pomodoro',
    image: 'assets/avatars/mascot-apprentice.svg',
    color: 'stage-1',
    description: '5 jours : elle enfile son bandeau focus et transforme les petites sessions en vraie routine.',
  },
  {
    name: 'Gardien du Flow',
    image: 'assets/avatars/mascot-guardian.svg',
    color: 'stage-2',
    description: '10 jours : elle protège ton attention avec un bouclier anti-scroll.',
  },
  {
    name: 'Chevalier Anti-Procrastination',
    image: 'assets/avatars/mascot-knight.svg',
    color: 'stage-3',
    description: '15 jours : armure légère, énergie haute, elle devient ton coach de deep work.',
  },
  {
    name: 'Maître de la Régularité',
    image: 'assets/avatars/mascot-master.svg',
    color: 'stage-4',
    description: '20 jours et plus : version prestige avec aura dorée, couronne et identité de bosseur régulier.',
  },
];

const cosmetics = [
  { id: 'pomodoro_bandana', slot: 'head', placement: 'head-bandana', name: 'Bandeau Pomodoro', image: 'assets/cosmetics/pomodoro-bandana.svg', price: 35 },
  { id: 'crown_streak', slot: 'head', placement: 'head-crown', name: 'Couronne de Streak', image: 'assets/cosmetics/crown-streak.svg', price: 120 },
  { id: 'focus_glasses', slot: 'accessory', placement: 'face-glasses', name: 'Lunettes Anti-Scroll', image: 'assets/cosmetics/focus-glasses.svg', price: 60 },
  { id: 'focus_shield', slot: 'accessory', placement: 'chest-shield', name: 'Bouclier du Flow', image: 'assets/cosmetics/focus-shield.svg', price: 75 },
  { id: 'aura_calm', slot: 'aura', placement: 'aura-calm', name: 'Aura Calme', image: 'assets/cosmetics/aura-calm.svg', price: 45 },
  { id: 'aura_hyperfocus', slot: 'aura', placement: 'aura-hyperfocus', name: 'Aura Hyperfocus', image: 'assets/cosmetics/aura-hyperfocus.svg', price: 90 },
];

const defaultState = {
  goals: [],
  completedDays: [],
  coins: 0,
  totalPoints: 0,
  purchasedCosmetics: [],
  equipped: {
    head: null,
    accessory: null,
    aura: null,
  },
  history: [],
};


function assetUrl(path) {
  return `${import.meta.env.BASE_URL}${path}`;
}

function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function shiftDateKey(dateKey, offsetDays) {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + offsetDays);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDateFr(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date(year, month - 1, day));
}

function calculateStreak(completedDays, todayKey) {
  const uniqueDays = new Set(completedDays);
  let cursor;

  if (uniqueDays.has(todayKey)) {
    cursor = todayKey;
  } else if (uniqueDays.has(shiftDateKey(todayKey, -1))) {
    cursor = shiftDateKey(todayKey, -1);
  } else {
    return 0;
  }

  let streak = 0;
  while (uniqueDays.has(cursor)) {
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return streak;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    return { ...defaultState, ...JSON.parse(raw) };
  } catch {
    return defaultState;
  }
}

function GoalForm({ onAddGoal }) {
  const [title, setTitle] = useState('');
  const [points, setPoints] = useState(10);

  function handleSubmit(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    onAddGoal(cleanTitle, Number(points));
    setTitle('');
    setPoints(10);
  }

  return (
    <form className="goal-form" onSubmit={handleSubmit}>
      <input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Ex : 45 min de révision, 1 exo d’algo..."
        aria-label="Nouvel engagement"
      />
      <select value={points} onChange={(event) => setPoints(event.target.value)} aria-label="Points">
        <option value="5">5 pts</option>
        <option value="10">10 pts</option>
        <option value="20">20 pts</option>
        <option value="35">35 pts</option>
      </select>
      <button type="submit" className="primary-button">
        <Plus size={18} /> Ajouter
      </button>
    </form>
  );
}

function Avatar({ stage, equippedCosmetics, streak, nextMilestone }) {
  const head = cosmetics.find((item) => item.id === equippedCosmetics.head);
  const accessory = cosmetics.find((item) => item.id === equippedCosmetics.accessory);
  const aura = cosmetics.find((item) => item.id === equippedCosmetics.aura);

  return (
    <section className={`avatar-card ${stage.color}`}>
      <div className="avatar-header">
        <div>
          <p className="eyebrow">Personnage virtuel</p>
          <h2>{stage.name}</h2>
        </div>
        <span className="level-pill">Niv. {Math.floor(streak / 5) + 1}</span>
      </div>

      <div className="avatar-zone" aria-label="Avatar">
        {aura && <img className={`cosmetic aura ${aura.placement}`} src={assetUrl(aura.image)} alt="" aria-hidden="true" />}
        {head && <img className={`cosmetic head ${head.placement}`} src={assetUrl(head.image)} alt="" aria-hidden="true" />}
        <img className="avatar-art" src={assetUrl(stage.image)} alt={stage.name} />
        {accessory && <img className={`cosmetic accessory ${accessory.placement}`} src={assetUrl(accessory.image)} alt="" aria-hidden="true" />}
      </div>

      <p className="avatar-description">{stage.description}</p>
      <div className="progress-block">
        <div className="progress-row">
          <span>Progression du palier</span>
          <strong>{streak % 5}/5 jours</strong>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${((streak % 5) / 5) * 100}%` }} />
        </div>
        <p className="tiny-text">Prochaine évolution à {nextMilestone} jours de streak.</p>
      </div>
    </section>
  );
}

function StatCard({ icon, label, value, helper }) {
  return (
    <article className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
        {helper && <span>{helper}</span>}
      </div>
    </article>
  );
}

export default function App() {
  const todayKey = getTodayKey();
  const [state, setState] = useState(loadState);
  const [message, setMessage] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const todaysGoals = useMemo(
    () => state.goals.filter((goal) => goal.date === todayKey),
    [state.goals, todayKey]
  );

  const completedToday = state.completedDays.includes(todayKey);
  const allGoalsDone = todaysGoals.length > 0 && todaysGoals.every((goal) => goal.done);
  const streak = calculateStreak(state.completedDays, todayKey);
  const stage = avatarStages[Math.min(Math.floor(streak / 5), avatarStages.length - 1)];
  const nextMilestone = Math.max(5, (Math.floor(streak / 5) + 1) * 5);
  const completedGoalCount = todaysGoals.filter((goal) => goal.done).length;
  const todayPoints = todaysGoals.filter((goal) => goal.done).reduce((sum, goal) => sum + goal.points, 0);

  function addGoal(title, points) {
    if (completedToday) {
      setMessage('Ta journée est déjà validée. Ajoute tes prochains engagements demain.');
      return;
    }

    const goal = {
      id: crypto.randomUUID(),
      title,
      points,
      done: false,
      date: todayKey,
      createdAt: new Date().toISOString(),
    };

    setState((current) => ({ ...current, goals: [goal, ...current.goals] }));
    setMessage('Engagement ajouté. Le boss final, c’est le bouton “fait”.');
  }

  function toggleGoal(goalId) {
    if (completedToday) {
      setMessage('Journée déjà validée : tes points sont verrouillés.');
      return;
    }

    setState((current) => {
      const goal = current.goals.find((item) => item.id === goalId);
      if (!goal) return current;

      const nextDone = !goal.done;
      const pointDelta = nextDone ? goal.points : -goal.points;

      return {
        ...current,
        goals: current.goals.map((item) =>
          item.id === goalId ? { ...item, done: nextDone, completedAt: nextDone ? new Date().toISOString() : null } : item
        ),
        coins: Math.max(0, current.coins + pointDelta),
        totalPoints: Math.max(0, current.totalPoints + pointDelta),
      };
    });
  }

  function deleteGoal(goalId) {
    if (completedToday) return;
    setState((current) => {
      const goal = current.goals.find((item) => item.id === goalId);
      if (!goal) return current;
      const pointDelta = goal.done ? -goal.points : 0;
      return {
        ...current,
        goals: current.goals.filter((item) => item.id !== goalId),
        coins: Math.max(0, current.coins + pointDelta),
        totalPoints: Math.max(0, current.totalPoints + pointDelta),
      };
    });
  }

  function validateDay() {
    if (completedToday) {
      setMessage('Déjà validé aujourd’hui. Reviens demain pour continuer la streak.');
      return;
    }
    if (!allGoalsDone) {
      setMessage('Termine tous tes engagements du jour pour valider la streak.');
      return;
    }

    setState((current) => {
      const nextCompletedDays = [...new Set([...current.completedDays, todayKey])];
      const nextStreak = calculateStreak(nextCompletedDays, todayKey);
      const milestoneBonus = nextStreak % 5 === 0 ? MILESTONE_BONUS : 0;
      const bonus = DAY_BONUS + milestoneBonus;

      return {
        ...current,
        completedDays: nextCompletedDays,
        coins: current.coins + bonus,
        totalPoints: current.totalPoints + bonus,
        history: [
          {
            date: todayKey,
            goalsDone: todaysGoals.length,
            points: todayPoints + bonus,
            streakAfter: nextStreak,
            milestoneBonus,
          },
          ...current.history,
        ].slice(0, 30),
      };
    });

    setMessage(
      `Journée validée : +${DAY_BONUS} pts${
        (streak + 1) % 5 === 0 ? ` +${MILESTONE_BONUS} bonus de palier` : ''
      }. Streak maintenue !`
    );
  }

  function buyOrEquipCosmetic(item) {
    const alreadyPurchased = state.purchasedCosmetics.includes(item.id);

    if (!alreadyPurchased && state.coins < item.price) {
      setMessage(`Il te manque ${item.price - state.coins} points pour acheter ${item.name}.`);
      return;
    }

    setState((current) => ({
      ...current,
      coins: alreadyPurchased ? current.coins : current.coins - item.price,
      purchasedCosmetics: alreadyPurchased
        ? current.purchasedCosmetics
        : [...current.purchasedCosmetics, item.id],
      equipped: {
        ...current.equipped,
        [item.slot]: current.equipped[item.slot] === item.id ? null : item.id,
      },
    }));

    setMessage(alreadyPurchased ? `${item.name} équipé / déséquipé.` : `${item.name} acheté et équipé.`);
  }

  function resetDemo() {
    const confirmed = window.confirm('Réinitialiser toutes les données locales de la démo ?');
    if (!confirmed) return;
    setState(defaultState);
    setMessage('Démo réinitialisée.');
  }

  return (
    <main className="app-shell">
      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">Hackathon anti-procrastination</p>
          <h1>Transforme tes engagements en streak et fais évoluer ton héros.</h1>
          <p>
            Choisis tes objectifs du jour, coche-les quand ils sont faits, valide ta journée et gagne des
            points pour débloquer des cosmétiques.
          </p>
          <div className="hero-actions">
            <a href="#goals" className="primary-button">Créer mes engagements</a>
            <button type="button" className="ghost-button" onClick={resetDemo}>
              <RotateCcw size={17} /> Reset démo
            </button>
          </div>
        </div>

        <Avatar stage={stage} equippedCosmetics={state.equipped} streak={streak} nextMilestone={nextMilestone} />
      </section>

      <section className="stats-grid" aria-label="Statistiques">
        <StatCard icon={<Flame />} label="Streak actuelle" value={`${streak} jour${streak > 1 ? 's' : ''}`} helper="Évolution tous les 5 jours" />
        <StatCard icon={<Sparkles />} label="Points disponibles" value={state.coins} helper="À dépenser en boutique" />
        <StatCard icon={<Trophy />} label="Points cumulés" value={state.totalPoints} helper="Objectifs + bonus" />
        <StatCard icon={<CalendarCheck />} label="Aujourd’hui" value={`${completedGoalCount}/${todaysGoals.length}`} helper="Engagements terminés" />
      </section>

      {message && <div className="toast-message">{message}</div>}

      <section className="content-grid">
        <div className="panel" id="goals">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Engagements du jour</p>
              <h2>{formatDateFr(todayKey)}</h2>
            </div>
            {completedToday && <span className="success-pill"><BadgeCheck size={16} /> Journée validée</span>}
          </div>

          <GoalForm onAddGoal={addGoal} />

          <div className="goal-list">
            {todaysGoals.length === 0 ? (
              <div className="empty-state">
                <Target size={34} />
                <h3>Aucun engagement pour l’instant</h3>
                <p>Ajoute 1 à 3 objectifs réalistes. Le but est de battre la procrastination, pas de te cramer.</p>
              </div>
            ) : (
              todaysGoals.map((goal) => (
                <article key={goal.id} className={`goal-item ${goal.done ? 'done' : ''}`}>
                  <button type="button" className="check-button" onClick={() => toggleGoal(goal.id)} aria-label="Cocher objectif">
                    {goal.done ? <Check size={19} strokeWidth={4} /> : null}
                  </button>
                  <div>
                    <h3>{goal.title}</h3>
                    <p>{goal.points} points</p>
                  </div>
                  {!completedToday && (
                    <button type="button" className="delete-button" onClick={() => deleteGoal(goal.id)}>
                      Supprimer
                    </button>
                  )}
                </article>
              ))
            )}
          </div>

          <div className="validation-card">
            <div>
              <strong>Validation de journée</strong>
              <p>
                Termine tous tes engagements pour gagner +{DAY_BONUS} points. Tous les 5 jours de streak : +{MILESTONE_BONUS} bonus.
              </p>
            </div>
            <button type="button" className="primary-button" disabled={!allGoalsDone || completedToday} onClick={validateDay}>
              <Gift size={18} /> Valider la journée
            </button>
          </div>
        </div>

        <aside className="panel shop-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Boutique</p>
              <h2>Cosmétiques</h2>
            </div>
            <span className="coin-pill"><Sparkles size={15} /> {state.coins}</span>
          </div>

          <div className="shop-grid">
            {cosmetics.map((item) => {
              const purchased = state.purchasedCosmetics.includes(item.id);
              const equipped = state.equipped[item.slot] === item.id;
              return (
                <article className={`shop-item ${equipped ? 'equipped' : ''}`} key={item.id}>
                  <span className="shop-art"><img src={assetUrl(item.image)} alt="" aria-hidden="true" /></span>
                  <div>
                    <h3>{item.name}</h3>
                    <p>{purchased ? 'Débloqué' : `${item.price} points`}</p>
                  </div>
                  <button type="button" className="small-button" onClick={() => buyOrEquipCosmetic(item)}>
                    <ShoppingBag size={15} /> {equipped ? 'Retirer' : purchased ? 'Équiper' : 'Acheter'}
                  </button>
                </article>
              );
            })}
          </div>
        </aside>
      </section>

      <section className="panel history-panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Historique</p>
            <h2>Dernières journées validées</h2>
          </div>
        </div>
        {state.history.length === 0 ? (
          <p className="muted">Ton historique apparaîtra après la première journée validée.</p>
        ) : (
          <div className="history-list">
            {state.history.map((entry) => (
              <article className="history-item" key={entry.date}>
                <strong>{formatDateFr(entry.date)}</strong>
                <span>{entry.goalsDone} objectifs</span>
                <span>+{entry.points} pts</span>
                <span className="history-streak"><Flame size={16} /> {entry.streakAfter} jours</span>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
