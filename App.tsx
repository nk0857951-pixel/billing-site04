import React, { useEffect, useMemo, useState } from "react";

const APP_KEY = "ashok-cement-billing-online-pro-v2";

const defaultCompany = {
  copyType: "Original Copy",
  name: "Ashok Cement Store",
  subtitle: "Building Material Suppliers & Contractors",
  address: "Shop No. 1, Balmiki Dharamshala, Badupham Colony, Sector 26, Chandigarh - 160019",
  gstin: "04ASSPK5807B1ZV",
  phone: "9888016195 / 9592916195",
  bankDetails:
    "UNION BANK OF INDIA | Branch: Sector 7-C, Chandigarh | A/c No.: 558201010040527 | IFSC: UBIN0555827",
  terms:
    "1. Goods once sold are not returnable.\n2. Interest may be charged on delayed payment.",
};

const defaultInvoice = {
  invoiceNo: "2221",
  date: new Date().toISOString().slice(0, 10),
  stateCode: "03",
  placeOfSupply: "Chandigarh (04)",
  reverseCharge: "N",
  grrrNo: "",
  transport: "",
  vehicleNo: "",
  station: "",
  customerName: "",
  customerGst: "",
  billedTo: "-",
  billedAddress: "",
  billedGstin: "",
  shippedTo: "-",
  shippedAddress: "",
  shippedGstin: "",
  gstMode: "IGST 5%",
  items: [],
};

const defaultItem = {
  desc: "",
  hsn: "2517",
  qty: "",
  unit: "Ft",
  price: "",
};

function num(v: string | number) {
  const n = parseFloat(String(v));
  return Number.isFinite(n) ? n : 0;
}

function money(v: string | number) {
  return num(v).toFixed(2);
}

function nextInvoiceNumber(invoices: any[]) {
  const nums = invoices.map((x) => parseInt(x.invoiceNo, 10)).filter((x) => Number.isFinite(x));
  return String((nums.length ? Math.max(...nums) : 2220) + 1);
}

function numberToWordsIndian(n: number) {
  n = Math.round(Number(n || 0));
  if (n === 0) return "Zero only";
  const a = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const two = (x: number) => (x < 20 ? a[x] : `${b[Math.floor(x / 10)]}${x % 10 ? ` ${a[x % 10]}` : ""}`);
  const three = (x: number) => {
    const h = Math.floor(x / 100);
    const r = x % 100;
    return `${h ? `${a[h]} Hundred` : ""}${h && r ? " " : ""}${r ? two(r) : ""}`.trim();
  };
  const crore = Math.floor(n / 10000000);
  n %= 10000000;
  const lakh = Math.floor(n / 100000);
  n %= 100000;
  const thousand = Math.floor(n / 1000);
  n %= 1000;
  const rest = n;
  const parts = [];
  if (crore) parts.push(`${three(crore)} Crore`);
  if (lakh) parts.push(`${three(lakh)} Lakh`);
  if (thousand) parts.push(`${three(thousand)} Thousand`);
  if (rest) parts.push(three(rest));
  return `${parts.join(" ")} only`;
}

function calcTotals(invoice: any) {
  const totalAmount = invoice.items.reduce((s: number, it: any) => s + num(it.qty) * num(it.price), 0);
  const cgst = invoice.gstMode === "CGST 9% + UTGST 9%" ? totalAmount * 0.09 : 0;
  const utgst = invoice.gstMode === "CGST 9% + UTGST 9%" ? totalAmount * 0.09 : 0;
  const igst = invoice.gstMode === "IGST 5%" ? totalAmount * 0.05 : 0;
  const totalWithTax = totalAmount + cgst + utgst + igst;
  return { totalAmount, cgst, utgst, igst, totalWithTax };
}

function formatDateDisplay(dateStr: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;
}

function downloadJSON(filename: string, data: any) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function cardStyle(): React.CSSProperties {
  return { background: "#fff", borderRadius: 16, boxShadow: "0 6px 24px rgba(0,0,0,.08)", border: "1px solid #e5e7eb" };
}

function sectionTitleStyle(): React.CSSProperties {
  return { fontSize: 22, fontWeight: 700, marginBottom: 16 };
}

function inputStyle(): React.CSSProperties {
  return { width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #cbd5e1", fontSize: 14 };
}

function labelStyle(): React.CSSProperties {
  return { fontSize: 13, fontWeight: 600, display: "block", marginBottom: 6 };
}

function buttonStyle(primary = true): React.CSSProperties {
  return {
    padding: "10px 14px",
    borderRadius: 12,
    border: primary ? "none" : "1px solid #cbd5e1",
    background: primary ? "#0f172a" : "#fff",
    color: primary ? "#fff" : "#111827",
    fontWeight: 600,
    cursor: "pointer",
  };
}

function LoginScreen({ onLogin }: { onLogin: (u: string, p: string) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#f1f5f9", padding: 16 }}>
      <div style={{ ...cardStyle(), width: "100%", maxWidth: 420, padding: 24 }}>
        <div style={{ fontSize: 28, fontWeight: 800, marginBottom: 6 }}>Ashok Cement Billing Login</div>
        <div style={{ color: "#64748b", marginBottom: 20 }}>Demo login. Har username ka alag data save hoga.</div>
        <div style={{ marginBottom: 14 }}>
          <label style={labelStyle()}>Username</label>
          <input style={inputStyle()} value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Enter username" />
        </div>
        <div style={{ marginBottom: 18 }}>
          <label style={labelStyle()}>Password</label>
          <input type="password" style={inputStyle()} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" />
        </div>
        <button style={{ ...buttonStyle(true), width: "100%" }} onClick={() => username.trim() && onLogin(username.trim(), password)}>
          Login
        </button>
      </div>
    </div>
  );
}

function InvoicePrint({ company, invoice }: { company: any; invoice: any }) {
  const totals = calcTotals(invoice);
  const bankLines = company.bankDetails.match(/.{1,64}(\s|$)/g) || [company.bankDetails];
  const termLines = (company.terms || "").split("\n").map((x: string) => x.trim()).filter(Boolean).slice(0, 2);

  return (
    <div style={{ background: "#fff", color: "#000", width: "210mm", minHeight: "297mm", margin: "0 auto", padding: "10mm", boxSizing: "border-box" }}>
      <style>{`
        @media print {
          body { background:white; }
          .no-print { display:none !important; }
          .print-shell { box-shadow:none !important; margin:0 !important; width:100% !important; }
          @page { size:A4 portrait; margin:6mm; }
        }
      `}</style>
      <div className="print-shell" style={{ border: "1px solid #000", minHeight: "277mm", display: "flex", flexDirection: "column", background: "#fff" }}>
        <div style={{ borderBottom: "1px solid #000", padding: 8, fontSize: 13, fontWeight: 700, display: "flex", justifyContent: "space-between" }}>
          <div>GSTIN : {company.gstin}</div>
          <div>{company.copyType}</div>
        </div>

        <div style={{ textAlign: "center", padding: "8px 0", borderBottom: "1px solid #000" }}>
          <div style={{ fontSize: 13, fontWeight: 700 }}>TAX INVOICE</div>
          <div style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.1 }}>{company.name}</div>
          <div style={{ fontWeight: 700, fontSize: 14 }}>{company.subtitle}</div>
          <div style={{ fontSize: 13 }}>{company.address}</div>
          <div style={{ fontSize: 13, fontWeight: 700 }}>Mobile : {company.phone}</div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", borderBottom: "1px solid #000", fontSize: 13 }}>
          <div style={{ borderRight: "1px solid #000", padding: 8, lineHeight: 1.6 }}>
            <div><span style={{ display: "inline-block", width: 110 }}>Invoice No.</span>: {invoice.invoiceNo}</div>
            <div><span style={{ display: "inline-block", width: 110 }}>Date</span>: {formatDateDisplay(invoice.date)}</div>
            <div><span style={{ display: "inline-block", width: 110 }}>State Code</span>: {invoice.stateCode}</div>
            <div><span style={{ display: "inline-block", width: 110 }}>Place of Supply</span>: {invoice.placeOfSupply}</div>
            <div><span style={{ display: "inline-block", width: 110 }}>Reverse Charge</span>: {invoice.reverseCharge}</div>
          </div>
          <div style={{ padding: 8, lineHeight: 1.6 }}>
            <div><span style={{ display: "inline-block", width: 110 }}>GR/RR No.</span>: {invoice.grrrNo}</div>
            <div><span style={{ display: "inline-block", width: 110 }}>Transport</span>: {invoice.transport}</div>
            <div><span style={{ display: "inline-block", width: 110 }}>Vehicle No.</span>: {invoice.vehicleNo}</div>
            <div><span style={{ display: "inline-block", width: 110 }}>Station</span>: {invoice.station}</div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", borderBottom: "1px solid #000", fontSize: 13 }}>
          <div style={{ borderRight: "1px solid #000", padding: 8, minHeight: 105 }}>
            <div style={{ fontWeight: 700 }}>Billed to :</div>
            <div style={{ fontWeight: 700, textTransform: "uppercase" }}>{invoice.billedTo || "-"}</div>
            <div style={{ whiteSpace: "pre-line", textTransform: "uppercase" }}>{invoice.billedAddress}</div>
            <div>GSTIN / UIN : {invoice.billedGstin}</div>
          </div>
          <div style={{ padding: 8, minHeight: 105 }}>
            <div style={{ fontWeight: 700 }}>Shipped to :</div>
            <div style={{ fontWeight: 700, textTransform: "uppercase" }}>{invoice.shippedTo || "-"}</div>
            <div style={{ whiteSpace: "pre-line", textTransform: "uppercase" }}>{invoice.shippedAddress}</div>
            <div>GSTIN / UIN : {invoice.shippedGstin}</div>
          </div>
        </div>

        <div style={{ borderBottom: "1px solid #000", flex: 1, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "grid", gridTemplateColumns: "8% 40% 13% 10% 9% 10% 10%", borderBottom: "1px solid #000", fontSize: 13, fontWeight: 700 }}>
            <div style={{ padding: 8, borderRight: "1px solid #000", textAlign: "center" }}>S.N.</div>
            <div style={{ padding: 8, borderRight: "1px solid #000" }}>Description of Goods</div>
            <div style={{ padding: 8, borderRight: "1px solid #000", textAlign: "center" }}>HSN/SAC Code</div>
            <div style={{ padding: 8, borderRight: "1px solid #000", textAlign: "right" }}>Qty.</div>
            <div style={{ padding: 8, borderRight: "1px solid #000", textAlign: "center" }}>Unit</div>
            <div style={{ padding: 8, borderRight: "1px solid #000", textAlign: "right" }}>Price</div>
            <div style={{ padding: 8, textAlign: "right" }}>Amount(₹)</div>
          </div>

          <div style={{ minHeight: 300 }}>
            {invoice.items.map((it: any, idx: number) => (
              <div key={idx} style={{ display: "grid", gridTemplateColumns: "8% 40% 13% 10% 9% 10% 10%", borderBottom: "1px solid #000", fontSize: 13, minHeight: 38 }}>
                <div style={{ padding: 8, borderRight: "1px solid #000", textAlign: "center" }}>{idx + 1}</div>
                <div style={{ padding: 8, borderRight: "1px solid #000", textTransform: "uppercase" }}>{it.desc}</div>
                <div style={{ padding: 8, borderRight: "1px solid #000", textAlign: "center" }}>{it.hsn}</div>
                <div style={{ padding: 8, borderRight: "1px solid #000", textAlign: "right" }}>{money(it.qty)}</div>
                <div style={{ padding: 8, borderRight: "1px solid #000", textAlign: "center" }}>{it.unit}</div>
                <div style={{ padding: 8, borderRight: "1px solid #000", textAlign: "right" }}>{money(it.price)}</div>
                <div style={{ padding: 8, textAlign: "right" }}>{money(num(it.qty) * num(it.price))}</div>
              </div>
            ))}
          </div>

          <div style={{ borderTop: "1px solid #000", fontSize: 13 }}>
            <div style={{ display: "flex", justifyContent: "space-between", padding: 8, borderBottom: "1px solid #000" }}><span style={{ fontWeight: 700 }}>Total Amount</span><span style={{ fontWeight: 700 }}>{money(totals.totalAmount)}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: 8, borderBottom: "1px solid #000" }}><span>CGST @ {invoice.gstMode === "CGST 9% + UTGST 9%" ? "9%" : "0%"}</span><span>{money(totals.cgst)}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: 8, borderBottom: "1px solid #000" }}><span>UTGST @ {invoice.gstMode === "CGST 9% + UTGST 9%" ? "9%" : "0%"}</span><span>{money(totals.utgst)}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: 8, borderBottom: "1px solid #000" }}><span>IGST @ {invoice.gstMode === "IGST 5%" ? "5%" : "0%"}</span><span>{money(totals.igst)}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: 8, fontWeight: 700 }}><span>Total Amount with Tax</span><span>{money(totals.totalWithTax)}</span></div>
          </div>

          <div style={{ padding: 8, fontSize: 13, fontWeight: 700, borderTop: "1px solid #000" }}>
            {numberToWordsIndian(totals.totalWithTax).replace(" only", " Only")}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "68% 32%", borderTop: "1px solid #000", fontSize: 13, minHeight: 90 }}>
          <div style={{ borderRight: "1px solid #000", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: 8, borderBottom: "1px solid #000" }}>
              <div style={{ fontWeight: 700 }}>Bank Details :</div>
              {bankLines.slice(0, 3).map((line: string, i: number) => <div key={i}>{line.trim()}</div>)}
            </div>
            <div style={{ padding: 8, flex: 1 }}>
              <div style={{ fontWeight: 700 }}>Terms & Conditions</div>
              {termLines.map((line: string, i: number) => <div key={i}>{line}</div>)}
            </div>
          </div>
          <div style={{ padding: 8, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div style={{ border: "1px solid #000", height: 48, padding: 8, fontWeight: 700 }}>Receiver's Signature</div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontWeight: 700 }}>for {company.name}</div>
              <div style={{ fontWeight: 700 }}>Authorised Signatory</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BillingWebsiteFull() {
  const [loggedInUser, setLoggedInUser] = useState("");
  const [company, setCompany] = useState(defaultCompany);
  const [customers, setCustomers] = useState<Record<string, string>>({});
  const [invoices, setInvoices] = useState<any[]>([]);
  const [invoice, setInvoice] = useState<any>(defaultInvoice);
  const [itemDraft, setItemDraft] = useState<any>(defaultItem);

  useEffect(() => {
    const savedUser = localStorage.getItem(`${APP_KEY}:activeUser`) || "";
    if (savedUser) setLoggedInUser(savedUser);
  }, []);

  useEffect(() => {
    if (!loggedInUser) return;
    const raw = localStorage.getItem(`${APP_KEY}:${loggedInUser}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      setCompany(parsed.company || defaultCompany);
      setCustomers(parsed.customers || {});
      setInvoices(parsed.invoices || []);
      setInvoice(parsed.currentInvoice || { ...defaultInvoice, invoiceNo: nextInvoiceNumber(parsed.invoices || []) });
    } else {
      setCompany(defaultCompany);
      setCustomers({});
      setInvoices([]);
      setInvoice({ ...defaultInvoice, invoiceNo: "2221" });
    }
  }, [loggedInUser]);

  useEffect(() => {
    if (!loggedInUser) return;
    localStorage.setItem(`${APP_KEY}:${loggedInUser}`, JSON.stringify({ company, customers, invoices, currentInvoice: invoice }));
    localStorage.setItem(`${APP_KEY}:activeUser`, loggedInUser);
  }, [loggedInUser, company, customers, invoices, invoice]);

  const totals = useMemo(() => calcTotals(invoice), [invoice]);

  const monthlyRows = useMemo(() => {
    const map = new Map();
    invoices.forEach((inv) => {
      const d = new Date(inv.date);
      if (Number.isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const t = calcTotals(inv);
      const old: any = map.get(key) || { count: 0, before: 0, after: 0 };
      map.set(key, { count: old.count + 1, before: old.before + t.totalAmount, after: old.after + t.totalWithTax });
    });
    return Array.from(map.entries()).sort().reverse();
  }, [invoices]);

  const ledgerRows = useMemo(() => {
    const map: Record<string, { count: number; before: number; after: number }> = {};
    invoices.forEach((inv) => {
      const key = inv.billedTo || "Unknown";
      const t = calcTotals(inv);
      if (!map[key]) map[key] = { count: 0, before: 0, after: 0 };
      map[key].count += 1;
      map[key].before += t.totalAmount;
      map[key].after += t.totalWithTax;
    });
    return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]));
  }, [invoices]);

  function updateCompany(key: string, value: string) {
    setCompany((prev: any) => ({ ...prev, [key]: value }));
  }

  function updateInvoice(key: string, value: any) {
    setInvoice((prev: any) => ({ ...prev, [key]: value }));
  }

  function handleLogin(username: string) {
    setLoggedInUser(username);
  }

  function handleLogout() {
    setLoggedInUser("");
    localStorage.removeItem(`${APP_KEY}:activeUser`);
  }

  function onCustomerNameChange(name: string) {
    const gst = customers[name] || invoice.customerGst || "";
    setInvoice((prev: any) => ({
      ...prev,
      customerName: name,
      customerGst: gst,
      billedTo: name || "-",
      shippedTo: name || "-",
      billedGstin: gst,
      shippedGstin: gst,
    }));
  }

  function addOrUpdateCustomer() {
    const name = invoice.customerName.trim();
    if (!name) return;
    setCustomers((prev) => ({ ...prev, [name]: invoice.customerGst.trim() }));
  }

  function removeCustomer() {
    const name = invoice.customerName.trim();
    if (!name) return;
    const copy = { ...customers };
    delete copy[name];
    setCustomers(copy);
  }

  function addItem() {
    if (!itemDraft.desc || !num(itemDraft.qty) || !num(itemDraft.price)) return;
    setInvoice((prev: any) => ({ ...prev, items: [...prev.items, { ...itemDraft }] }));
    setItemDraft(defaultItem);
  }

  function deleteItem(index: number) {
    setInvoice((prev: any) => ({ ...prev, items: prev.items.filter((_: any, i: number) => i !== index) }));
  }

  function saveInvoice() {
    const saved = {
      ...invoice,
      billedTo: invoice.customerName || invoice.billedTo,
      shippedTo: invoice.customerName || invoice.shippedTo,
      billedGstin: invoice.customerGst || invoice.billedGstin,
      shippedGstin: invoice.customerGst || invoice.shippedGstin,
    };
    setInvoices((prev) => {
      const idx = prev.findIndex((x) => x.invoiceNo === saved.invoiceNo);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [...prev, saved];
    });
    setInvoice({ ...defaultInvoice, invoiceNo: nextInvoiceNumber([...invoices, saved]), date: new Date().toISOString().slice(0, 10) });
    alert("Invoice save ho gaya");
  }

  function printInvoice() {
    window.print();
  }

  function exportBackup() {
    downloadJSON(`${loggedInUser || "billing"}_backup.json`, { company, customers, invoices });
  }

  if (!loggedInUser) return <LoginScreen onLogin={handleLogin} />;

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", padding: 16 }}>
      <div className="no-print" style={{ maxWidth: 1280, margin: "0 auto", display: "grid", gap: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div>
            <h1 style={{ fontSize: 34, fontWeight: 800, margin: 0 }}>Ashok Cement Billing Software Online</h1>
            <p style={{ color: "#64748b", margin: "6px 0 0 0" }}>Logged in as <strong>{loggedInUser}</strong></p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button style={buttonStyle(true)} onClick={saveInvoice}>Save Invoice</button>
            <button style={buttonStyle(false)} onClick={printInvoice}>Print / PDF</button>
            <button style={buttonStyle(false)} onClick={exportBackup}>Backup</button>
            <button style={buttonStyle(false)} onClick={handleLogout}>Logout</button>
          </div>
        </div>

        <div style={{ display: "grid", gap: 16 }}>
          <div style={{ ...cardStyle(), padding: 20 }}>
            <div style={sectionTitleStyle()}>Company Details</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 16 }}>
              <div><label style={labelStyle()}>Copy Type</label><select style={inputStyle()} value={company.copyType} onChange={(e) => updateCompany("copyType", e.target.value)}><option>Original Copy</option><option>Duplicate Copy</option><option>Triplicate Copy</option></select></div>
              <div><label style={labelStyle()}>GSTIN</label><input style={inputStyle()} value={company.gstin} onChange={(e) => updateCompany("gstin", e.target.value)} /></div>
              <div><label style={labelStyle()}>Company Name</label><input style={inputStyle()} value={company.name} onChange={(e) => updateCompany("name", e.target.value)} /></div>
              <div><label style={labelStyle()}>Subtitle</label><input style={inputStyle()} value={company.subtitle} onChange={(e) => updateCompany("subtitle", e.target.value)} /></div>
              <div style={{ gridColumn: "1 / -1" }}><label style={labelStyle()}>Address</label><input style={inputStyle()} value={company.address} onChange={(e) => updateCompany("address", e.target.value)} /></div>
              <div style={{ gridColumn: "1 / -1" }}><label style={labelStyle()}>Phone</label><input style={inputStyle()} value={company.phone} onChange={(e) => updateCompany("phone", e.target.value)} /></div>
            </div>
          </div>

          <div style={{ ...cardStyle(), padding: 20 }}>
            <div style={sectionTitleStyle()}>Invoice Details</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 16 }}>
              <div><label style={labelStyle()}>Invoice No.</label><input style={inputStyle()} value={invoice.invoiceNo} onChange={(e) => updateInvoice("invoiceNo", e.target.value)} /></div>
              <div><label style={labelStyle()}>Date</label><input type="date" style={inputStyle()} value={invoice.date} onChange={(e) => updateInvoice("date", e.target.value)} /></div>
              <div><label style={labelStyle()}>State Code</label><input style={inputStyle()} value={invoice.stateCode} onChange={(e) => updateInvoice("stateCode", e.target.value)} /></div>
              <div><label style={labelStyle()}>Place of Supply</label><input style={inputStyle()} value={invoice.placeOfSupply} onChange={(e) => updateInvoice("placeOfSupply", e.target.value)} /></div>
              <div><label style={labelStyle()}>Reverse Charge</label><input style={inputStyle()} value={invoice.reverseCharge} onChange={(e) => updateInvoice("reverseCharge", e.target.value)} /></div>
              <div><label style={labelStyle()}>GR/RR No.</label><input style={inputStyle()} value={invoice.grrrNo} onChange={(e) => updateInvoice("grrrNo", e.target.value)} /></div>
              <div><label style={labelStyle()}>Transport</label><input style={inputStyle()} value={invoice.transport} onChange={(e) => updateInvoice("transport", e.target.value)} /></div>
              <div><label style={labelStyle()}>Vehicle No.</label><input style={inputStyle()} value={invoice.vehicleNo} onChange={(e) => updateInvoice("vehicleNo", e.target.value)} /></div>
              <div><label style={labelStyle()}>Station</label><input style={inputStyle()} value={invoice.station} onChange={(e) => updateInvoice("station", e.target.value)} /></div>
              <div><label style={labelStyle()}>GST Mode</label><select style={inputStyle()} value={invoice.gstMode} onChange={(e) => updateInvoice("gstMode", e.target.value)}><option>IGST 5%</option><option>CGST 9% + UTGST 9%</option><option>No GST</option></select></div>
            </div>
          </div>

          <div style={{ ...cardStyle(), padding: 20 }}>
            <div style={sectionTitleStyle()}>Customer + Party Details</div>
            <div style={{ display: "grid", gap: 16 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 16, alignItems: "end" }}>
                <div><label style={labelStyle()}>Customer Name</label><input style={inputStyle()} value={invoice.customerName} onChange={(e) => onCustomerNameChange(e.target.value)} placeholder="Manual ya saved customer" /></div>
                <div><label style={labelStyle()}>Customer GST</label><input style={inputStyle()} value={invoice.customerGst} onChange={(e) => setInvoice((p: any) => ({ ...p, customerGst: e.target.value, billedGstin: e.target.value, shippedGstin: e.target.value }))} /></div>
                <button style={buttonStyle(true)} onClick={addOrUpdateCustomer}>Add / Update Customer</button>
                <button style={buttonStyle(false)} onClick={removeCustomer}>Remove Customer</button>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 16 }}>
                <div><label style={labelStyle()}>Party Name</label><input style={inputStyle()} value={invoice.billedTo} onChange={(e) => setInvoice((p: any) => ({ ...p, billedTo: e.target.value, shippedTo: e.target.value }))} /></div>
                <div><label style={labelStyle()}>Shipped Name</label><input style={inputStyle()} value={invoice.shippedTo} onChange={(e) => updateInvoice("shippedTo", e.target.value)} /></div>
                <div><label style={labelStyle()}>Address</label><textarea style={{ ...inputStyle(), minHeight: 90 }} value={invoice.billedAddress} onChange={(e) => setInvoice((p: any) => ({ ...p, billedAddress: e.target.value, shippedAddress: e.target.value }))} /></div>
                <div><label style={labelStyle()}>Shipped Address</label><textarea style={{ ...inputStyle(), minHeight: 90 }} value={invoice.shippedAddress} onChange={(e) => updateInvoice("shippedAddress", e.target.value)} /></div>
                <div><label style={labelStyle()}>GSTIN / UIN</label><input style={inputStyle()} value={invoice.billedGstin} onChange={(e) => setInvoice((p: any) => ({ ...p, billedGstin: e.target.value, shippedGstin: e.target.value }))} /></div>
                <div><label style={labelStyle()}>Shipped GSTIN / UIN</label><input style={inputStyle()} value={invoice.shippedGstin} onChange={(e) => updateInvoice("shippedGstin", e.target.value)} /></div>
              </div>
            </div>
          </div>

          <div style={{ ...cardStyle(), padding: 20 }}>
            <div style={sectionTitleStyle()}>Add Item</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 16, alignItems: "end", marginBottom: 16 }}>
              <div style={{ gridColumn: "span 2" }}><label style={labelStyle()}>Description</label><input style={inputStyle()} value={itemDraft.desc} onChange={(e) => setItemDraft((p: any) => ({ ...p, desc: e.target.value }))} /></div>
              <div><label style={labelStyle()}>HSN</label><input style={inputStyle()} value={itemDraft.hsn} onChange={(e) => setItemDraft((p: any) => ({ ...p, hsn: e.target.value }))} /></div>
              <div><label style={labelStyle()}>Qty</label><input style={inputStyle()} value={itemDraft.qty} onChange={(e) => setItemDraft((p: any) => ({ ...p, qty: e.target.value }))} /></div>
              <div><label style={labelStyle()}>Unit</label><select style={inputStyle()} value={itemDraft.unit} onChange={(e) => setItemDraft((p: any) => ({ ...p, unit: e.target.value }))}><option>Ft</option><option>Bag</option></select></div>
              <div><label style={labelStyle()}>Price</label><input style={inputStyle()} value={itemDraft.price} onChange={(e) => setItemDraft((p: any) => ({ ...p, price: e.target.value }))} /></div>
            </div>
            <button style={buttonStyle(true)} onClick={addItem}>Add Item</button>

            <div style={{ overflowX: "auto", marginTop: 16 }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    {["S.N.","Description","HSN","Qty","Unit","Price","Amount","Action"].map((h) => <th key={h} style={{ borderBottom: "1px solid #cbd5e1", textAlign: h==="Description" ? "left" : "right", padding: 10 }}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((it: any, i: number) => (
                    <tr key={i}>
                      <td style={{ padding: 10, borderBottom: "1px solid #e5e7eb" }}>{i + 1}</td>
                      <td style={{ padding: 10, borderBottom: "1px solid #e5e7eb" }}>{it.desc}</td>
                      <td style={{ padding: 10, borderBottom: "1px solid #e5e7eb", textAlign: "right" }}>{it.hsn}</td>
                      <td style={{ padding: 10, borderBottom: "1px solid #e5e7eb", textAlign: "right" }}>{money(it.qty)}</td>
                      <td style={{ padding: 10, borderBottom: "1px solid #e5e7eb", textAlign: "right" }}>{it.unit}</td>
                      <td style={{ padding: 10, borderBottom: "1px solid #e5e7eb", textAlign: "right" }}>{money(it.price)}</td>
                      <td style={{ padding: 10, borderBottom: "1px solid #e5e7eb", textAlign: "right" }}>{money(num(it.qty) * num(it.price))}</td>
                      <td style={{ padding: 10, borderBottom: "1px solid #e5e7eb", textAlign: "right" }}><button style={buttonStyle(false)} onClick={() => deleteItem(i)}>Delete</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 16 }}>
            <div style={{ ...cardStyle(), padding: 20 }}>
              <div style={sectionTitleStyle()}>Bank + Terms</div>
              <div style={{ display: "grid", gap: 16 }}>
                <div><label style={labelStyle()}>Bank Details</label><input style={inputStyle()} value={company.bankDetails} onChange={(e) => updateCompany("bankDetails", e.target.value)} /></div>
                <div><label style={labelStyle()}>Terms & Conditions</label><textarea style={{ ...inputStyle(), minHeight: 100 }} value={company.terms} onChange={(e) => updateCompany("terms", e.target.value)} /></div>
              </div>
            </div>

            <div style={{ ...cardStyle(), padding: 20 }}>
              <div style={sectionTitleStyle()}>Summary</div>
              <div style={{ display: "grid", gap: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}><span>Total Amount</span><strong>{money(totals.totalAmount)}</strong></div>
                <div style={{ display: "flex", justifyContent: "space-between" }}><span>CGST Amount</span><strong>{money(totals.cgst)}</strong></div>
                <div style={{ display: "flex", justifyContent: "space-between" }}><span>UTGST Amount</span><strong>{money(totals.utgst)}</strong></div>
                <div style={{ display: "flex", justifyContent: "space-between" }}><span>IGST Amount</span><strong>{money(totals.igst)}</strong></div>
                <hr />
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800 }}><span>Total Amount with Tax</span><span>{money(totals.totalWithTax)}</span></div>
                <div style={{ color: "#64748b", fontSize: 14 }}>{numberToWordsIndian(totals.totalWithTax)}</div>
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 16 }}>
            <div style={{ ...cardStyle(), padding: 20 }}>
              <div style={sectionTitleStyle()}>Saved Customers</div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead><tr><th style={{ textAlign: "left", padding: 10, borderBottom: "1px solid #cbd5e1" }}>Name</th><th style={{ textAlign: "left", padding: 10, borderBottom: "1px solid #cbd5e1" }}>GST</th></tr></thead>
                  <tbody>
                    {Object.entries(customers).map(([name, gst]) => (
                      <tr key={name}><td style={{ padding: 10, borderBottom: "1px solid #e5e7eb" }}>{name}</td><td style={{ padding: 10, borderBottom: "1px solid #e5e7eb" }}>{String(gst)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ ...cardStyle(), padding: 20 }}>
              <div style={sectionTitleStyle()}>Monthly Sales Report</div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead><tr><th style={{ textAlign: "left", padding: 10, borderBottom: "1px solid #cbd5e1" }}>Month</th><th style={{ textAlign: "right", padding: 10, borderBottom: "1px solid #cbd5e1" }}>Invoices</th><th style={{ textAlign: "right", padding: 10, borderBottom: "1px solid #cbd5e1" }}>Before Tax</th><th style={{ textAlign: "right", padding: 10, borderBottom: "1px solid #cbd5e1" }}>After Tax</th></tr></thead>\n                  <tbody>\n                    {monthlyRows.map(([month, val]: any) => (\n                      <tr key={month}><td style={{ padding: 10, borderBottom: \"1px solid #e5e7eb\" }}>{month}</td><td style={{ padding: 10, borderBottom: \"1px solid #e5e7eb\", textAlign: \"right\" }}>{val.count}</td><td style={{ padding: 10, borderBottom: \"1px solid #e5e7eb\", textAlign: \"right\" }}>{money(val.before)}</td><td style={{ padding: 10, borderBottom: \"1px solid #e5e7eb\", textAlign: \"right\" }}>{money(val.after)}</td></tr>\n                    ))}\n                  </tbody>\n                </table>\n              </div>\n            </div>\n\n            <div style={{ ...cardStyle(), padding: 20, gridColumn: \"1 / -1\" }}>\n              <div style={sectionTitleStyle()}>Customer Ledger</div>\n              <div style={{ overflowX: \"auto\" }}>\n                <table style={{ width: \"100%\", borderCollapse: \"collapse\" }}>\n                  <thead><tr><th style={{ textAlign: \"left\", padding: 10, borderBottom: \"1px solid #cbd5e1\" }}>Customer</th><th style={{ textAlign: \"right\", padding: 10, borderBottom: \"1px solid #cbd5e1\" }}>Invoices</th><th style={{ textAlign: \"right\", padding: 10, borderBottom: \"1px solid #cbd5e1\" }}>Before Tax</th><th style={{ textAlign: \"right\", padding: 10, borderBottom: \"1px solid #cbd5e1\" }}>After Tax</th></tr></thead>\n                  <tbody>\n                    {ledgerRows.map(([name, val]: any) => (\n                      <tr key={name}><td style={{ padding: 10, borderBottom: \"1px solid #e5e7eb\" }}>{name}</td><td style={{ padding: 10, borderBottom: \"1px solid #e5e7eb\", textAlign: \"right\" }}>{val.count}</td><td style={{ padding: 10, borderBottom: \"1px solid #e5e7eb\", textAlign: \"right\" }}>{money(val.before)}</td><td style={{ padding: 10, borderBottom: \"1px solid #e5e7eb\", textAlign: \"right\" }}>{money(val.after)}</td></tr>\n                    ))}\n                  </tbody>\n                </table>\n              </div>\n            </div>\n          </div>\n\n          <div style={{ ...cardStyle(), padding: 20 }}>\n            <div style={sectionTitleStyle()}>Print Preview</div>\n            <InvoicePrint company={company} invoice={{ ...invoice, copyType: company.copyType }} />\n          </div>\n        </div>\n      </div>\n\n      <div className=\"print:block\" style={{ display: \"none\" }}>\n        <InvoicePrint company={company} invoice={{ ...invoice, copyType: company.copyType }} />\n      </div>\n    </div>\n  );\n}\n