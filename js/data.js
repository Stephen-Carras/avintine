/* Avintine mock data. Every person, company, quote and number here is invented. */
(function (A) {
  A.me = { id: "me", name: "Jordan Lee" };

  A.people = {
    me: { id: "me", name: "Jordan Lee", role: "Senior Product Designer", company: "Atlas", conn: false, skills: ["Design systems", "Prototyping", "Accessibility"] },
    maya: { id: "maya", name: "Maya Khan", role: "Design Lead", company: "Atlas", conn: true, skills: ["Design systems", "Prototyping", "Accessibility"] },
    tom: { id: "tom", name: "Tom Okafor", role: "Engineer", company: "Fieldnote", conn: true, skills: ["TypeScript", "React", "Node"] },
    priya: { id: "priya", name: "Priya Nair", role: "Product Manager", company: "Harbor", conn: true, skills: ["Roadmapping", "Experimentation", "Strategy"] },
    dana: { id: "dana", name: "Dana Whitfield", role: "Founder", company: "Brightside Studio", conn: true, skills: ["Brand strategy", "Creative direction"] },
    sam: { id: "sam", name: "Sam Ortiz", role: "Recruiter", company: "Northwind", conn: true, recruiter: true, skills: [] },
    lena: { id: "lena", name: "Lena Fischer", role: "Engineering Manager", company: "Lumen Labs", conn: true, skills: ["Team leadership", "Swift", "Delivery"] },
    marcus: { id: "marcus", name: "Marcus Reed", role: "Staff Engineer", company: "Harbor", conn: true, skills: ["AWS", "Terraform", "Go"] },
    ravi: { id: "ravi", name: "Ravi Patel", role: "Platform Engineer", company: "Fieldnote", conn: true, skills: ["Kubernetes", "Go", "Observability"] },
    elena: { id: "elena", name: "Elena Brooks", role: "Product Manager", company: "Harbor", conn: false, skills: ["Roadmapping", "Experimentation", "Strategy"] },
    noah: { id: "noah", name: "Noah Kim", role: "Brand Designer", company: "Freelance", conn: true, skills: ["Brand identity", "Typography", "Motion design"] },
    amara: { id: "amara", name: "Amara Obi", role: "iOS Engineer", company: "Lumen Labs", conn: false, skills: ["Swift", "SwiftUI", "Performance"] },
    chloe: { id: "chloe", name: "Chloe Martin", role: "DevOps Engineer", company: "Harbor", conn: true, skills: ["AWS", "Terraform", "Incident response"] },
    hannah: { id: "hannah", name: "Hannah Cole", role: "Product Manager", company: "Fieldnote", conn: false, skills: ["Discovery", "Prioritisation", "Launch"] },
    diego: { id: "diego", name: "Diego Alvarez", role: "Product Designer", company: "Atlas", conn: true, skills: ["Interaction design", "Figma", "User research"] },
    tessa: { id: "tessa", name: "Tessa Moreau", role: "Illustrator", company: "Freelance", conn: false, skills: ["Illustration", "Packaging"] }
  };

  A.companies = {
    Northwind: { blurb: "Planning software for field teams, from first sketch to final inspection.", hq: "Seattle, WA", size: "About 240 people" },
    Atlas: { blurb: "Design and collaboration tools for product teams.", hq: "Seattle, WA", size: "About 120 people" },
    Harbor: { blurb: "Payments infrastructure for growing businesses.", hq: "New York, NY", size: "About 600 people" },
    Fieldnote: { blurb: "Notes and checklists for people who work outdoors.", hq: "Remote first", size: "About 60 people" },
    "Lumen Labs": { blurb: "Smart lighting hardware and the apps that run it.", hq: "Austin, TX", size: "About 90 people" },
    "Brightside Studio": { blurb: "An independent brand and web studio.", hq: "Seattle, WA", size: "About 25 people" }
  };

  A.RECRUITER_COMPANY = "Northwind";
  A.STAGES = ["New", "Reviewing", "Interview", "Offer", "Hired"];

  A.DEPT = {
    Design: {
      resp: ["Lead design for a core area of the product, from first discovery to launch.", "Turn ambiguous problems into clear, shippable flows with product and engineering.", "Raise the craft bar through critique, systems thinking and mentoring."],
      req: ["Five or more years designing shipped digital products.", "A portfolio that shows your thinking, not only the final screens.", "Comfort presenting work and taking feedback in the open."]
    },
    Engineering: {
      resp: ["Design, build and run reliable services that real customers depend on.", "Review code, mentor teammates and keep the codebase healthy.", "Work with product and design to scope work and ship in small steps."],
      req: ["Four or more years of professional software engineering.", "Experience owning a system in production, including on-call.", "Clear written communication and a bias toward simple solutions."]
    },
    Product: {
      resp: ["Own the roadmap for a product area and the outcomes it should move.", "Run discovery with customers and turn what you learn into clear bets.", "Align design, engineering and go-to-market around one plan."],
      req: ["Five or more years in product management.", "A record of shipping and measuring features end to end.", "Strong judgement about what not to build."]
    },
    People: {
      resp: ["Keep hiring loops moving: scheduling, candidate care and clear communication.", "Partner with recruiters and hiring managers on every open role.", "Improve the process, one small fix at a time."],
      req: ["Two or more years in recruiting or operations.", "Calm, kind and organised under a busy calendar.", "Comfort with applicant tracking tools."]
    },
    Marketing: {
      resp: ["Shape positioning and messaging for new launches.", "Turn customer insight into stories sales and support can use.", "Work with product on launch plans and measure what lands."],
      req: ["Four or more years in product marketing.", "Excellent writing and a feel for the customer.", "Experience launching to both developers and business buyers."]
    },
    Data: {
      resp: ["Answer product and business questions with clear, trustworthy analysis.", "Build dashboards people actually open.", "Partner with product and finance on planning and forecasts."],
      req: ["Three or more years in analytics.", "Strong SQL and a working knowledge of Python or R.", "Ability to explain a result to a non-technical audience."]
    }
  };

  const J = (id, company, title, dept, loc, mode, type, status, posted, salary, bonus, summary) =>
    ({ id, company, title, dept, loc, mode, type, status, posted, salary, bonus, summary });

  A.seed = {};
  A.seed.jobs = [
    J("j1", "Northwind", "Senior Product Designer", "Design", "Remote, US", "Remote", "Full-time", "Open", "2026-12-02", "$150,000 to $185,000", 3000, "Own the design of how field teams plan and review their work."),
    J("j2", "Northwind", "Platform Engineer", "Engineering", "Seattle, WA", "Hybrid", "Full-time", "Open", "2026-11-28", "$165,000 to $205,000", 5000, "Build the infrastructure that keeps Northwind fast and dependable."),
    J("j3", "Northwind", "Group Product Manager", "Product", "New York, NY", "Hybrid", "Full-time", "Open", "2026-11-21", "$185,000 to $225,000", 0, "Lead product for the planning suite and two product managers."),
    J("j4", "Northwind", "Brand Designer", "Design", "Remote, US", "Remote", "Contract", "Open", "2026-11-14", "$70 to $95 per hour", 0, "A six-month contract shaping the next chapter of Northwind's brand."),
    J("j5", "Northwind", "iOS Engineer", "Engineering", "Austin, TX", "On-site", "Full-time", "Open", "2026-10-30", "$155,000 to $195,000", 4000, "Build the iPad and iPhone apps field crews use every day."),
    J("j6", "Northwind", "Growth Product Manager", "Product", "Remote, US", "Remote", "Full-time", "Draft", null, "$140,000 to $175,000", 0, "Own activation and expansion across the product."),
    J("j7", "Northwind", "Recruiting Coordinator", "People", "Seattle, WA", "On-site", "Full-time", "Closed", "2026-10-12", "$70,000 to $85,000", 0, "Keep our hiring loops moving and every candidate well looked after."),
    J("c1", "Atlas", "Design Systems Lead", "Design", "Seattle, WA", "Hybrid", "Full-time", "Open", "2026-12-03", "$175,000 to $210,000", 3500, "Lead the system that every Atlas product is built from."),
    J("c2", "Harbor", "Staff Engineer, Platform", "Engineering", "Remote, US", "Remote", "Full-time", "Open", "2026-11-25", "$210,000 to $260,000", 6000, "Set technical direction for the payments platform."),
    J("c3", "Fieldnote", "Product Marketing Manager", "Marketing", "Remote, US", "Remote", "Full-time", "Open", "2026-11-18", "$120,000 to $150,000", 0, "Tell the Fieldnote story to crews, supervisors and buyers."),
    J("c4", "Lumen Labs", "Senior iOS Engineer", "Engineering", "Austin, TX", "On-site", "Full-time", "Closed", "2026-09-20", "$160,000 to $200,000", 4500, "Build the app that controls every Lumen light."),
    J("c5", "Brightside Studio", "Head of Brand", "Design", "Seattle, WA", "Hybrid", "Full-time", "Open", "2026-11-10", "$140,000 to $170,000", 0, "Lead brand work for a small studio with big clients."),
    J("c6", "Harbor", "Data Analyst", "Data", "New York, NY", "Hybrid", "Full-time", "Open", "2026-12-01", "$110,000 to $140,000", 2000, "Turn payments data into decisions for product and finance.")
  ];

  const R = (id, jobId, candidateId, referrerId, rel, stage, date, quote) =>
    ({ id, jobId, candidateId, referrerId, rel, stage, date, quote });

  A.seed.referrals = [
    R("r1", "j1", "me", "maya", "Worked together · 3 years", "Interview", "2026-12-04", "Jordan made our whole team better. Calm under deadlines, generous with feedback, and the clearest thinker I have designed beside."),
    R("r2", "j2", "ravi", "tom", "Worked together · 2 years", "New", "2026-12-06", "Ravi untangled our deploy pipeline in a month and wrote the docs nobody else would. I would work with him again in a heartbeat."),
    R("r3", "j3", "elena", "priya", "Worked together · 3 years", "Reviewing", "2026-12-05", "Elena ships the hard thing first and brings the whole team along. The best product partner I have had."),
    R("r4", "j4", "noah", "dana", "Managed them · 2 years", "New", "2026-12-06", "Noah has taste and range. Give him a loose brief and he comes back with three strong directions."),
    R("r5", "j5", "amara", "lena", "Managed them · 3 years", "Offer", "2026-11-29", "Amara owns outcomes, not tickets. Her SwiftUI work set the standard for our whole app."),
    R("r6", "j2", "chloe", "marcus", "Worked together · 2 years", "Reviewing", "2026-12-03", "Chloe is calm in an incident and curious afterwards. That combination is rare."),
    R("r7", "j3", "hannah", "tom", "Worked together · 1 year", "Hired", "2026-11-18", "Hannah turned a vague idea into a launch plan in a week. Engineers trust her, which says a lot."),
    R("r8", "j1", "diego", "maya", "Worked together · 4 years", "Reviewing", "2026-12-05", "Diego sweats the details others skip, and his prototypes make decisions easy."),
    R("r9", "j4", "tessa", "dana", "Knew them through the studio · 1 year", "Declined", "2026-11-20", "Tessa is a strong illustrator looking to move into brand work."),
    R("m1", "j3", "priya", "me", "Worked together · 3 years", "Reviewing", "2026-12-03", "Priya asks the question that reframes the whole roadmap, then makes the answer look obvious. We launched two products together and she kept every team calm."),
    R("m2", "c2", "tom", "me", "Worked together · 3 years", "Interview", "2026-11-30", "Tom is the most reliable engineer I have shipped with. He writes clean code, explains his choices, and makes the people around him better."),
    R("m3", "c5", "noah", "me", "Friend and former collaborator · 2 years", "Declined", "2026-11-12", "Noah has a rare eye for type and brand. He is stronger as a maker than as a manager, so be thoughtful about scope."),
    R("m4", "c4", "marcus", "me", "Worked together · 4 years", "Hired", "2026-10-20", "Marcus is an engineer I would follow to any company. Calm in an outage, generous in code review, and relentless about quality.")
  ];

  /* Profile content for the member (Jordan Lee) */
  A.profile = {
    name: "Jordan Lee",
    title: "Senior Product Designer",
    headline: "Calm, clear products, shipped often.",
    company: "Atlas",
    location: "Seattle, WA · Open to remote roles",
    about: [
      "I'm a product designer who believes the best software feels calm. Most of my career has been spent taking messy, tangled problems, the kind where five teams each own a piece, and turning them into products that people can understand in a few seconds. I care about clear language, honest hierarchy, and the small details that make something feel finished rather than merely shipped. I also like to leave a project better documented than I found it, so the next designer can pick it up without a long handoff call.",
      "Today I lead design for the core product at Atlas and own our design system, which means I spend my days between two worlds: the big picture of where the product is going, and the pixel-level craft that gets it there. I enjoy working closely with engineers, writing specs that leave little to guess, and running short research sessions to settle debates with real people instead of opinions. Earlier, at Fieldnote, I designed the mobile app from first prototype to launch, which taught me how much a good first-run experience matters. I'm happiest when a team can ship a small improvement every week and learn from it.",
      "Outside of work I mentor early-career designers, sketch in notebooks, and collect good examples of interface writing. I'm joining Avintine because I've seen how many great opportunities travel through people rather than job boards, and I'd love to be introduced to teams that value craft, ship often, and treat design as a core part of how they build. I'm especially interested in design systems and consumer products, and I'm open to remote or Seattle-based roles at a senior level. If you know someone hiring, I'd be grateful for the introduction."
    ],
    pillars: ["Clarity over cleverness.", "Specs engineers can build from.", "Small improvements, shipped weekly."],
    stats: [
      { value: "7", label: "Roles held", note: "From design assistant to senior" },
      { value: "4", label: "Places worked", note: "Print lab, studio, startup and product team" },
      { value: "11", label: "Years designing", note: "Since 2015" },
      { value: "5", label: "Vouches", note: "From people who know the work" }
    ],
    skills: ["Design systems", "Interaction design", "Prototyping", "User research", "Usability testing", "Accessibility", "Information architecture", "Visual design", "Brand identity", "Typography", "Motion design", "Design critique", "Design operations", "Wireframing", "Journey mapping", "Workshop facilitation", "Product strategy", "Stakeholder management", "Mentoring", "UX writing", "Data-informed design", "Mobile design", "Responsive web design", "Cross-functional collaboration", "Spec writing"],
    tools: ["Figma", "Framer", "Linear", "Notion", "Slack"],
    vouches: [
      { name: "Maya Khan", role: "Design Lead at Atlas", rel: "Worked together at Atlas, 2023", quote: "Jordan made our whole team better. Calm under deadlines, generous with feedback, and the clearest thinker I have designed beside." },
      { name: "Tom Okafor", role: "Engineer at Fieldnote", rel: "Worked together at Fieldnote, 2021", quote: "The easiest designer I have shipped with. The specs were always clear, and every hard question got a quick sketch." },
      { name: "Sam Ortiz", role: "Recruiter at Northwind", rel: "Knows Jordan from the hiring side, 2024", quote: "Jordan is the person I call when I need a designer I can vouch for without a second thought." },
      { name: "Priya Nair", role: "Product Manager at Harbor", rel: "Partnered on a launch, 2024", quote: "Jordan asks the question that reframes the whole roadmap, then makes the answer look obvious." },
      { name: "Dana Whitfield", role: "Founder, Brightside Studio", rel: "Jordan's first manager, 2018", quote: "Started as an intern and was running client presentations within a year. I would hire Jordan again tomorrow." }
    ],
    companies: [
      { id: "atlas", name: "Atlas", tenure: "2022 to present · 4 yrs", roles: [
        { title: "Senior Product Designer", dates: "2024 to present", bullets: ["Lead design for the core product, setting direction with product and engineering leads each quarter.", "Own the design system roadmap and decide what ships, what waits, and what gets retired.", "Run design critiques that give the whole team a shared vocabulary for quality.", "Mentor two designers through promotion conversations and portfolio reviews.", "Partner with research to turn customer interviews into a clear opportunity map.", "Represent design in planning, making the case for craft work alongside new features."] },
        { title: "Product Designer", dates: "2022 to 2024", bullets: ["Joined as the second product designer and took on the onboarding and settings flows.", "Started the first shared component library, replacing one-off screens with reusable parts.", "Introduced accessibility checks into the design review process.", "Wrote specs that engineers could build from without a follow-up meeting.", "Ran usability tests every few weeks and shared findings in short written summaries."] }
      ] },
      { id: "fieldnote", name: "Fieldnote", tenure: "2019 to 2022 · 3 yrs", roles: [
        { title: "Designer", dates: "2020 to 2022", bullets: ["Designed the mobile app from first prototype through launch and the first rounds of updates.", "Redesigned the first-run experience after watching new users get stuck in testing.", "Built interactive prototypes to settle debates before engineering began.", "Worked daily with two engineers to keep designs realistic and shippable.", "Created the early visual language and icon set that later became the design system."] },
        { title: "Junior Designer", dates: "2019 to 2020", bullets: ["Supported senior designers with wireframes, mockups, and production assets.", "Took ownership of the help center and email templates as a first solo project.", "Learned to present work to stakeholders and turn feedback into clear next steps.", "Conducted a first round of customer interviews and shared a short findings deck."] }
      ] },
      { id: "brightside", name: "Brightside Studio", tenure: "2017 to 2019 · 2 yrs", roles: [
        { title: "Associate Designer", dates: "2018 to 2019", bullets: ["Worked on brand and web projects for small business clients across several industries.", "Managed projects from kickoff to handoff, including client revisions and deadlines.", "Built responsive marketing sites in close collaboration with a front-end developer.", "Grew from production tasks into leading small client presentations."] },
        { title: "Design Intern", dates: "2017 to 2018", bullets: ["Assisted the studio team with layouts, social graphics, and presentation decks.", "Learned the full client workflow, from the first brief to the final files.", "Earned an offer to join the team full time after the internship."] }
      ] },
      { id: "printlab", name: "State University Print Lab", tenure: "2015 to 2017 · 2 yrs", roles: [
        { title: "Design Assistant", dates: "2015 to 2017", bullets: ["Designed posters, programs, and event materials for campus departments.", "Prepared files for print and learned the basics of typography and layout.", "Handled requests from many clients at once while keeping to tight turnarounds."] }
      ] }
    ],
    projects: [
      { num: "01", name: "Atlas Design System", desc: "A shared component library and guidelines used across product teams.", meta: "Atlas · 2022 to present", tags: ["Design systems", "Tokens", "Docs"], art: "grid" },
      { num: "02", name: "Fieldnote Onboarding", desc: "A redesigned first-run experience for the mobile app.", meta: "Fieldnote · 2021", tags: ["Mobile", "Research", "Prototyping"], art: "rings" },
      { num: "03", name: "Accessible Color Tokens", desc: "A contrast-checked palette that made every Atlas theme pass WCAG AA.", meta: "Atlas · 2024", tags: ["Accessibility", "Color"], art: "dots" },
      { num: "04", name: "Brightside Client Sites", desc: "Responsive marketing sites for a dozen small businesses.", meta: "Brightside Studio · 2018", tags: ["Web", "Brand"], art: "stripes" }
    ],
    status: "Open to referrals · Replies within a day",
    intro: "Product designer at Atlas, leading the core product and its design system. Eleven years of turning tangled, five-team problems into software people understand in seconds.",
    facts: [
      { k: "Role", v: "Senior Product Designer" },
      { k: "Company", v: "Atlas" },
      { k: "Based in", v: "Seattle, WA" },
      { k: "Experience", v: "11 years" },
      { k: "Open to", v: "Senior design roles, remote or Seattle" },
      { k: "Reply time", v: "Within a day" }
    ],
    highlights: [
      { value: "6", unit: "teams", title: "Build from the Atlas design system", note: "Grew from one team's library to the shared source for every product surface." },
      { value: "+18", unit: "%", title: "Onboarding completion at Fieldnote", note: "After rebuilding the first-run flow around what testing showed." },
      { value: "2", unit: "promotions", title: "Designers mentored to senior", note: "Through weekly critique, portfolio reviews and stretch projects." }
    ],
    skillCounts: [18, 15, 14, 12, 11, 11, 10, 9, 9, 8, 8, 7, 7, 6, 6, 5, 5, 5, 4, 4, 4, 3, 3, 3, 2],
    toolCounts: [21, 9, 8, 6, 4]
  };
})(window.Avintine = window.Avintine || {});
