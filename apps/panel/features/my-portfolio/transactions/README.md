# تراکنش‌های سبد

## قاعده قیمت

هر فرمی که `price_per_unit` می‌گیرد **باید** `PricePerUnitField` را import کند:

`features/my-portfolio/transactions/components/price-per-unit-field.tsx`

منطق اعتبارسنجی فقط در `validation.ts` است. فرانت عدد خام کاربر را می‌فرستد و **هیچ تبدیل ارزی** انجام نمی‌دهد.

## ساخت بدنه (payload)

فقط `build-transaction-payload.ts` بدنه‌ی POST را می‌سازد (API-Contract §8):

- buy/sell: `transaction_type, asset, quantity, price_per_unit, transaction_date, notes`. **`total_amount` ارسال نمی‌شود** (بک‌اند محاسبه می‌کند؛ محاسبه در کلاینت برای دارایی‌های USD یک تبدیل ارزی است). فقط اگر بک‌اند 400 داد و آن را خواست اضافه شود (G3).
- فیلدهای `currency_input` و `usd_rate_at_transaction_date` فقط برای buy/sell و پشت `SEND_CURRENCY_FIELDS` (پیش‌فرض `true`) ارسال می‌شوند. نرخ همان `current_usd_irr_rate` نمایش‌داده‌شده به کاربر است و هرگز محاسبه نمی‌شود.
- نماد `asset` باید از کلیدهای `current_prices` / `asset_currencies` در market-inputs بیاید. `normalizeGoldSymbol` فقط برای برچسب است.
- deposit/withdraw: فقط `transaction_type, total_amount, transaction_date, notes`.
- پرچم همگام‌سازی در پاسخ: `phase2_sync` (نه `sync_2phase`).

## مودال‌ها

- `TransactionModal` با `mode: 'add' | 'edit' | 'sell'`
- Edit از `update-transaction.ts` با `TODO(backend G4)` برای endpoint (در قرارداد نیست)
