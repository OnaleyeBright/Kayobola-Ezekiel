# Portfolio studio setup

The app uses the Supabase project connected in Make. A project connection supplies
the browser's public key; it does not apply migrations or authorize any users.
No admin credentials or service-role key belong in the browser.

## Enable the studio

1. In the connected project's **SQL Editor**, run
   `supabase/migrations/20261215000000_portfolio_cms.sql`, then
   `supabase/migrations/20261215000100_portfolio_seed.sql`. Alternatively apply
   both files with your linked Supabase CLI. The seed only inserts missing rows.
2. In **Authentication → Users**, create or invite the administrator. Use the
   UUID shown for that user, then run this in SQL Editor as the project owner:

   ```sql
   insert into public.portfolio_admins (user_id)
   values ('REPLACE_WITH_AUTH_USER_UUID'::uuid)
   on conflict do nothing;
   ```

3. Sign in at `/admin/login`. Keep public account signup disabled if the studio
   is the only feature using accounts. Public reviews do not require an account.
4. On external static hosting, configure a browser history fallback to
   `index.html` for routes such as `/admin/projects` and `/work`.

No Make edge function deploy is needed for the CMS: the browser uses Supabase
Auth, database operations protected by RLS, and private Storage.

## Content and permissions

- Six published project rows are seeded. Their ordered artwork references use the
  original files in `public/artwork`. Existing public designs remain unchanged.
- Each project owns its ordered artwork metadata, including captions and alt text,
  in its row. Fintech and Health reuse the same project arrays on their topic
  pages. Church's recap and collection are stored in the site record.
- Uploaded originals use a private bucket. Signed URLs expire after 15 minutes;
  removing a reference stops new public URLs from being issued. Existing signed
  URLs remain valid until expiry. Bundled original assets were already public;
  unpublishing a project removes the listing, not the bundled files.
- Removing artwork detaches it from the collection without destroying a file
  that might still be used as another project’s cover. Unreferenced uploads may
  be removed from Storage by a project maintainer after confirming no references.
- Public visitors cannot set review status. The review RPC creates pending
  records; only allowlisted users can moderate them. For a high-traffic launch,
  add bot protection or rate limiting to the public submission path.
- Until setup is complete the public portfolio retains the shipped archive.
  The studio fails closed if admin authorization cannot be verified. Revoke an
  administrator by removing their row from `portfolio_admins`.
