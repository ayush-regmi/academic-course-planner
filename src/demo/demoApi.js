import { summarizeRecord } from "../lib/grades";
import catalog from "./catalog.json";
import { generatePlan } from "./generatePlan";
import { buildHistory, SAMPLE_PLANS } from "./records";
import { buildTerms, nextRegularTerm } from "./terms";
import { DEMO_USERS, findDemoUser } from "./users";

// Answers the backend's endpoints from local data, so the demo works without
// the backend. api/client.js sends every request here in demo mode.

const PLANS_KEY = "course-planner.demo-plans";

const terms = buildTerms();
const courseById = new Map(catalog.courses.map((course) => [course.course_id, course]));
const idByCode = new Map(catalog.courses.map((course) => [course.course_identifier, course.course_id]));
const termIdByName = new Map(terms.map((term) => [term.term_name, term.term_id]));

const courseIdOf = (code) => idByCode.get(code);
const historyOf = (studentId) => buildHistory(studentId, courseIdOf, (name) => termIdByName.get(name));

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

// Plans last until the tab closes, like the session.
function loadPlans() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(PLANS_KEY));
    if (Array.isArray(saved)) return saved;
  } catch {
    // Unreadable data: start again from the sample plans.
  }
  const term = nextRegularTerm(terms);
  return Object.entries(SAMPLE_PLANS).map(([studentId, codes]) => ({
    plan_id: 1,
    student_id: Number(studentId),
    term_id: term.term_id,
    course_ids: codes.map(courseIdOf),
  }));
}

function savePlans(plans) {
  sessionStorage.setItem(PLANS_KEY, JSON.stringify(plans));
}

function toResponse(plan) {
  const credits = plan.course_ids.reduce((sum, id) => sum + (courseById.get(id)?.credits ?? 0), 0);
  return {
    plan_id: plan.plan_id,
    student_id: plan.student_id,
    total_credits: credits,
    terms: [{ term_id: plan.term_id, course_ids: plan.course_ids, credits, total_credits: credits }],
  };
}

function generate({ student_id, term_id, course_ids }) {
  const history = historyOf(student_id);
  const result = generatePlan({
    courseIds: course_ids,
    record: summarizeRecord(history.course_history, history.external_credits),
    graphs: catalog.graphs,
    codeOf: (id) => courseById.get(id)?.course_identifier ?? `Course ${id}`,
  });
  return { ...result, student_id, term_id };
}

function handlePlans(method, planId, params, body) {
  const plans = loadPlans();
  const studentId = Number(body?.student_id ?? params.student_id);
  const mine = plans.filter((plan) => plan.student_id === studentId);

  if (planId === undefined) {
    if (method === "GET") return mine.map(toResponse);
    if (method === "POST") {
      const result = generate(body);
      if (result.Success) {
        const plan_id = Math.max(0, ...mine.map((plan) => plan.plan_id)) + 1;
        const { student_id, term_id, plan } = result;
        savePlans([...plans, { plan_id, student_id, term_id, course_ids: [...new Set(plan)] }]);
      }
      return result;
    }
  }

  const saved = mine.find((plan) => String(plan.plan_id) === planId);
  if (!saved) throw httpError(404, "This plan does not exist.");
  if (method === "GET") return toResponse(saved);
  if (method === "PUT") {
    const result = generate(body);
    if (result.Success) {
      const changed = { ...saved, term_id: result.term_id, course_ids: [...new Set(result.plan)] };
      savePlans(plans.map((plan) => (plan === saved ? changed : plan)));
    }
    return result;
  }
  if (method === "DELETE") {
    savePlans(plans.filter((plan) => plan !== saved));
    return { Success: true };
  }
  throw httpError(405, "Not available in the demo.");
}

function found(value) {
  if (!value) throw httpError(404, "Not found.");
  return value;
}

export function handleDemoRequest(method, path, { params = {}, body } = {}) {
  const url = new URL(path, "http://demo.local");
  const [resource, id] = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);

  if (resource === "plans") {
    return handlePlans(method, id, { ...Object.fromEntries(url.searchParams), ...params }, body);
  }
  if (method === "GET") {
    if (resource === "courses") return id ? found(courseById.get(Number(id))) : catalog.courses;
    if (resource === "prereq-graph") return found(catalog.graphs[id]);
    if (resource === "terms") return terms;
    if (resource === "users") return id ? found(findDemoUser(id)) : DEMO_USERS;
    if (resource === "historys") return historyOf(Number(id));
  }
  throw httpError(404, "Not available in the demo.");
}
