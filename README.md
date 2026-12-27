# Academic Course Planner

A web application that helps students explore courses, understand prerequisite relationships, and build semester plans.

It turns course requirements into interactive dependency graphs and checks them against a student's academic record, so a student can see which courses they can take next and exactly what is missing for the rest.

Built with a team for CMSC 447 (Software Engineering) at the University of Maryland, Baltimore County, using Johns Hopkins University (JHU) course data. This is my portfolio fork of the [original team repository](https://github.com/umbc-cmsc447-team7/course-planner-ui).

**[Try the live demo](https://academic-course-planner.vercel.app/demo)** (no account needed)

![Prerequisite graph for Intro Algorithms, with nested AND and OR requirements](docs/screenshots/prerequisite-graph.png)

## Try the demo

Open the [live demo](https://academic-course-planner.vercel.app/demo), or choose **Try demo** on the [login page](https://academic-course-planner.vercel.app). No account is needed, and the demo works without the backend.

- **Rachel** (student) can't take Intro Algorithms yet. Open its graph to see why, then add it to a plan and watch the generator replace it with a prerequisite.
- **Joey** (transfer student) can take it, using a mix of completed, in-progress and transfer credit.
- **Ross** (counselor) and **Monica** (admin) see the student directory and account pages for their roles.

All five users and their records are fictional.

## Features

- **Interactive prerequisite graph:** the full chain of requirements for a course, with nested AND/OR groups, minimum grades and links to each course.
- **Eligibility check:** compares a course's requirements with the student's history and explains each unmet one.
- **Semester planner:** builds a one-term plan with live prerequisite warnings. The plan generator replaces courses the student can't take yet.
- **Course catalog:** search by code or title, with paging and course details.
- **Academic record:** course history, grades, GPA, and transfer and AP credit.
- **Role-based access:** separate screens for students, counselors and admins.

| Semester planner | Course catalog |
| --- | --- |
| ![Semester planner showing an unmet prerequisite](docs/screenshots/semester-planner.png) | ![Course catalog search results](docs/screenshots/course-catalog.png) |

## My contributions

**Ayush Regmi, frontend engineering and API integration**

- Built the interactive prerequisite graph with React Flow and Dagre, including nested AND/OR groups.
- Wrote the eligibility check that evaluates those requirements against grades, retakes, in-progress courses and transfer credit.
- Built the login, role-based pages, course catalog and academic record.
- Connected the frontend to the REST API for authentication, courses, prerequisite graphs, student records and terms.
- Built the planner interface, and collaborated with Isaam Sayed, who connected it to the backend's plan generator.
- Set up the Vite proxy and Vercel rewrites used for API requests.
- Added the backend-free demo mode and small-screen layout in this fork.

## Technology

React, React Router, Vite, React Flow (`@xyflow/react`), Dagre, a REST API, and Vercel.

## Architecture

```mermaid
flowchart LR
    UI["React pages"] --> API["API modules<br/>src/api"]
    API --> Client["Request client<br/>client.js"]
    Client -->|Signed in| Proxy["Vite proxy or<br/>Vercel rewrites"]
    Proxy --> Backend["FastAPI backend"]
    Backend --> DB[("Supabase<br/>PostgreSQL")]
    Client -->|Demo mode| Demo["Local sample data<br/>src/demo"]
```

Three teams built the full system: one the course database, one the [backend API](https://github.com/ddreyer1/course-prereq-team3), and ours the frontend in this repository.

## Engineering challenges

**Drawing nested requirements.** The API returns a graph in which AND/OR groups are nodes alongside courses. [`buildPrereqGraph.js`](src/graph/buildPrereqGraph.js) converts it to React Flow's format and uses Dagre to lay it out from left to right, so shared prerequisites appear once.

**Explaining eligibility.** A yes or no isn't enough. [`prereqCheck.js`](src/lib/prereqCheck.js) walks the AND/OR groups recursively and collects a reason for each unmet requirement, taking into account minimum grades, best attempt on retakes, concurrent enrollment, transfer credit and courses that can't be taken after another.

**Working without CORS.** The backend doesn't send CORS headers. Requests go to the app's own origin, then Vite (in development) or Vercel (in production) forwards them.

**A demo that doesn't depend on the backend.** Every request passes through [`client.js`](src/api/client.js), so demo mode answers them there from local data. The pages, graph and eligibility check run the same code either way.

## Run it locally

You need [Node.js](https://nodejs.org/) 20.19+ or 22.12+.

```bash
git clone https://github.com/ayush-regmi/academic-course-planner.git
cd academic-course-planner
npm install
npm run dev
```

Open the address shown in the terminal and choose **Try demo**.

| Command | Purpose |
| --- | --- |
| `npm run build` | Build for production |
| `npm run lint` | Check code quality |

Leave `VITE_API_URL` unset. To use a different backend in development, set `API_PROXY_TARGET` as shown in [`.env.example`](.env.example).

## Limitations

- This is a course prototype, not an official JHU or UMBC advising tool.
- Signing in with an account needs the backend team's hosted API, which may go offline. The demo doesn't.
- The demo has 149 of the catalog's roughly 2,300 courses, mostly computer science. Demo plans last until the browser tab closes.
- A plan covers one term, and course offerings aren't checked.
- Editing student records isn't implemented. Those buttons are marked "Coming soon".

## Contributors

Frontend team: Ayush Regmi, Isaam Sayed and Kanishk Srivastava. The course database and backend were built by our partner teams in CMSC 447.
