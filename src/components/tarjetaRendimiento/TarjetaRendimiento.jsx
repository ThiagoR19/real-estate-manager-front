import { useState } from "react";
import { angleDownIcon, chartColumnIcon, contractGraphicIcon, moneyGraphicIcon, reportGraphicIcon, userIcon } from "../../assets/icons";
import { monthNames } from "../../context/monthNames.js";
import "../../pages/dashboard/Dashboard.css";

const chartSeries = [
  { key: "visitasLanding", colorClass: "dashboard-chart__series--yellow", label: "Visitas a la página" },
  { key: "visitasPropiedades", colorClass: "dashboard-chart__series--red", label: "Visitas a propiedades" },
  { key: "contratosVigentes", colorClass: "dashboard-chart__series--purple", label: "Contratos" },
];

const periods = {
  semana: { option: "Esta semana", title: "Rendimiento de la semana", detail: " de esta semana" },
  mes: { option: "Este mes", title: "Rendimiento del mes", detail: " de este mes" },
  anio: { option: "Este año", title: "Rendimiento del año", detail: " de este año" },
};

const weekDays = ["Dom", "Lun", "Mar", "Mie", "Jue", "Vie", "Sab"];
const months = monthNames.map((name) => name.slice(0, 3));

function porcentaje(actual, anterior) {
  if (anterior == null || anterior == 0) { anterior = 1 }
  let total = Math.round((actual * 100) / anterior)
  let devolver
  let peor = false
  if (total >= 100) {
    total = total - 100
    devolver = `↑ ${total}%`
    peor = true
  }
  else {
    devolver = `↓ ${(100 - total)}%`
  }
  return { devolver, peor }
}


function pointLabel(point, period) {
  if (period === "anio") return months[point.mes - 1];
  const [year, month, day] = point.fecha.split("-").map(Number);
  if (period === "mes") return String(day);
  return `${weekDays[new Date(year, month - 1, day).getDay()]} ${day}`;
}

function tooltipLabel(point, period) {
  if (period === "anio") return monthNames[point.mes - 1];
  const [year, month, day] = point.fecha.split("-").map(Number);
  return `${weekDays[new Date(year, month - 1, day).getDay()]} ${day} de ${monthNames[month - 1].toLowerCase()}`;
}


function pointValue(point, key) {
  const future = point.contratosVigentes === null;
  if (future && key !== "visitasPropiedades") return null;
  return point[key] ?? null;
}


function chartMax(values) {
  const max = Math.max(4, ...values);
  const rough = max / 4;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((factor) => factor * magnitude).find((candidate) => candidate >= rough);
  return step * 4;
}

function chartPath(values, max) {
  const lastIndex = Math.max(values.length - 1, 1);
  const toPoint = (value, index) => [(index / lastIndex) * 100, 100 - (value / max) * 100];
  const clampY = (y) => Math.min(100, Math.max(0, y));
  const segments = [];
  let current = [];
  values.forEach((value, index) => {
    if (value === null) {
      if (current.length) segments.push(current);
      current = [];
    } else current.push(toPoint(value, index));
  });
  if (current.length) segments.push(current);

  return segments.map((points) => {
    if (points.length === 1) return `M ${points[0].join(" ")} l 0 0`;
    return points.reduce((path, point, index) => {
      if (!index) return `M ${point.join(" ")}`;
      const previous = points[index - 1];
      const before = points[index - 2] || previous;
      const after = points[index + 1] || point;
      const first = [previous[0] + (point[0] - before[0]) / 6, clampY(previous[1] + (point[1] - before[1]) / 6)];
      const second = [point[0] - (after[0] - previous[0]) / 6, clampY(point[1] - (after[1] - previous[1]) / 6)];
      return `${path} C ${first.join(" ")} ${second.join(" ")} ${point.join(" ")}`;
    }, "");
  }).join(" ");
}

function GraficoRendimiento({ points, period }) {
  const series = chartSeries.map((item) => ({ ...item, values: points.map((point) => pointValue(point, item.key)) }));
  const max = chartMax(series.flatMap((item) => item.values).filter((value) => value !== null));
  const yTicks = [4, 3, 2, 1, 0].map((index) => (max / 4) * index);
  const labelStep = Math.ceil(points.length / 16);
  const mobileLabelStep = Math.ceil(points.length / 8);
  const lastIndex = Math.max(points.length - 1, 1);
  const [active, setActive] = useState(null);
  const hovered = active !== null && active < points.length ? active : null;

  const handlePointer = (event) => {
    if (!points.length) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    setActive(Math.min(points.length - 1, Math.round(ratio * lastIndex)));
  };

  const hoverLeft = hovered === null ? 0 : (hovered / lastIndex) * 100;
  const tooltipSide = hoverLeft > 70 ? " dashboard-chart__tooltip--left" : hoverLeft < 30 ? " dashboard-chart__tooltip--right" : "";

  return (
    <div className="dashboard-chart" aria-label={`Gráfico de ${periods[period].title.toLowerCase()}`}>
      <div className="dashboard-chart__plot" onPointerMove={handlePointer} onPointerDown={handlePointer} onPointerLeave={() => setActive(null)}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-hidden="true">
          <g className="dashboard-chart__grid">
            {yTicks.map((tick) => <line key={tick} x1="0" x2="100" y1={100 - (tick / max) * 100} y2={100 - (tick / max) * 100} />)}
          </g>
          {series.map((item) => <path key={item.key} className={item.colorClass} d={chartPath(item.values, max)} />)}
        </svg>
        <div className="dashboard-chart__y-labels">
          {yTicks.map((tick) => <span className="dashboard-chart__y-label" key={tick}>{tick}</span>)}
        </div>
        {points.map((point, index) => index % labelStep === 0 && (
          <span
            className={`dashboard-chart__x-label${index % mobileLabelStep ? " dashboard-chart__x-label--extra" : ""}`}
            key={point.fecha ?? point.mes}
            style={{ "--chart-label-x": `${(index / lastIndex) * 100}%` }}
          >
            {pointLabel(point, period)}
          </span>
        ))}
        {hovered !== null && (
          <div className="dashboard-chart__hover" style={{ "--chart-hover-x": `${hoverLeft}%` }}>
            <span className="dashboard-chart__guide" />
            {series.map((item) => item.values[hovered] !== null && (
              <span
                className={`dashboard-chart__dot ${item.colorClass}`}
                key={item.key}
                style={{ "--chart-dot-y": `${Math.min(100, Math.max(0, 100 - (item.values[hovered] / max) * 100))}%` }}
              />
            ))}
            <div className={`dashboard-chart__tooltip${tooltipSide}`} role="status">
              <strong>{tooltipLabel(points[hovered], period)}</strong>
              {series.map((item) => (
                <span key={item.key}><i className={item.colorClass} />{item.label}<b>{item.values[hovered] ?? "—"}</b></span>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="dashboard-chart__legend" aria-hidden="true">
        <span><i className="dashboard-legend-dot dashboard-chart__series--yellow" />Visitas la pagina</span>
        <span><i className="dashboard-legend-dot dashboard-chart__series--red" />Visitas a propiedades</span>
        <span><i className="dashboard-legend-dot dashboard-chart__series--purple" />Contratos</span>
      </div>
    </div>
  );
}

export default function TarjetaRendimiento({ indicadores, grafico = {}, className = "" }) {
  const [period, setPeriod] = useState("semana");

  const indi = [
    porcentaje(indicadores.inquilinosActivos.actual, indicadores.inquilinosActivos.anterior),
    porcentaje(indicadores.reportesVigentes.actual, indicadores.reportesVigentes.anterior),
    porcentaje(indicadores.pagosAprobados.actual, indicadores.pagosAprobados.anterior),
    porcentaje(indicadores.contratosFirmados.actual, indicadores.contratosFirmados.anterior)
  ]

  return (
    <section className={`dashboard-card dashboard-rendimiento-card ${className}`}>
      <div className="dashboard-rendimiento-card__header">
        <div>
          <h2 className="dashboard-card__title"><img className="dashboard-icon" src={chartColumnIcon} alt="" aria-hidden="true" />{periods[period].title}</h2>
          <p>Visitas a la pagina, visitas a propiedades y contratos<span className="dashboard-rendimiento-period">{periods[period].detail}</span></p>
        </div>
        <label className="dashboard-period-select">
          <span className="visually-hidden">Período del gráfico</span>
          <select value={period} onChange={(event) => setPeriod(event.target.value)}>
            {Object.entries(periods).map(([value, { option }]) => <option key={value} value={value}>{option}</option>)}
          </select><img className="dashboard-icon" src={angleDownIcon} alt="" aria-hidden="true" />
        </label>
      </div>

      <GraficoRendimiento points={grafico[period] ?? []} period={period} />

      <div className="dashboard-kpis">

        <div className={`dashboard-kpi dashboard-kpi--green`}>
          <span className="dashboard-kpi__icon"><img className="dashboard-icon" src={userIcon} alt="" aria-hidden="true" /></span>
          <span><small>inquilinos</small><b className={indi[0].peor ? "Dashboard--green" : "Dashboard--red"}>{indicadores.inquilinosActivos.actual} <span className="dashboard-kpi__trend">{indi[0].devolver}</span></b></span>
        </div>

        <div className="dashboard-kpi dashboard-kpi--red">
          <img className="dashboard-icon dashboard-icon--original" src={reportGraphicIcon} alt="" aria-hidden="true" />
          <span><small>Reportes</small><b className={indi[1].peor ? "Dashboard--green" : "Dashboard--red"}>{indicadores.reportesVigentes.actual} <span className="dashboard-kpi__trend">{indi[1].devolver}</span></b></span>
        </div>

        <div className="dashboard-kpi dashboard-kpi--orange">
          <span className="dashboard-kpi__symbol"><img className="dashboard-icon dashboard-icon--original" src={moneyGraphicIcon} alt="" aria-hidden="true" /></span>
          <span><small>Cobros P.</small><b className={indi[2].peor ? "Dashboard--green" : "Dashboard--red"}>{indicadores.pagosAprobados.actual}<span className="dashboard-kpi__trend">{indi[2].devolver}</span></b></span>
        </div>

        <div className="dashboard-kpi dashboard-kpi--purple">
          <img className="dashboard-icon dashboard-icon--original" src={contractGraphicIcon} alt="" aria-hidden="true" />
          <span><small>Contratos</small><b className={indi[3].peor ? "Dashboard--green" : "Dashboard--red"}>{indicadores.contratosFirmados.actual} <span className="dashboard-kpi__trend">{indi[3].devolver}</span></b></span>
        </div>

      </div>
    </section>
  );
}
