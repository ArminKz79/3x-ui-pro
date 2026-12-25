# 3x-ui-pro: یادداشت‌های فورک (فارسی)

<div dir="rtl">

راهنمای فنی برای هر کسی (انسان یا دستیار هوش مصنوعی) که این فورک را ادامه می‌دهد. نسخه‌ی انگلیسی: [FORK-NOTES.md](FORK-NOTES.md).

- فورک: https://github.com/ArminKz79/3x-ui-pro (عمومی، GPL-3.0)
- مخزن اصلی: https://github.com/MHSanaei/3x-ui. پایه‌ی فعلی: **v3.13.0** (ادغام دستی). نسخه‌ی فورک: **v1.1.1**.
- ساختار: بک‌اند Go در `internal/`، فرانت React/TypeScript در `frontend/`، ترجمه‌ها در `internal/web/translation/*.json` (۱۴ زبان).

## ۱. فورک چه چیزهایی را تغییر داده

### ۱.۱ فرگمنت و نویز (Sub Formats)
نسخه‌ی اصلی تب‌های *Fragmentation* و *Noises* را با *Final Mask* عوض کرده بود. فورک رفتار v3.2.7 را برگردانده است.
- فرانت: `SubscriptionFormatsTab.tsx`، `models/setting.ts`، `schemas/setting.ts` و فایل‌های generated و openapi.
- بک‌اند: `internal/sub/{controller,json_service,sub}.go`، `internal/web/entity/entity.go`، `internal/web/service/setting.go`.
- نتیجه: تنظیمات `subJsonFragment` و `subJsonNoises` و اوتباند freedom با نام `direct_out` (با `fragment`، `noises` و `sockopt.dialerProxy`) در سابسکریپشن JSON.

### ۱.۲ حذف اسپانسر
بنرهای اسپانسر صفحه‌ی ورود و داشبورد، صفحه‌ی `/sponsors`، گزینه‌های سایدبار و روتر و پالت فرمان، و کلید `menu.sponsors` در هر ۱۴ زبان حذف شد. فایل‌ها: `LoginPage.tsx`، `IndexPage.tsx`، `CommandPalette.tsx`، `panelRoutes.tsx`. کامپوننت‌های بی‌استفاده‌ی اسپانسر عمداً در پروژه مانده‌اند تا تفاوت کد کم باشد.

### ۱.۳ ضریب مصرف برای هر اینباند
پورت کامل پروژه‌ی https://github.com/foxiranm5-star/Heimdall-Panel با تطبیق. هر اینباند فیلد `UsageMultiplier` دارد (ستون `usage_multiplier`، پیش‌فرض 1.00، بازه‌ی ۱ تا ۵۰، گام ۰٫۲۵ در رابط، نرمال‌سازی با `normalizeInboundUsageMultiplier`).

طراحی:
- Xray هر کلاینت را زیر ایمیل آماری مخصوص هر اینباند می‌شمارد: `hmstat_<inboundId>_<هش ۱۶ کاراکتری>`. نگاشت در جدول `client_inbound_traffics` (مدل `ClientInboundTraffic`، `stat_email` یکتا) نگه‌داری می‌شود.
- تابع `addAccurateClientInboundTraffic` (در `internal/web/service/client_inbound_billing.go`، قلاب‌شده در ابتدای `addClientTraffic`) تغییر مصرف هر ایمیل آماری را به بایت قابل‌صورتحساب (ضرب در ضریب) تبدیل می‌کند و `client_traffics` (سهمیه و جمع) را با `database.ClampedAddExpr` به‌روز می‌کند.
- بایت واقعی همچنان وضعیت آنلاین، سرعت و اطلاع‌رسانی را تعیین می‌کند.
- `model.EnableRuntimeStatEmails()` (در `web.NewServer` صدا زده می‌شود) بازنویسی ایمیل را روشن می‌کند. `RuntimeClientEmailForInbound` پروتکل‌های WireGuard، MTProto، AmneziaWG و TUIC را رد می‌کند.
- `xray.RuntimeEmailResolver` (در init سرویس تنظیم می‌شود) ایمیل منطقی را در `AddUser` و `removeUser` به ایمیل اجرایی تبدیل می‌کند.
- ردیف‌های نگاشتِ گم‌شده خودکار بازسازی می‌شوند و ردیف‌های یتیم هنگام ساخت کانفیگ پاک می‌شوند.
- `GetOnlineUsers` خروجی `canonicalOnlineUsers(...)` را می‌دهد، پس لیمیت IP و لیست آنلاین‌ها ایمیل منطقی می‌بینند. `CanonicalClientTrafficDeltas` در `internal/web/job/xray_traffic_job.go` اعمال می‌شود.
- اینباندهای نود ضریب را از اسنپ‌شات نود می‌گیرند (`inbound_node.go`، `runtime/remote.go`).
- فایل‌های درگیر: `internal/database/model/*`، `internal/database/{db,migrate_data}.go`، `internal/web/service/{client_inbound_billing,inbound_traffic,client_traffic,xray,inbound,inbound_node}.go`، `internal/web/runtime/remote.go`، `internal/xray/api.go`، `internal/web/web.go`، فرم و ستون اینباند در فرانت، فایل‌های generated، openapi و ترجمه‌ها (`pages.inbounds.usageMultiplier` و `...Help`).

### ۱.۴ توزیع
- `install.sh`، `update.sh`، `x-ui.sh` و آپدیت داخلی پنل (`internal/web/service/panel/panel.go`) از Releaseهای `ArminKz79/3x-ui-pro` استفاده می‌کنند. در `install.sh` مقدار `min_version="1.0.0"` است.
- `.github/workflows/release.yml` فقط با پوش تگ `v*.*.*` بیلد می‌کند و `dev-latest` حذف شده است.
- `README.md` فارسی (پیش‌فرض) و `README.en.md` انگلیسی است. ایمیج Docker منتشر نمی‌شود.

## ۲. قواعد و نکته‌ها
- نسخه‌ی پنل از فایل `internal/config/version` (با یک خط جدید در انتها) می‌آید، **نه** از تگ گیت. قبل از تگ‌زدن فایل را بالا ببرید: `printf '1.1.1\n' > internal/config/version`.
- روند انتشار: بالا بردن نسخه، کامیت، پوش `main`، `git tag vX.Y.Z`، `git push origin vX.Y.Z` و صبر برای Release. پوش فایل‌های workflow توکن classic با دسترسی `repo` و `workflow` می‌خواهد. بعد از پوش توکن را پاک کنید و هرگز آن را در چت نفرستید.
- کامیت‌ها فقط با نام مالک ثبت شوند (`ArminKz79 <arminaabb@gmail.com>`)، بدون Co-Authored-By یا ردپای Claude.
- خطاهای قابل‌چشم‌پوشی در CI: Docker (نبود secret)، govulncheck (آسیب‌پذیری‌های کتابخانه‌ی استاندارد Go) و Docs Deploy (غیرفعال).
- بیلد جدید را اول روی سرور تست امتحان کنید، نه سرور اصلی.
- نسخه‌ی v1.0.1 از کامیتی ساخته شد که فایل version آن هنوز 1.0.0 بود (پنل v1.0.0 نشان می‌دهد). حذف آن Release و تگ بی‌خطر است.

## ۳. آپدیت از مخزن اصلی
```bash
git remote add upstream https://github.com/MHSanaei/3x-ui.git   # فقط بار اول
git fetch upstream --tags
git merge vX.Y.Z
```
- بدون تداخل: نسخه را بالا ببرید، پوش و تگ کنید.
- با تداخل (v3.13.0 هفت تداخل داشت): `install.sh` و `update.sh` (آدرس‌های فورک و `min_version` بماند)، `version`، `model.go` (فیلد `UsageMultiplier` بعد از `Total` در `Inbound` بماند)، `xray.go` (`pruneOrphanClientInboundTraffics` و `canonicalOnlineUsers` بماند)، `internal/xray/api.go` (قلاب `RuntimeEmailResolver` در `AddUser` و `removeUser` بماند)، `xray_traffic_job.go` (قلاب `CanonicalClientTrafficDeltas` بماند).
- بعد از ادغام: `cd frontend && npm ci && npx tsc --noEmit && npx oxlint src && npx vitest run --project unit`؛ بررسی کنید `Inbound.usageMultiplier` هنوز در openapi باشد؛ README و آدرس‌ها را ببینید؛ بیلد را به CI بسپارید.
- ادغام v3.13.0 type-check و تست فرانت شد و CI آن را بیلد کرد. تست‌های واحد Go را دستیار اجرا نکرد (محیط او نمی‌تواند Go را بیلد کند).

## ۴. یافته‌ها و تصمیم‌ها
- تأخیر حدود ۳۰ ثانیه از آنلاین به آفلاین طبیعی است (Xray حدود ۲۰ ثانیه + مهلت ۲۰ ثانیه‌ای پنل). پچ آفلاین سریع‌تر نوشته شد و مالک **آن را رد کرد**. اعمالش نکنید.
- لیمیت IP (`check_client_ip_job.go`) از API کاربران آنلاین Xray استفاده می‌کند و بر پایه‌ی IP است؛ چند دستگاه پشت یک NAT یک IP حساب می‌شوند و تغییر IP موبایل بن اشتباه می‌دهد. برای اجرا به fail2ban نیاز دارد.
- لیمیت HWID (قابلیت پنل اصلی) فقط هنگام دریافت اشتراک و با هدر `X-HWID` (اپ Happ و مشابه) اعمال می‌شود. v2rayNG آن را نمی‌فرستد و کانفیگ کپی‌شده آن را دور می‌زند.
- محدودکردن دقیق تعداد دستگاه هم‌زمان با Xray ممکن نیست و کاری روی آن انجام نشد.
- ShahanPanel برای لیمیت کاربر بررسی شد و به درد نخورد (محور آن SSH است و طراحی متفاوتی دارد).

</div>

## تغییر ID اینباند
مسیر `POST /panel/api/inbounds/:id/changeId` (فایل `inbound_change_id.go`، گزینه‌ی «تغییر ID» در منوی اینباند). فقط برای اینباند محلی و غیرفعال. حذف اینباند حالا شمارنده‌ی ID را به `MAX(id)` برمی‌گرداند. روی پنلی که خودش نود یک پنل اصلی است استفاده نشود.
