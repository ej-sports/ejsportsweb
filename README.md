# EJ Sports Engineering

Company website and product catalogue for EJ Sports Engineering.

Live site: [https://ejsports.com.sg](https://ejsports.com.sg)

## What this site does

- Public pages: home, about, portfolio, services, contact
- Shop: browse products by sport and category
- Cart and enquiry checkout
- Customer login and registration
- Admin: products, sports, categories, carousel, best sellers, and orders

Admin access is granted when a logged-in user has `profiles.role = 'admin'` in Supabase.

## Accounts

The master email for this project is `ejsports.tech@gmail.com`.

| Account | For | How to login |
| --- | --- | --- |
| Gmail | Password resets and invites | [gmail.com](https://gmail.com) |
| GitHub | Source code | [github.com](https://github.com) → `ej-sports/ejsportsweb` |
| Netlify | Hosting | [app.netlify.com](https://app.netlify.com) |
| Supabase | Database, auth, image storage | [supabase.com](https://supabase.com) |
| Website admin | Manage shop content | [https://ejsports.com.sg/login](https://ejsports.com.sg/login) |

Keep passwords and recovery codes outside this repository.

GitHub, Netlify, and Supabase should be opened with the EJ Sports account. If a service was created with **Continue with GitHub**, sign in through GitHub. Otherwise use `ejsports.tech@gmail.com` and that service's password.

## Local setup

```bash
npm install
npm start
```

The local site runs at [http://localhost:3000](http://localhost:3000).

Create a `.env` file in the project root:

```
REACT_APP_SUPABASE_URL=
REACT_APP_SUPABASE_ANON_KEY=
REACT_APP_RESEND_API_KEY=
```

These values are also set in Netlify under the site environment variables.

## Deployment

- GitHub repo: `ej-sports/ejsportsweb`
- Production branch: `main`
- Hosting: Netlify
- Custom domain: `ejsports.com.sg`

A push to `main` should trigger a Netlify deploy.

## Database

Supabase holds products, orders, customer profiles, and uploaded images.

Useful SQL files:

- `supabase/carousel_slides.sql`
- `supabase/best_sellers.sql`
- `supabase/rls_policies.sql`

Storage bucket: `EJsports`

## Main routes

| Path | Page |
| --- | --- |
| `/` | Home |
| `/shop` | Product listing |
| `/products/:productId` | Product details |
| `/cart` | Cart and enquiry |
| `/login` | Login |
| `/register` | Register |
| `/orders` | Customer order history |
| `/admin` | Admin dashboard |
| `/admin/best-sellers` | Choose homepage Best Sellers |
