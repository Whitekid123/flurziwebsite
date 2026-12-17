import { useState } from "react";
import { trendKeys, type AnalyticsPeriod, type ProductAnalytics, type TrendKey } from "@/lib/hq-analytics";
import type { DashboardProduct } from "./AnalyticsDashboard";

type Row = { product: DashboardProduct; item?: ProductAnalytics };
const labels = { sessions: "Sessions", newRegistrations: "New registrations", organicVisits: "Organic visits" };
const numbers = new Intl.NumberFormat("en-GB");
const compact = new Intl.NumberFormat("en-GB", { notation: "compact", maximumFractionDigits: 1 });

function observations(rows: Row[]) {
  return rows.flatMap(({ product, item }) => {
    const now = item?.metrics.newRegistrations;
    const before = item?.previous?.newRegistrations;
    if (now == null || before == null) return [];
    return [{ product, delta: now - before, before, now }];
  }).sort((a,b) => Math.abs(b.delta) - Math.abs(a.delta));
}

export default function Performance({ rows, period, select }: {
  rows: Row[];
  period: AnalyticsPeriod;
  select: (id: DashboardProduct["id"]) => void;
}) {
  const [metric, setMetric] = useState<TrendKey>("sessions");
  const count = { day: 24, week: 7, month: 30 }[period];
  const [point, setPoint] = useState(count - 1);
  const lines = rows.flatMap(({product, item}) => {
    const values = item?.trends?.[metric];
    return values?.length === count ? [{ product, values }] : [];
  });
  const peak = Math.max(1, ...lines.flatMap(line => line.values));
  const step = Math.max(1, 10 ** Math.floor(Math.log10(peak / 4)) / 4);
  const max = Math.ceil(peak / (4 * step)) * 4 * step;
  const unit = period === "day" ? "Hour" : "Day";
  const changes = observations(rows);
  return <div className="performance">
    <section className="panel trend">
      <div className="chartTitle">
        <h3>Activity over time</h3>
        <select aria-label="Trend metric" value={metric} onChange={event => setMetric(event.target.value as TrendKey)}>
          {trendKeys.map(key => <option key={key} value={key}>{labels[key]}</option>)}
        </select>
      </div>
      {!lines.length ? <p>No time series available for this selection.</p> : <>
        <div className="plot">
          {[0,1,2,3,4].map(i => <div className="guide" key={i} style={{top:i*25+"%"}}>
            <span>{compact.format(max * (4-i)/4)}</span>
          </div>)}
          <svg viewBox="0 0 600 180" preserveAspectRatio="none" aria-hidden="true">
            {lines.map(({product,values}) => <polyline key={product.id} data-product={product.id}
              points={values.map((v,i) => [600*i/(count-1),180*(1-v/max)].join(",")).join(" ")}
              fill="none" stroke="var(--bar)" strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />)}
          </svg>
          <div className="indicator" style={{left:100*point/(count-1)+"%"}} />
          {lines.map(({product,values}) => <i key={product.id} data-product={product.id}
            style={{left:100*point/(count-1)+"%",top:100*(1-values[point]/max)+"%"}} />)}
          <input type="range" min={0} max={count-1} value={point} aria-label={unit+" in reporting period"}
            aria-valuetext={unit+" "+(point+1)} onChange={event => setPoint(event.target.valueAsNumber)}
            onPointerMove={event => {
              const box = event.currentTarget.getBoundingClientRect();
              const index = Math.round((event.clientX-box.left)/box.width*(count-1));
              setPoint(Math.max(0, Math.min(count-1,index)));
            }} />
        </div>
        <div className="axis"><span>{unit} 1</span><span>{unit} {Math.ceil(count/2)}</span><span>{unit} {count}</span></div>
        <div className="key" aria-live="polite">
          <b>{unit} {point+1}</b>
          {lines.map(({product,values}) => <span key={product.id} data-product={product.id}>
            {product.name} <b>{numbers.format(values[point])}</b></span>)}
        </div>
        {lines.length < rows.length && <p>Only products with complete intervals are plotted.</p>}
      </>}
    </section>
    {rows.length > 1 && <section className="panel movement">
      <h3>Registration changes</h3>
      <p>Largest shifts first · previous → current</p>
      {!changes.length && <p>Waiting for a comparable period.</p>}
      {changes.map(({product,delta,before,now}) => <button key={product.id} onClick={() => select(product.id)}>
        <b>{product.name} →</b>
        <em data-loss={delta<0}>{delta>0 ? "+" : ""}{numbers.format(delta)}</em>
        <span>{numbers.format(before)} → {numbers.format(now)}</span>
      </button>)}
    </section>}
  </div>;
}
