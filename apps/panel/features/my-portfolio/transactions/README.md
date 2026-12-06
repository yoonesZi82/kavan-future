# تراکنش‌های سبد

## قاعده قیمت

هر فرمی که `price_per_unit` می‌گیرد **باید** `PricePerUnitField` را import کند:

`features/my-portfolio/transactions/components/price-per-unit-field.tsx`

منطق اعتبارسنجی فقط در `validation.ts` است. فرانت عدد خام کاربر را با `currency_input` می‌فرستد و **هیچ تبدیل ارزی** انجام نمی‌دهد.

## مودال‌ها

- `TransactionModal` با `mode: 'add' | 'edit' | 'sell'`
- Edit از `update-transaction.ts` با `TODO(backend)` برای endpoint
