// Course history and external credits for the demo students, from the database
// team's test data. Rows use course codes; demoApi.js turns them into ids.

// [course, term, grade, status, credits earned]
const HISTORY = {
  1: [
    ["EN.600.104", "Spring 2026", "B", "completed", 1],
    ["EN.600.107", "Spring 2026", "C", "completed", 3],
    ["EN.600.108", "Spring 2026", "B", "completed", 4],
  ],
  2: [
    ["EN.601.104", "Spring 2026", "A", "completed", 1],
    ["EN.601.220", "Spring 2026", "F", "completed", 0],
    ["EN.601.124", "Spring 2026", "A", "completed", 3],
    ["EN.601.220", "Summer 2026", "B", "completed", 4],
    ["EN.601.226", "Fall 2026", null, "in_progress", 0],
    ["EN.601.229", "Fall 2026", null, "in_progress", 0],
    ["EN.601.230", "Fall 2026", "W", "withdrawn", 0],
  ],
  3: [
    ["EN.601.220", "Summer 2026", "B", "completed", 4],
    ["EN.601.226", "Summer 2026", "C", "completed", 4],
    ["EN.601.104", "Summer 2026", "P", "completed", 1],
    ["EN.601.315", "Fall 2026", null, "in_progress", 0],
    ["EN.601.229", "Fall 2026", null, "in_progress", 0],
    ["EN.601.230", "Fall 2026", null, "in_progress", 0],
    ["AS.110.125", "Summer 2026", "D", "completed", 4],
    ["AS.110.108", "Summer 2026", "I", "incomplete", 0],
  ],
};

// [source, institution, course or exam, grade, score, equivalent, original, awarded, status]
const EXTERNAL = {
  1: [["transfer", "Sample Community College", "CS 101", "A", null, "EN.601.220", 3, 3, "approved"]],
  2: [],
  3: [
    ["transfer", "Montgomery College", "Introduction to Java", "B", null, "EN.500.112", 3, 3, "approved"],
    ["transfer", "Montgomery College", "Linear Algebra", "A", null, "AS.110.201", 4, 4, "approved"],
    ["transfer", "Montgomery College", "Introduction to Business", "B", null, null, 3, 3, "approved"],
    ["transfer", "Montgomery College", "Calculus III", "B", null, "AS.110.202", 4, 0, "pending"],
    ["transfer", "Montgomery College", "Introduction to Networking", "C", null, null, 3, 0, "rejected"],
    ["ap", "College Board", "AP Calculus BC", null, 5, "AS.110.109", null, 4, "approved"],
  ],
};

export function buildHistory(studentId, courseIdOf, termIdOf) {
  return {
    student_id: studentId,
    course_history: (HISTORY[studentId] ?? []).map(([course, term, grade, status, credits], index) => ({
      history_id: index + 1,
      course_id: courseIdOf(course),
      term_id: termIdOf(term),
      grade,
      status,
      credits_earned: credits,
    })),
    external_credits: (EXTERNAL[studentId] ?? []).map(
      ([source, institution, original, grade, score, equivalent, originalCredits, awarded, status], index) => ({
        external_credit_id: index + 1,
        credit_source: source,
        source_institution: institution,
        original_course_or_exam: original,
        original_grade: grade,
        exam_score: score,
        equivalent_course_id: equivalent && courseIdOf(equivalent),
        original_credits: originalCredits,
        credits_awarded: awarded,
        approval_status: status,
      })
    ),
  };
}

// One plan per student, so "Saved plans" isn't empty on a first visit.
export const SAMPLE_PLANS = {
  1: ["EN.601.226", "EN.601.229"],
  2: ["EN.601.280", "EN.601.315", "EN.553.171"],
  3: ["EN.601.433", "EN.601.318", "EN.601.280"],
};
