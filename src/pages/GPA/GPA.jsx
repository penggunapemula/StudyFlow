import { GraduationCap, Pencil, Plus, Trash2 } from 'lucide-react';
import Modal from '../../components/Modal/Modal.jsx';
import ConfirmDialog from '../../components/Modal/ConfirmDialog.jsx';
import EmptyState from '../../components/EmptyState/EmptyState.jsx';
import StatCard from '../../components/StatCard/StatCard.jsx';
import { BookOpen, Calculator, Target, TrendingUp } from 'lucide-react';
import { GRADE_OPTIONS, GRADE_POINTS, fmtGpa } from '../../utils/gpaUtils.js';
import { useGpaPage } from './GPA.js';
import './GPA.css';

export default function GPA() {
  const g = useGpaPage();
  const { result: r } = g;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">GPA Calculator</h1>
          <p className="page-sub">Calculate your semester GPA (IP) and simulate your cumulative GPA (IPK).</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={g.openCreate}><Plus size={16} /> Add course</button>
      </div>

      <div className="gpa-stats">
        <StatCard icon={BookOpen} label="Total courses" value={r.sem.count} tone="primary" />
        <StatCard icon={Calculator} label="Total SKS" value={r.sem.credits} tone="purple" />
        <StatCard icon={GraduationCap} label="Semester GPA (IP)" value={fmtGpa(r.sem.gpa)} tone="success" />
        <StatCard icon={TrendingUp} label="Simulated cumulative GPA (IPK)" value={fmtGpa(r.cumulative)} tone="warning" />
        <StatCard icon={Target} label="Target GPA" value={fmtGpa(r.target)} tone="danger" />
      </div>

      <div className="gpa-layout">
        <section className="card">
          <div className="card-head"><h2 className="card-title">This semester's courses</h2></div>
          {g.courses.length === 0 ? (
            <EmptyState
              icon={GraduationCap} title="No courses yet" message="Add each course with its SKS and expected grade."
              action={<button type="button" className="btn btn-primary" onClick={g.openCreate}><Plus size={16} /> Add course</button>}
            />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th>Course</th><th className="num">SKS</th><th>Grade</th><th className="num">Points</th><th><span className="sr-only">Actions</span></th></tr>
                </thead>
                <tbody>
                  {g.courses.map((c) => (
                    <tr key={c.id}>
                      <td className="course-name">{c.name}</td>
                      <td className="num">{c.credits}</td>
                      <td><span className="badge primary">{c.grade} · {GRADE_POINTS[c.grade].toFixed(2)}</span></td>
                      <td className="num">{(c.credits * GRADE_POINTS[c.grade]).toFixed(2)}</td>
                      <td className="actions">
                        <button type="button" className="icon-btn" onClick={() => g.openEdit(c)} aria-label={`Edit ${c.name}`}><Pencil size={15} /></button>
                        <button type="button" className="icon-btn danger" onClick={() => g.setToDelete(c)} aria-label={`Delete ${c.name}`}><Trash2 size={15} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr><td>Total</td><td className="num">{r.sem.credits}</td><td /><td className="num">{r.sem.points.toFixed(2)}</td><td /></tr>
                </tfoot>
              </table>
            </div>
          )}
          <p className="formula muted">IP = Σ(SKS × grade point) ÷ Σ SKS = {r.sem.points.toFixed(2)} ÷ {r.sem.credits || 0} = <strong>{fmtGpa(r.sem.gpa)}</strong></p>
        </section>

        <div className="gpa-side">
          <section className="card">
            <div className="card-head"><h2 className="card-title">Previous record and target</h2></div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="g-prev">Previous GPA</label>
                <input id="g-prev" className="input" type="number" step="0.01" min="0" max="4" inputMode="decimal" value={g.gpa.prevGpa} aria-invalid={!!g.settingErrors.prevGpa} onChange={(e) => g.setSetting('prevGpa', e.target.value)} />
                {g.settingErrors.prevGpa && <span className="field-error">{g.settingErrors.prevGpa}</span>}
              </div>
              <div className="field">
                <label htmlFor="g-credits">Previous credits (SKS)</label>
                <input id="g-credits" className="input" type="number" step="1" min="0" inputMode="numeric" value={g.gpa.prevCredits} aria-invalid={!!g.settingErrors.prevCredits} onChange={(e) => g.setSetting('prevCredits', e.target.value)} />
                {g.settingErrors.prevCredits && <span className="field-error">{g.settingErrors.prevCredits}</span>}
              </div>
              <div className="field full">
                <label htmlFor="g-target">Target cumulative GPA</label>
                <input id="g-target" className="input" type="number" step="0.01" min="0" max="4" inputMode="decimal" value={g.gpa.targetGpa} aria-invalid={!!g.settingErrors.targetGpa} onChange={(e) => g.setSetting('targetGpa', e.target.value)} />
                {g.settingErrors.targetGpa && <span className="field-error">{g.settingErrors.targetGpa}</span>}
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card-head"><h2 className="card-title">Progress to target</h2><span className={`badge ${r.reached ? 'success' : 'primary'}`}>{Math.round(r.progress)}%</span></div>
            <div className={`progress ${r.reached ? 'success' : ''}`} role="progressbar" aria-valuenow={Math.round(r.progress)} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to target GPA">
              <span style={{ width: `${r.progress}%` }} />
            </div>
            <div className="progress-scale"><span>0.00</span><span>Target {fmtGpa(r.target)}</span></div>
            <p className="advice">{r.message}</p>
            <p className="formula muted">
              IPK = ({fmtGpa(r.prevGpa)} × {r.prevCredits} + {r.sem.points.toFixed(2)}) ÷ ({r.prevCredits} + {r.sem.credits}) = <strong>{fmtGpa(r.cumulative)}</strong>
            </p>
          </section>
        </div>
      </div>

      <Modal
        open={g.modalOpen} onClose={g.closeModal} title={g.editingId ? 'Edit course' : 'Add course'}
        footer={(
          <>
            <button type="button" className="btn btn-secondary" onClick={g.closeModal}>Cancel</button>
            <button type="submit" form="course-form" className="btn btn-primary">{g.editingId ? 'Save changes' : 'Add course'}</button>
          </>
        )}
      >
        <form id="course-form" className="form-grid" onSubmit={g.submit} noValidate>
          <div className="field full">
            <label htmlFor="c-name">Course name</label>
            <input id="c-name" className="input" value={g.form.name} aria-invalid={!!g.errors.name} onChange={(e) => g.changeField('name', e.target.value)} />
            {g.errors.name && <span className="field-error">{g.errors.name}</span>}
          </div>
          <div className="field">
            <label htmlFor="c-credits">SKS (credits)</label>
            <input id="c-credits" className="input" type="number" min="1" max="10" step="1" inputMode="numeric" value={g.form.credits} aria-invalid={!!g.errors.credits} onChange={(e) => g.changeField('credits', e.target.value)} />
            {g.errors.credits && <span className="field-error">{g.errors.credits}</span>}
          </div>
          <div className="field">
            <label htmlFor="c-grade">Grade</label>
            <select id="c-grade" className="select" value={g.form.grade} onChange={(e) => g.changeField('grade', e.target.value)}>
              {GRADE_OPTIONS.map((o) => <option key={o} value={o}>{o} ({GRADE_POINTS[o].toFixed(2)})</option>)}
            </select>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!g.toDelete} title="Remove this course?"
        message={g.toDelete ? `"${g.toDelete.name}" will be removed from the calculation.` : ''}
        confirmLabel="Remove course" onConfirm={g.confirmDelete} onCancel={() => g.setToDelete(null)}
      />
    </div>
  );
}
