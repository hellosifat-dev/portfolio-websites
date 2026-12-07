// All site content lives here. Pages render from these objects.

export const person = {
  name: 'Arif Haque',
  role: 'Full-stack engineer',
  city: 'Lisbon',
  tz: 'Europe/Lisbon',
  email: 'hello@arif.dev',
  address: 'Rua dos Remédios 41, 1100-445 Lisbon, Portugal',
  available: '2027-01-04',
  rate: 5200,
  years: 9,
};

// Colours are the syntax palette: each project borrows one token colour.
export const projects = [
  {
    id: 'ledgerline',
    name: 'Ledgerline',
    client: 'Ledgerline',
    year: 2025,
    sector: 'Fintech',
    kind: 'Client',
    hue: 'cyan',
    impact: 97,
    role: 'Lead engineer, billing core',
    duration: '4 months (rewrite in 6 weeks)',
    team: 'Me plus three of their engineers',
    stack: ['Next.js', 'Go', 'Postgres', 'Temporal', 'Stripe'],
    summary: 'Invoicing and cash-flow forecasting for 3,000 small agencies. I rebuilt the billing engine so month-end runs in 40 seconds instead of six hours.',
    lede: 'Month-end used to start on a Friday night and finish, if nothing broke, on Saturday morning. Ledgerline needed it to be boring.',
    metrics: [
      { to: 97, pre: '−', suf: '%', label: 'month-end batch runtime' },
      { to: 3.1, dec: 1, suf: 'k', label: 'paying agencies on the new engine' },
      { to: 0, label: 'failed invoices since cutover' },
    ],
    problem: [
      'The billing engine was a single cron job that walked every account in one transaction. At 400 accounts it took eleven minutes. At 3,000 it took six hours, held locks the dashboard needed, and failed roughly once a month, which meant a support engineer re-running it by hand at 2 a.m.',
      'Agencies were starting to notice: invoices landed a day late, and the forecasting screen showed stale numbers until Monday. Two of the ten largest customers had asked for credits.',
    ],
    approach: [
      { t: 'Model every invoice as its own durable step', d: 'Each account becomes a Temporal workflow with idempotent activities, so a crash retries one invoice, not the whole month.' },
      { t: 'Fan out with a ceiling', d: 'A bounded worker pool of 64 issues invoices in parallel while Postgres stays under 40% CPU, measured, not guessed.' },
      { t: 'Shadow-run before cutover', d: 'For two month-ends the new engine ran beside the old one and diffed every line item. We shipped after 6,214 identical invoices in a row.' },
      { t: 'Hand over the pager', d: 'Runbooks, dashboards and a recorded failure drill so their team owns month-end without me.' },
    ],
    outcome: 'Month-end now finishes in about 40 seconds and nobody is awake for it. The dashboard no longer waits on locks, forecasting updates within a minute of a payment, and the support queue for billing dropped by 70%.',
    chart: { title: 'Month-end batch runtime', unit: 'min', labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'], values: [312, 334, 341, 362, 371, 1.4, 0.9, 0.8, 0.7, 0.67], cut: 5, note: 'New engine live' },
    arch: {
      nodes: [
        { id: 'web', x: 60, y: 70, t: 'Next.js', s: 'dashboard' },
        { id: 'api', x: 260, y: 70, t: 'Go API', s: 'billing service' },
        { id: 'tmp', x: 460, y: 70, t: 'Temporal', s: 'workflows' },
        { id: 'wrk', x: 460, y: 200, t: 'Workers', s: '64 in parallel' },
        { id: 'db', x: 260, y: 200, t: 'Postgres', s: 'ledger' },
        { id: 'str', x: 60, y: 200, t: 'Stripe', s: 'payments' },
      ],
      edges: [['web', 'api'], ['api', 'tmp'], ['tmp', 'wrk'], ['wrk', 'db'], ['wrk', 'str'], ['db', 'api']],
    },
    code: {
      file: 'billing/monthend.go',
      lang: 'go',
      src: `// Each account is its own durable workflow step.
func RunMonthEnd(ctx workflow.Context, p Period) error {
	ids, err := listDueAccounts(ctx, p)
	if err != nil {
		return err
	}
	return fanOut(ctx, ids, 64, func(ctx workflow.Context, id AccountID) error {
		return workflow.ExecuteActivity(ctx, IssueInvoice, id, p).Get(ctx, nil)
	})
}`,
    },
    quote: { text: 'Arif rewrote our billing core in six weeks without a single failed invoice. Our team still uses his runbooks as the template for everything else.', name: 'Mira Kowalczyk', role: 'CTO, Ledgerline' },
    images: [
      { id: 'photo-1551288049-bebda4e38f71', alt: 'Analytics dashboard with bar charts on a dark screen' },
      { id: 'photo-1454165804606-c3d57bc86b40', alt: 'Printed financial reports and a laptop on a desk' },
    ],
    mock: 'ledger',
  },
  {
    id: 'parcelkit',
    name: 'Parcelkit',
    client: 'Open source',
    year: 2024,
    sector: 'Devtools',
    kind: 'Open source',
    hue: 'mint',
    impact: 88,
    role: 'Author and maintainer',
    duration: 'Ongoing since March 2024',
    team: 'Me plus 41 contributors',
    stack: ['TypeScript', 'Rust', 'OpenAPI', 'Hono'],
    summary: 'A CLI that turns any TypeScript API into a typed client and an OpenAPI spec, and fails CI when a change would break callers.',
    lede: 'I kept writing the same client by hand for every project. Then I kept shipping the same breaking change by accident. Parcelkit fixes both.',
    metrics: [
      { to: 2.8, dec: 1, suf: 'k', label: 'GitHub stars' },
      { to: 310, suf: 'k', label: 'weekly npm downloads' },
      { to: 41, label: 'contributors' },
    ],
    problem: [
      'Teams with a TypeScript backend and a TypeScript frontend still copy types across the wire by hand, or generate them with tools that need a schema written first. Either way the client drifts from the server, and nobody notices until production.',
      'Breaking changes were the worse half: renaming a field is one line in a pull request and an outage for every mobile build still in the wild.',
    ],
    approach: [
      { t: 'Read the routes, not a schema', d: 'Parcelkit walks the TypeScript compiler output for Hono, Express and Fastify routes and infers inputs and outputs directly.' },
      { t: 'Do the slow part in Rust', d: 'The diff engine that compares two API surfaces is a small Rust core compiled to WebAssembly, so checks on a 400-route API take under a second.' },
      { t: 'Make CI the reviewer', d: 'parcelkit check --strict fails the build on removed fields, narrowed types or new required params, and explains each one in plain English.' },
    ],
    outcome: 'Parcelkit is used in production by teams from three-person startups to a public broadcaster. It is MIT licensed, triaged every Monday, and the issue tracker has a median first response of nine hours.',
    chart: { title: 'Weekly npm downloads', unit: 'k', labels: ['Q2 24', 'Q3', 'Q4', 'Q1 25', 'Q2', 'Q3', 'Q4', 'Q1 26', 'Q2', 'Q3'], values: [4, 18, 39, 71, 98, 142, 188, 231, 274, 310], cut: 3, note: 'v1.0 released' },
    arch: {
      nodes: [
        { id: 'src', x: 60, y: 70, t: 'Your API', s: 'Hono, Express' },
        { id: 'tsc', x: 260, y: 70, t: 'Extractor', s: 'TS compiler' },
        { id: 'ir', x: 460, y: 70, t: 'Surface IR', s: 'JSON' },
        { id: 'diff', x: 460, y: 200, t: 'Diff core', s: 'Rust → WASM' },
        { id: 'cli', x: 260, y: 200, t: 'Typed client', s: 'generated' },
        { id: 'oa', x: 60, y: 200, t: 'OpenAPI', s: '3.1 spec' },
      ],
      edges: [['src', 'tsc'], ['tsc', 'ir'], ['ir', 'diff'], ['ir', 'cli'], ['cli', 'oa']],
    },
    code: {
      file: 'terminal',
      lang: 'sh',
      src: `$ npx parcelkit init shop-api
✓ Detected Hono + Drizzle
✓ Generated 14 typed routes
✓ Wrote openapi.json (2.1kb)
! 1 route has no auth guard
  src/routes/webhooks.ts:12

$ parcelkit check --strict
✓ 0 breaking changes vs main`,
    },
    quote: { text: 'We deleted 3,000 lines of hand-written client code the week we adopted Parcelkit. The strict check has blocked eleven breaking changes since.', name: 'Jonas Erikson', role: 'Platform lead, Fjell Broadcasting' },
    images: [
      { id: 'photo-1555066931-4365d14bab8c', alt: 'Colourful source code on a monitor' },
      { id: 'photo-1517694712202-14dd9538aa97', alt: 'Laptop with code open on a dark desk' },
    ],
    mock: 'terminal',
  },
  {
    id: 'tidewatch',
    name: 'Tidewatch',
    client: 'Atlantic Coastal Observatory',
    year: 2024,
    sector: 'Climate',
    kind: 'Client',
    hue: 'cyan',
    impact: 92,
    role: 'Full-stack engineer, streaming layer',
    duration: '5 months',
    team: 'Me, a data scientist and a designer',
    stack: ['SvelteKit', 'Go', 'TimescaleDB', 'MapLibre', 'WebSockets'],
    summary: 'A live map of 600 coastal sensors for a marine research group. It streams 40,000 readings a minute to the browser and stays under a second from buoy to screen.',
    lede: 'Researchers were watching storms arrive through CSV exports that were already an hour old. They wanted to watch them arrive.',
    metrics: [
      { to: 40, suf: 'k', label: 'readings per minute' },
      { to: 0.8, dec: 1, suf: 's', label: 'buoy to screen, p95' },
      { to: 600, label: 'sensors on one map' },
    ],
    problem: [
      'The observatory collected wave height, water temperature and salinity from 600 buoys and shore stations, but the data reached researchers as hourly CSV files on a shared drive. During storms, when it mattered most, the export job fell behind by hours.',
      'A previous attempt at a live map polled the database every five seconds per open tab and took the database down during the first winter storm it saw.',
    ],
    approach: [
      { t: 'Ingest once, fan out cheaply', d: 'A Go service reads the sensor feed, writes to TimescaleDB in batches and publishes compact deltas to a single broadcast hub.' },
      { t: 'Send only what changed', d: 'Browsers subscribe to the map tiles they can see. A typical client receives 2 to 3 kB a second instead of the full stream.' },
      { t: 'Draw on the GPU', d: 'MapLibre layers with data-driven styling render 600 animated markers at 60 fps on a five-year-old laptop.' },
    ],
    outcome: 'Tidewatch ran through the 2024 winter season without an incident, including Storm Aline, when 230 researchers had it open at once. The observatory now shares a public version with three coastal councils.',
    chart: { title: 'Sensor to screen delay, p95', unit: 's', labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10'], values: [3600, 3600, 3420, 3600, 1.4, 1.1, 0.9, 0.85, 0.8, 0.8], cut: 4, note: 'Streaming live' },
    arch: {
      nodes: [
        { id: 'buoy', x: 60, y: 70, t: 'Buoys', s: '600 sensors' },
        { id: 'ing', x: 260, y: 70, t: 'Go ingest', s: 'batching' },
        { id: 'ts', x: 460, y: 70, t: 'TimescaleDB', s: 'history' },
        { id: 'hub', x: 260, y: 200, t: 'Broadcast hub', s: 'tile channels' },
        { id: 'map', x: 60, y: 200, t: 'SvelteKit map', s: 'MapLibre' },
        { id: 'api', x: 460, y: 200, t: 'Query API', s: 'charts, exports' },
      ],
      edges: [['buoy', 'ing'], ['ing', 'ts'], ['ing', 'hub'], ['hub', 'map'], ['ts', 'api'], ['api', 'map']],
    },
    code: {
      file: 'hub/broadcast.go',
      lang: 'go',
      src: `// Each client only hears about the tiles it can see.
func (h *Hub) Publish(r Reading) {
	tile := TileOf(r.Lat, r.Lng, 6)
	for c := range h.subs[tile] {
		select {
		case c.out <- r.Delta():
		default: // slow client: drop, it resyncs on the next frame
		}
	}
}`,
    },
    quote: { text: 'During Storm Aline we watched the swell arrive buoy by buoy, live, with 230 people on the map. A year earlier we would have read about it the next morning.', name: 'Dr Tomás Brandão', role: 'Head of data, Atlantic Coastal Observatory' },
    images: [
      { id: 'photo-1505118380757-91f5f5632de0', alt: 'Waves breaking on a dark Atlantic coastline' },
      { id: 'photo-1558494949-ef010cbdcc31', alt: 'Server racks lit in blue' },
    ],
    mock: 'map',
  },
  {
    id: 'hearth-care',
    name: 'Hearth Care',
    client: 'Hearth Care',
    year: 2023,
    sector: 'Health',
    kind: 'Client',
    hue: 'amber',
    impact: 85,
    role: 'Lead mobile and sync engineer',
    duration: '7 months',
    team: 'Me, two mobile engineers, one designer',
    stack: ['React Native', 'tRPC', 'SQLite', 'CRDTs', 'Postgres'],
    summary: 'Scheduling and visit notes for 900 home-care nurses. It works fully offline in rural areas and syncs without conflicts when signal returns.',
    lede: 'Half of the visits happen where there is no signal. The old app showed a spinner there. Nurses went back to paper.',
    metrics: [
      { to: 5, pre: '−', suf: 'h', label: 'admin per nurse, every week' },
      { to: 4.8, dec: 1, label: 'App Store rating' },
      { to: 900, label: 'nurses using it daily' },
    ],
    problem: [
      'Hearth Care runs home visits across the Alentejo and the Beiras, where many villages have no mobile data. The existing app needed a connection for every screen, so nurses wrote notes on paper and typed them up in the evening, around five hours of admin a week each.',
      'Two nurses editing the same patient record offline, then syncing, overwrote each other. That is not a bug you are allowed to ship in health care.',
    ],
    approach: [
      { t: 'Local first, always', d: 'Every record lives in SQLite on the phone. The app never waits on the network to show or save anything.' },
      { t: 'Merge, never overwrite', d: 'Visit notes and care plans are CRDT documents, so concurrent offline edits merge field by field, with an audit trail per change.' },
      { t: 'Sync like it costs money', d: 'Deltas are compressed and batched; a full day of visits syncs in under 30 kB when a nurse drives back into coverage.' },
    ],
    outcome: 'Paper notes are gone. Nurses finish their records at the bedside, the office sees them within minutes of signal, and the app has 4.8 stars from the people who use it eight hours a day.',
    chart: { title: 'Admin time per nurse, hours per week', unit: 'h', labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'], values: [5.6, 5.4, 5.8, 5.5, 5.2, 2.1, 1.2, 0.8, 0.6, 0.5], cut: 5, note: 'Offline app rolled out' },
    arch: {
      nodes: [
        { id: 'app', x: 60, y: 70, t: 'React Native', s: 'nurse app' },
        { id: 'sql', x: 60, y: 200, t: 'SQLite', s: 'on device' },
        { id: 'sync', x: 260, y: 135, t: 'Sync engine', s: 'CRDT deltas' },
        { id: 'trpc', x: 460, y: 70, t: 'tRPC API', s: 'Node' },
        { id: 'pg', x: 460, y: 200, t: 'Postgres', s: 'records, audit' },
      ],
      edges: [['app', 'sql'], ['sql', 'sync'], ['sync', 'trpc'], ['trpc', 'pg'], ['pg', 'sync']],
    },
    code: {
      file: 'sync/merge.ts',
      lang: 'ts',
      src: `// Two nurses, one record, no signal: merge both edits.
export function mergeVisit(local: VisitDoc, remote: VisitDoc): VisitDoc {
  const doc = Automerge.merge(local, remote);
  audit.record(doc, { by: [local.editor, remote.editor] });
  return doc;
}`,
    },
    quote: { text: 'Our nurses stopped carrying notebooks. That sentence is the whole project, and it took someone who cared about the hard sync problem to make it true.', name: 'Ana Sofia Reis', role: 'Director of operations, Hearth Care' },
    images: [
      { id: 'photo-1576091160550-2173dba999ef', alt: 'A nurse holding a tablet in a clinic' },
      { id: 'photo-1522071820081-009f0129c71c', alt: 'A small team working together on laptops' },
    ],
    mock: 'phones',
  },
  {
    id: 'quillstack-sync',
    name: 'Quillstack Live',
    client: 'Quillstack',
    year: 2022,
    sector: 'Collaboration',
    kind: 'In-house',
    hue: 'lilac',
    impact: 90,
    role: 'Staff engineer, platform team lead',
    duration: '14 months',
    team: 'Platform team of six',
    stack: ['TypeScript', 'Yjs', 'Go', 'Redis', 'Postgres'],
    summary: 'Moved real-time editing for 1.2 million writers to CRDTs, cut sync conflicts to zero and took p95 page load from 2.8 seconds to 640 ms.',
    lede: 'A document editor that loses a paragraph once a week is a document editor people stop trusting. Quillstack was losing several a day.',
    metrics: [
      { to: 640, suf: 'ms', label: 'p95 page load, from 2.8 s' },
      { to: 0, label: 'sync conflicts after migration' },
      { to: 1.2, dec: 1, suf: 'M', label: 'writers moved without downtime' },
    ],
    problem: [
      'Quillstack used operational transforms with a central server deciding the order of every keystroke. Under load the server fell behind, clients diverged, and the "resolve conflict" dialog appeared around 900 times a day.',
      'Page load had also crept to 2.8 seconds at p95, mostly from shipping the whole document history to the browser before the first paint.',
    ],
    approach: [
      { t: 'Replace the algorithm, not the product', d: 'We moved documents to Yjs CRDTs behind the same editor UI, so writers saw nothing change except the conflicts disappearing.' },
      { t: 'Migrate one document at a time', d: 'Documents converted lazily on open with a dual-write window, which let us move 1.2 million writers over ten weeks with a rollback switch per workspace.' },
      { t: 'Paint first, hydrate later', d: 'The server renders a snapshot, the history streams in after first paint, and the editor becomes interactive in under a second.' },
    ],
    outcome: 'The conflict dialog was deleted from the codebase. p95 load fell to 640 ms, support tickets about lost work fell by 94%, and the migration ran without a single minute of downtime.',
    chart: { title: 'p95 document load', unit: 'ms', labels: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10'], values: [2810, 2790, 2840, 2400, 1900, 1300, 910, 720, 660, 640], cut: 3, note: 'Snapshot rendering' },
    arch: {
      nodes: [
        { id: 'ed', x: 60, y: 70, t: 'Editor', s: 'TypeScript' },
        { id: 'ws', x: 260, y: 70, t: 'Sync gateway', s: 'Go, WebSockets' },
        { id: 'rd', x: 460, y: 70, t: 'Redis', s: 'awareness' },
        { id: 'snap', x: 260, y: 200, t: 'Snapshotter', s: 'SSR' },
        { id: 'pg', x: 460, y: 200, t: 'Postgres', s: 'Yjs updates' },
        { id: 'cdn', x: 60, y: 200, t: 'Edge cache', s: 'first paint' },
      ],
      edges: [['ed', 'ws'], ['ws', 'rd'], ['ws', 'pg'], ['pg', 'snap'], ['snap', 'cdn'], ['cdn', 'ed']],
    },
    code: {
      file: 'gateway/room.ts',
      lang: 'ts',
      src: `// Updates commute, so order no longer matters.
room.on('update', (update: Uint8Array, origin: Client) => {
  Y.applyUpdate(room.doc, update, origin);
  persist.enqueue(room.id, update); // batched to Postgres
  room.broadcast(update, { except: origin });
});`,
    },
    quote: { text: 'Arif led the riskiest migration in our company’s history and the most common reaction from writers was that nothing seemed different. That is exactly what we wanted.', name: 'Lena Vogt', role: 'VP Engineering, Quillstack' },
    images: [
      { id: 'photo-1517245386807-bb43f82c33c4', alt: 'People collaborating around a table with laptops' },
      { id: 'photo-1461749280684-dccba630e2f6', alt: 'Code on a laptop screen in a dark room' },
    ],
    mock: 'editor',
  },
  {
    id: 'orbital-tracking',
    name: 'Orbital Track',
    client: 'Orbital Freight',
    year: 2020,
    sector: 'Logistics',
    kind: 'In-house',
    hue: 'amber',
    impact: 80,
    role: 'Senior engineer, tracking API',
    duration: '18 months',
    team: 'Tracking squad of four',
    stack: ['Go', 'Kafka', 'Postgres', 'React', 'gRPC'],
    summary: 'An event-sourced shipment-tracking pipeline and partner dashboard for a freight marketplace, handling nine million events a day.',
    lede: 'When a container goes missing, the first question is where it was last seen. The old system could not answer it.',
    metrics: [
      { to: 9, suf: 'M', label: 'tracking events a day' },
      { to: 140, label: 'carrier integrations' },
      { to: 99.98, dec: 2, suf: '%', label: 'API uptime over two years' },
    ],
    problem: [
      'Shipment status lived in one mutable row per container. Every carrier update overwrote the last, so support could see where a container was, but never where it had been, or which carrier said so.',
      'Partners integrated by scraping the dashboard, which broke every time the frontend changed.',
    ],
    approach: [
      { t: 'Keep every event', d: 'Carrier updates became immutable events in Kafka, projected into Postgres read models for status, history and ETA.' },
      { t: 'Normalise at the edge', d: '140 carrier formats, from EDI to emailed spreadsheets, are translated into one event schema by small adapters with their own test fixtures.' },
      { t: 'Give partners a real API', d: 'A versioned gRPC and REST API with webhooks replaced scraping, with per-partner rate limits and replayable history.' },
    ],
    outcome: 'Support can replay the full life of any shipment in seconds. The partner API reached 99.98% uptime over two years and is still the backbone of Orbital’s marketplace.',
    chart: { title: 'Events processed per day', unit: 'M', labels: ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8', 'Q9', 'Q10'], values: [0.6, 0.9, 1.4, 2.2, 3.1, 4.4, 5.6, 6.9, 8.1, 9], cut: 2, note: 'Partner API opened' },
    arch: {
      nodes: [
        { id: 'car', x: 60, y: 70, t: 'Carriers', s: '140 adapters' },
        { id: 'kf', x: 260, y: 70, t: 'Kafka', s: 'event log' },
        { id: 'proj', x: 460, y: 70, t: 'Projectors', s: 'Go' },
        { id: 'pg', x: 460, y: 200, t: 'Postgres', s: 'read models' },
        { id: 'api', x: 260, y: 200, t: 'Partner API', s: 'gRPC, REST' },
        { id: 'ui', x: 60, y: 200, t: 'Dashboard', s: 'React' },
      ],
      edges: [['car', 'kf'], ['kf', 'proj'], ['proj', 'pg'], ['pg', 'api'], ['api', 'ui']],
    },
    code: {
      file: 'tracking/project.go',
      lang: 'go',
      src: `// Status is a fold over history, never a mutable row.
func Project(events []Event) Shipment {
	var s Shipment
	for _, e := range events {
		s = s.Apply(e) // pure, replayable, testable
	}
	return s
}`,
    },
    quote: { text: 'The event pipeline Arif designed is five years old and we have never had to rewrite it. We have only added carriers.', name: 'Kwame Mensah', role: 'CTO, Orbital Freight' },
    images: [
      { id: 'photo-1586528116311-ad8dd3c8310d', alt: 'A warehouse aisle with stacked pallets' },
      { id: 'photo-1544197150-b99a580bb7a8', alt: 'Network cables plugged into a switch' },
    ],
    mock: 'events',
  },
  {
    id: 'pg-tidy',
    name: 'pg-tidy',
    client: 'Open source',
    year: 2025,
    sector: 'Devtools',
    kind: 'Open source',
    hue: 'lilac',
    impact: 70,
    role: 'Author and maintainer',
    duration: 'Ongoing since February 2025',
    team: 'Me plus 12 contributors',
    stack: ['Go', 'Postgres', 'SQL'],
    summary: 'Safe, reviewable Postgres migrations. pg-tidy explains the lock each statement takes and rewrites the dangerous ones before they reach production.',
    lede: 'Adding an index should not take the site down. With the wrong statement, on a big table, it does.',
    metrics: [
      { to: 761, label: 'GitHub stars' },
      { to: 38, label: 'lock rules checked' },
      { to: 12, label: 'contributors' },
    ],
    problem: [
      'Most migration outages come from a handful of statements: an index built without CONCURRENTLY, a column added with a volatile default, a constraint validated in the same transaction. Reviewers miss them because the SQL looks harmless.',
    ],
    approach: [
      { t: 'Parse real Postgres SQL', d: 'pg-tidy uses the Postgres parser itself, so it understands every statement your migrations contain.' },
      { t: 'Explain the lock in plain words', d: 'Each statement gets the lock it takes, what it blocks, and for how long on a table of your size.' },
      { t: 'Offer the safe rewrite', d: 'For 38 known dangerous patterns, pg-tidy proposes the two- or three-step version and can apply it with one flag.' },
    ],
    outcome: 'pg-tidy runs in CI for teams at four of my former clients and a long tail of strangers. It has caught, by its users’ count, more than 300 locking migrations before production.',
    chart: { title: 'Dangerous migrations caught, cumulative', unit: '', labels: ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'], values: [3, 11, 24, 41, 70, 104, 151, 198, 252, 307], cut: 3, note: 'GitHub Action released' },
    arch: {
      nodes: [
        { id: 'sql', x: 60, y: 70, t: 'Migration', s: '.sql files' },
        { id: 'parse', x: 260, y: 70, t: 'pg parser', s: 'AST' },
        { id: 'rules', x: 460, y: 70, t: 'Lock rules', s: '38 checks' },
        { id: 'rw', x: 460, y: 200, t: 'Rewriter', s: 'safe steps' },
        { id: 'ci', x: 260, y: 200, t: 'CI report', s: 'GitHub Action' },
      ],
      edges: [['sql', 'parse'], ['parse', 'rules'], ['rules', 'rw'], ['rules', 'ci'], ['rw', 'ci']],
    },
    code: {
      file: 'migrations/0042_orders_idx.sql',
      lang: 'sql',
      src: `-- pg-tidy: CREATE INDEX takes a SHARE lock on "orders" (41M rows).
-- Writes would block for about 3 min. Suggested rewrite:
CREATE INDEX CONCURRENTLY IF NOT EXISTS orders_customer_idx
  ON orders (customer_id, created_at DESC);`,
    },
    quote: { text: 'pg-tidy flagged a migration that would have locked our orders table for four minutes on Black Friday week. It paid for itself before we noticed it was free.', name: 'Priya Natarajan', role: 'Staff engineer, Cartwheel' },
    images: [
      { id: 'photo-1504639725590-34d0984388bd', alt: 'Close-up of code on a screen' },
      { id: 'photo-1498050108023-c5249f4df085', alt: 'A laptop with code next to a coffee cup' },
    ],
    mock: 'migration',
  },
  {
    id: 'fernway-booking',
    name: 'Fernway Booking',
    client: 'Fernway Health',
    year: 2018,
    sector: 'Health',
    kind: 'In-house',
    hue: 'mint',
    impact: 72,
    role: 'First engineering hire',
    duration: '2 years',
    team: 'Me, then a team of five',
    stack: ['Node.js', 'React', 'Postgres', 'Twilio'],
    summary: 'The patient booking flow for a chain of 40 physiotherapy clinics. Written in 2018 and, somewhat alarmingly, still in use.',
    lede: 'Patients booked by phone during office hours, and a third of them never showed up. Fernway wanted booking to work at 11 p.m. on a Sunday.',
    metrics: [
      { to: 1.4, dec: 1, suf: 'M', label: 'appointments booked' },
      { to: 38, pre: '−', suf: '%', label: 'missed appointments' },
      { to: 8, label: 'years in production' },
    ],
    problem: [
      'Forty clinics, each with its own paper diary and its own phone line. Patients waited on hold, receptionists double-booked therapists, and no-shows cost the chain around a fifth of its capacity.',
    ],
    approach: [
      { t: 'One calendar, forty clinics', d: 'A shared availability model in Postgres with exclusion constraints, so double booking is impossible at the database level.' },
      { t: 'Three taps to book', d: 'Pick a clinic, a time, confirm. No account needed until after the first visit.' },
      { t: 'Remind, then release', d: 'SMS reminders with one-tap cancel put freed slots straight back on the calendar for the waiting list.' },
    ],
    outcome: 'Missed appointments fell by 38% in the first year. The flow has booked 1.4 million appointments and survived three redesigns around it.',
    chart: { title: 'Missed appointments', unit: '%', labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'], values: [21, 22, 20, 21, 17, 15, 14, 13, 13, 13], cut: 3, note: 'SMS reminders live' },
    arch: {
      nodes: [
        { id: 'web', x: 60, y: 70, t: 'Booking flow', s: 'React' },
        { id: 'api', x: 260, y: 70, t: 'Node API', s: 'availability' },
        { id: 'pg', x: 460, y: 70, t: 'Postgres', s: 'exclusion rules' },
        { id: 'job', x: 260, y: 200, t: 'Scheduler', s: 'reminders' },
        { id: 'sms', x: 60, y: 200, t: 'SMS', s: 'one-tap cancel' },
      ],
      edges: [['web', 'api'], ['api', 'pg'], ['pg', 'job'], ['job', 'sms'], ['sms', 'api']],
    },
    code: {
      file: 'db/schema.sql',
      lang: 'sql',
      src: `-- A therapist can never be in two places at once.
ALTER TABLE appointments ADD CONSTRAINT no_double_booking
  EXCLUDE USING gist (
    therapist_id WITH =,
    tstzrange(starts_at, ends_at) WITH &&
  );`,
    },
    quote: { text: 'Arif was our first engineer and built the thing our patients use most. Eight years later, it is still the part of the product we worry about least.', name: 'Dr Helena Marques', role: 'Founder, Fernway Health' },
    images: [
      { id: 'photo-1556761175-5973dc0f32e7', alt: 'A team meeting in a bright office' },
      { id: 'photo-1460925895917-afdab827c52f', alt: 'Charts on a laptop screen' },
    ],
    mock: 'booking',
  },
];

export const featured = ['ledgerline', 'tidewatch', 'hearth-care', 'parcelkit'];

export const experience = [
  { id: 'fernway', from: '2017-03', to: '2019-05', title: 'Full-stack developer', org: 'Fernway Health', text: 'First engineering hire at a physiotherapy chain. Built the booking flow, the clinic admin and the habit of writing things down.', ships: ['Booking flow', 'Clinic admin'] },
  { id: 'orbital', from: '2019-06', to: '2021-02', title: 'Senior engineer', org: 'Orbital Freight', text: 'Designed the event-sourced tracking pipeline and the partner API of a logistics marketplace.', ships: ['Tracking pipeline', 'Partner API'] },
  { id: 'quill', from: '2021-03', to: '2024-01', title: 'Staff engineer', org: 'Quillstack', text: 'Led the platform team of six behind a writing product with 1.2M writers. Moved real-time editing to CRDTs.', ships: ['CRDT sync', 'Snapshot SSR'] },
  { id: 'indie', from: '2024-02', to: null, title: 'Independent', org: 'arif.dev', text: 'Senior hands for product teams, three to six months at a time. Two clients raised rounds on what we built.', ships: ['Tidewatch', 'Hearth Care', 'Ledgerline'] },
];

export const oss = [
  { name: 'parcelkit', desc: 'Typed clients and OpenAPI from any TypeScript API', stars: 2814, lang: 'TypeScript', date: '2024-04' },
  { name: 'pg-tidy', desc: 'Safe, reviewable Postgres migrations', stars: 761, lang: 'Go', date: '2025-02' },
  { name: 'quietlog', desc: 'Structured logs without the noise', stars: 402, lang: 'Go', date: '2022-09' },
  { name: 'tz-sane', desc: 'Time zone maths that reads like English', stars: 188, lang: 'TypeScript', date: '2023-05' },
];

export const stackLayers = [
  { id: 'ui', name: 'Interface', note: 'What people touch', items: ['TypeScript', 'React', 'SvelteKit', 'React Native'], years: 9 },
  { id: 'api', name: 'API', note: 'Where the rules live', items: ['Go', 'Node.js', 'tRPC', 'gRPC'], years: 8 },
  { id: 'data', name: 'Data', note: 'What must never be lost', items: ['Postgres', 'Redis', 'TimescaleDB', 'SQLite'], years: 9 },
  { id: 'ops', name: 'Platform', note: 'What keeps it up at 3 a.m.', items: ['Temporal', 'Kubernetes', 'OpenTelemetry', 'Terraform'], years: 6 },
];

export const skills = [
  { name: 'TypeScript', level: 96, years: 9, note: 'Daily since 2017' },
  { name: 'Go', level: 90, years: 7, note: 'Services, CLIs, pipelines' },
  { name: 'Postgres', level: 92, years: 9, note: 'Schemas, tuning, migrations' },
  { name: 'React and React Native', level: 85, years: 8, note: 'Web and offline-first mobile' },
  { name: 'Distributed systems', level: 82, years: 6, note: 'Queues, CRDTs, workflows' },
  { name: 'Rust', level: 58, years: 3, note: 'Hot paths and WASM' },
];

export const testimonials = [
  { text: 'Arif rewrote our billing core in six weeks without a single failed invoice. Our team still uses his runbooks as the template for everything else.', name: 'Mira Kowalczyk', role: 'CTO, Ledgerline', context: 'Billing rewrite, 2025', project: 'ledgerline' },
  { text: 'During Storm Aline we watched the swell arrive buoy by buoy, live, with 230 people on the map. A year earlier we would have read about it the next morning.', name: 'Dr Tomás Brandão', role: 'Head of data, Atlantic Coastal Observatory', context: 'Live sensor map, 2024', project: 'tidewatch' },
  { text: 'Our nurses stopped carrying notebooks. That sentence is the whole project, and it took someone who cared about the hard sync problem to make it true.', name: 'Ana Sofia Reis', role: 'Director of operations, Hearth Care', context: 'Offline nurse app, 2023', project: 'hearth-care' },
];

export const process = [
  { t: 'Scope call', d: 'We map the problem, the constraints and what done means. You leave with a written plan and a fixed weekly rate.', when: 'Week 0, free' },
  { t: 'Working prototype', d: 'A deployed, clickable slice of the real product on your infrastructure, so decisions get made against something real.', when: 'Weeks 1 to 2' },
  { t: 'Build and hand over', d: 'Production code, tests, runbooks and a recorded walkthrough, so your team can run it without me.', when: 'Weeks 3 to 12' },
];

export const offers = [
  { id: 'scope', name: 'Scope call', price: 'Free', unit: '45 minutes', text: 'A call about your problem, followed by a written one-page plan within two working days.', items: ['Problem and constraints mapped', 'Rough timeline and cost', 'Honest no if I am not the right fit'] },
  { id: 'proto', name: 'Prototype sprint', price: '€9,800', unit: 'fixed, 2 weeks', text: 'A deployed slice of the real product on your stack, ready to put in front of users or investors.', items: ['Deployed to your cloud', 'Real data, real auth', 'Decision memo at the end'] },
  { id: 'build', name: 'Build engagement', price: '€5,200', unit: 'per week', text: 'Senior hands for three to six months, embedded with your team, with a weekly demo and written update.', items: ['Working build every Friday', 'Tests, runbooks, dashboards', 'Recorded handover'] },
];

export const faqs = [
  { q: 'What does a typical engagement cost?', a: 'Build work is €5,200 a week, billed every two weeks. Most projects run eight to twelve weeks. The estimator on this page gives you a realistic range in a minute.' },
  { q: 'Do you work with teams outside Europe?', a: 'Yes. Lisbon is on UTC+0, which overlaps with the US East Coast mornings and most of Africa and the Middle East. I keep four hours of overlap with every client.' },
  { q: 'Can you work in our stack if it is not TypeScript or Go?', a: 'Usually. I have shipped production Python, Ruby and Kotlin. If your stack is somewhere I would slow you down, I will say so on the scope call.' },
  { q: 'Do you design as well?', a: 'I do product thinking and interface engineering, and I work well with designers. For a new brand or a full visual system, I bring in a designer I trust.' },
  { q: 'What happens after handover?', a: 'Your team owns the code, the runbooks and the pager. If you want a safety net, a retainer of four hours a week keeps me on call for three months.' },
  { q: 'Will you sign an NDA?', a: 'Yes, before the scope call if you prefer. I only show client work here with written permission.' },
];

export const trace = [
  { id: 'dns', name: 'Browser to edge', where: 'Lisbon PoP', ms: 9, start: 0, text: 'TLS is already warm, the HTML is cached at the edge, and the first byte leaves Lisbon in single digits.' },
  { id: 'edge', name: 'Edge function', where: 'auth, routing', ms: 6, start: 9, text: 'Sessions are checked at the edge, so bad requests never reach the API.' },
  { id: 'api', name: 'Go API', where: 'eu-west-1', ms: 31, start: 15, text: 'One handler, one transaction, no N+1. Every query in it has an index I can point to.' },
  { id: 'db', name: 'Postgres', where: '3 queries', ms: 18, start: 21, text: 'Three queries, all under 8 ms, run in parallel inside the request budget.' },
  { id: 'queue', name: 'Queue', where: 'async', ms: 4, start: 46, text: 'Emails, webhooks and anything slow are handed to a durable queue, not awaited.' },
  { id: 'render', name: 'Render and paint', where: 'browser', ms: 62, start: 50, text: 'Streamed HTML paints first, then the app hydrates. The user sees content at 112 ms.' },
];
