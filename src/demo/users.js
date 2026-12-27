// The five fictional accounts from the database team's test data. There are no
// passwords here, and the emails are placeholders rather than real sign-ins.
export const DEMO_USERS = [
  {
    user: { user_id: "demo-rachel", first_name: "Rachel", last_name: "Green", email: "rachel.green@demo.example", role: "student" },
    student_profile: {
      student_id: 2,
      student_number: "DEMO-CS-002",
      student_type: "regular",
      admission_year: 2026,
      catalog_year: 2026,
      expected_graduation: "2030-05-31",
      current_gpa: 3.5,
    },
  },
  {
    user: { user_id: "demo-joey", first_name: "Joey", last_name: "Tribbiani", email: "joey.tribbiani@demo.example", role: "student" },
    student_profile: {
      student_id: 3,
      student_number: "DEMO-CS-003",
      student_type: "transfer",
      admission_year: 2026,
      catalog_year: 2026,
      expected_graduation: "2028-05-31",
      current_gpa: 2,
    },
  },
  {
    user: { user_id: "demo-bob", first_name: "Bob", last_name: "Man", email: "bob.man@demo.example", role: "student" },
    student_profile: {
      student_id: 1,
      student_number: "DEMO-CS-001",
      student_type: "regular",
      admission_year: 2024,
      catalog_year: 2024,
      expected_graduation: "2027-05-20",
      current_gpa: null,
    },
  },
  {
    user: { user_id: "demo-ross", first_name: "Ross", last_name: "Geller", email: "ross.geller@demo.example", role: "counselor" },
    student_profile: null,
  },
  {
    user: { user_id: "demo-monica", first_name: "Monica", last_name: "Geller", email: "monica.geller@demo.example", role: "admin" },
    student_profile: null,
  },
];

export const DEFAULT_DEMO_USER = DEMO_USERS[0].user.user_id;

export function findDemoUser(userId) {
  return DEMO_USERS.find(({ user }) => user.user_id === userId) ?? null;
}
