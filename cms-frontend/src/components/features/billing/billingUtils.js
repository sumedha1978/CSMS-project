/**
 * Billing feature utilities and helpers.
 * @module billingUtils
 */
import { formatIST } from "../../../utils/dateUtils";

/**
 * Format a number as Indian Rupee currency.
 * @param {number} v
 * @returns {string}
 */
export const formatCurrency = (v) => {
  if (!v && v !== 0) return "₹0";
  return `₹${Number(v).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
};

export const formatDate = (ts) => formatIST(ts);

/**
 * Build revenue-by-day data for the last 7 days.
 * @param {Array}  bills
 * @returns {Array<{date:string, revenue:number}>}
 */
export const buildDailyRevenue = (bills, days = 7) => {
  const istFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  });
  const todayIST = istFormatter.format(new Date());
  const anchor = new Date(`${todayIST}T00:00:00+05:30`);

  // Today → hourly buckets (2-hour intervals, 0h–24h)
  if (days === 1) {
    const hourFormatter = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      hour12: false,
      timeZone: "Asia/Kolkata",
      hourCycle: "h23",
    });
    const buckets = [];

    for (let h = 0; h <= 24; h += 2) {
      buckets.push({
        start:
          h < 24 ? new Date(anchor.getTime() + h * 3600000).getTime() : null,
        end:
          h < 24
            ? new Date(anchor.getTime() + (h + 2) * 3600000).getTime()
            : null,
        date: `${h}h`,
        revenue: 0,
      });
    }
    for (const b of bills) {
      const t = new Date(b.billedAt || b.createdAt).getTime();

      for (const bucket of buckets.slice(0, -1)) {
        if (t >= bucket.start && t < bucket.end) {
          bucket.revenue += Number(b.totalAmount || 0);
          break;
        }
      }
    }
    return buckets.map((b) => ({
      date: b.date,
      revenue: Math.round(b.revenue * 100) / 100,
    }));
  }

  // Multi-day → daily buckets
  const result = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(anchor);
    d.setDate(d.getDate() - i);
    const key = istFormatter.format(d);
    const label = d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      timeZone: "Asia/Kolkata",
    });
    const dayBills = bills.filter((b) =>
      (b.billedAt || b.createdAt)?.startsWith(key),
    );
    result.push({
      date: label,
      revenue: dayBills.reduce((s, b) => s + Number(b.totalAmount || 0), 0),
    });
  }
  return result;
};

/**
 * Export a filtered array of bills to a CSV file download.
 * @param {Array}  data     - already filtered bill records
 * @param {string} startDate
 * @param {string} endDate
 */
export const exportBillingCSV = (data, startDate, endDate) => {
  const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const headers = [
    "Invoice ID",
    "Transaction ID",
    "Customer ID",
    "Energy (kWh)",
    "Rate",
    "Amount",
    "Billed At",
    "Status",
  ];
  const rows = data.map((b) => [
    q(b.id),
    q(b.transactionId),
    q(b.customerId),
    q(b.energyKwh?.toFixed(2)),
    q(b.ratePerKwh),
    q(b.totalAmount?.toFixed(2)),
    q(formatDate(b.billedAt)),
    q(b.status),
  ]);
  const csv = [headers.map((h) => q(h)), ...rows]
    .map((r) => r.join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `billing_export_${startDate || "all"}_to_${endDate || "all"}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

// ─── Logo → base64 cache (fetched once, reused) ─────────────────────────────
let _logoBase64 = null;
const getLogoBase64 = async () => {
  if (_logoBase64) return _logoBase64;
  try {
    // Vite serves assets from /src/assets — build the public URL
    const logoUrl = new URL('../../../assets/logo.webp', import.meta.url).href;
    const resp = await fetch(logoUrl);
    const blob = await resp.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        _logoBase64 = reader.result;
        resolve(_logoBase64);
      };
      reader.readAsDataURL(blob);
    });
  } catch {
    return null; // graceful fallback — invoice renders without logo
  }
};

/**
 * Generate a professional, print-ready invoice in a new browser tab.
 * @param {object} bill        - the billing record
 * @param {string} customerName - resolved customer name (from customerMap)
 */
export const generateInvoice = async (bill, customerName) => {
  const logoDataUri = await getLogoBase64();
  const invoiceNo = `INV-${String(bill.id).padStart(6, "0")}`;
  const billedAt = formatDate(bill.billedAt);
  const energy = bill.energyKwh?.toFixed(2) ?? "0.00";
  const rate = bill.ratePerKwh ?? 0;
  const subtotal = bill.totalAmount ?? 0;
  const cgst = subtotal * 0.09;
  const sgst = subtotal * 0.09;
  const grandTotal = subtotal + cgst + sgst;
  const custName = customerName || `Customer #${bill.customerId || "—"}`;
  const status = bill.status || "GENERATED";

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Invoice ${invoiceNo}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Inter', -apple-system, sans-serif; color: #1e293b; background: #f8fafc; padding: 40px; }

  .invoice-container {
    max-width: 800px; margin: 0 auto; background: #fff;
    border-radius: 16px; box-shadow: 0 4px 24px rgba(0,0,0,0.08);
    overflow: hidden;
  }

  /* ─── Header ─── */
  .header {
    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
    color: #fff; padding: 32px 40px; display: flex; justify-content: space-between; align-items: flex-start;
  }
  .header-left { display: flex; align-items: center; gap: 16px; }
  .header-logo { height: 48px; width: auto; border-radius: 8px; }
  .header h1 { font-size: 28px; font-weight: 800; letter-spacing: -0.02em; }
  .header-subtitle { color: #64748b; font-size: 13px; margin-top: 4px; }
  .header-right { text-align: right; }
  .invoice-number { font-size: 22px; font-weight: 700; color: #38bdf8; }
  .invoice-date { color: #64748b; font-size: 13px; margin-top: 4px; }

  /* ─── Body ─── */
  .body { padding: 32px 40px; }

  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-bottom: 32px; }
  .info-block h3 { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b; margin-bottom: 8px; }
  .info-block p { font-size: 14px; line-height: 1.7; color: #334155; }
  .info-block .name { font-weight: 700; font-size: 16px; color: #0f172a; }

  /* ─── Table ─── */
  .items-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
  .items-table thead th {
    background: #f1f5f9; color: #475569; font-size: 11px; font-weight: 700;
    text-transform: uppercase; letter-spacing: 0.05em; padding: 12px 16px;
    text-align: left; border-bottom: 2px solid #e2e8f0;
  }
  .items-table thead th:last-child, .items-table tbody td:last-child,
  .items-table thead th:nth-child(3), .items-table tbody td:nth-child(3),
  .items-table thead th:nth-child(4), .items-table tbody td:nth-child(4) { text-align: right; }
  .items-table tbody td {
    padding: 14px 16px; font-size: 14px; border-bottom: 1px solid #f1f5f9; color: #334155;
  }
  .items-table tbody tr:hover { background: #f8fafc; }

  /* ─── Totals ─── */
  .totals { display: flex; justify-content: flex-end; margin-bottom: 32px; }
  .totals-table { width: 320px; }
  .totals-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; color: #475569; }
  .totals-row.subtotal { border-top: 1px solid #e2e8f0; padding-top: 12px; }
  .totals-row.grand {
    border-top: 2px solid #0f172a; padding-top: 12px; margin-top: 4px;
    font-size: 18px; font-weight: 800; color: #0f172a;
  }
  .totals-row .label { font-weight: 500; }
  .totals-row .value { font-weight: 600; }

  /* ─── Status Badge ─── */
  .status-badge {
    display: inline-block; padding: 6px 16px; border-radius: 20px; font-size: 12px;
    font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;
  }
  .status-paid { background: #dcfce7; color: #16a34a; }
  .status-pending { background: #fef3c7; color: #ca8a04; }

  /* ─── Footer ─── */
  .footer {
    padding: 24px 40px; background: #f8fafc; border-top: 1px solid #e2e8f0;
    display: flex; justify-content: space-between; align-items: flex-end;
  }
  .terms h4 { font-size: 12px; font-weight: 700; text-transform: uppercase; color: #64748b; letter-spacing: 0.05em; margin-bottom: 8px; }
  .terms p { font-size: 12px; color: #64748b; line-height: 1.6; max-width: 380px; }
  .signatory { text-align: right; }
  .signatory .line { width: 180px; border-top: 1px solid #64748b; margin-left: auto; margin-bottom: 6px; }
  .signatory p { font-size: 12px; color: #64748b; font-weight: 600; }

  .powered-by { text-align: center; padding: 16px; color: #64748b; font-size: 11px; }

  /* ─── Print styles ─── */
  @media print {
    body { padding: 0; background: #fff; }
    .invoice-container { box-shadow: none; border-radius: 0; }
    .no-print { display: none !important; }
    @page { margin: 12mm; size: A4; }
  }

  /* ─── Print Button ─── */
  .print-btn {
    position: fixed; top: 24px; right: 24px; z-index: 100;
    padding: 12px 28px; border-radius: 10px; border: none; cursor: pointer;
    background: linear-gradient(135deg, #2563eb, #1e40af); color: #fff;
    font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 700;
    box-shadow: 0 4px 16px rgba(37,99,235,0.3); transition: all 0.2s;
  }
  .print-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(37,99,235,0.4); }
</style>
</head>
<body>

<button class="print-btn no-print" onclick="window.print()">⬇ Download PDF</button>

<div class="invoice-container">
  <!-- Header -->
  <div class="header">
    <div class="header-left">
      ${logoDataUri ? `<img src="${logoDataUri}" class="header-logo" alt="Logo" />` : ""}
      <div>
        <div class="header-subtitle">EV Charging Management System</div>
      </div>
    </div>
    <div class="header-right">
      <div class="invoice-number">${invoiceNo}</div>
      <div class="invoice-date">Date: ${billedAt}</div>
    </div>
  </div>

  <!-- Body -->
  <div class="body">
    <!-- Info Grid -->
    <div class="info-grid">
      <div class="info-block">
        <h3>Bill To</h3>
        <p class="name">${custName}</p>
        <p>Customer ID: ${bill.customerId || "—"}</p>
      </div>
      <div class="info-block" style="text-align:right">
        <h3>Invoice Details</h3>
        <p>Invoice No: <strong>${invoiceNo}</strong></p>
        <p>Transaction: <strong>#${bill.transactionId || "—"}</strong></p>
        <p>Status:
          <span class="status-badge ${status === "GENERATED" ? "status-paid" : "status-pending"}">${status}</span>
        </p>
      </div>
    </div>

    <!-- Items Table -->
    <table class="items-table">
      <thead>
        <tr>
          <th>#</th>
          <th>Description</th>
          <th>Qty / Units</th>
          <th>Rate</th>
          <th>Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>1</td>
          <td>
            <strong>EV Charging Session</strong><br>
            <span style="font-size:12px;color:#64748b">Transaction #${bill.transactionId || "—"}</span>
          </td>
          <td style="text-align:right">${energy} kWh</td>
          <td style="text-align:right">₹${Number(rate).toLocaleString("en-IN", { minimumFractionDigits: 2 })}/kWh</td>
          <td style="text-align:right">₹${Number(subtotal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
        </tr>
      </tbody>
    </table>

    <!-- Totals -->
    <div class="totals">
      <div class="totals-table">
        <div class="totals-row subtotal">
          <span class="label">Subtotal</span>
          <span class="value">₹${Number(subtotal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
        </div>
        <div class="totals-row">
          <span class="label">CGST (9%)</span>
          <span class="value">₹${Number(cgst).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
        </div>
        <div class="totals-row">
          <span class="label">SGST (9%)</span>
          <span class="value">₹${Number(sgst).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
        </div>
        <div class="totals-row grand">
          <span class="label">Grand Total</span>
          <span class="value">₹${Number(grandTotal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
        </div>
      </div>
    </div>
  </div>

  <!-- Footer -->
  <div class="footer">
    <div class="terms">
      <h4>Terms & Conditions</h4>
      <p>
        1. This is a computer-generated invoice and does not require a physical signature.<br>
        2. Payment is due as per the agreed billing terms.<br>
        3. Energy consumption is measured by the charger's certified meter.<br>
        4. For billing queries, contact support@cstech.ai
      </p>
    </div>
    <div class="signatory">
      <div class="line"></div>
      <p>Authorized Signatory</p>
      <p style="font-weight:400;color:#64748b;margin-top:2px">CSTech.AI</p>
    </div>
  </div>

  <div class="powered-by">
    Generated on ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
  </div>
</div>

</body>
</html>`;

  const win = window.open("", "_blank");
  if (win) {
    win.document.write(html);
    win.document.close();
  }
};
