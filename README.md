[فارسی](/README.md) | [English](/README.en.md) | [العربية](/README.ar_EG.md) | [中文](/README.zh_CN.md) | [Español](/README.es_ES.md) | [Русский](/README.ru_RU.md) | [Türkçe](/README.tr_TR.md)

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./media/3x-ui-dark.png">
    <img alt="3x-ui" src="./media/3x-ui-light.png">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/ArminKz79/3x-ui-pro/releases"><img src="https://img.shields.io/github/v/release/ArminKz79/3x-ui-pro?include_prereleases" alt="Release"></a>
  <a href="https://github.com/ArminKz79/3x-ui-pro/actions"><img src="https://img.shields.io/github/actions/workflow/status/ArminKz79/3x-ui-pro/release.yml.svg" alt="Build"></a>
  <a href="#"><img src="https://img.shields.io/github/go-mod/go-version/ArminKz79/3x-ui-pro.svg" alt="GO Version"></a>
  <a href="https://github.com/ArminKz79/3x-ui-pro/releases/latest"><img src="https://img.shields.io/github/downloads/ArminKz79/3x-ui-pro/total.svg" alt="Downloads"></a>
  <a href="https://www.gnu.org/licenses/gpl-3.0.en.html"><img src="https://img.shields.io/badge/license-GPL%20V3-blue.svg?longCache=true" alt="License"></a>
  <a href="https://pkg.go.dev/github.com/mhsanaei/3x-ui/v3"><img src="https://pkg.go.dev/badge/github.com/mhsanaei/3x-ui/v3.svg" alt="Go Reference"></a>
  <a href="https://docs.sanaei.dev"><img src="https://img.shields.io/badge/docs-docs.sanaei.dev-22d3ee" alt="Documentation"></a>
</p>

<div dir="rtl">

# 3x-ui-pro

**3x-ui-pro** یک فورک از پنل متن‌باز [3x-ui](https://github.com/MHSanaei/3x-ui) (ساخته‌ی MHSanaei) است؛ پنل تحت وب برای مدیریت سرورهای [Xray-core](https://github.com/XTLS/Xray-core) با پشتیبانی از چندین پروتکل پروکسی و VPN. این فورک بر پایه‌ی نسخه‌ی **v3.13.0** است و چند قابلیت کاربردی به آن اضافه یا برگردانده شده است.

> [!IMPORTANT]
> این پروژه فقط برای استفاده‌ی شخصی و آموزشی است. لطفاً از آن برای اهداف غیرقانونی استفاده نکنید.

## ویژگی‌های اختصاصی این فورک

- **تب‌های Fragmentation و Noises در Sub Formats.** نسخه‌ی اصلی این دو تب را با تب *Final Mask* عوض کرده بود. در این فورک رفتار نسخه‌ی v3.2.7 برگشته است: تب‌های *Fragmentation* و *Noises* و همچنین اوتباند freedom با نام `direct_out` (با `fragment` و `noises` و `sockopt.dialerProxy`) در سابسکریپشن‌های JSON.
- **حذف کامل اسپانسر.** نه بنر اسپانسر در صفحه‌ی ورود و داشبورد هست و نه صفحه‌ی *Sponsors* یا گزینه‌ای در منو و پالت فرمان. رابط کاربری تمیزتر است.
- **ضریب مصرف برای هر اینباند.** در فرم هر اینباند فیلد *ضریب مصرف* (از ۱ تا ۵۰ با گام ۰٫۲۵) هست. حجمی که از کلاینت کم می‌شود برابر ترافیک واقعی ضرب در این ضریب است.
  - حساب‌کتاب برای هر کلاینت و **هر اینباند جدا** انجام می‌شود. اگر یک کلاینت به چند اینباند با ضریب‌های متفاوت وصل باشد، حجم هر کدام درست حساب می‌شود.
  - وضعیت آنلاین، سرعت و اطلاع‌رسانی‌ها از ترافیک واقعی استفاده می‌کنند، نه ترافیک ضرب‌شده.
  - اینباندهای روی نودها ضریب خود را از نود می‌گیرند.
  - ایده‌ی این بخش از پروژه‌ی [Heimdall-Panel](https://github.com/foxiranm5-star/Heimdall-Panel) گرفته شده است.
- **نصب و به‌روزرسانی از همین مخزن.** اسکریپت‌های نصب و آپدیت و به‌روزرسانی داخلی پنل، فایل‌ها را از Releaseهای این مخزن می‌گیرند، نه از مخزن اصلی.

این فورک خودکار با مخزن اصلی هماهنگ نمی‌شود. نسخه‌های جدید 3x-ui به‌صورت دستی ادغام می‌شوند. اعتبار پنل متعلق به [MHSanaei](https://github.com/MHSanaei) و مشارکت‌کنندگان 3x-ui است. لایسنس این پروژه مثل مخزن اصلی **GPL-3.0** است.

## امکانات پنل

- **اینباندهای چندپروتکلی** — VLESS، VMess، Trojan، Shadowsocks، WireGuard، AmneziaWG، TUIC v5، Hysteria2، MTProto، HTTP، SOCKS، Dokodemo-door و TUN.
- **ترنسپورت و امنیت** — TCP، mKCP، WebSocket، gRPC، HTTPUpgrade و XHTTP با TLS، XTLS و REALITY.
- **مدیریت هر کلاینت** — سهمیه‌ی ترافیک، تاریخ انقضا، محدودیت IP، محدودیت HWID، وضعیت آنلاین، لینک اشتراک‌گذاری و QR کد.
- **آمار ترافیک** — برای هر اینباند، هر کلاینت و هر اوتباند، با امکان ریست.
- **چند نود** — مدیریت چند سرور از یک پنل.
- **اوتباند و مسیریابی** — WARP، NordVPN، قوانین مسیریابی سفارشی، بالانسر و زنجیره‌ی پراکسی.
- **سرور سابسکریپشن داخلی** — خروجی لینک، JSON و Clash بر اساس User-Agent کلاینت.
- **ربات تلگرام و دیسکورد** برای مدیریت و نظارت از راه دور.
- **API** با توکن‌های محدودشده و مرجع API داخل پنل.
- **ذخیره‌سازی** — SQLite (پیش‌فرض) یا PostgreSQL.
- **۱۴ زبان** با تم تیره و روشن، و امکان نصب به‌صورت PWA.

## اسکرین‌شات‌ها

<details>
<summary>برای باز شدن کلیک کنید</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./media/01-overview-dark.png">
  <img alt="Overview" src="./media/01-overview-light.png">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./media/02-add-inbound-dark.png">
  <img alt="Inbounds" src="./media/02-add-inbound-light.png">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./media/03-add-client-dark.png">
  <img alt="Add client" src="./media/03-add-client-light.png">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./media/05-add-nodes-dark.png">
  <img alt="Configs" src="./media/05-add-nodes-light.png">
</picture>

</details>

## نصب

<div dir="ltr">

```bash
bash <(curl -Ls https://raw.githubusercontent.com/ArminKz79/3x-ui-pro/main/install.sh)
```

</div>

برای نصب یک نسخه‌ی مشخص، تگ آن را به انتهای دستور اضافه کنید (مثلاً `v1.1.1`):

<div dir="ltr">

```bash
bash <(curl -Ls https://raw.githubusercontent.com/ArminKz79/3x-ui-pro/main/install.sh) v1.1.1
```

</div>

در حین نصب نام کاربری، رمز عبور و مسیر دسترسی تصادفی ساخته می‌شود. بعد از نصب با دستور `x-ui` منوی مدیریت باز می‌شود (شروع و توقف سرویس، دیدن یا ریست اطلاعات ورود، مدیریت SSL و غیره).

هر فایل Release یک فایل `.sha256` کنار خودش دارد. نصب و آپدیت قبل از اجرا آرشیو را با آن تطبیق می‌دهند و در صورت ناهماهنگی متوقف می‌شوند.

### به‌روزرسانی

<div dir="ltr">

```bash
bash <(curl -Ls https://raw.githubusercontent.com/ArminKz79/3x-ui-pro/main/update.sh)
```

</div>

قبل از به‌روزرسانی از دیتابیس (`/etc/x-ui/x-ui.db`) نسخه‌ی پشتیبان بگیرید. اگر از 3x-ui اصلی مهاجرت می‌کنید هم همین دستور را اجرا کنید و اول روی یک سرور تست امتحان کنید.

### نصب بدون نظارت

نصب‌کننده به‌صورت غیرتعاملی (مثلاً برای cloud-init) هم کار می‌کند. متغیر `XUI_NONINTERACTIVE=1` را بگذارید (یا بدون TTY اجرا کنید) تا بدون هیچ سؤالی نصب شود و اطلاعات ورود تصادفی در `/etc/x-ui/install-result.env` نوشته شود. جزئیات در پوشه‌ی [`deploy/`](deploy/) است.

## سیستم‌عامل‌ها و معماری‌ها

**سیستم‌عامل:** Ubuntu، Debian، Armbian، Fedora، CentOS، RHEL، AlmaLinux، Rocky Linux، Oracle Linux، Amazon Linux، Arch، Manjaro، openSUSE، Alpine و Windows.

**معماری:** `amd64` · `386` · `arm64` · `armv7` · `armv6` · `armv5` · `s390x`.

## پایگاه داده

- **SQLite** (پیش‌فرض) — یک فایل در `/etc/x-ui/x-ui.db`. بدون نیاز به تنظیم، مناسب بیشتر سرورها.
- **PostgreSQL** — برای تعداد کلاینت زیاد یا چند نود. نصب‌کننده می‌تواند آن را نصب کند یا به یک سرور موجود وصل شود.

انتخاب پایگاه داده با متغیرهای محیطی زیر است (نصب‌کننده آن‌ها را در `/etc/default/x-ui` می‌نویسد):

<div dir="ltr">

```
XUI_DB_TYPE=postgres
XUI_DB_DSN=postgres://xui:password@127.0.0.1:5432/xui?sslmode=disable
```

</div>

انتقال از SQLite به PostgreSQL:

<div dir="ltr">

```bash
x-ui migrate-db --dsn "postgres://xui:password@127.0.0.1:5432/xui?sslmode=disable"
# بعد XUI_DB_TYPE و XUI_DB_DSN را در /etc/default/x-ui بگذارید و ری‌استارت کنید:
systemctl restart x-ui
```

</div>

فایل SQLite دست‌نخورده می‌ماند. بعد از اطمینان از کار کردن پایگاه جدید، خودتان آن را پاک کنید.

## Docker

> [!NOTE]
> این فورک ایمیج Docker منتشر نمی‌کند. ایمیج `ghcr.io/mhsanaei/3x-ui` مال مخزن اصلی است و تغییرات این فورک را ندارد. برای استفاده از این فورک در Docker، ایمیج را از همین مخزن با `Dockerfile` بسازید.

اگر Docker را برای محدودیت IP با Fail2ban استفاده می‌کنید، کانتینر به قابلیت `NET_ADMIN` نیاز دارد (در `docker-compose.yml` از قبل تنظیم شده است).

## متغیرهای محیطی مهم

| متغیر | توضیح | پیش‌فرض |
| --- | --- | --- |
| `XUI_DB_TYPE` | نوع دیتابیس: `sqlite` یا `postgres` | `sqlite` |
| `XUI_DB_DSN` | آدرس اتصال PostgreSQL | — |
| `XUI_DB_FOLDER` | پوشه‌ی فایل SQLite | `/etc/x-ui` |
| `XUI_INIT_WEB_BASE_PATH` | مسیر اولیه‌ی پنل | `/` |
| `XUI_ENABLE_FAIL2BAN` | اعمال محدودیت IP با Fail2ban | `true` |
| `XUI_LOG_LEVEL` | سطح لاگ: `debug`، `info`، `warning`، `error` | `info` |
| `XUI_DEBUG` | حالت دیباگ | `false` |

فهرست کامل در [مستندات 3x-ui](https://docs.sanaei.dev/fa) آمده است.

## مستندات

مستندات کامل (نصب، تنظیمات، API) در **[docs.sanaei.dev](https://docs.sanaei.dev/fa)** است. این مستندات برای پروژه‌ی اصلی است و بیشتر آن برای این فورک هم درست است.

## مشارکت

مشارکت خوش‌آمد است. قبل از ثبت Issue یا Pull Request [راهنمای مشارکت](/CONTRIBUTING.md) را بخوانید.

## قدردانی

- [MHSanaei](https://github.com/MHSanaei) و مشارکت‌کنندگان [3x-ui](https://github.com/MHSanaei/3x-ui)، سازندگان پنل اصلی.
- [alireza0](https://github.com/alireza0/)
- [Heimdall-Panel](https://github.com/foxiranm5-star/Heimdall-Panel) برای ایده‌ی ضریب مصرف.
- [Iran v2ray rules](https://github.com/FDeghy/Iran-v2ray-rules) (لایسنس **GPL-3.0**): قوانین مسیریابی v2ray/xray با دامنه‌های ایرانی.
- [Russia v2ray rules](https://github.com/runetfreedom/russia-v2ray-rules-dat) (لایسنس **GPL-3.0**): قوانین مسیریابی بر پایه‌ی دامنه‌ها و آدرس‌های مسدودشده‌ی روسیه.

## لایسنس

[GPL-3.0](LICENSE)

</div>
