const URL_DATA =
  "https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/GDP-data.json";

// Dimensions du graphique
const width = 900;
const height = 460;
const margin = { top: 20, right: 30, bottom: 50, left: 80 };
const innerW = width - margin.left - margin.right;
const innerH = height - margin.top - margin.bottom;

const svg = d3
  .select("#chart")
  .append("svg")
  .attr("width", width)
  .attr("height", height);

const g = svg
  .append("g")
  .attr("transform", `translate(${margin.left},${margin.top})`);

const tooltip = d3.select("#tooltip");

// "1947-01-01" -> "1947 T1"
function trimestre(dateStr) {
  const annee = dateStr.slice(0, 4);
  const mois = Number(dateStr.slice(5, 7));
  return `${annee} T${Math.floor((mois - 1) / 3) + 1}`;
}

fetch(URL_DATA)
  .then((res) => res.json())
  .then((json) => {
    const data = json.data; // [["1947-01-01", 243.1], ...]
    const dates = data.map((d) => new Date(d[0]));

    // Échelle X : le temps
    const xMax = new Date(d3.max(dates));
    xMax.setMonth(xMax.getMonth() + 3); // pour que la dernière barre tienne
    const x = d3.scaleTime().domain([d3.min(dates), xMax]).range([0, innerW]);

    // Échelle Y : le PIB
    const y = d3
      .scaleLinear()
      .domain([0, d3.max(data, (d) => d[1])])
      .range([innerH, 0]);

    const barW = innerW / data.length;

    // Axes (générés par d3.axis -> classes "tick" automatiques)
    g.append("g")
      .attr("id", "x-axis")
      .attr("transform", `translate(0,${innerH})`)
      .call(d3.axisBottom(x));

    g.append("g").attr("id", "y-axis").call(d3.axisLeft(y));

    // Titre de l'axe Y
    g.append("text")
      .attr("class", "axis-label")
      .attr("transform", "rotate(-90)")
      .attr("x", -innerH / 2)
      .attr("y", -60)
      .attr("text-anchor", "middle")
      .text("PIB (milliards de $)");

    // Les barres
    g.selectAll(".bar")
      .data(data)
      .enter()
      .append("rect")
      .attr("class", "bar")
      .attr("data-date", (d) => d[0])
      .attr("data-gdp", (d) => d[1])
      .attr("x", (d, i) => x(dates[i]))
      .attr("y", (d) => y(d[1]))
      .attr("width", barW)
      .attr("height", (d) => innerH - y(d[1]))
      .on("mouseover", (event, d) => {
        tooltip
          .style("opacity", 0.95)
          .attr("data-date", d[0])
          .html(
            `<strong>${trimestre(d[0])}</strong><br>${d[1].toLocaleString("fr-FR")} Md$`
          )
          .style("left", event.pageX + 15 + "px")
          .style("top", event.pageY - 40 + "px");
      })
      .on("mousemove", (event) => {
        tooltip
          .style("left", event.pageX + 15 + "px")
          .style("top", event.pageY - 40 + "px");
      })
      .on("mouseout", () => tooltip.style("opacity", 0));
  });
