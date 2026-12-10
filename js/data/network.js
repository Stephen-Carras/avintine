/* Network map seed data. Every person and company here is invented.
   rel: "b" = mutual (knows you and the profile owner), "j" = knows the owner (Jordan), "y" = in your network. */
(function (A) {
  var N = A.network = {};

  N.owner = { id: "owner", name: "Jordan Lee", short: "Jordan" };
  N.you = { id: "you", name: "You", short: "You" };

  N.industries = ["Software", "Fintech", "Hardware", "Design agency", "Media", "Health", "Retail"];
  N.regions = ["Pacific Northwest", "California", "Northeast", "Texas", "Midwest", "Europe"];

  N.companies = {
    "Atlas": "Software",
    "Northwind": "Software",
    "Fieldnote": "Software",
    "Harbor": "Fintech",
    "Ledgerline": "Fintech",
    "Lumen Labs": "Hardware",
    "Kestrel Robotics": "Hardware",
    "Brightside Studio": "Design agency",
    "Paper Crane": "Media",
    "Juniper Health": "Health",
    "Willow Care": "Health",
    "Market Hall": "Retail",
    "Tidewater Goods": "Retail"
  };

  N.cities = {
    "Seattle": "Pacific Northwest", "Portland": "Pacific Northwest",
    "San Francisco": "California", "Oakland": "California", "Los Angeles": "California",
    "New York": "Northeast", "Brooklyn": "Northeast", "Boston": "Northeast",
    "Austin": "Texas", "Dallas": "Texas",
    "Chicago": "Midwest", "Minneapolis": "Midwest",
    "London": "Europe", "Berlin": "Europe"
  };

  var P = function (id, name, role, company, city, rel) { return { id: id, name: name, role: role, company: company, city: city, rel: rel }; };

  N.people = [
    P("maya", "Maya Khan", "Design Lead", "Atlas", "Seattle", "b"),
    P("ruth", "Ruth Abebe", "Product Manager", "Atlas", "Seattle", "b"),
    P("diego", "Diego Alvarez", "Product Designer", "Atlas", "Seattle", "j"),
    P("ines", "Ines Duarte", "Design Engineer", "Atlas", "Portland", "j"),
    P("kai", "Kai Nakamura", "UX Researcher", "Atlas", "Seattle", "j"),
    P("owen", "Owen Hart", "Engineering Manager", "Atlas", "Seattle", "y"),

    P("sam", "Sam Ortiz", "Recruiter", "Northwind", "Seattle", "b"),
    P("grace", "Grace Liu", "Head of Design", "Northwind", "Seattle", "j"),
    P("leo", "Leo Costa", "iOS Engineer", "Northwind", "Austin", "j"),
    P("felix", "Felix Brandt", "Platform Engineer", "Northwind", "Seattle", "y"),
    P("zara", "Zara Ahmed", "Product Manager", "Northwind", "New York", "y"),

    P("tom", "Tom Okafor", "Engineer", "Fieldnote", "Portland", "b"),
    P("ravi", "Ravi Patel", "Platform Engineer", "Fieldnote", "Portland", "j"),
    P("hannah", "Hannah Cole", "Product Manager", "Fieldnote", "Portland", "j"),
    P("mei", "Mei Tanaka", "Product Designer", "Fieldnote", "Seattle", "y"),

    P("priya", "Priya Nair", "Product Manager", "Harbor", "New York", "b"),
    P("marcus", "Marcus Reed", "Staff Engineer", "Harbor", "New York", "j"),
    P("chloe", "Chloe Martin", "DevOps Engineer", "Harbor", "New York", "j"),
    P("elena", "Elena Brooks", "Product Manager", "Harbor", "Brooklyn", "y"),
    P("sofia", "Sofia Reyes", "Data Analyst", "Harbor", "New York", "y"),

    P("oliver", "Oliver Bennett", "Product Manager", "Ledgerline", "London", "b"),
    P("amelia", "Amelia Grant", "Design Director", "Ledgerline", "London", "j"),
    P("jonas", "Jonas Weber", "Backend Engineer", "Ledgerline", "Berlin", "y"),
    P("nadia", "Nadia Haddad", "Compliance Lead", "Ledgerline", "London", "y"),

    P("lena", "Lena Fischer", "Engineering Manager", "Lumen Labs", "Austin", "b"),
    P("amara", "Amara Obi", "iOS Engineer", "Lumen Labs", "Austin", "j"),
    P("rosa", "Rosa Jimenez", "Industrial Designer", "Lumen Labs", "Austin", "j"),
    P("caleb", "Caleb Price", "Hardware Engineer", "Lumen Labs", "Dallas", "y"),

    P("julia", "Julia Novak", "Product Manager", "Kestrel Robotics", "San Francisco", "b"),
    P("ana", "Ana Lima", "Product Designer", "Kestrel Robotics", "Oakland", "j"),
    P("ethan", "Ethan Wu", "Robotics Engineer", "Kestrel Robotics", "San Francisco", "y"),
    P("victor", "Victor Osei", "Firmware Lead", "Kestrel Robotics", "San Francisco", "y"),

    P("dana", "Dana Whitfield", "Founder", "Brightside Studio", "Seattle", "b"),
    P("noah", "Noah Kim", "Brand Designer", "Brightside Studio", "Seattle", "j"),
    P("tessa", "Tessa Moreau", "Illustrator", "Brightside Studio", "Portland", "j"),
    P("ben", "Ben Carter", "Web Developer", "Brightside Studio", "Seattle", "j"),

    P("isla", "Isla Murphy", "Editor", "Paper Crane", "Brooklyn", "j"),
    P("hugo", "Hugo Laurent", "Art Director", "Paper Crane", "Brooklyn", "j"),
    P("samir", "Samir Khan", "Video Producer", "Paper Crane", "New York", "y"),
    P("ivy", "Ivy Chen", "Audience Lead", "Paper Crane", "New York", "y"),

    P("clara", "Clara Holm", "Service Designer", "Juniper Health", "Boston", "b"),
    P("naomi", "Naomi Fields", "Clinical Product Lead", "Juniper Health", "Boston", "j"),
    P("arjun", "Arjun Mehta", "ML Engineer", "Juniper Health", "Boston", "y"),
    P("peter", "Peter Lund", "Data Scientist", "Juniper Health", "Boston", "y"),

    P("maria", "Maria Santos", "Operations Lead", "Willow Care", "Chicago", "j"),
    P("lucy", "Lucy Park", "Product Designer", "Willow Care", "Chicago", "j"),
    P("theo", "Theo Walsh", "Software Engineer", "Willow Care", "Minneapolis", "y"),

    P("emma", "Emma Rossi", "UX Researcher", "Market Hall", "Chicago", "b"),
    P("jamal", "Jamal Wright", "Merchandising Lead", "Market Hall", "Chicago", "j"),
    P("kofi", "Kofi Mensah", "Software Engineer", "Market Hall", "Minneapolis", "y"),

    P("sara", "Sara Lind", "Brand Lead", "Tidewater Goods", "Los Angeles", "j"),
    P("mateo", "Mateo Cruz", "Growth Marketer", "Tidewater Goods", "Los Angeles", "y")
  ];

  N.people.forEach(function (p) {
    p.industry = N.companies[p.company];
    p.region = N.cities[p.city];
  });
})(window.Avintine = window.Avintine || {});
