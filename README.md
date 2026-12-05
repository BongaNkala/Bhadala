<p align="center"><img src="assets/bhadala-logo.jpg" alt="Bhadala - South African Payroll Software" width="420"></p>

# Bhadala

**South African payroll software for Windows.** A product of Thee Landlord (Pty) Ltd - Digital Solutions.

Bhadala is **free for up to 3 employees**; a licence key unlocks more. It runs PAYE, UIF and SDL payroll, prints A4 payslips, manages rosters and shifts with overtime, tracks leave and staff loans, and produces EMP201 and tax-certificate summaries. Your data stays on your computer.

## Features
- Monthly, fortnightly or weekly payroll runs
- BCEA-style A4 payslips with year-to-date totals and PDF export
- Weekly roster and shift types with overtime flagged and imported into payroll
- Leave balances and staff loan repayments
- EMP201 summary, tax-certificate summary and bank payment CSV
- Automatic safety backups, backup and restore
- South African ID number validation
- Editable tax tables (2026/27 defaults)

## Install
Download the latest `Bhadala-Setup-x.y.z.exe` from [Releases](../../releases/latest) and run it. Windows may show a SmartScreen warning because the installer is not yet code-signed: choose **More info, then Run anyway**.

## Build from source
```
npm ci
npm start                # run the app
npx electron-builder --win nsis --x64   # build the installer into dist/
```
Pushing a tag such as `v0.5.0` builds the installer on GitHub Actions and attaches it to the release.

## Important
Tax tables are estimates based on published SARS figures. Verify them against SARS before running live payroll. Bhadala does not submit returns to SARS.
