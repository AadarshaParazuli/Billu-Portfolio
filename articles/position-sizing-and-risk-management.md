---
title: "How I Calculate Position Size and Manage Risk in Trading"
description: "Learn how I calculate position size, manage trading risk using the 1% rule, determine order quantity, and protect trading capital through practical examples."
date: "2026-12-25"
category: "Trading & Risk Management"
tags: [Trading, Position Sizing, Risk Management, Financial Markets]
image: "assets/articles/position-sizing-and-risk-management.png"
alt: "One lime tile lifted from a grid of 100 equal tiles beside a measuring scale."
published: true
---

Before I enter a trade, the first thing I think about is how much money I am willing to lose if I am wrong.

I don't choose my position size based on how confident I am about a trade. I calculate it using two simple things: my dollar risk and the distance to my stop loss.

## 1. How I Calculate Position Size

**Position quantity = (Account size × Risk percentage as a decimal) ÷ |Entry price − Stop loss price|**

To find the total dollar value of my position, I use this formula:

**Position value = Dollar risk ÷ Stop distance as a decimal**

Here is what each part means:

1. **Account size:** The total amount of money in my trading account.
2. **Risk percentage:** The percentage of my account I am willing to lose on one trade.
3. **Entry price:** The price at which I enter the trade.
4. **Stop loss price:** The price at which my trade no longer makes sense.
5. **Stop distance:** How far my stop loss is from my entry price.

For example, let's say I have a $20,000 account, I risk 1%, and my stop is 4% away from my entry.

Dollar risk = $20,000 × 0.01 = $200

Position value = $200 ÷ 0.04 = **$5,000**

This way, I don't have to guess how much to buy.

## 2. How Much Should I Risk Per Trade?

Let's say I have $10,000 in my trading account. Personally, I prefer to risk 1% of my account on one trade.

**$10,000 × 1% = $100**

Does that mean my position size is $100? No.

The $100 is what I am willing to lose if the trade goes wrong. My position size is the total value of the trade.

These two things are not the same.

## 3. Account Risk vs. Stop Distance

If I am risking 1% of my account, why is my stop 2% away from my entry?

| Account Risk | Stop Distance |
|---|---|
| **1%** of my account balance | **2%** from my entry price |
| The amount I am willing to lose | The distance between my entry and stop loss |

Let's say I enter a stock at $50 and put my stop loss at $49.

At $49, my trade no longer makes sense. That is where I want to get out.

**Stop percentage = ($50 − $49) ÷ $50 × 100 = 2%**

My account risk is still 1%, which is $100 on a $10,000 account.

I chose a 2% stop for this example. In a real trade, I first decide where my stop should be. After that, I calculate how much I can buy.

## 4. Wider Stop, Smaller Position

Let me explain this with a simple example.

If my dollar risk is $100 and my stop is 2% away from my entry, I first convert 2% into a decimal.

2% = 2 ÷ 100 = 0.02

**$100 ÷ 0.02 = $5,000 position**

Now let's say my next trade needs a 5% stop.

**$100 ÷ 0.05 = $2,000 position**

I can take a $5,000 position or a $2,000 position and still risk the same $100.

| Stop Distance | Position Value | Planned Loss |
|---:|---:|---:|
| 2% | $5,000 | $100 |
| 5% | $2,000 | $100 |
| 10% | $1,000 | $100 |
| 20% | $500 | $100 |

The wider my stop, the smaller my position needs to be if I want to keep my risk the same.

Now here is where things can go wrong. What if I take another $5,000 position, but this time my stop is 5% away?

**Planned loss = Position value × Stop distance as a decimal**

$5,000 × 0.05 = **$250**

That is two and a half times more than the $100 I wanted to risk.

This is why I don't buy the same amount on every trade. I calculate the position size again based on where my stop is.

## 5. Position Value vs. Order Quantity

Once I know the value of my position, how do I know what number to enter when placing an order?

Position value is the total money in my trade. Quantity means how many shares, coins, or other units I am buying.

**Order quantity = Position value ÷ Entry price**

### Stock Example

Let's go back to the $50 stock example.

Entry price: $50

Stop loss: $49

Position value: $5,000

$5,000 ÷ $50 = **100 shares**

I would enter 100 shares when placing the order.

If my stop fills at $49, I lose $1 on each share.

100 × $1 = **$100 loss**

That is 2% of my position, but only 1% of my entire $10,000 account before trading costs.

### Bitcoin Example

Let's say Bitcoin is trading at 50,000 USDT and I want to buy 5,000 USDT worth of Bitcoin.

5,000 ÷ 50,000 = **0.10 BTC**

If the order box is asking for USDT, I enter 5,000.

If it is asking for BTC, I enter 0.10.

Both orders have the same value. The only difference is the unit I am using.

Before I place an order, I always check which unit the platform is asking for.

```position-size
```

## 6. Why I Risk 1% Per Trade

Nobody wins every trade. Even a good trading strategy can have several losses in a row.

Personally, I follow the 1% rule because I want to protect my account when things don't go my way.

Imagine I start with $10,000 and lose ten trades in a row. I calculate the risk again from my remaining account balance before each trade.

| Risk Per Trade | Balance After 10 Losses | Capital Remaining |
|---:|---:|---:|
| 1% | $9,043.82 | 90.44% |
| 5% | $5,987.37 | 59.87% |
| 10% | $3,486.78 | 34.87% |

With 1% risk, I still have roughly 90% of my original account after ten losses.

With 10% risk, almost two thirds of my account is gone.

And if I risked a fixed $1,000 on every trade, which is 10% of my original $10,000 account, ten losses would take my entire account to zero.

I cannot stop myself from losing trades, but I can decide how much risk I take.

## 7. How I Scale My Trading

If I want to make more money from trading, I don't need to risk a higher percentage on every trade.

Instead, I can keep my risk percentage the same and increase my trading capital.

| Account Size | Risk Per Trade | Dollar Risk |
|---:|---:|---:|
| $1,000 | 1% | $10 |
| $10,000 | 1% | $100 |
| $100,000 | 1% | $1,000 |

The amount I risk in dollars changes as my account grows, but the percentage stays the same.

Having more capital does not guarantee I will make more money. But it gives me room to take larger positions without increasing my risk percentage.

That's how I think about scaling my trading.

## 8. Leverage and Derivatives

The examples above use stocks and spot crypto. Futures and options work differently.

For futures, I need to know how much one point or tick is worth per contract.

**Number of futures contracts = Dollar risk ÷ Risk per contract**

For example, if one contract moves $5 for every point and my stop is 10 points away, I would risk $50 per contract.

$100 ÷ $50 = **2 contracts**

With options, the contract size, premium, and strategy all matter. A standard US stock option usually represents 100 shares. Buying an option with a premium of $2 would cost $200 per contract before fees, and I could lose that entire premium. Selling options can have much larger risks.

Leverage can reduce the amount of capital required to open a position, but it does not reduce the exposure of the position itself. It can also introduce liquidation risk. I need to check the actual contract details and margin requirements before sizing a derivatives trade.

## 9. Total Portfolio Risk

Risking 1% per trade does not mean I am only risking 1% across my entire account.

Let's say I have a $10,000 account and open five trades at the same time. If each trade has a planned risk of $100, the total planned risk is:

**$100 × 5 = $500, or 5% of my account**

If those trades are in assets that tend to move together, they could all go against me at the same time.

That is why I also consider the total risk of all my open positions, not just the risk of each individual trade.

## 10. Available Capital Matters Too

Sometimes, the position size from the formula is larger than the amount of money I actually have available.

Let's say I have a $10,000 cash account, risk $100, and my stop is only 0.5% away.

$100 ÷ 0.005 = **$20,000 position**

The calculation is correct, but I don't have enough cash to buy that position without leverage.

If I only have $10,000 available, I can reduce my position to fit that amount. At a 0.5% stop, my planned loss would then be $50 before trading costs.

I don't need to force a trade or use leverage just to risk the full 1%.

## 11. My Checklist Before Entering a Trade

Before placing an order, I ask myself:

1. How much money is in my account?
2. How much am I willing to lose?
3. Where should my stop loss be?
4. How far is my stop from my entry?
5. What is the right position size for this trade?
6. Am I entering shares, coins, contracts, or a dollar amount?
7. Do I have enough buying power?
8. How much risk do I already have in my other open trades?
9. Have I considered trading fees, slippage, and leverage risks?

A stop loss does not guarantee that I will lose exactly the amount I planned. The market can move very quickly, and sometimes an order can fill at a worse price. Trading fees can also increase the loss.

## Final Thoughts

I cannot control what the market will do next, but I can control how much exposure I choose to take.

My approach is simple. I decide my risk first, find my stop loss, and then calculate my position size.

For me, risk management comes before making money.

*This article explains my personal approach to risk management. All examples are hypothetical and are for educational purposes only, not financial advice.*

### Further Reading

[CME Group: Proper Position Size](https://www.cmegroup.com/education/courses/trade-and-risk-management/proper-position-size)

[Options Industry Council: Options Basics](https://www.optionseducation.org/optionsoverview/options-basics)

[Investor.gov: Margin and Leverage Risks](https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/leveraged-investing-strategies-know-risks-using-these-advanced-investment-tools)
