export type Article = { slug: string; title: string; summary: string; sections: [string, string][] };

export const articles: Article[] = [
  {
    slug: "stop-loss",
    title: "What is a stop-loss and why it matters",
    summary: "The order that limits your loss when a trade goes wrong.",
    sections: [
      ["The idea", "A stop-loss is an instruction to close a trade automatically if price reaches a level you chose in advance. It turns an open-ended risk into a planned one. You decide what you can lose while you are calm, not while the chart is moving against you."],
      ["Where to place it", "Put it where your reason for the trade stops being true. If you buy because price held above a support level, the stop belongs a little below that level. A stop placed only to keep the money amount small, very close to entry, is often hit by ordinary price noise."],
      ["Limits", "A stop-loss is not a promise. In fast markets or weekend gaps the trade can close at a worse price than the one you set. That is one more reason to keep position size modest."],
      ["Common mistake", "Moving the stop further away to avoid taking a loss changes a small planned loss into a large unplanned one. If the level is reached, accept it and review the trade later."],
    ],
  },
  {
    slug: "risk-per-trade",
    title: "How much should you risk per trade?",
    summary: "A simple way to choose position size before you enter.",
    sections: [
      ["Think in percentages", "Many traders risk a small fixed share of the account on each trade, often 1% or less while learning. On a $500 account, 1% is $5. That is the most the trade should lose if the stop-loss is hit."],
      ["Work out the size", "First choose the stop distance from the chart, then choose a lot size that makes that distance equal to your risk amount. Doing it in the other order, picking a large lot and then squeezing the stop, leads to frequent losses."],
      ["Losing streaks", "Even a good method can lose several times in a row. Ten losses at 1% leave about 90% of the account. Ten losses at 10% leave about 35%, which is very hard to recover from."],
      ["Count all open trades", "Three trades on closely related markets can behave like one large trade. Add their risk together before opening another."],
    ],
  },
  {
    slug: "gold-basics",
    title: "Gold trading basics for beginners",
    summary: "What XAU/USD means and what tends to move it.",
    sections: [
      ["XAU/USD", "XAU/USD is the price of one troy ounce of gold in US dollars. Buying means you expect that price to rise; selling means you expect it to fall."],
      ["What moves it", "Interest rate expectations, the strength of the dollar, inflation data and periods of uncertainty often matter. Their effect is not constant, and price can react in surprising ways."],
      ["Contract size", "With many brokers one standard lot is 100 ounces, so a $1 move changes the result by $100, and 0.01 lot changes it by about $1. Check your broker's contract details before trading."],
      ["Volatility", "Gold can move a lot within minutes around major news. Beginners are usually better with a demo account and very small size until they have seen several news releases."],
    ],
  },
  {
    slug: "reading-a-signal",
    title: "How to read a trading signal",
    summary: "Entry, take-profit and stop-loss explained with an example.",
    sections: [
      ["The parts", "A signal names a market, a direction, an entry price, one or more take-profit levels and a stop-loss. For example: buy gold at 2000, targets 2005 and 2010, stop 1995. These numbers are only an illustration."],
      ["Late entry", "If price has already moved far from the entry, the trade you would take is different: the reward is smaller and the risk is larger. Skipping it is a valid choice."],
      ["Several targets", "Some traders close part of the position at the first target and move the stop toward the entry. This reduces risk but also reduces the gain if price keeps going."],
      ["Your decision", "A signal is an opinion, not an instruction. Check that the risk fits your account, and keep a record of which signals you took and why."],
    ],
  },
  {
    slug: "leverage",
    title: "Understanding leverage and margin",
    summary: "Why leverage magnifies losses as much as gains.",
    sections: [
      ["Leverage", "Leverage lets you control a position larger than your deposit. At 1:100, a $1,000 position needs about $10 of margin."],
      ["Margin", "Margin is money set aside to keep the trade open. It is not the most you can lose. The loss depends on position size and how far price moves."],
      ["Margin call and stop out", "If losses reduce your equity too far, the broker can close trades automatically. The exact levels differ between brokers."],
      ["Practical rule", "Choose size from your stop-loss and risk amount, not from the largest position your leverage allows."],
    ],
  },
  {
    slug: "trading-journal",
    title: "Why a trading journal helps",
    summary: "Turn your own trades into lessons.",
    sections: [
      ["What to record", "Date, market, direction, entry, stop, target, size, result and the reason for the trade. Add one line about how you felt."],
      ["What to look for", "After twenty or more trades, patterns appear: a time of day that goes badly, stops moved too often, or size raised after a loss."],
      ["Review calmly", "Set a fixed time each week to read it. Change one habit at a time so you can tell what made the difference."],
      ["Honesty", "Record the losing trades with the same care as the winners. They usually teach more."],
    ],
  },
];
