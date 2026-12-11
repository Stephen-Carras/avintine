/* Company pages (#/company/<id>). Every company, person and number here is invented.
   To add a company, add an entry keyed by its id (lowercase, dashes for spaces) whose name matches the
   company name used in js/data.js jobs. People given as { person: "<id>" } reuse the record in
   js/data/network.js, so they look the same on every page; their current company there is where they work now.
   Only staff with verified: true count as employed by the company. */
(function (A) {
  A.companyPages = {
    atlas: {
      id: "atlas",
      name: "Atlas",
      industry: "Software",
      blurb: "Design and collaboration tools for product teams. Atlas makes the shared canvas where designers, engineers and product managers plan, sketch and ship together.",
      hq: "Seattle, WA",
      size: "About 120 people",
      founded: "2016",
      website: "atlas.example",
      staff: [
        { name: "Jordan Lee", role: "Senior Product Designer", team: "Design", since: 2022, verified: true, me: true },
        { person: "maya", team: "Design", since: 2021, verified: true },
        { person: "ruth", team: "Product", since: 2020, verified: true },
        { person: "diego", team: "Design", since: 2023, verified: true },
        { person: "ines", team: "Engineering", since: 2024, verified: false },
        { person: "kai", team: "Design", since: 2022, verified: true },
        { person: "owen", team: "Engineering", since: 2019, verified: true },
        { name: "Lucas Moreno", role: "Staff Engineer", team: "Engineering", since: 2018, verified: true },
        { name: "Hana Sato", role: "Data Scientist", team: "Data", since: 2021, verified: true },
        { name: "Gabriel Silva", role: "Backend Engineer", team: "Engineering", since: 2025, verified: false },
        { name: "Freya Olsen", role: "Product Marketing Lead", team: "Marketing", since: 2022, verified: true },
        { name: "Yusuf Demir", role: "Recruiter", team: "People", since: 2025, verified: false }
      ],
      /* Former staff. was = their role at Atlas; destination and current role come from the network record. */
      alumni: [
        { person: "grace", was: "Senior Product Designer", years: "2017 to 2021" },
        { person: "leo", was: "Mobile Engineer", years: "2019 to 2022" },
        { person: "felix", was: "Software Engineer", years: "2018 to 2023" },
        { person: "zara", was: "Associate Product Manager", years: "2020 to 2023" },
        { person: "hannah", was: "Product Manager", years: "2018 to 2021" },
        { person: "mei", was: "Product Designer", years: "2021 to 2024" },
        { person: "ravi", was: "Site Reliability Engineer", years: "2017 to 2020" },
        { person: "elena", was: "Product Manager", years: "2019 to 2022" },
        { person: "sofia", was: "Data Analyst", years: "2021 to 2023" },
        { person: "chloe", was: "Infrastructure Engineer", years: "2018 to 2022" },
        { person: "amelia", was: "Design Manager", years: "2016 to 2020" },
        { person: "rosa", was: "Visual Designer", years: "2018 to 2020" },
        { person: "amara", was: "iOS Engineer", years: "2020 to 2022" },
        { person: "ana", was: "Product Designer", years: "2019 to 2023" },
        { person: "ben", was: "Front-end Engineer", years: "2017 to 2019" },
        { name: "Iris Vance", now: "Brand Designer", dest: "Brightside Studio", was: "Visual Designer", years: "2020 to 2023" },
        { person: "hugo", was: "Brand Designer", years: "2016 to 2019" },
        { person: "arjun", was: "Machine Learning Engineer", years: "2019 to 2022" },
        { person: "kofi", was: "Software Engineer", years: "2020 to 2024" },
        { person: "mateo", was: "Growth Analyst", years: "2021 to 2023" }
      ]
    }
  };
})(window.Avintine = window.Avintine || {});
