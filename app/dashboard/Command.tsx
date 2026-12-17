import { useState } from "react";
import type { ProductAnalytics, ProductId } from "@/lib/hq-analytics";
import type { DashboardProduct } from "./AnalyticsDashboard";
import world from "./world.json";

type Row = { product: DashboardProduct; item?: ProductAnalytics };
const percent = new Intl.NumberFormat("en-GB", { style: "percent", maximumFractionDigits: 1 });
const pounds = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const format = (n: number) => n.toLocaleString("en-GB");

function alerts({item, product}: Row) {
  const messages: string[] = [];
  if (item?.status === "delayed") messages.push("Reporting is delayed");
  for (const [key, label] of [["newRegistrations","Registrations"], ["activeUsers","Active users"]] as const) {
    const now = item?.metrics[key];
    const before = item?.previous?.[key];
    if (now != null && before && now <= before * 0.95) {
      messages.push(label + " down " + percent.format(1 - now / before));
    }
  }
  if (item?.metrics.organicGrowthRate != null && item.metrics.organicGrowthRate <= -0.05) {
    messages.push("Organic visits down " + percent.format(-item.metrics.organicGrowthRate));
  }
  return messages.map(message => ({ product, message }));
}

function download(rows: Row[], scope: string) {
  const lines: (string | number)[][] = [["HQ Command Center", scope],
    ["Product", "Data through", "Measure", "Current", "Previous"]];
  for (const row of rows) {
    const { product, item } = row;
    const add = (label: string, value: number | string, previous: number | string = "") =>
      lines.push([product.name, item?.asOf ?? "", label, value, previous]);
    add("Status", item?.status ?? "Unavailable");
    if (!item) continue;
    for (const [key, value] of Object.entries(item.metrics)) {
      if (value != null) add(key, value, item.previous?.[key as keyof typeof item.metrics] ?? "");
    }
    for (const [key, value] of Object.entries(item.insights?.finance ?? {})) add(key, value);
    for (const group of ["countries","trafficSources"] as const) {
      for (const entry of item[group] ?? []) add(group + " share / " + entry.label, entry.share);
    }
    for (const entry of item.insights?.keywords ?? []) {
      add("Rank / " + entry.term, entry.position, entry.previous);
      add("Rank / " + entry.term + " / " + entry.competitor, entry.rank);
    }
    for (const cohort of item.insights?.cohorts ?? []) {
      add("Cohort / " + cohort.label, cohort.users);
      cohort.retained.forEach((n,i) => {
        if (n != null) add("Retained / " + cohort.label + " / P" + (i+1), n);
      });
    }
    for (const key of ["startedSignup","activated"] as const) {
      const n = item.insights?.[key];
      if (n != null) add(key, n);
    }
    for (const alert of alerts(row)) add("Alert", alert.message);
  }
  const csv = lines.map(line => line.map(value => {
    const text = String(value).replaceAll('"','""');
    const guard = typeof value === "string" && /^\s*[=+@-]/.test(text) ? "'" : "";
    return '"' + guard + text + '"';
  }).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\ufeff",csv], {type:"text/csv;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "HQ-" + scope.replaceAll(" ", "-") + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function CommandBar({rows, scope, select}: {
  rows: Row[]; scope: string; select: (id: ProductId) => void;
}) {
  const warnings = rows.flatMap(alerts);
  const available = rows.flatMap(row => row.item ? [row.item] : []);
  function total(read: (item: ProductAnalytics) => number | null | undefined, money = false) {
    const values = available.map(read);
    if (!values.length || !values.every(value => typeof value === "number")) return "—";
    const sum = values.reduce((a, b) => a + b, 0);
    return money ? pounds.format(sum / 100) : format(sum);
  }
  return <>
    <dl className="executive">
      <div><dt>Sessions</dt><dd>{total(item => item.metrics.sessions)}</dd></div>
      <div><dt>New accounts</dt><dd>{total(item => item.metrics.newRegistrations)}</dd></div>
      <div><dt>Revenue</dt><dd>{total(item => item.insights?.finance?.revenuePence, true)}</dd></div>
      <div><dt>Active subscriptions</dt><dd>{total(item => item.insights?.finance?.subscribers)}</dd></div>
    </dl>
    {available.length < rows.length && <p>Reporting coverage · {available.length} of {rows.length} products</p>}
    <div className="commandBar">
    <details>
      <summary>Alerts ({warnings.length})</summary>
      <p>Updates with each refresh. Flags delayed sources and declines of 5% or more in registrations, active users or organic traffic where comparisons exist.</p>
      {warnings.map(({product,message}) => <button key={product.id + message}
        onClick={() => select(product.id)}>{product.name} · {message} →</button>)}
    </details>
    <button disabled={!rows.some(row => row.item)} onClick={() => download(rows,scope)}>Download report ↓</button>
    </div>
  </>;
}

function Markets({ item }: { item: ProductAnalytics }) {
  const [chosen, choose] = useState("");
  const countries = item.countries ?? [];
  const current = countries.find(country => country.label === chosen) ?? countries[0];
  if (!current) return <p>{item.countries ? "No sessions recorded." : "Geography unavailable."}</p>;
  return <div className="markets">
    <svg viewBox="0 0 1080 440" role="img" aria-label="World map of session share by country">
      {Object.entries(world).map(([name,path]) => {
        const match = countries.find(country => country.label === name);
        return <path key={name} d={path} fillRule="evenodd" stroke="white" strokeWidth="0.7"
          fill={name === current.label ? "#a75616" : match ? "#187665" : "#d7e3dc"}
          style={{cursor:match ? "pointer" : "default"}}
          onClick={() => match && choose(name)}>
          <title>{name}{match && " · " + percent.format(match.share)}</title>
        </path>;
      })}
    </svg>
    <div>
      <h3>{current.label}</h3>
      <p aria-live="polite">{percent.format(current.share)} of sessions</p>
      {countries.map(country => <button key={country.label} aria-pressed={country === current}
        onClick={() => choose(country.label)}>{country.label}<b>{percent.format(country.share)}</b></button>)}
    </div>
  </div>;
}

function Funnel({item}: {item: ProductAnalytics}) {
  const steps = [
    ["Visitors", item.metrics.uniqueVisitors], ["Started sign-up", item.insights?.startedSignup],
    ["Registered", item.metrics.newRegistrations], ["First product action", item.insights?.activated],
  ] as const;
  const total = item.metrics.uniqueVisitors;
  return <div className="funnel">
    <p>Bar width shows the share of visitors reaching each step. Losses compare adjacent steps.</p>
    {steps.map(([label,value],i) => {
      const before = steps[i-1]?.[1];
      return <div key={label}>
        <b>{label}</b><strong>{value == null ? "—" : format(value)}</strong>
        <span>{before && value != null && before >= value ? percent.format(1-value/before) + " lost" : ""}</span>
        {total && value != null && total >= value ? <progress value={value} max={total} aria-label={label} /> : null}
      </div>;
    })}
  </div>;
}

function Loyalty({item}: {item: ProductAnalytics}) {
  const cohorts = item.insights?.cohorts;
  if (!cohorts?.length) return <p>Returning cohorts unavailable.</p>;
  return <>
    <p>Each row groups people by registration period. P1–P4 show the share active in each following period. A dash means the period has yet to report.</p>
    <div className="tableWrap" tabIndex={0}>
      <table><thead><tr><th>Signed up</th><th>Users</th><th>P1</th><th>P2</th><th>P3</th><th>P4</th></tr></thead>
        <tbody>{cohorts.map(row => <tr key={row.label}><th>{row.label}</th><td>{format(row.users)}</td>
          {row.retained.map((n,i) => <td key={i} style={{backgroundColor:"rgba(29,161,115," + ((n ?? 0)/row.users * 0.55) + ")"}}>
            {n == null ? "—" : percent.format(n/row.users)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </>;
}

function Search({item}: {item: ProductAnalytics}) {
  const [behind, setBehind] = useState(false);
  const terms = item.insights?.keywords;
  if (!terms?.length) return <p>Keyword rankings unavailable for this selection.</p>;
  const visible = terms.filter(term => !behind || term.position > term.rank);
  return <>
    <p>Lower positions are better. A positive change means the product moved up in search results.</p>
    <label><input type="checkbox" checked={behind} onChange={e=>setBehind(e.target.checked)} /> Only show keywords where a competitor ranks higher</label>
    <div className="tableWrap" tabIndex={0}><table>
      <thead><tr><th>Keyword</th><th>Rank</th><th>Previous</th><th>Change</th><th>Competitor</th><th>Their rank</th></tr></thead>
      <tbody>{visible.map(term => <tr key={term.term}>
        <th>{term.term}</th><td>{term.position}</td><td>{term.previous}</td>
        <td>{term.previous > term.position ? "+" : ""}{term.previous-term.position}</td>
        <td>{term.competitor}</td><td>{term.rank}</td></tr>)}</tbody>
    </table></div>
    {!visible.length && <p>No matching keywords.</p>}
  </>;
}

function Revenue({item}: {item: ProductAnalytics}) {
  const finance = item.insights?.finance;
  if (!finance) return <p>Subscription and revenue data unavailable.</p>;
  const measures = [
    ["Revenue", pounds.format(finance.revenuePence/100)],
    ["Monthly recurring revenue", pounds.format(finance.mrrPence/100)],
    ["Active subscriptions", format(finance.subscribers)],
    ["New subscriptions", format(finance.added)],
    ["Cancellations", format(finance.cancelled)],
    ["Net additions", format(finance.added - finance.cancelled)],
  ];
  return <>
    <p>Revenue and subscription movements cover the selected period. Active subscriptions and recurring revenue reflect the end of that period.</p>
    <dl className="finance">{measures.map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
  </>;
}

const views = { "Markets": Markets, "Sign-up funnel": Funnel, "SEO rankings": Search, "Retention cohorts": Loyalty, "Revenue": Revenue };

export function Explorer({rows}: {rows: Row[]}) {
  const [view, setView] = useState<keyof typeof views>("Markets");
  const [id, setId] = useState("");
  const selected = rows.find(row => row.product.id === id) ?? rows.find(row => row.item) ?? rows[0];
  const Panel = views[view];
  return <section className="panel explorer">
    <div className="chartTitle">
      <h3>Product insights</h3>
      {rows.length > 1 && <select aria-label="Insights product" value={selected.product.id} onChange={e => setId(e.target.value)}>
        {rows.map(({product}) => <option key={product.id} value={product.id}>{product.name}</option>)}
      </select>}
    </div>
    <nav aria-label="Insight views">{(Object.keys(views) as (keyof typeof views)[]).map(name =>
      <button key={name} aria-pressed={name===view} onClick={() => setView(name)}>{name}</button>)}</nav>
    {selected.item ? <Panel key={selected.product.id} item={selected.item} /> : <p>Data unavailable for this selection.</p>}
  </section>;
}
