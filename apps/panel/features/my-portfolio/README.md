# سبد من (My Portfolio)

## قاعده طلایی داده

| لایه | منبع | ویجت‌ها |
| --- | --- | --- |
| Live | `GET /portfolio/phase1/` | KPI، جدول holdings، `cash_irr` |
| History | `GET /portfolio/phase2/` | alerts، TWR/value/donut/area، stats، monthly، تاریخچه تراکنش‌ها |
| Analysis | `GET /portfolio/phase3/` | TwrAnalysis، overlays، signals، comparison، real USD returns؛ `last_synced_at` هدر (اولویت) |
| Daily | `GET /portfolio/phase4/` | کارت‌های تغییر روزانه ارزش سبد / نرخ دلار |

- بدون بازمحاسبهٔ totals/PnL روی کلاینت
- بدون رندر `portfolio_id` / idها در UI
- هر منبع loading/error مستقل
- سری TWR از phase2؛ لایه‌های حمایت/مقاومت/سوئینگ از phase3 به‌صورت prop اختیاری `overlays`

## قاعده قیمت

سیستم تومان‌محور است. فقط `PricePerUnitField` برای ورود قیمت؛ عدد خام + `currency_input` به API.

## URL state

`period`, `currency`, `start_date`, `end_date`, `transaction_id`, `comparison_asset` در query string.
