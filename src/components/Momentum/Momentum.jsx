import {
  Clock, Flame, Lock, Medal, Rocket, Sparkles, Target, Trophy, Zap,
} from 'lucide-react';
import { formatDate } from '../../utils/dateUtils.js';
import { XP_PER_TASK } from '../../utils/progressUtils.js';
import './Momentum.css';

const ICONS = { Sparkles, Trophy, Target, Zap, Clock, Flame, Rocket, Medal };

export default function Momentum({ progress: p }) {
  const weeksLabel = `${p.grid.length} weeks of activity, ${p.activeDays} active days`;

  return (
    <section className="card momentum" aria-label="Your momentum">
      <div className="card-head">
        <h2 className="card-title">Your momentum</h2>
        <span className="muted xp-note">{XP_PER_TASK} XP per task · 1 XP per focus minute</span>
      </div>

      <div className="mo-top">
        <div className="mo-level">
          <div className="level-orb" aria-hidden="true"><span>{p.level}</span></div>
          <div className="level-text">
            <strong>{p.title}</strong>
            <small>Level {p.level}</small>
            <div className="progress" role="progressbar" aria-label="XP to next level" aria-valuenow={Math.round(p.levelProgress)} aria-valuemin={0} aria-valuemax={100}>
              <span style={{ width: `${p.levelProgress}%` }} />
            </div>
            <small>{p.xpIntoLevel} / {p.xpForNext} XP to level {p.level + 1}</small>
          </div>
        </div>

        <ul className="mo-stats">
          <li className={p.streak > 0 ? 'hot' : ''}><Flame size={18} /><strong>{p.streak}</strong><small>day streak</small></li>
          <li><Trophy size={18} /><strong>{p.longest}</strong><small>best streak</small></li>
          <li><Zap size={18} /><strong>{p.xp}</strong><small>total XP</small></li>
        </ul>
      </div>

      <div className="heat-wrap">
        <div className="heat" role="img" aria-label={weeksLabel}>
          {p.grid.map((week) => (
            <div className="heat-col" key={week[0].date}>
              {week.map((c) => (
                <span
                  key={c.date}
                  className={`heat-cell lv${c.level} ${c.future ? 'future' : ''}`}
                  title={c.future ? '' : `${formatDate(c.date)}: ${c.minutes} min, ${c.tasks} task${c.tasks === 1 ? '' : 's'}`}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="heat-legend" aria-hidden="true">
          <span>Less</span>{[0, 1, 2, 3, 4].map((l) => <i key={l} className={`heat-cell lv${l}`} />)}<span>More</span>
        </div>
      </div>

      <div className="ach-head">
        <h3>Achievements</h3>
        <span className="badge primary">{p.unlockedCount} / {p.achievements.length}</span>
      </div>
      <ul className="ach-grid">
        {p.achievements.map((a) => {
          const Icon = a.unlocked ? ICONS[a.icon] : Lock;
          return (
            <li key={a.id} className={`ach ${a.unlocked ? 'on' : ''}`}>
              <span className="ach-icon"><Icon size={18} /></span>
              <div className="ach-text">
                <strong>{a.title}</strong>
                <small>{a.desc}</small>
                {!a.unlocked && (
                  <div className="progress" role="progressbar" aria-label={`${a.title} progress`} aria-valuenow={a.current} aria-valuemin={0} aria-valuemax={a.goal}>
                    <span style={{ width: `${(a.current / a.goal) * 100}%` }} />
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
