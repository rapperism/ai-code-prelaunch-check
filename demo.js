/* Demo project for "Run it on a demo app" — real mistakes, planted on purpose. */
(function (root) {
  "use strict";
  var DEMO = [
    {
      path: "demo/server.js",
      text: [
        "const express = require('express');",
        "const crypto = require('crypto');",
        "const apiKey = 'demo-stripe-key-not-real-1234567890';",
        "const stripe = require('stripe')(apiKey);",
        "const db = require('./db');",
        "const app = express();",
        "app.use(function (req, res, next) { console.log(req); next(); });",
        "",
        "app.post('/orders', async (req, res) => {",
        "  console.log(req.body);",
        "  const rows = await db.query('SELECT * FROM stock WHERE id = ' + req.body.id);",
        "  const stock = rows[0].qty;",
        "  if (stock > 0) {",
        "    await db.query(`UPDATE stock SET qty = ${stock - 1} WHERE id = ${req.body.id}`);",
        "    const charge = await stripe.charges.create({ amount: req.body.amount, currency: 'usd' });",
        "    res.json({ ok: true, charge: charge.id });",
        "  }",
        "});",
        "",
        "app.get('/users', async (req, res) => {",
        "  const users = await db.query('SELECT id, name, email FROM users');",
        "  res.json(users);",
        "});",
        "",
        "app.post('/signup', async (req, res) => {",
        "  const hash = crypto.createHash('md5').update(req.body.password).digest('hex');",
        "  try {",
        "    await db.query(\"INSERT INTO users (email, password) VALUES ('\" + req.body.email + \"', '\" + hash + \"')\");",
        "  } catch (e) {}",
        "  const data2 = await fetch('https://api.example.com/notify', { method: 'POST' });",
        "  res.json({ ok: true });",
        "});",
        "",
        "async function withItems(orders) {",
        "  for (const order of orders) {",
        "    await db.query('SELECT * FROM items WHERE order_id = ?', [order.id]);",
        "  }",
        "}",
        "",
        "const DEBUG = true;",
        "app.listen(3000);"
      ].join("\n")
    },
    {
      path: "demo/invoices.py",
      text: [
        "import csv, sqlite3",
        "",
        "conn = sqlite3.connect('shop.db')",
        "",
        "def invoice(customer, subtotal, tax_rate=0.1):",
        "    tax = subtotal * tax_rate",
        "    total = subtotal",
        "    return {'customer': customer, 'subtotal': subtotal, 'tax': tax, 'total': total}",
        "",
        "def export_csv(path, rows):",
        "    with open(path, 'w', newline='') as fh:",
        "        w = csv.writer(fh)",
        "        w.writerow(['name', 'amount'])",
        "        for r in rows:",
        "            w.writerow([r['name'], r['amount']])",
        "",
        "def find(customer_name):",
        "    cur = conn.cursor()",
        "    cur.execute(f\"SELECT * FROM invoices WHERE customer = '{customer_name}'\")",
        "    try:",
        "        return cur.fetchall()",
        "    except Exception:",
        "        pass",
        "",
        "def slow(items):",
        "    while True:",
        "        ok = try_send(items)",
        "        if ok:",
        "            break"
      ].join("\n")
    }
  ];
  if (typeof module !== "undefined" && module.exports) { module.exports = DEMO; }
  else { root.PRELAUNCH_DEMO = DEMO; }
})(typeof window !== "undefined" ? window : globalThis);
