document.addEventListener("DOMContentLoaded", async () => {
  const header = document.getElementById("payroll-header");
  const toggleButton = document.getElementById("cost-win-0");

  const TRANSITION_MS = 1000;
  const LOGO_SIZE = 40;

  const filter = { type: "TeamPayroll", league: "MLB", division: "all" };

  // button id => which teams it shows
  const views = {
    "mlb-1": { league: "MLB", division: "all" },
    "al-2": { league: "AL", division: "all" },
    "nl-3": { league: "NL", division: "all" },
    "al-east-4": { league: "AL", division: "East" },
    "al-central-5": { league: "AL", division: "Central" },
    "al-west-6": { league: "AL", division: "West" },
    "nl-east-7": { league: "NL", division: "East" },
    "nl-central-8": { league: "NL", division: "Central" },
    "nl-west-9": { league: "NL", division: "West" },
  };

  const margin = { top: 80, right: 60, bottom: 140, left: 120 };
  const width = 1400 - margin.left - margin.right;
  const height = 700 - margin.top - margin.bottom;

  // viewBox lets the chart scale down to fit smaller screens
  const svg = d3
    .select("#payroll")
    .append("svg")
    .attr("viewBox", "0 0 1400 700")
    .attr("role", "img")
    .attr("aria-labelledby", "payroll-header")
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const x = d3.scaleBand().range([0, width]).padding(1);
  const y = d3.scaleLinear().range([height, 0]);

  const xAxis = svg.append("g").attr("transform", `translate(0,${height})`);
  const yAxis = svg.append("g");
  const lineLayer = svg.append("g");
  const logoLayer = svg.append("g");

  svg
    .append("text")
    .attr("class", "source")
    .attr("x", width - 150)
    .attr("y", height + 120)
    .text("Baseball Prospectus, 2019");

  const hoverValue = svg
    .append("text")
    .attr("class", "hoverValue")
    .attr("text-anchor", "middle")
    .style("font-size", "30px")
    .style("pointer-events", "none");

  let teams;
  try {
    teams = await d3.csv("./data/payroll.csv", (row) => {
      const payroll = Number(row.TeamPayroll.replaceAll(",", ""));
      return {
        name: row.TeamName,
        code: row.Code,
        league: row.League,
        division: row.Division,
        TeamPayroll: payroll,
        WinCost: Math.floor(payroll / Number(row.W)),
      };
    });
  } catch (error) {
    console.error(error);
    header.innerText = "The payroll data could not be loaded.";
    return;
  }

  function setHeader() {
    const place =
      filter.division === "all"
        ? filter.league
        : `${filter.league} ${filter.division}`;
    const measure =
      filter.type === "TeamPayroll" ? "Payroll By Team" : "Cost Per Win";
    header.innerText = `${place}: ${measure} 2019`;
  }

  function update() {
    setHeader();
    hoverValue.text("");

    const value = (team) => team[filter.type];
    const data = teams.filter(
      (team) =>
        (filter.league === "MLB" || team.league === filter.league) &&
        (filter.division === "all" || team.division === filter.division)
    );

    x.domain(data.map((team) => team.name));
    y.domain([0, d3.max(data, value)]);

    xAxis
      .transition()
      .duration(TRANSITION_MS)
      .call(d3.axisBottom(x))
      .selectAll("text")
      .attr("transform", "translate(-10,0)rotate(-40)")
      .style("text-anchor", "end")
      .attr("x", -8);
    yAxis.transition().duration(TRANSITION_MS).call(d3.axisLeft(y));

    lineLayer
      .selectAll("line")
      .data(data, (team) => team.code)
      .join((enter) =>
        enter
          .append("line")
          .attr("opacity", 0.5)
          .attr("x1", (team) => x(team.name))
          .attr("x2", (team) => x(team.name))
          .attr("y1", height)
          .attr("y2", height)
      )
      .transition()
      .duration(TRANSITION_MS)
      .attr("x1", (team) => x(team.name))
      .attr("x2", (team) => x(team.name))
      .attr("y1", height)
      .attr("y2", (team) => y(value(team)));

    logoLayer
      .selectAll("image")
      .data(data, (team) => team.code)
      .join((enter) =>
        enter
          .append("image")
          .attr("href", (team) => `./images/team/${team.code}.png`)
          .attr("width", LOGO_SIZE)
          .attr("height", LOGO_SIZE)
          .attr("x", (team) => x(team.name) - LOGO_SIZE / 2)
          .attr("y", height - LOGO_SIZE / 2)
      )
      .on("mouseover", (event, team) => {
        hoverValue
          .attr("x", x(team.name))
          .attr("y", y(value(team)) - 35)
          .text(`$${d3.format(",")(value(team))}`);
      })
      .on("mouseout", () => hoverValue.text(""))
      .transition()
      .duration(TRANSITION_MS)
      .attr("x", (team) => x(team.name) - LOGO_SIZE / 2)
      .attr("y", (team) => y(value(team)) - LOGO_SIZE / 2);
  }

  toggleButton.addEventListener("click", () => {
    const showingPayroll = filter.type === "TeamPayroll";
    filter.type = showingPayroll ? "WinCost" : "TeamPayroll";
    toggleButton.innerText = showingPayroll ? "Total Payroll" : "Cost Per Win";
    update();
  });

  for (const [id, view] of Object.entries(views)) {
    document.getElementById(id).addEventListener("click", () => {
      Object.assign(filter, view);
      update();
    });
  }

  update();
});
