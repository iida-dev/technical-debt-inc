<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>個人開発お小遣いシミュレーター | iida-dev</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <style>
    :root {
      --bg: #0f172a;
      --card: #1e293b;
      --card-border: #334155;
      --text: #f8fafc;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --accent-2: #34d399;
      --warn: #fbbf24;
    }

    * {
      box-sizing: border-box;
      -webkit-tap-highlight-color: transparent;
    }

    body {
      margin: 0;
      padding: 16px;
      font-family: -apple-system, BlinkMacSystemFont, "Hiragino Sans", "Noto Sans JP", sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
    }

    .container {
      max-width: 680px;
      margin: 0 auto;
    }

    header {
      margin-bottom: 18px;
    }

    h1 {
      font-size: 1.25rem;
      margin: 0 0 6px;
      letter-spacing: 0.02em;
    }

    .subtitle {
      font-size: 0.85rem;
      color: var(--muted);
      margin: 0;
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
      margin-bottom: 16px;
    }

    .kpi-card {
      background: var(--card);
      border: 1px solid var(--card-border);
      border-radius: 12px;
      padding: 12px;
    }

    .kpi-label {
      font-size: 0.75rem;
      color: var(--muted);
      margin-bottom: 4px;
    }

    .kpi-value {
      font-size: 1.2rem;
      font-weight: 700;
      color: var(--accent-2);
    }

    .kpi-value.accent {
      color: var(--accent);
    }

    .kpi-value.warn {
      color: var(--warn);
    }

    .panel {
      background: var(--card);
      border: 1px solid var(--card-border);
      border-radius: 14px;
      padding: 16px;
      margin-bottom: 16px;
    }

    .control {
      margin-bottom: 16px;
    }

    .control:last-child {
      margin-bottom: 0;
    }

    .control-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      font-size: 0.9rem;
    }

    .control-title {
      font-weight: 600;
    }

    .control-val {
      font-weight: 700;
      color: var(--accent);
      font-variant-numeric: tabular-nums;
    }

    input[type="range"] {
      width: 100%;
      height: 28px;
      cursor: pointer;
      accent-color: var(--accent);
    }

    .sub-note {
      font-size: 0.78rem;
      color: var(--muted);
      margin-top: 10px;
    }

    .chart-wrap {
      position: relative;
      height: 260px;
      width: 100%;
    }

    footer {
      text-align: center;
      font-size: 0.75rem;
      color: var(--muted);
      margin-top: 20px;
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>個人開発お小遣いシミュレーター</h1>
      <p class="subtitle">※毎月ユーザー数が1人ずつ増える前提で、12ヶ月間の累計手残り（維持費月500円控除後）を試算します</p>
    </header>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">現在の月間売上</div>
        <div class="kpi-value accent" id="monthlySales">¥2,500</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">現在の月間手残り</div>
        <div class="kpi-value" id="monthlyNet">¥2,000</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">12ヶ月累計手残り</div>
        <div class="kpi-value" id="yearlyNet">¥24,000</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">12ヶ月時点の実質時給</div>
        <div class="kpi-value warn" id="hourlyRate">¥800/h</div>
      </div>
    </div>

    <section class="panel">
      <div class="control">
        <div class="control-header">
          <span class="control-title">月額単価</span>
          <span class="control-val" id="priceLabel">¥500</span>
        </div>
        <input type="range" id="priceRange" min="100" max="3000" step="100" value="500" />
      </div>

      <div class="control">
        <div class="control-header">
          <span class="control-title">現在の課金ユーザー数</span>
          <span class="control-val" id="usersLabel">5人</span>
        </div>
        <input type="range" id="usersRange" min="0" max="100" step="1" value="5" />
      </div>

      <div class="control">
        <div class="control-header">
          <span class="control-title">累計開発・運用時間</span>
          <span class="control-val" id="hoursLabel">30時間</span>
        </div>
        <input type="range" id="hoursRange" min="5" max="200" step="5" value="30" />
      </div>

      <p class="sub-note">※月間維持費は固定で ¥500（ドメイン・小規模インフラ想定）として計算しています。</p>
    </section>

    <section class="panel">
      <div class="chart-wrap">
        <canvas id="growthChart"></canvas>
      </div>
    </section>

    <footer>Built on mobile with Gemini × GitHub Pages</footer>
  </div>

  <script>
    const MAINTENANCE_FEE = 500;

    const priceRange = document.getElementById("priceRange");
    const usersRange = document.getElementById("usersRange");
    const hoursRange = document.getElementById("hoursRange");

    const priceLabel = document.getElementById("priceLabel");
    const usersLabel = document.getElementById("usersLabel");
    const hoursLabel = document.getElementById("hoursLabel");

    const monthlySalesEl = document.getElementById("monthlySales");
    const monthlyNetEl = document.getElementById("monthlyNet");
    const yearlyNetEl = document.getElementById("yearlyNet");
    const hourlyRateEl = document.getElementById("hourlyRate");

    const fmtYen = (num) => "¥" + Math.round(num).toLocaleString("ja-JP");

    const ctx = document.getElementById("growthChart").getContext("2d");
    const labels = Array.from({ length: 12 }, (_, i) => `${i + 1}ヶ月目`);

    const chart = new Chart(ctx, {
      type: "bar",
      data: {
        labels,
        datasets: [{
          label: "累計手残り収益（円）",
          data: [],
          borderRadius: 6,
          backgroundColor: "#38bdf8"
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: { color: "#cbd5e1" }
          }
        },
        scales: {
          x: {
            ticks: { color: "#94a3b8", maxRotation: 0, autoSkip: true, maxTicksLimit: 6 },
            grid: { display: false }
          },
          y: {
            ticks: {
              color: "#94a3b8",
              callback: (v) => "¥" + Number(v).toLocaleString("ja-JP")
            },
            grid: { color: "#334155" }
          }
        }
      }
    });

    function update() {
      const price = Number(priceRange.value);
      const users = Number(usersRange.value);
      const hours = Number(hoursRange.value);

      priceLabel.textContent = fmtYen(price);
      usersLabel.textContent = `${users}人`;
      hoursLabel.textContent = `${hours}時間`;

      const monthlySales = price * users;
      const monthlyNet = monthlySales - MAINTENANCE_FEE;

      let cumulative = 0;
      const series = [];
      for (let m = 1; m <= 12; m++) {
        const projectedUsers = users + (m - 1);
        const netThisMonth = price * projectedUsers - MAINTENANCE_FEE;
        cumulative += netThisMonth;
        series.push(cumulative);
      }

      const total12m = series[series.length - 1];
      const hourly = total12m / hours;

      monthlySalesEl.textContent = fmtYen(monthlySales);
      monthlyNetEl.textContent = fmtYen(monthlyNet);
      yearlyNetEl.textContent = fmtYen(total12m);
      hourlyRateEl.textContent = `${fmtYen(hourly)}/h`;

      chart.data.datasets[0].data = series;
      chart.update();
    }

    [priceRange, usersRange, hoursRange].forEach((el) => {
      el.addEventListener("input", update);
    });

    update();
  </script>
</body>
</html>
