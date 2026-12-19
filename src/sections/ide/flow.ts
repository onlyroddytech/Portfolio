/**
 * The demo the IDE section plays: a small SaaS taking an order for a digital
 * product and delivering it, one API call at a time. Plain data; useFlow
 * plays it and the IDE panes draw it.
 */

export type NodeId = 'store' | 'gateway' | 'payments' | 'suppliers' | 'ai' | 'delivery' | 'customer'

/** Services on the network map. x and y are percentages of the map. */
export const NODES: Record<NodeId, { label: string; x: number; y: number }> = {
  store: { label: 'rshoprefill', x: 9, y: 50 },
  gateway: { label: 'roddylabs.api', x: 50, y: 50 },
  payments: { label: 'payments', x: 30, y: 13 },
  suppliers: { label: 'suppliers', x: 70, y: 13 },
  ai: { label: 'roddy.ai', x: 30, y: 87 },
  delivery: { label: 'delivery', x: 70, y: 87 },
  customer: { label: 'customer', x: 91, y: 50 },
}

/** The wires between them. */
export const EDGES: [NodeId, NodeId][] = [
  ['store', 'gateway'],
  ['gateway', 'payments'],
  ['gateway', 'suppliers'],
  ['gateway', 'ai'],
  ['gateway', 'delivery'],
  ['delivery', 'customer'],
]

/** The file open in the editor. Each step lights the line that runs. */
export const CODE = [
  'export async function deliver(order: Order) {',
  '  await payments.charge(order)',
  '  const product = await suppliers.issue(order)',
  '  await roddyAI.verify(order, product)',
  '  await delivery.send(order.customer, product)',
  "  return { status: 'delivered', id: order.id }",
  '}',
]

/** Orders the demo takes, round and round: what the store actually sells. */
export const ORDERS = [
  { item: 'gift card $25', method: 'card', issued: 'code issued', channel: 'email' },
  { item: 'travel eSIM 5 GB', method: 'mobile money', issued: 'eSIM ready', channel: 'email' },
  { item: 'airtime 2,000 XAF', method: 'mobile money', issued: 'top-up sent', channel: 'SMS' },
  { item: 'data bundle 10 GB', method: 'crypto', issued: 'bundle active', channel: 'SMS' },
  { item: 'electricity bill', method: 'card', issued: 'token issued', channel: 'email' },
]

export type Order = (typeof ORDERS)[number] & { id: string }

export const orderAt = (n: number): Order => ({ ...ORDERS[n % ORDERS.length], id: `RS-${10241 + n}` })

/** One call on the wire. A reply goes back the way the request came. */
export type Hop = { from: NodeId; to: NodeId; reply?: boolean }

/** A line in the terminal. */
export type LogEntry = { call: string; status: string; note: string; ms?: number; done?: boolean }

export type Step = {
  /** Line of CODE that runs, counted from 1. */
  line: number
  /** What the agent ticks off in Antigravity. */
  task: string
  /** The file the call lives in, lit in VS Code's explorer. */
  file?: string
  hops: Hop[]
  log: (order: Order, n: number) => LogEntry
}

/** Small, steady differences so the timings don't repeat exactly. */
const jitter = (n: number, spread: number) => (n * 37) % spread

export const STEPS: Step[] = [
  {
    line: 1,
    task: 'Take the order',
    hops: [{ from: 'store', to: 'gateway' }],
    log: (o) => ({ call: 'POST /orders', status: '201', note: o.item }),
  },
  {
    line: 2,
    task: 'Charge the payment',
    file: 'payments.ts',
    hops: [
      { from: 'gateway', to: 'payments' },
      { from: 'payments', to: 'gateway', reply: true },
    ],
    log: (o, n) => ({ call: 'payments.charge', status: '200', note: `paid by ${o.method}`, ms: 72 + jitter(n, 30) }),
  },
  {
    line: 3,
    task: 'Issue the product',
    file: 'suppliers.ts',
    hops: [
      { from: 'gateway', to: 'suppliers' },
      { from: 'suppliers', to: 'gateway', reply: true },
    ],
    log: (o, n) => ({ call: 'suppliers.issue', status: '200', note: o.issued, ms: 190 + jitter(n, 60) }),
  },
  {
    line: 4,
    task: 'Check it with Roddy AI',
    file: 'roddy-ai.ts',
    hops: [
      { from: 'gateway', to: 'ai' },
      { from: 'ai', to: 'gateway', reply: true },
    ],
    log: (_o, n) => ({ call: 'roddyAI.verify', status: '200', note: 'looks safe', ms: 24 + jitter(n, 15) }),
  },
  {
    line: 5,
    task: 'Deliver to the customer',
    file: 'delivery.ts',
    hops: [
      { from: 'gateway', to: 'delivery' },
      { from: 'delivery', to: 'customer' },
    ],
    log: (o, n) => ({ call: 'delivery.send', status: '200', note: `sent by ${o.channel}`, ms: 48 + jitter(n, 25) }),
  },
  {
    line: 6,
    task: 'Done',
    hops: [],
    log: (o) => ({ call: '', status: '', note: `delivered ${o.item} · order ${o.id}`, done: true }),
  },
]

/** The tasks the agent shows: every step but the last, which is the finish. */
export const TASKS = STEPS.slice(0, -1).map((step) => step.task)
export const DONE_STEP = STEPS.length - 1
