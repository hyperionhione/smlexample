# Shotts Motorz portal

Run `npm run dev` and open port 5173. No install step is needed. Keep the port private. This demo uses browser storage at the current origin. It has no shared database or backup service.

## Adding a module

1. Add a browser ES module alongside expenses.js. Export an object with name, mount(context), create() and exportAll().
2. Import it in app.js and add it to the modules array. The menu is generated from this array. Register its static files in the server.cjs allowlist.
3. Render in context.root and bind context.search.oninput. Use context.show(title, html) for the side panel and context.notify(message) for status. Escape all user content with esc. Keep module state local and replace handlers on each mount.
4. Reuse store.js for shared transaction data. Maintain compatibility with smDemo1 records. Save integer pence and whole minutes. A record has one id and one kind. Kinds 0 to 3 are expense, internal labour, purchase and sale. Link future modules by ID instead of copying a transaction.
5. Check existing records, creation, editing, duplicate, filters, sorting, CSV, reload and switching modules. Verify 150 minutes at £18 per hour is £45 and never also counted in paid bills.

## Expenses

expenses.js manages the register, breakdown and supplier filters. entries.js owns the entry forms. portal.css and icons.js provide shared UI. Totals reflect the filtered register, including rows outside the initial eight. Operating expenses include unpaid bills. Vehicle purchases, labour allocations and sales have separate totals.
