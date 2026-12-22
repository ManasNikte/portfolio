"""Draws a cover image for every project that has no screenshot.

Each one is a diagram of what the project actually is, using only figures from its own write-up
(the master project library). Simulated, synthetic and public data are labeled as such.
Output: public/art/<slug>.svg at 1600x900, so it is crisp at any size and tiny on the wire.

    python3 scripts/make-art.py
"""
from pathlib import Path
from html import escape

OUT = Path(__file__).resolve().parent.parent / 'public' / 'art'
OUT.mkdir(parents=True, exist_ok=True)

W, H = 1600, 900
SANS = "'Geist Variable','Geist','Inter','Helvetica Neue',Arial,sans-serif"
MONO = "'Geist Mono Variable','SF Mono',Menlo,Consolas,monospace"
TEXT, TEXT2, TEXT3 = '#edf1f5', '#a7b2be', '#6f7c8a'
PANEL, PANEL2, LINE = '#10151c', '#151b24', '#25303c'
AMBER, TEAL, SKY, SAND, CORAL = '#F5A524', '#2DD4BF', '#60A5FA', '#E9D8A6', '#FF6B4A'


def doc(accent, body, kicker, note=None):
    note_svg = t(W - 64, H - 44, note, 18, TEXT3, anchor='end', font=MONO) if note else ''
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">
<defs>
  <radialGradient id="glow" cx="0.18" cy="0.0" r="0.9">
    <stop offset="0" stop-color="{accent}" stop-opacity="0.16"/>
    <stop offset="0.55" stop-color="{accent}" stop-opacity="0.03"/>
    <stop offset="1" stop-color="{accent}" stop-opacity="0"/>
  </radialGradient>
  <pattern id="dots" width="32" height="32" patternUnits="userSpaceOnUse">
    <circle cx="1" cy="1" r="1" fill="#ffffff" fill-opacity="0.06"/>
  </pattern>
  <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill="{TEXT3}"/>
  </marker>
  <marker id="arrA" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill="{accent}"/>
  </marker>
</defs>
<rect width="{W}" height="{H}" fill="#0a0d12"/>
<rect width="{W}" height="{H}" fill="url(#dots)"/>
<rect width="{W}" height="{H}" fill="url(#glow)"/>
{t(64, 78, kicker, 20, accent, font=MONO, weight=500, spacing=1)}
{body}
{note_svg}
</svg>'''


def t(x, y, s, size=24, fill=TEXT, anchor='start', font=SANS, weight=400, spacing=0):
    if s is None:
        return ''
    return (f'<text x="{x}" y="{y}" font-family="{font}" font-size="{size}" fill="{fill}" '
            f'text-anchor="{anchor}" font-weight="{weight}" letter-spacing="{spacing}">{escape(str(s))}</text>')


def box(x, y, w, h, fill=PANEL, stroke=LINE, r=18, sw=1.5, extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>'


def node(x, y, w, h, title, sub=None, accent=None, sub2=None):
    out = box(x, y, w, h, stroke=accent or LINE, sw=2 if accent else 1.5)
    out += t(x + 24, y + 46, title, 28, TEXT, weight=600)
    if sub:
        out += t(x + 24, y + 80, sub, 19, TEXT2, font=MONO)
    if sub2:
        out += t(x + 24, y + 108, sub2, 19, TEXT3, font=MONO)
    return out


def arrow(x1, y1, x2, y2, accent=None, dash=False):
    d = ' stroke-dasharray="8 8"' if dash else ''
    c = accent or TEXT3
    m = 'arrA' if accent else 'arr'
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{c}" stroke-width="2.5"{d} marker-end="url(#{m})"/>'


def stat(x, y, big, label, accent, size=72):
    return t(x, y, big, size, accent, weight=700, spacing=-2) + t(x, y + 40, label, 21, TEXT2)


art = {}

# ---------------------------------------------------------------- corn-nir-drift
def corn():
    # Simulated gradual drift between measurements 60 and 180. Static model error climbs to RMSE 1.48;
    # the EWMA-monitored model recalibrates at t = 85, 110, 130, 151, 169 and settles at 0.24.
    x0, y0, cw, ch = 110, 250, 1000, 520
    T = 240
    X = lambda tt: x0 + tt / T * cw
    Y = lambda e: y0 + ch - e / 1.6 * ch
    static = []
    for tt in range(0, T + 1, 4):
        a = min(1, max(0, (tt - 60) / 120))
        static.append((tt, 0.012 + a * 1.468))
    recal = [85, 110, 130, 151, 169]
    mon = []
    last = 60
    for tt in range(0, T + 1, 1):
        if tt in recal:
            mon.append((tt, err_mon(tt, last, before=True)))
            last = tt
        a_now = min(1, max(0, (tt - 60) / 120))
        a_last = min(1, max(0, (last - 60) / 120))
        e = 0.012 + max(0, a_now - a_last) * 1.468 * 0.9
        if tt > 180:
            e = 0.24
        elif last >= 60 and tt >= last:
            e = max(e, 0.12 + (a_now - a_last) * 1.3)
        mon.append((tt, min(e, 1.6)))
    path = lambda pts: 'M' + ' L'.join(f'{X(a):.1f} {Y(b):.1f}' for a, b in pts)
    g = ''
    # drift band
    g += f'<rect x="{X(60)}" y="{y0}" width="{X(180) - X(60)}" height="{ch}" fill="{SKY}" fill-opacity="0.06"/>'
    g += t(X(120), y0 + 34, 'simulated drift: instrument m5 → mp5', 19, TEXT3, anchor='middle', font=MONO)
    for e in [0, 0.4, 0.8, 1.2, 1.6]:
        g += f'<line x1="{x0}" x2="{x0 + cw}" y1="{Y(e)}" y2="{Y(e)}" stroke="{LINE}" stroke-width="1"/>'
        g += t(x0 - 16, Y(e) + 6, f'{e:.1f}', 17, TEXT3, anchor='end', font=MONO)
    g += t(x0, y0 + ch + 44, 'measurement →', 18, TEXT3, font=MONO)
    g += f'<line x1="{x0 + 330}" x2="{x0 + 362}" y1="{y0 + ch + 38}" y2="{y0 + ch + 38}" stroke="{CORAL}" stroke-width="4"/>'
    g += t(x0 + 372, y0 + ch + 44, 'static model', 18, TEXT2, font=MONO)
    g += f'<line x1="{x0 + 560}" x2="{x0 + 592}" y1="{y0 + ch + 38}" y2="{y0 + ch + 38}" stroke="{SKY}" stroke-width="4"/>'
    g += t(x0 + 602, y0 + ch + 44, 'EWMA-monitored, auto-recalibrated', 18, TEXT2, font=MONO)
    g += t(x0 - 70, y0 - 24, 'moisture RMSE', 18, TEXT3, font=MONO)
    g += f'<path d="{path(static)}" fill="none" stroke="{CORAL}" stroke-width="4" stroke-linejoin="round"/>'
    g += f'<path d="{path(mon)}" fill="none" stroke="{SKY}" stroke-width="4" stroke-linejoin="round"/>'
    for r in recal:
        g += f'<line x1="{X(r)}" x2="{X(r)}" y1="{y0 + ch}" y2="{y0 + ch - 18}" stroke="{SKY}" stroke-width="3"/>'
        g += f'<circle cx="{X(r)}" cy="{y0 + ch - 26}" r="5" fill="{SKY}"/>'
    g += t(X(240) - 8, Y(1.48) - 16, 'static 1.48', 24, CORAL, anchor='end', weight=600)
    g += t(X(240) - 8, Y(0.24) - 16, 'recalibrated 0.24', 24, SKY, anchor='end', weight=600)
    # right column
    g += stat(1190, 330, '~6×', 'lower error after drift', SKY)
    g += stat(1190, 480, '5', 'automatic recalibrations', TEXT)
    g += stat(1190, 630, '0', 'false alarms before drift', TEXT)
    g += t(1190, 760, '42 pytest tests · PLS from scratch', 19, TEXT3, font=MONO)
    return doc(SKY, g, 'NIR MODEL DRIFT  ·  DETECT AND RECALIBRATE', 'simulated drift · end values measured, curve shape drawn')


def err_mon(tt, last, before):
    a_now = min(1, max(0, (tt - 60) / 120))
    a_last = min(1, max(0, (last - 60) / 120))
    return min(1.6, 0.12 + (a_now - a_last) * 1.3)


art['corn-nir-drift'] = corn

# ---------------------------------------------------------- computer-use automation
def cua():
    g = ''
    stages = [
        ('Discover', 'an LLM drives the UI', 'once, toward a goal'),
        ('Record', 'typed, versioned', 'capability .v1.json'),
        ('Approve', 'a person reviews', 'irreversible steps'),
        ('Replay', 'deterministic', 'no model in the loop'),
    ]
    x, y, w, h, gap = 64, 150, 330, 140, 46
    for i, (a, b, c) in enumerate(stages):
        acc = AMBER if i in (2, 3) else None
        g += node(x + i * (w + gap), y, w, h, a, b, acc, c)
        if i < 3:
            g += arrow(x + i * (w + gap) + w + 6, y + h / 2, x + (i + 1) * (w + gap) - 8, y + h / 2)
    # replay log
    lx, ly, lw, lh = 64, 350, 900, 470
    g += box(lx, ly, lw, lh, fill='#0c1117')
    g += t(lx + 28, ly + 48, '$ cua replay open_member_subaccount', 22, TEXT2, font=MONO)
    steps = ['sign in', 'open members', 'search member', 'open record', 'new sub-account', 'choose type',
             'initial deposit', 'review', 'approval gate', 'submit', 'read confirmation', 'return account no.']
    for i, s in enumerate(steps):
        yy = ly + 98 + i * 27
        g += f'<circle cx="{lx + 40}" cy="{yy - 7}" r="7" fill="{AMBER if i == 8 else TEAL}"/>'
        g += t(lx + 62, yy, f'{i + 1:>2}  {s}', 19, TEXT2 if i != 8 else AMBER, font=MONO)
    g += t(lx + 28, ly + lh - 36, 'SUCCESS  12/12 steps  0.9s', 26, TEAL, font=MONO, weight=600)
    # result contract
    rx = 1010
    g += t(rx, ly + 30, 'Result contract', 26, TEXT, weight=600)
    rows = [('exit 0', 'success', TEAL), ('exit 3', 'business outcome', AMBER), ('exit 1', 'hard failure', CORAL)]
    for i, (code, lab, c) in enumerate(rows):
        yy = ly + 70 + i * 82
        g += box(rx, yy, 526, 64, stroke=c)
        g += t(rx + 22, yy + 41, code, 22, c, font=MONO, weight=600)
        g += t(rx + 140, yy + 41, lab, 23, TEXT)
    g += t(rx, ly + 340, 'Human takeover of the same live', 21, TEXT2)
    g += t(rx, ly + 370, 'session, then hand back.', 21, TEXT2)
    g += t(rx, ly + 430, '97 tests · 18 in real Chromium', 19, TEXT3, font=MONO)
    return doc(AMBER, g, 'COMPUTER-USE AUTOMATION  ·  LEARN ONCE, REPLAY SAFELY', 'synthetic legacy banking console')


art['computer-use'] = cua

# ------------------------------------------------------------------ streaming
def streaming():
    g = ''
    y = 230
    g += node(64, y, 300, 150, 'Producer', 'Python + Faker', None, 'order events')
    g += node(440, y, 330, 150, 'Redpanda', 'Kafka API', TEAL, 'topic order-events')
    g += node(846, y, 330, 150, 'Consumer', 'validate', None, 'micro-batch')
    g += node(1252, y, 290, 150, 'DuckDB', 'orders', TEAL)
    g += arrow(370, y + 75, 432, y + 75)
    g += arrow(776, y + 75, 838, y + 75, TEAL)
    g += arrow(1182, y + 75, 1244, y + 75, TEAL)
    # dead letter branch
    g += f'<path d="M1011 {y + 156} L1011 {y + 300} L1244 {y + 300}" fill="none" stroke="{CORAL}" stroke-width="2.5" stroke-dasharray="8 8" marker-end="url(#arr)"/>'
    g += node(1252, y + 230, 290, 140, 'dead_letter', 'payload + reason', CORAL)
    g += t(1030, y + 284, 'rejects', 19, CORAL, font=MONO)
    # event stream dots
    for i in range(14):
        c = CORAL if i in (4, 11) else TEAL
        g += f'<rect x="{70 + i * 62}" y="{y + 330}" width="44" height="28" rx="6" fill="{c}" fill-opacity="{0.25 if c == TEAL else 0.35}" stroke="{c}" stroke-opacity="0.6"/>'
    g += t(64, y + 410, 'flush on 20 events or 5 seconds, whichever comes first', 22, TEXT2)
    g += t(64, y + 450, 'nothing dropped · bad events never reach orders · UTC everywhere', 20, TEXT3, font=MONO)
    g += t(64, y + 530, 'Streamlit monitor: throughput, latency, rejection rate (read-only)', 21, TEXT2)
    return doc(TEAL, g, 'STREAMING ORDER PIPELINE  ·  EVENT-DRIVEN', 'synthetic order events · Docker Compose')


art['streaming'] = streaming

# ----------------------------------------------------------------------- olist
def olist():
    g = ''
    # star schema
    cx, cy = 560, 500
    dims = [('dim_customers', cx - 420, cy - 230), ('dim_products', cx + 120, cy - 300), ('dim_sellers', cx - 330, cy + 170)]
    for name, x, y in dims:
        g += f'<line x1="{cx}" y1="{cy}" x2="{x + 150}" y2="{y + 50}" stroke="{LINE}" stroke-width="2.5"/>'
    for name, x, y in dims:
        g += node(x, y, 300, 100, name, 'dimension')
    g += box(cx - 190, cy - 75, 380, 150, stroke=TEAL, sw=2.5)
    g += t(cx, cy - 18, 'fact_orders', 34, TEXT, anchor='middle', weight=700)
    g += t(cx, cy + 22, 'one row per order × item', 20, TEXT2, anchor='middle', font=MONO)
    g += t(cx, cy + 52, 'payments pre-aggregated', 18, TEAL, anchor='middle', font=MONO)
    # layers
    lx = 1060
    g += t(lx, 200, 'dbt layers', 26, TEXT, weight=600)
    for i, (a, b) in enumerate([('raw', '9 tables'), ('staging', '9 models'), ('intermediate', 'payments to order grain'), ('marts', '1 fact · 3 dims')]):
        yy = 230 + i * 92
        g += box(lx, yy, 470, 70, stroke=TEAL if i == 3 else LINE)
        g += t(lx + 22, yy + 44, a, 24, TEXT, weight=600)
        g += t(lx + 448, yy + 44, b, 18, TEXT2, anchor='end', font=MONO)
        if i < 3:
            g += arrow(lx + 235, yy + 72, lx + 235, yy + 90)
    g += t(lx, 660, 'PASS=33', 64, TEAL, weight=700, spacing=-1)
    g += t(lx, 700, 'automated dbt tests, 0 warn, 0 error', 21, TEXT2)
    return doc(TEAL, g, 'OLIST  ·  DBT + SNOWFLAKE STAR SCHEMA', 'public Kaggle dataset')


art['olist'] = olist

# ------------------------------------------------------------------- diabetic
def diabetic():
    g = ''
    rows = [('average patient', 11.0, TEXT3), ('1-day stay', 8.2, TEXT3), ('3-day stay (peak)', 13.4, SKY),
            ('more than 20 medications', 16.0, SKY), ('risk score 4+', 21.0, CORAL)]
    x0, y0, bw = 470, 190, 820
    scale = bw / 24
    for i, (lab, v, c) in enumerate(rows):
        yy = y0 + i * 108
        g += t(x0 - 24, yy + 44, lab, 25, TEXT2, anchor='end')
        g += box(x0, yy + 10, bw, 52, fill=PANEL, stroke=LINE, r=10)
        g += f'<rect x="{x0}" y="{yy + 10}" width="{v * scale:.0f}" height="52" rx="10" fill="{c}" fill-opacity="{0.85 if c != TEXT3 else 0.35}"/>'
        plus = '+' if lab.startswith('more') else ''
        g += t(x0 + v * scale + 16, yy + 47, f'{v:g}%{plus}', 26, TEXT, weight=600)
    g += f'<line x1="{x0 + 11 * scale}" x2="{x0 + 11 * scale}" y1="{y0}" y2="{y0 + 5 * 108}" stroke="{TEXT3}" stroke-dasharray="6 8" stroke-width="2"/>'
    g += t(x0, y0 + 5 * 108 + 40, '30-day readmission rate', 20, TEXT3, font=MONO)
    g += t(64, 810, '101,766 encounters · 130 US hospitals · Logistic Regression, Random Forest, XGBoost in R', 20, TEXT2, font=MONO)
    return doc(SKY, g, 'DIABETIC READMISSION  ·  WHO COMES BACK IN 30 DAYS', 'public UCI dataset')


art['diabetic'] = diabetic

# ------------------------------------------------------------- client services
def salesforce():
    g = ''
    g += node(80, 170, 360, 120, 'Client_Account__c', 'parent', AMBER)
    g += node(560, 170, 330, 120, 'Project__c', 'master-detail', None, '2 record types')
    g += node(560, 420, 330, 120, 'Onboarding_Task__c', 'master-detail')
    g += node(80, 420, 360, 120, 'Support_Ticket__c', 'lookup (outlives client)')
    g += arrow(446, 230, 552, 230)
    g += arrow(725, 296, 725, 412)
    g += f'<line x1="260" y1="296" x2="260" y2="412" stroke="{TEXT3}" stroke-width="2.5" stroke-dasharray="8 8" marker-end="url(#arr)"/>'
    g += t(80, 610, 'Project cannot go Live while onboarding tasks are open', 22, TEXT2)
    g += t(80, 646, 'Ticket cannot close without a resolution note', 22, TEXT2)
    g += t(80, 700, 'Flows: auto-assign PM  ·  daily alert for tickets 5+ days old', 20, TEXT3, font=MONO)
    px = 1010
    g += t(px, 200, 'Permission sets', 26, TEXT, weight=600)
    for i, (a, b) in enumerate([('Admin', 'full CRUD'), ('Project Manager', 'projects + tasks'), ('Support Agent', 'tickets only')]):
        yy = 230 + i * 96
        g += box(px, yy, 520, 76, stroke=AMBER if i == 0 else LINE)
        g += t(px + 24, yy + 48, a, 25, TEXT, weight=600)
        g += t(px + 496, yy + 48, b, 18, TEXT2, anchor='end', font=MONO)
    g += t(px, 600, 'Ops dashboard', 26, TEXT, weight=600)
    for i, lab in enumerate(['Open tickets by age: 0–2 · 3–5 · 6+ days', 'Project status by client', 'Onboarding completion rate']):
        g += f'<circle cx="{px + 8}" cy="{642 + i * 44}" r="5" fill="{AMBER}"/>'
        g += t(px + 28, 649 + i * 44, lab, 20, TEXT2)
    return doc(AMBER, g, 'CLIENT SERVICES OPS CONSOLE  ·  SALESFORCE', 'Developer Edition build · sample data')


art['salesforce'] = salesforce

# ------------------------------------------------------------------ movie ETL
def movies():
    g = ''
    tools = ['Input', 'Formula', 'Join', 'Text to Columns', 'Select', 'Sort', 'Output']
    x, y = 64, 170
    for i, s in enumerate(tools):
        xx = x + i * 214
        g += box(xx, y, 180, 90, stroke=TEAL if i in (1, 2) else LINE)
        g += t(xx + 90, y + 54, s, 21 if len(s) < 10 else 18, TEXT, anchor='middle', weight=600)
        if i < 6:
            g += arrow(xx + 184, y + 45, xx + 210, y + 45)
    g += t(64, y + 140, 'Alteryx rebuild of the Python scraper: regex runtimes, genre split, unmatched outputs', 21, TEXT2)
    # funnel
    g += stat(64, 520, '500', 'IMDb films scraped, 2018–2020', TEXT)
    g += stat(480, 520, '492', 'matched to client data (98.4%)', TEAL)
    g += stat(900, 520, '99.4%', 'field completeness', TEXT)
    # runtime bars
    g += t(64, 680, 'end-to-end run time', 20, TEXT3, font=MONO)
    g += t(64, 734, 'Python', 22, TEXT2)
    g += f'<rect x="200" y="712" width="1140" height="30" rx="8" fill="{TEXT3}" fill-opacity="0.45"/>'
    g += t(1356, 736, '~57 s', 22, TEXT, weight=600)
    g += t(64, 790, 'Alteryx', 22, TEXT2)
    g += f'<rect x="200" y="768" width="100" height="30" rx="8" fill="{TEAL}"/>'
    g += t(316, 792, '~5 s', 22, TEAL, weight=600)
    return doc(TEAL, g, 'MOVIE DATA ENRICHMENT  ·  SCRAPE, CLEAN, JOIN', 'team course project · public IMDb data')


art['movies'] = movies

# --------------------------------------------------------------------- cat/dog
def catdog():
    g = ''
    layers = [('64×64×3', 'input', 150), ('Conv2D', 'feature maps', 210), ('MaxPool', '', 170),
              ('Conv2D', '', 140), ('MaxPool', '', 110), ('Dense', '', 70)]
    x = 80
    cy = 380
    for i, (a, b, hh) in enumerate(layers):
        w = 70 if i else 150
        depth = 6 if i in (1, 3) else (3 if i in (2, 4) else 1)
        for k in range(depth):
            off = (depth - 1 - k) * 10
            g += f'<rect x="{x + off}" y="{cy - hh / 2 - off}" width="{w}" height="{hh}" rx="8" fill="{PANEL2}" stroke="{SKY if i in (1, 3) else LINE}" stroke-width="1.5"/>'
        g += t(x + w / 2, cy + max(hh, 150) / 2 + 60, a, 22, TEXT, anchor='middle', weight=600)
        nx = x + w + depth * 10 + 50
        if i < len(layers) - 1:
            g += arrow(x + w + depth * 10 + 8, cy, nx - 8, cy)
        x = nx
    # outputs
    g += arrow(x - 40, cy, x + 20, cy - 70)
    g += arrow(x - 40, cy, x + 20, cy + 70)
    g += box(x + 28, cy - 112, 170, 76, stroke=SKY)
    g += t(x + 113, cy - 64, 'cat', 28, TEXT, anchor='middle', weight=600)
    g += box(x + 28, cy + 36, 170, 76)
    g += t(x + 113, cy + 84, 'dog', 28, TEXT, anchor='middle', weight=600)
    g += stat(80, 760, '78.8%', 'test accuracy', SKY)
    g += t(520, 760, 'Keras CNN behind a Flask upload-and-predict app', 22, TEXT2)
    return doc(SKY, g, 'CAT OR DOG  ·  A SMALL CNN, SERVED', None)


art['catdog'] = catdog

# ------------------------------------------------------------- client CRMs (WitJab)
def crm_frame(accent, title, inner, kicker, note):
    g = box(64, 130, 1472, 700, fill='#0c1117', r=22)
    g += f'<rect x="64" y="130" width="1472" height="56" rx="22" fill="{PANEL2}"/>'
    g += f'<rect x="64" y="160" width="1472" height="26" fill="{PANEL2}"/>'
    for i, c in enumerate(['#ff5f57', '#febc2e', '#28c840']):
        g += f'<circle cx="{98 + i * 26}" cy="158" r="7" fill="{c}" fill-opacity="0.8"/>'
    g += t(800, 165, title, 19, TEXT3, anchor='middle', font=MONO)
    # sidebar
    g += f'<rect x="64" y="186" width="250" height="644" fill="{PANEL}"/>'
    return doc(accent, g + inner, kicker, note)


def side(items, on=0):
    g = ''
    for i, s in enumerate(items):
        yy = 236 + i * 58
        if i == on:
            g += f'<rect x="80" y="{yy - 30}" width="218" height="46" rx="10" fill="{AMBER}" fill-opacity="0.14"/>'
        g += t(104, yy, s, 21, TEXT if i == on else TEXT2)
    return g


def irr():
    g = side(['Calendar', 'Sessions', 'Artists', 'Projects', 'Invoices'])
    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    gx, gy, cw = 350, 230, 192
    for i, d in enumerate(days):
        g += t(gx + i * cw + 12, gy, d, 19, TEXT3, font=MONO)
        g += f'<line x1="{gx + i * cw}" x2="{gx + i * cw}" y1="{gy + 16}" y2="800" stroke="{LINE}"/>'
    blocks = [(0, 1, 2.2, AMBER), (1, 0.4, 1.4, SKY), (1, 2.6, 2, AMBER), (2, 1.2, 3, TEAL), (3, 0.2, 1.6, SKY),
              (3, 2.4, 1.8, AMBER), (4, 1.0, 2.4, TEAL), (5, 0.6, 1.2, AMBER), (5, 2.2, 2.6, SKY)]
    for d, s, l, c in blocks:
        g += f'<rect x="{gx + d * cw + 10}" y="{gy + 40 + s * 100}" width="{cw - 20}" height="{l * 100 - 12}" rx="12" fill="{c}" fill-opacity="0.16" stroke="{c}" stroke-opacity="0.55"/>'
        g += f'<rect x="{gx + d * cw + 26}" y="{gy + 60 + s * 100}" width="{cw * 0.5:.0f}" height="12" rx="6" fill="{c}" fill-opacity="0.7"/>'
        g += f'<rect x="{gx + d * cw + 26}" y="{gy + 84 + s * 100}" width="{cw * 0.35:.0f}" height="10" rx="5" fill="{TEXT3}" fill-opacity="0.5"/>'
    return crm_frame(AMBER, 'studio sessions · week view', g, 'IR RECORDINGS CRM  ·  STUDIO BOOKING', 'illustration of the layout · no client data shown')


art['ir-recordings'] = irr


def flick():
    g = side(['Pipeline', 'Clients', 'Shoots', 'Deliverables', 'Team'])
    cols = [('Shoot', 3), ('Edit', 4), ('Client review', 2), ('Approved', 3)]
    gx, cw = 350, 292
    for i, (name, n) in enumerate(cols):
        x = gx + i * cw
        g += t(x + 8, 236, name, 22, TEXT, weight=600)
        g += t(x + cw - 32, 236, str(n), 19, TEXT3, anchor='end', font=MONO)
        for k in range(n):
            yy = 262 + k * 132
            c = TEAL if i == 3 else (AMBER if i == 2 else LINE)
            g += box(x, yy, cw - 24, 116, fill=PANEL, stroke=c, r=14)
            g += f'<rect x="{x + 18}" y="{yy + 22}" width="{(cw - 60) * (0.75 - 0.1 * (k % 3)):.0f}" height="14" rx="7" fill="{TEXT2}" fill-opacity="0.55"/>'
            g += f'<rect x="{x + 18}" y="{yy + 50}" width="{(cw - 60) * 0.45:.0f}" height="10" rx="5" fill="{TEXT3}" fill-opacity="0.45"/>'
            g += f'<circle cx="{x + 34}" cy="{yy + 88}" r="12" fill="{SKY}" fill-opacity="0.35"/>'
            g += f'<circle cx="{x + 56}" cy="{yy + 88}" r="12" fill="{AMBER}" fill-opacity="0.35"/>'
    return crm_frame(AMBER, 'shoots → deliverables → approvals', g, 'FLICKDRIVE CRM  ·  PRODUCTION PIPELINE', 'illustration of the layout · no client data shown')


art['flickdrive'] = flick


def witjab():
    g = ''
    # public site
    g += box(64, 140, 820, 620, fill='#0c1117', r=22)
    g += f'<rect x="64" y="140" width="820" height="50" rx="22" fill="{PANEL2}"/><rect x="64" y="166" width="820" height="24" fill="{PANEL2}"/>'
    g += t(474, 172, 'public site', 18, TEXT3, anchor='middle', font=MONO)
    g += f'<rect x="110" y="250" width="460" height="34" rx="10" fill="{TEXT}" fill-opacity="0.85"/>'
    g += f'<rect x="110" y="300" width="380" height="34" rx="10" fill="{TEXT}" fill-opacity="0.85"/>'
    g += f'<rect x="110" y="360" width="520" height="14" rx="7" fill="{TEXT3}" fill-opacity="0.6"/>'
    g += f'<rect x="110" y="388" width="440" height="14" rx="7" fill="{TEXT3}" fill-opacity="0.6"/>'
    g += f'<rect x="110" y="440" width="170" height="52" rx="26" fill="{AMBER}"/>'
    for i in range(3):
        g += box(110 + i * 250, 540, 226, 170, fill=PANEL, r=14)
    # admin
    g += box(760, 300, 776, 520, fill='#0e131a', stroke=AMBER, sw=2, r=22)
    g += t(800, 352, 'Admin dashboard', 26, TEXT, weight=600)
    for i, lab in enumerate(['Pages', 'Projects', 'Leads']):
        g += box(800 + i * 236, 380, 212, 110, fill=PANEL, r=14)
        g += t(822 + i * 236, 420, lab, 21, TEXT2)
        g += f'<rect x="{822 + i * 236}" y="440" width="{120 - i * 20}" height="26" rx="8" fill="{AMBER}" fill-opacity="0.55"/>'
    for k in range(4):
        yy = 520 + k * 66
        g += box(800, yy, 696, 52, fill=PANEL, r=10)
        g += f'<rect x="822" y="{yy + 19}" width="{260 - k * 30}" height="14" rx="7" fill="{TEXT2}" fill-opacity="0.5"/>'
        g += f'<rect x="1400" y="{yy + 14}" width="76" height="24" rx="12" fill="{TEAL}" fill-opacity="0.3"/>'
    g += t(64, 830, 'React · Node.js · Express · MongoDB', 20, TEXT3, font=MONO)
    return doc(AMBER, g, 'WITJAB PLATFORM  ·  SITE + ADMIN, ONE MERN APP', 'illustration of the layout')


art['witjab'] = witjab

for slug, fn in art.items():
    (OUT / f'{slug}.svg').write_text(fn())
    print('wrote', slug)
