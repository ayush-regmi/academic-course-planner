import { existingCredit } from "../lib/grades";
import { checkPrereqs } from "../lib/prereqCheck";

// Stands in for the backend's plan generator: a course the student can't take
// yet is replaced, at the same position, by the closest prerequisite they can.
// Offerings aren't checked. Returns { Success, plan } or { Success, Message }.
export function generatePlan({ courseIds, record, graphs, codeOf }) {
  const nothing = new Set();

  function eligible(id, sameTerm = nothing) {
    return checkPrereqs(graphs[id], id, {
      record,
      plannedBefore: nothing,
      plannedSame: sameTerm,
    }).ok;
  }

  const plan = [];
  for (const id of courseIds) {
    if (!graphs[id]) return { Success: false, Message: "An invalid course ID was used." };

    const credit = existingCredit(record, id);
    if (credit) {
      return { Success: false, Message: `${codeOf(id)} can’t be planned again: ${credit.toLowerCase()}.` };
    }

    const others = new Set(courseIds.filter((other) => other !== id));
    if (eligible(id, others)) {
      plan.push(id);
      continue;
    }

    const replacement = prerequisitesByDistance(graphs[id], id).find(
      (candidate) =>
        graphs[candidate] &&
        !plan.includes(candidate) &&
        !others.has(candidate) &&
        !existingCredit(record, candidate) &&
        eligible(candidate)
    );
    if (replacement === undefined) {
      return { Success: false, Message: `You can’t take ${codeOf(id)} yet, and no prerequisite can replace it.` };
    }
    plan.push(replacement);
  }
  return { Success: true, plan };
}

// Course ids above this one, nearest first. Courses that must NOT have been
// taken are not prerequisites, so those edges are skipped.
function prerequisitesByDistance(graph, courseId) {
  const { edges } = graph.elements;
  const seen = new Set([String(courseId)]);
  const queue = [String(courseId)];
  const courses = [];

  while (queue.length > 0) {
    const target = queue.shift();
    for (const { data } of edges) {
      const source = String(data.source);
      if (String(data.target) !== target || data.negative_prerequisite || seen.has(source)) continue;
      seen.add(source);
      queue.push(source);
      if (!source.startsWith("group_")) courses.push(Number(source));
    }
  }
  return courses;
}
