import React from 'react';
import { formatCurrency } from '../utils';

const PALETTE = ['#A8324A', '#1F2A56', '#86263A', '#5A6180', '#3B4A8C', '#C45B70', '#2E3D75', '#8C98C9'];

/**
 * Donut chart built from plain SVG circles (no chart library required).
 * Used on the Dashboard to show revenue share by category.
 */
export const DonutChart = ({ data, size = 190, thickness = 26 }) => {
  const total = data.reduce((sum, d) => sum + d.revenue, 0);
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  // Tracks which slice/legend row is active so we can show its price - set on
  // hover (desktop) and on tap (touchscreens, where :hover / <title> tooltips
  // don't fire), and cleared when the finger/mouse leaves.
  const [activeIndex, setActiveIndex] = React.useState(null);
  const active = activeIndex != null ? data[activeIndex] : null;

  return (
    <div className="donut-wrap">
      <div className="donut-svg-holder">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <g transform={`translate(${size / 2}, ${size / 2}) rotate(-90)`}>
            {total <= 0 ? (
              <circle r={radius} fill="none" stroke="#f2ece3" strokeWidth={thickness} />
            ) : (
              data.map((d, i) => {
                const fraction = d.revenue / total;
                const dash = Math.max(fraction * circumference, 0);
                const offset = -cumulative;
                cumulative += dash;
                const isActive = activeIndex === i;
                return (
                  <circle
                    key={d.category}
                    r={radius}
                    fill="none"
                    stroke={PALETTE[i % PALETTE.length]}
                    strokeWidth={isActive ? thickness + 5 : thickness}
                    strokeDasharray={`${dash} ${circumference - dash}`}
                    strokeDashoffset={offset}
                    opacity={activeIndex == null || isActive ? 1 : 0.45}
                    style={{ cursor: 'pointer', transition: 'stroke-width .15s ease, opacity .15s ease' }}
                    onMouseEnter={() => setActiveIndex(i)}
                    onMouseLeave={() => setActiveIndex(null)}
                    onTouchStart={() => setActiveIndex(activeIndex === i ? null : i)}
                    onClick={() => setActiveIndex(activeIndex === i ? null : i)}
                  >
                    <title>{`${d.category}: ${formatCurrency(d.revenue)}`}</title>
                  </circle>
                );
              })
            )}
          </g>
          <text x="50%" y="47%" textAnchor="middle" className="donut-center-value">
            {active ? formatCurrency(active.revenue) : formatCurrency(total)}
          </text>
          <text x="50%" y="60%" textAnchor="middle" className="donut-center-label">
            {active ? active.category : 'Total sales'}
          </text>
        </svg>
      </div>
      <ul className="donut-legend">
        {data.map((d, i) => (
          <li
            key={d.category}
            className={activeIndex === i ? 'donut-legend-active' : ''}
            onMouseEnter={() => setActiveIndex(i)}
            onMouseLeave={() => setActiveIndex(null)}
            onTouchStart={() => setActiveIndex(activeIndex === i ? null : i)}
            onClick={() => setActiveIndex(activeIndex === i ? null : i)}
          >
            <span className="donut-dot" style={{ background: PALETTE[i % PALETTE.length] }} />
            <span className="donut-legend-name">{d.category}</span>
            <span className="donut-legend-value">
              {activeIndex === i
                ? formatCurrency(d.revenue)
                : (total > 0 ? `${Math.round((d.revenue / total) * 100)}%` : '0%')}
            </span>
          </li>
        ))}
        {!data.length && <li className="donut-empty">No sales recorded yet.</li>}
      </ul>
    </div>
  );
};

/**
 * Classic filled pie chart (no centre hole, unlike DonutChart) — used on the
 * Dashboard to show order-status distribution (Delivered / Pending /
 * Cancelled / Processing) as simple wedges with a side legend.
 */
export const PieChart = ({ data, size = 190 }) => {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const radius = size / 2 - 4;
  const cx = size / 2;
  const cy = size / 2;
  let cumulativeAngle = -90;

  const [activeIndex, setActiveIndex] = React.useState(null);
  const active = activeIndex != null ? data[activeIndex] : null;

  const polar = (angleDeg, r) => {
    const rad = (angleDeg * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  return (
    <div className="pie-wrap">
      <div className="pie-svg-holder">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {total <= 0 ? (
            <circle cx={cx} cy={cy} r={radius} fill="#f2ece3" />
          ) : (
            data.map((d, i) => {
              const fraction = d.value / total;
              const sweep = fraction * 360;
              const startAngle = cumulativeAngle;
              const endAngle = cumulativeAngle + sweep;
              cumulativeAngle = endAngle;
              const isFull = fraction >= 0.999;
              const start = polar(startAngle, radius);
              const end = polar(endAngle, radius);
              const largeArc = sweep > 180 ? 1 : 0;
              const isActive = activeIndex === i;
              const pushR = isActive ? 6 : 0;
              const midAngle = (startAngle + endAngle) / 2;
              const push = polar(midAngle, pushR);
              const path = isFull
                ? `M ${cx - radius} ${cy} A ${radius} ${radius} 0 1 1 ${cx + radius} ${cy} A ${radius} ${radius} 0 1 1 ${cx - radius} ${cy} Z`
                : `M ${cx} ${cy} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
              return (
                <path
                  key={d.label}
                  d={path}
                  fill={d.color || PALETTE[i % PALETTE.length]}
                  stroke="#fff"
                  strokeWidth="2"
                  opacity={activeIndex == null || isActive ? 1 : 0.5}
                  transform={`translate(${push.x - cx}, ${push.y - cy})`}
                  style={{ cursor: 'pointer', transition: 'opacity .15s ease, transform .15s ease' }}
                  onMouseEnter={() => setActiveIndex(i)}
                  onMouseLeave={() => setActiveIndex(null)}
                  onTouchStart={() => setActiveIndex(activeIndex === i ? null : i)}
                  onClick={() => setActiveIndex(activeIndex === i ? null : i)}
                >
                  <title>{`${d.label}: ${d.value} (${total ? Math.round((d.value / total) * 100) : 0}%)`}</title>
                </path>
              );
            })
          )}
        </svg>
      </div>
      <ul className="donut-legend">
        {data.map((d, i) => (
          <li
            key={d.label}
            className={activeIndex === i ? 'donut-legend-active' : ''}
            onMouseEnter={() => setActiveIndex(i)}
            onMouseLeave={() => setActiveIndex(null)}
            onTouchStart={() => setActiveIndex(activeIndex === i ? null : i)}
            onClick={() => setActiveIndex(activeIndex === i ? null : i)}
          >
            <span className="donut-dot" style={{ background: d.color || PALETTE[i % PALETTE.length] }} />
            <span className="donut-legend-name">{d.label}</span>
            <span className="donut-legend-value">
              {active === d ? d.value : (total > 0 ? `${Math.round((d.value / total) * 100)}%` : '0%')}
            </span>
          </li>
        ))}
        {(!data.length || total <= 0) && <li className="donut-empty">No orders recorded yet.</li>}
      </ul>
    </div>
  );
};

/**
 * Month-by-month revenue chart styled like a stock ticker: each bar is green
 * when revenue rose vs the previous month and red when it fell, with a
 * trend line drawn across the bar tops and a %-change badge per month.
 */
export const StockTrendChart = ({ data }) => {
  if (!data.length) return <div className="empty-table">No revenue history yet.</div>;

  const max = Math.max(100, ...data.map((d) => d.revenue));
  const width = 640;
  const height = 210;
  const padLeft = 52;
  const padRight = 22;
  const padTop = 18;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const stepX = data.length > 1 ? plotW / (data.length - 1) : 0;

  const points = data.map((d, i) => ({
    x: padLeft + stepX * i,
    y: padTop + plotH - (d.revenue / max) * plotH,
    ...d,
  }));

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = points.length
    ? `${linePath} L ${points[points.length - 1].x} ${padTop + plotH} L ${points[0].x} ${padTop + plotH} Z`
    : '';
  const yTicks = [0, 0.5, 1];

  return (
    <div className="stock-chart-wrap">
      <svg width="100%" height="220" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id="monthlyAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#A8324A" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#A8324A" stopOpacity="0.04" />
          </linearGradient>
        </defs>
        {yTicks.map((t, i) => {
          const y = padTop + plotH - t * plotH;
          const val = Math.round(max * t);
          return (
            <g key={`yt${i}`}>
              <line x1={padLeft} x2={width - padRight} y1={y} y2={y} stroke="var(--a-border)" strokeWidth="1" />
              <text x={padLeft - 8} y={y + 4} textAnchor="end" fontSize="10" fill="var(--a-text-soft)">
                {val >= 1000 ? `₹${(val / 1000).toFixed(1)}k` : `₹${val}`}
              </text>
            </g>
          );
        })}
        {points.length > 1 && <path d={areaPath} fill="url(#monthlyAreaGrad)" />}
        {points.length > 1 && <path d={linePath} fill="none" stroke="#A8324A" strokeWidth="2.8" strokeLinejoin="round" />}
        {points.map((p, i) => (
          <g key={p.month || i}>
            <circle cx={p.x} cy={p.y} r="4" fill="#A8324A" stroke="#fff" strokeWidth="1.5" />
            <text x={p.x} y={height - 8} textAnchor="middle" fontSize="10" fill="var(--a-text-soft)">{p.label}</text>
          </g>
        ))}
      </svg>
    </div>
  );
};

/**
 * Semi-circle "Target" gauge — shows a single percentage (e.g. order
 * completion rate) as a gilded arc, with the number floating inside the
 * open half and a breakdown row underneath.
 */
export const GaugeChart = ({ percent, size = 220, thickness = 20 }) => {
  const pct = Math.max(0, Math.min(100, percent));
  const r = (size - thickness) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const pathD = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  const gradientId = 'gaugeGoldGrad';

  return (
    <div className="gauge-wrap">
      <svg width={size} height={size / 2 + thickness} viewBox={`0 0 ${size} ${size / 2 + thickness}`}>
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#A8324A" />
            <stop offset="100%" stopColor="#1F2A56" />
          </linearGradient>
        </defs>
        <path d={pathD} fill="none" stroke="var(--a-border)" strokeWidth={thickness} strokeLinecap="round" pathLength="100" />
        <path
          d={pathD}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={thickness}
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - pct}
          style={{ transition: 'stroke-dashoffset .6s ease' }}
        />
      </svg>
      <div className="gauge-value">
        <strong>{pct.toFixed(2)}%</strong>
      </div>
    </div>
  );
};

/**
 * "Statistic" panel — multi-line chart plotting revenue and order-count
 * trends together (each normalised to its own scale, 0-100%, so both are
 * legible on one axis), with a hover tooltip showing the real values.
 */
export const MultiLineChart = ({ data }) => {
  const [hoverIdx, setHoverIdx] = React.useState(null);
  const width = 680;
  const height = 220;
  const padLeft = 52;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 32;

  if (!data.length) return <div className="empty-table">Not enough data yet.</div>;

  const maxRevenue = Math.max(100, ...data.map((d) => d.revenue));
  const maxOrders = Math.max(1, ...data.map((d) => d.orders));
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const stepX = data.length > 1 ? plotW / (data.length - 1) : 0;
  const plotY = (val, max) => padTop + plotH - (val / max) * plotH;

  const revenuePts = data.map((d, i) => ({ x: padLeft + stepX * i, y: plotY(d.revenue, maxRevenue) }));
  const ordersPts = data.map((d, i) => ({ x: padLeft + stepX * i, y: plotY(d.orders, maxOrders) }));
  const linePath = (pts) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = revenuePts.length > 1
    ? `${linePath(revenuePts)} L ${revenuePts[revenuePts.length - 1].x} ${padTop + plotH} L ${revenuePts[0].x} ${padTop + plotH} Z`
    : '';

  const active = hoverIdx != null ? data[hoverIdx] : null;
  const activeX = hoverIdx != null ? revenuePts[hoverIdx].x : 0;

  return (
    <div className="statistic-chart-wrap">
      <svg
        width="100%"
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        style={{ overflow: 'visible' }}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="statAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#A8324A" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#A8324A" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {[0, 0.33, 0.66, 1].map((t, i) => {
          const y = padTop + plotH - t * plotH;
          const val = Math.round(maxRevenue * t);
          return (
            <g key={i}>
              <line x1={padLeft} x2={width - padRight} y1={y} y2={y} stroke="var(--a-border)" strokeWidth="1" />
              <text x={padLeft - 8} y={y + 4} textAnchor="end" fontSize="10" fill="var(--a-text-soft)">
                {val >= 1000 ? `₹${(val / 1000).toFixed(1)}k` : `₹${val}`}
              </text>
            </g>
          );
        })}
        {revenuePts.length > 1 && <path d={areaPath} fill="url(#statAreaGrad)" />}
        <path d={linePath(revenuePts)} fill="none" stroke="#A8324A" strokeWidth="2.8" strokeLinejoin="round" />
        <path d={linePath(ordersPts)} fill="none" stroke="#1F2A56" strokeWidth="2.4" strokeLinejoin="round" />
        {hoverIdx != null && (
          <line x1={activeX} x2={activeX} y1={padTop} y2={padTop + plotH} stroke="var(--a-border)" strokeDasharray="3 3" />
        )}
        {revenuePts.map((p, i) => (
          <circle key={`r${i}`} cx={p.x} cy={p.y} r={hoverIdx === i ? 5.5 : 4} fill="#A8324A" stroke="#fff" strokeWidth="1.5" />
        ))}
        {ordersPts.map((p, i) => (
          <circle key={`o${i}`} cx={p.x} cy={p.y} r={hoverIdx === i ? 5 : 3.5} fill="#1F2A56" stroke="#fff" strokeWidth="1.5" />
        ))}
        {data.map((d, i) => (
          <rect
            key={`hit${i}`}
            x={padLeft + stepX * i - stepX / 2}
            y={0}
            width={stepX || width}
            height={height}
            fill="transparent"
            onMouseEnter={() => setHoverIdx(i)}
          />
        ))}
        {data.map((d, i) => (
          <text key={`l${i}`} x={padLeft + stepX * i} y={height - 6} textAnchor="middle" fontSize="10" fill="var(--a-text-soft)">
            {d.label}
          </text>
        ))}
      </svg>
      {active && (
        <div className="statistic-tooltip" style={{ left: `${(activeX / width) * 100}%` }}>
          <strong>{active.label}</strong>
          <span><i style={{ background: '#A8324A' }} />Revenue: {formatCurrency(active.revenue)}</span>
          <span><i style={{ background: '#1F2A56' }} />Orders: {active.orders}</span>
        </div>
      )}
      <div className="statistic-legend">
        <span><i style={{ background: '#A8324A' }} />Revenue</span>
        <span><i style={{ background: '#1F2A56' }} />Orders</span>
      </div>
    </div>
  );
};

/**
 * Clean horizontal bar chart matching the Apparel Retail Sales Dashboard.
 */
export const HorizontalBarChart = ({ data, valueFormatter = (v) => v }) => {
  if (!data || !data.length) return <div className="empty-table">No data recorded yet.</div>;
  const max = Math.max(1, ...data.map((d) => Number(d.value || 0)));

  return (
    <div className="hbar-list">
      {data.map((d, i) => {
        const val = Number(d.value || 0);
        const pct = Math.max(4, Math.round((val / max) * 100));
        return (
          <div className="hbar-row" key={`${d.label}-${i}`}>
            <span className="hbar-label" title={d.label}>{d.label}</span>
            <div className="hbar-track">
              <div className="hbar-fill" style={{ width: `${pct}%` }} />
            </div>
            <span className="hbar-value">{valueFormatter(val)}</span>
          </div>
        );
      })}
    </div>
  );
};
