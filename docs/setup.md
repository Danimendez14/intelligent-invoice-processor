# Local setup

## Prerequisites

- Docker with Compose v2; Docker Desktop with WSL 2 is one Windows option.
- An n8n version that supports the node versions in the export. Match the version of the working instance when possible. The export was imported successfully in n8n 2.49.9 using the CLI. Docker Compose startup and the Google integration are separate checks.
- A dedicated Google test mailbox that already contains synthetic invoices, a test spreadsheet, a test Drive folder, and Gemini API access. No account credentials are included.

## Start an isolated instance

From the repository root:

```sh
cp .env.example .env
docker compose config -q
docker compose up -d
```

In PowerShell, use `Copy-Item .env.example .env` for the first command. Set `N8N_VERSION` in `.env` to a compatible pinned tag. The example uses a separate Docker project/volume, binds to loopback, and defaults to `http://localhost:5679` so it does not overlap the usual port 5678. Complete the n8n owner setup locally. Stop the test container with `docker compose stop`; do not use `down -v` unless you intend to delete its test data.

## Connect the nodes

1. In a Google Cloud project you control, enable Gmail, Google Sheets, and Google Drive APIs. For self-hosted n8n, configure custom single-service Google OAuth credentials. Copy the redirect URL shown by your n8n credential editor exactly into the Google OAuth client, and add the test user if your consent screen requires it.
2. In n8n, create Gmail OAuth2, Google Sheets OAuth2, Google Drive OAuth2, and Google Gemini API credentials. Keep secrets in n8n's credential store. Confirm the Gemini model selected in the import is available to your account; if you choose a substitute model, rerun extraction tests.
3. In a **new test workflow**, use **Import from File** to load `workflow/intelligent-invoice-processor.json`. Do not publish it. Select the Gmail credential for **Gmail Trigger** and Gemini credential for **Google Gemini Chat Model**.
4. Replace `SET_SPREADSHEET_ID` by selecting the same test spreadsheet in all four Google Sheets nodes. Select **Invoices** for **Check Duplicate Invoice** and the final validated append, **Review Queue** for the review append, and **Duplicates** for the duplicate append. Reopen each node after selecting the test tab; confirm its column mappings and the lookup filters were retained. Keep the duplicate lookup matching both fields.
5. In **Upload file**, replace `SET_VALIDATED_FOLDER_ID` by selecting the intended test drive and folder (for example, **Validated Invoices**). Confirm the node uses binary property `attachment_0`. If the Drive output does not include `webViewLink`, treat source-link verification as failed rather than claiming the link works.
6. Run the [manual verification checklist](verification.md) with synthetic data and the test copy only. Do not send or forward email unless the account owner explicitly authorizes it.

## Google Sheets headers

Paste the respective tab-separated line into cell A1. Keep identifier, date, and currency columns as plain text where possible, and ensure that the lookup columns match the header spellings exactly.

**Invoices**
```text
invoice_number	supplier_name	invoice_date	due_date	currency	subtotal	tax	total	validation_status	processed_at	validation_errors	pdf_link
```

**Duplicates**
```text
invoice_number	supplier_name	invoice_date	due_date	currency	subtotal	tax	total	validation_status	processed_at	validation_errors
```

**Review Queue**
```text
invoice_number	supplier_name	invoice_date	due_date	currency	subtotal	tax	total	validation_status	processed_at	validation_errors	review_reason
```

## Official references

- [n8n Docker Compose installation](https://docs.n8n.io/deploy/host-n8n/install-options/install-using-docker-compose)
- [n8n workflow export and import](https://docs.n8n.io/build/manage-workflows/export-and-import)
- [n8n Google OAuth2 credentials](https://docs.n8n.io/integrations/builtin/credentials/google/oauth-single-service)
- [n8n Google Gemini credentials](https://docs.n8n.io/integrations/builtin/credentials/googleai/)
