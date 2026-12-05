# Bhadala licensing (vendor guide)

**Model:** free for up to **3 employees**, paid above that.

| Plan | Price | Employees |
|---|---|---|
| Free | R0, no time limit | up to 3 |
| Pro Monthly | **R149 per month** | unlimited |
| Pro Yearly | **R999 per year** (saves R789, about R83 a month) | unlimited |

The free limit is `FREE_EMPLOYEES` in `license.js`. The prices shown in the app are `PRICE` in `index.html` (and the website pricing section). Decide whether your prices include VAT and say so on the website and invoices.

## How it works
- A licence key is a signed token (`BHD1-...`) holding the customer name, email, employee limit and expiry date.
- The app checks the signature offline with the public key in `license-public.js`. Only the private key in `keys/private.pem` can create valid keys.
- Without a valid key: up to 3 employees. Over the limit (or after a key expires), the app stays usable for viewing and backups, but finalizing payroll, payslips and payment/tax exports are locked.

## First-time setup (do this before you sell anything)
1. `node tools/license-tool.js init --force` creates **your own** key pair. The private key I used for the first test build was generated in a shared build environment, so replace it.
2. Back up `keys/private.pem` somewhere safe (not on GitHub). If you lose it you cannot issue keys. If it leaks, anyone can create keys.
3. Rebuild the installer (`npx electron-builder --win nsis --x64`) so it contains your new public key.

## Selling a licence
Quickest way:
```
node tools/license-tool.js issue --name "ACME Pty Ltd" --email boss@acme.co.za --plan yearly
node tools/license-tool.js issue --name "ACME Pty Ltd" --email boss@acme.co.za --plan monthly
```
A monthly key lasts 1 month plus 3 days' grace, a yearly key 1 year plus 7 days (change with `--grace N`). The app warns the customer 14 days before expiry. Renewal = issue a new key (same command) after payment and email it. Customers who do not renew drop back to the free plan (3 employees), and keep access to their data and backups.

Payment: send a payment link or EFT details, and issue the key once payment shows. Keep each customer's invoice number next to their line in `keys/issued.csv`. Custom limits are still possible:
```
node tools/license-tool.js issue --name "ACME Pty Ltd" --email boss@acme.co.za --max 10 --years 1
node tools/license-tool.js issue --name "Big Co" --email it@bigco.co.za --max 0 --perpetual     (0 = unlimited)
```
Email the printed key to the customer. They paste it under **Licence** in the app. Every key is logged in `keys/issued.csv`.
Suggested tiers: up to 10, up to 25, up to 50, unlimited. Renewal = issue a new key with a later expiry.

## Keeping the source private
A public GitHub repository lets anyone read the code and remove the checks. Before selling:
1. Make `BongaNkala/Bhadala` **private** (Settings > Danger Zone).
2. Publish installers in a separate public repo (for example `Bhadala-Releases`) that contains no source, or host the installer on your website.
3. Point the website download button there.

## Honest limits
Desktop apps cannot be made uncrackable. This stops casual copying and makes paying simple. Your real protection is value: yearly tax-table updates, support and the legal licence terms. Have an attorney finalise your end-user agreement and refund policy.
