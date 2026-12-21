# rpcnode.ir | راهنمای بازبینی ژپتو

فاز سوم در حد نمونهٔ آزمایشگاهی به بازبینی رسیده است. چهار شاخهٔ phase03 به مقصد main را کنار هم بررسی کنید. برای بازسازی محلی چهار مخزن را با نام‌های زیر در یک پوشهٔ مشترک قرار دهید.

- [Omega-Gateway #1](https://github.com/OmegaShell/Omega-Gateway/pull/1) · [تغییرات فاز سوم](https://github.com/OmegaShell/Omega-Gateway/commit/6f316a5)
- [OmegaIota #1](https://github.com/OmegaShell/OmegaIota/pull/1) · [تغییرات فاز سوم](https://github.com/OmegaShell/OmegaIota/commit/4ca721f)
- [OmegaPhi #1](https://github.com/OmegaShell/OmegaPhi/pull/1) · [تغییرات فاز سوم](https://github.com/OmegaShell/OmegaPhi/commit/9e3d758)
- [rpcnode.ir #1](https://github.com/OmegaShell/rpcnode.ir/pull/1) · [تغییرات فاز سوم](https://github.com/OmegaShell/rpcnode.ir/commit/bb79ddf)

در Iota و Phi اختلاف با main شامل تاریخچهٔ گردآوری منابع است. برای تشخیص تغییرات این فاز از پیوندهای کامیت بالا استفاده کنید.

## جریان درخواست و تصمیم معماری

rpcnode.ir درخواست گفتگو را به Gateway می‌فرستد. Gateway از Iota برای هویت و مجوز، از Phi برای رزرو و تسویه و از OpenCode برای اجرای مدل استفاده می‌کند. گفتگو و دفتر مصرف در دو فایل SQLite مستقل نگهداری می‌شوند.

پیشخوان و صفحهٔ کامل از customerChat و API هم‌مبدأ استفاده می‌کنند. /api/me مدل‌ها و هویت را می‌دهد. شناسهٔ گفتگو و انتخاب مدل در sessionStorage به کاربر وابسته‌اند. تاریخچه از /api/chats می‌آید و Gateway مالکیت را کنترل می‌کند. مسیر omegashell.github.io همچنان رفتار قبلی را دارد.

## شواهد و روش بررسی

از ریشه `node --check shared/omega-chat.js` موفق شد. برای رابط با API ساختگی `python3 test_chat.py` را با Playwright و Chromium اجرا کنید. آزمون مرورگر در این تحویل تکرار نشد.

در بازبینی تحویل روی omega-chain چهار آزمون واحد Iota و Phi و بررسی نحوی JavaScript موفق شدند. آزمون مستقل موتور و مرورگر در این نوبت تأیید نشدند.

طبق [گزارش آزمایش قبلی](https://github.com/OmegaShell/Omega-Gateway/blob/6f316a5fd47ecd1b872f01e5e56fc8adc467769e/ai/README.md)، دو حساب محلی، منع خواندن و حذف گفتگوی دیگری، سهمیه، منع درخواست تکراری، OpenCode با SmolLM2 و بازیابی گفتگو پس از بازخوانی مرورگر آزموده شدند. کیفیت مدل ارزیابی نشد. Keycloak، OpenFGA و OpenMeter فقط با شبیه‌سازی بررسی شدند.

## موارد باز

با دو حساب، تغییر صفحه و بازخوانی را بررسی کنید. قطع نمایش پاسخ توقف محاسبه را تضمین نمی‌کند. قبل از انتشار، تغییر حساب در همان مرورگر، پایان نشست و خطاهای شبکه را با پراکسی واقعی آزمایش کنید.

این نسخه برای عرضهٔ عمومی آماده نیست. Basic فقط روی loopback مجاز است. ابزارها باید بسته بمانند تا جداسازی در سطح سیستم‌عامل و مجوز اجرای ابزارها بررسی شود. آزمون زندهٔ سه سرویس خارجی و تأیید محیط staging باقی مانده است.

## Phase 03 demo update

Xi opens the existing hosted /psi/ Explorer. The local psi/ page describes analytics. Xi may read the independent Psi HTTP API without importing its UI. A read-only check of /psi-api/v1/psi returned stats, latest TRON USDT transfers, block 89058178 and a KYT report with risk_score, risk_tier, indicators and coverage. Address profiling, graph and path are unconfirmed. No upstream changes.

Publish the static phase03 snapshot to OmegaShell/omega-phase03-preview only. The existing main Pages site stays separate. Integrated chat runs under /lab/phase03/ with its own web credentials.

[Static preview](https://omegashell.github.io/omega-phase03-preview/) · [Private demo](https://omegashell.omegadn.ir/lab/phase03/)

Chromium at 390 × 844 CSS pixels, DPR 2 on Pages: [Dashboard](mobile/dashboard.png), [Drawer](mobile/sidebar.png), [Psi](mobile/psi.png). Drawer content stayed within its width at 320, 360, 390, 430 and 1280 px. HTTPS browser test under /lab/phase03/ai.html recovered the same answer and usage after reload. Use only synthetic prompts on the shared demo account.

## Current live verification — supersedes earlier mock-only results

[Pages](https://omegashell.github.io/omega-phase03-preview/) · [Iota](https://omegashell.omegadn.ir/lab/phase03/iota/) · [Phi](https://omegashell.omegadn.ir/lab/phase03/finance/) · [Accounting](https://omegashell.omegadn.ir/lab/phase03/phi/)

Both lab principals logged in, used SmolLM2, recovered history on reload, saved preferences and logged out. Unknown model denied (403), foreign chat hidden (404), logged-out API denied (401). Iota and Phi matched on mobile Chromium at 390 CSS px. The final OpenMeter subject totals were 5 and 2 successful requests with 95 and 98 trial units remaining. These are test snapshots. Live Keycloak, OpenFGA and OpenMeter replace the previous mocked service boundaries in this lab. Payment, invoicing, wallet ownership and production SSO remain unverified. The existing accounting app rendered for both accounts. Its ledger stays separate.

## Product controls

[Phase 03 sidebar, Chromium results, screenshots and remaining integration work](sidebar/README.md)
