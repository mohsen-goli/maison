# بک‌آپ تغییرات rosa — راهنمای push

این پوشه شامل پچ‌های آماده دو ریپوی زیر است:

| فایل پچ | ریپو | شامل |
|---|---|---|
| `rosa-store-v2-0001-tests-zustand-ci.patch` | [rosa-store-v2](https://github.com/mohsen-goli/rosa-store-v2) | ۱۹ تست Vitest+RTL، استور Zustand، CI، رفع ۱۲ خطای lint، بج‌های README |
| `rosa-admin-0001-tests-ci.patch` | [rosa-admin](https://github.com/mohsen-goli/rosa-admin) | ۱۷ تست Vitest+RTL، CI روی push/PR، بج‌های README |

> دلیل وجود این فایل‌ها: توکن GitHub این سشن مجوز push ندارد (خطای 403).
> کامیت‌ها به‌صورت local در `.work/rosa-store-v2` و `.work/rosa-admin` آماده‌اند.

## روش ۱ — از داخل همین سشن (توصیه‌شده)

1. چت جدیدی که Arena می‌خواهد باز کنید و GitHub رو دوباره وصل کنید.
2. در چت جدید بگویید:
   > «پچ‌های موجود در پوشه patches رو در ریپوهای .work اعمال و push کن»
3. اگر ورک‌اسپیس همین سشن باقی مانده باشد، فقط کافی است بگویید:
   > «rosa-store-v2 و rosa-admin رو push کن»
   (کامیت‌ها از قبل local هستند)

## روش ۲ — دستی روی کامپیوتر خودتان

```bash
# --- rosa-store-v2 ---
git clone https://github.com/mohsen-goli/rosa-store-v2.git
cd rosa-store-v2
git am rosa-store-v2-0001-tests-zustand-ci.patch
git push origin main

# --- rosa-admin ---
cd ..
git clone https://github.com/mohsen-goli/rosa-admin.git
cd rosa-admin
git am rosa-admin-0001-tests-ci.patch
git push origin main
```

اگر `git am` خطا داد (مثلاً conflict به دلیل تغییر جدید در ریپو):

```bash
git am --3way rosa-store-v2-0001-tests-zustand-ci.patch
# یا در صورت شکست کامل:
git am --abort
git apply -3 rosa-store-v2-0001-tests-zustand-ci.patch
git add -A && git commit -m "Add Vitest + RTL test suite, Zustand UI store and CI pipeline"
git push origin main
```

## نکته

بعد از push، Actions CI به‌صورت خودکار اجرا می‌شود (lint + test + build).
بج‌های README (CI سبز + تعداد تست‌ها) همین‌که Actions اجرا شود نمایش داده می‌شوند.
