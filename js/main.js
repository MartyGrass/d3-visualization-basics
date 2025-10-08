// ========================================================
// D3 Visualization Basics – Final (Fixed Overlay)
// ========================================================

console.log("D3 versiyon:", d3.version);

// Boyutlar
const width = 880;
const height = 900;
const margin = { top: 20, right: 20, bottom: 40, left: 50 };

// SVG
const svg = d3.select("#chart").append("svg")
  .attr("width", width)
  .attr("height", height)
  .attr("viewBox", `0 0 ${width} ${height}`)
  .style("width", "100%")
  .style("height", "auto");

// Arka plan
svg.append("rect")
  .attr("x", 0).attr("y", 0)
  .attr("width", width).attr("height", height)
  .attr("fill", "#fafafa").attr("stroke", "#e5e5e5");

// --------------------------------------------------------
// 1) select/selectAll + data binding (mavi daireler)
// --------------------------------------------------------
const dataset = [10, 30, 50, 70, 90];
svg.selectAll("circle.data-point")
  .data(dataset).enter().append("circle")
  .attr("class", "data-point")
  .attr("cx", (d, i) => 100 + i * 150)
  .attr("cy", 120)
  .attr("r", d => d / 2)
  .attr("fill", "#4e79a7");

svg.selectAll("text.label")
  .data(dataset).enter().append("text")
  .attr("class", "label")
  .attr("x", (d, i) => 100 + i * 150)
  .attr("y", 115)
  .attr("text-anchor", "middle")
  .attr("font-size", 12)
  .text(d => d);

// --------------------------------------------------------
// 2) Bar chart (statik veri + tooltip)
// --------------------------------------------------------
const dataBar = [
  { name: "A", value: 12 },
  { name: "B", value: 28 },
  { name: "C", value: 18 },
  { name: "D", value: 35 },
  { name: "E", value: 22 },
];
const innerW = width - margin.left - margin.right;
const innerH = 240;

const g = svg.append("g")
  .attr("transform", `translate(${margin.left}, ${margin.top + 180})`);

const x = d3.scaleBand().domain(dataBar.map(d => d.name)).range([0, innerW]).padding(0.2);
const y = d3.scaleLinear().domain([0, d3.max(dataBar, d => d.value)]).nice().range([innerH, 0]);

g.append("g").attr("transform", `translate(0, ${innerH})`).call(d3.axisBottom(x));
g.append("g").call(d3.axisLeft(y));

// Tooltip
const tooltip = d3.select("body").append("div")
  .style("position", "absolute").style("pointer-events", "none")
  .style("padding", "6px 8px").style("border", "1px solid #ddd")
  .style("border-radius", "6px").style("background", "white")
  .style("box-shadow", "0 2px 8px rgba(0,0,0,0.08)")
  .style("font", "12px system-ui, -apple-system, Segoe UI, Roboto, sans-serif")
  .style("color", "#111").style("opacity", 0);

// Barlar
g.selectAll("rect.bar").data(dataBar).enter().append("rect")
  .attr("class", "bar")
  .attr("x", d => x(d.name))
  .attr("y", innerH)
  .attr("width", x.bandwidth())
  .attr("height", 0)
  .attr("fill", "#4e79a7")
  .transition().duration(800).delay((d, i) => i * 120)
  .attr("y", d => y(d.value))
  .attr("height", d => innerH - y(d.value));

g.selectAll("rect.bar")
  .on("mouseover", function (event, d) {
    d3.select(this).attr("fill", "#3b6a96");
    tooltip.style("opacity", 1).html(`<strong>${d.name}</strong>: ${d.value}`);
  })
  .on("mousemove", function (event) {
    const o = 14;
    tooltip.style("left", (event.pageX + o) + "px").style("top", (event.pageY + o) + "px");
  })
  .on("mouseout", function () {
    d3.select(this).attr("fill", "#4e79a7");
    tooltip.transition().duration(200).style("opacity", 0);
  });

// --------------------------------------------------------
// 3) CSV'den veri (yeşil bar chart)
// --------------------------------------------------------
d3.csv("./data/sales.csv", d3.autoType).then((data) => {
  const innerH2 = 240;
  const g2 = svg.append("g").attr("transform", `translate(${margin.left}, ${margin.top + 480})`);

  const x2 = d3.scaleBand().domain(data.map(d => d.name)).range([0, innerW]).padding(0.2);
  const y2 = d3.scaleLinear().domain([0, d3.max(data, d => d.value)]).nice().range([innerH2, 0]);

  g2.append("g").attr("transform", `translate(0, ${innerH2})`).call(d3.axisBottom(x2));
  g2.append("g").call(d3.axisLeft(y2));

  g2.selectAll("rect.bar2").data(data).enter().append("rect")
    .attr("class", "bar2")
    .attr("x", d => x2(d.name))
    .attr("width", x2.bandwidth())
    .attr("y", innerH2)
    .attr("height", 0)
    .attr("fill", "#59a14f")
    .transition().duration(800).delay((d, i) => i * 120)
    .attr("y", d => y2(d.value))
    .attr("height", d => innerH2 - y2(d.value));

  g2.selectAll("rect.bar2")
    .on("mouseover", function (event, d) {
      d3.select(this).attr("fill", "#4c8e46");
      tooltip.style("opacity", 1).html(`<strong>${d.name}</strong>: ${d.value}`);
    })
    .on("mousemove", function (event) {
      const o = 14;
      tooltip.style("left", (event.pageX + o) + "px").style("top", (event.pageY + o) + "px");
    })
    .on("mouseout", function () {
      d3.select(this).attr("fill", "#59a14f");
      tooltip.transition().duration(200).style("opacity", 0);
    });
});

// --------------------------------------------------------
// 4) JSON + Line chart (focus line + zoom) — FIXED
//    Tek overlay kullanımı: hem zoom hem focus olayları aynı rect üzerinde
// --------------------------------------------------------
d3.json("./data/revenue.json").then((raw) => {
  const parse = d3.timeParse("%Y-%m-%d");
  const data = raw.map(d => ({ date: parse(d.date), value: +d.value }));

  const innerH3 = 220;
  const g3 = svg.append("g").attr("transform", `translate(${margin.left}, ${margin.top + 740})`);

  // Ölçekler
  const x3 = d3.scaleTime().domain(d3.extent(data, d => d.date)).range([0, innerW]);
  const y3 = d3.scaleLinear().domain([0, d3.max(data, d => d.value)]).nice().range([innerH3, 0]);

  // Eksenler (class ekleyelim ki zoom'da kolay seçelim)
  const xAxis = g3.append("g").attr("class", "x-axis").attr("transform", `translate(0, ${innerH3})`).call(d3.axisBottom(x3).ticks(6).tickFormat(d3.timeFormat("%b")));
  g3.append("g").attr("class", "y-axis").call(d3.axisLeft(y3));

  // Çizgi
  const line = d3.line().x(d => x3(d.date)).y(d => y3(d.value)).curve(d3.curveMonotoneX);
  const path = g3.append("path").datum(data).attr("class", "line-path").attr("fill", "none").attr("stroke", "#e15759").attr("stroke-width", 2).attr("d", line);

  // Çizgi çizim animasyonu
  const totalLength = path.node().getTotalLength();
  path.attr("stroke-dasharray", totalLength + " " + totalLength).attr("stroke-dashoffset", totalLength)
      .transition().duration(1200).attr("stroke-dashoffset", 0);

  // Noktalar
  g3.selectAll("circle.dot").data(data).enter().append("circle")
    .attr("class", "dot")
    .attr("cx", d => x3(d.date))
    .attr("cy", d => y3(d.value))
    .attr("r", 3.5)
    .attr("fill", "#e15759");

  // Focus line grubu
  const bisectDate = d3.bisector(d => d.date).left;
  const focus = g3.append("g").style("display", "none");
  focus.append("line").attr("class", "focus-line").attr("stroke", "#999").attr("stroke-dasharray", "3,3").attr("y1", 0).attr("y2", innerH3);
  const focusCircle = focus.append("circle").attr("r", 4).attr("fill", "#e15759").attr("stroke", "white").attr("stroke-width", 1.5);
  const focusLabel  = focus.append("text").attr("text-anchor", "middle").attr("dy", "-1em").attr("font-size", 12).attr("fill", "#333");

  // Tek overlay: hem zoom/pan hem mousemove focus aynı dikdörtgende
  const overlay = g3.append("rect")
    .attr("class", "overlay")
    .attr("fill", "transparent")
    .attr("width", innerW)
    .attr("height", innerH3)
    .on("mouseover", () => focus.style("display", null))
    .on("mouseout",  () => focus.style("display", "none"))
    .on("mousemove", function (event) {
      // Güncel (zoom'lu) x ölçeğini kullan
      const zx = currentTransform ? currentTransform.rescaleX(x3) : x3;
      const [xPos] = d3.pointer(event, this);
      const x0 = zx.invert(xPos);
      const i = bisectDate(data, x0, 1);
      const d0 = data[i - 1], d1 = data[i];
      const d = !d1 ? d0 : (x0 - d0.date > d1.date - x0 ? d1 : d0);

      focus.attr("transform", `translate(${zx(d.date)},0)`);
      focus.select("line").attr("y2", innerH3);
      focusCircle.attr("cy", y3(d.value));
      focusLabel.attr("x", zx(d.date)).attr("y", y3(d.value) - 8)
        .text(`${d3.timeFormat("%b")(d.date)}: ${d.value}`);
    });

  // Zoom davranışı — overlay üzerinde
  let currentTransform = null;
  const zoomed = (event) => {
    currentTransform = event.transform;
    const zx = event.transform.rescaleX(x3);

    // Eksen, çizgi ve noktaları güncelle
    xAxis.call(d3.axisBottom(zx).ticks(6).tickFormat(d3.timeFormat("%b")));
    g3.select(".line-path").attr("d", d3.line().x(d => zx(d.date)).y(d => y3(d.value)).curve(d3.curveMonotoneX)(data));
    g3.selectAll("circle.dot").attr("cx", d => zx(d.date));
  };

  const zoom = d3.zoom()
    .scaleExtent([1, 8])
    .translateExtent([[0, 0], [innerW, innerH3]])
    .extent([[0, 0], [innerW, innerH3]])
    .on("zoom", zoomed);

  overlay.call(zoom); // tek overlay, iki iş: zoom + focus
});

// --------------------------------------------------------
// Bonus: container genişliğine göre SVG ölçekle
// --------------------------------------------------------
window.addEventListener("resize", () => {
  // viewBox kullandığımız için ekstra iş gerekmez;
  // isteyenler için ölçekte ufak bir örnek:
  const containerWidth = document.querySelector(".chart-frame").clientWidth;
  const scale = containerWidth / width;
  svg.attr("transform", `scale(${scale})`);
});
