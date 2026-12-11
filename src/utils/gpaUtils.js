export const GRADE_POINTS = { A: 4, AB: 3.5, B: 3, BC: 2.5, C: 2, D: 1, E: 0 };
export const GRADE_OPTIONS = Object.keys(GRADE_POINTS);

export const toNumber = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};
export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

/** Semester GPA: sum(credits x grade point) / sum(credits) */
export const calcSemester = (courses) => {
  const credits = courses.reduce((s, c) => s + c.credits, 0);
  const points = courses.reduce((s, c) => s + c.credits * (GRADE_POINTS[c.grade] ?? 0), 0);
  return { credits, points, count: courses.length, gpa: credits > 0 ? points / credits : 0 };
};

/** Cumulative GPA: (prevGPA x prevCredits + semester points) / (prevCredits + semester credits) */
export const calcCumulative = (prevGpa, prevCredits, semPoints, semCredits) => {
  const totalCredits = prevCredits + semCredits;
  return totalCredits > 0 ? (prevGpa * prevCredits + semPoints) / totalCredits : 0;
};

/** Semester GPA needed to reach the target cumulative GPA (null if no credits this semester). */
export const requiredSemesterGpa = (target, prevGpa, prevCredits, semCredits) => {
  if (semCredits <= 0) return null;
  return (target * (prevCredits + semCredits) - prevGpa * prevCredits) / semCredits;
};

export const fmtGpa = (n) => (Number.isFinite(n) ? n.toFixed(2) : '0.00');
