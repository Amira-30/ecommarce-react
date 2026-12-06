# FreshCart - React E-commerce App

A complete e-commerce front end built with React for the Route Academy React assignment.
It uses the FreshCart API (the same collection documented in the assignment's Postman link)
and covers authentication, the homepage, product / brand / category listing and details,
cart, wishlist, both payment methods and the orders page.

---

## 1. How to run it

Requirements: Node.js 18 or newer and npm.

```bash
npm install
npm start
```

The app opens on http://localhost:3000.

Other scripts:

```bash
npm run build     # production build in /build
```

The project was built and tested with Node 22 and npm 10. `npm install` and `npm start`
are enough; there is nothing else to configure and no environment file to create.

---

## 2. What is implemented

| Requirement | Where it lives | API endpoints used |
| --- | --- | --- |
| **Login** | `src/pages/Login.jsx` | `POST /auth/signin`, `GET /auth/verifyToken` |
| **Register** | `src/pages/Register.jsx` | `POST /auth/signup` |
| **Forgot password** | `src/pages/ForgotPassword.jsx` (3 steps: email, code, new password) | `POST /auth/forgotPasswords`, `POST /auth/verifyResetCode`, `PUT /auth/resetPassword` |
| **Change password** | `src/pages/ChangePassword.jsx` | `PUT /users/changeMyPassword` |
| **Homepage** | `src/pages/Home.jsx` | `GET /categories`, `GET /products?sort=-sold`, `GET /brands` |
| **Products listing** | `src/pages/Products.jsx` | `GET /products` (pagination, sort, brand and category filters) |
| **Product details** | `src/pages/ProductDetails.jsx` | `GET /products/:id`, `GET /products/:id/reviews`, `POST /products/:id/reviews` |
| **Brands listing** | `src/pages/Brands.jsx` | `GET /brands` |
| **Brand details** | `src/pages/BrandDetails.jsx` | `GET /brands/:id`, `GET /products?brand=:id` |
| **Categories listing** | `src/pages/Categories.jsx` | `GET /categories` |
| **Category details** | `src/pages/CategoryDetails.jsx` | `GET /categories/:id`, `GET /categories/:id/subcategories`, `GET /products?category=` / `?subcategory=` |
| **Cart: display** | `src/pages/Cart.jsx` | `GET /cart` |
| **Cart: add** | product cards and product details | `POST /cart` |
| **Cart: update quantity** | `src/pages/Cart.jsx` | `PUT /cart/:productId` |
| **Cart: remove / clear** | `src/pages/Cart.jsx` | `DELETE /cart/:productId`, `DELETE /cart` |
| **Wishlist: display** | `src/pages/Wishlist.jsx` | `GET /wishlist` |
| **Wishlist: add / remove** | heart button on every product card | `POST /wishlist`, `DELETE /wishlist/:productId` |
| **Payment: cash** | `src/pages/Checkout.jsx` | `POST /orders/:cartId` |
| **Payment: online** | `src/pages/Checkout.jsx` (redirects to the Stripe session) | `POST /orders/checkout-session/:cartId?url=...` |
| **Orders page** | `src/pages/AllOrders.jsx` + `src/pages/OrderDetails.jsx` | `GET /orders?user=:userId`, `GET /orders/:id` |
| Extra: saved addresses | `src/pages/Checkout.jsx` | `GET /addresses`, `POST /addresses`, `DELETE /addresses/:id` |
| Extra: product reviews | `src/pages/ProductDetails.jsx` | `GET /products/:id/reviews`, `POST /products/:id/reviews` |

Protected pages (`/cart`, `/wishlist`, `/checkout`, `/allorders`, `/orders/:id`,
`/change-password`) redirect to the login page when nobody is signed in, and back to
the page the user asked for after login.

---

## 3. Project structure

```
src/
  api/
    client.js          Axios instance: base URL + token header + readable error messages
    products.js        Helper that loads the full catalogue (used by the search)
  components/
    Navbar.jsx         Logo, links, search, wishlist / cart badges, account menu
    Footer.jsx         Site footer
    ProductCard.jsx    Product card: image, price, rating, wishlist heart, add to cart
    RatingStars.jsx    Star rating display
    Pagination.jsx     Page numbers for any list
    ProtectedRoute.jsx Redirects guests to the login page
    Loader.jsx         Loading spinner
    EmptyState.jsx     Empty / not found states
    Icons.jsx          Inline SVG icons (no icon font dependency)
  context/
    AuthContext.js     Token, user, login, register, logout, token check on load
    CartContext.js     Cart state + add / update / remove / clear / refresh
    WishlistContext.js Wishlist state + add / remove / toggle
    ToastContext.js    Small toast notifications
  pages/               One file per page (listed in the table above)
  utils/
    auth.js            localStorage session helpers + JWT decoding
    format.js          Price, date, discount and image helpers
  App.js               All routes
  index.js             App bootstrap (providers + Bootstrap CSS)
  index.css            Theme and layout styles
public/index.html      Page shell
```

---

## 4. How the main flows work

**Authentication.** `POST /auth/signin` returns a JWT. The token and the user object are
stored in `localStorage`, and an Axios interceptor adds the `token` header to every
request afterwards. On first load `AuthContext` calls `GET /auth/verifyToken`, so an
expired or revoked token never looks like a valid session. Logout clears storage.

**Cart.** The cart lives on the server. Every change (`POST`, `PUT`, `DELETE /cart...`)
is followed by a fresh `GET /cart`, because the create/update responses return the
product ids while `GET /cart` returns the full product objects the UI needs.

**Checkout.** The form collects the shipping address, offers saved addresses, and lets
the user pick cash or online payment.
- Cash: `POST /orders/:cartId` creates the order, the cart is emptied and the user lands
  on the orders page.
- Online: `POST /orders/checkout-session/:cartId?url=<current origin>` returns a Stripe
  session; the browser is redirected to it. The API builds its success and cancel URLs
  from the `url` parameter, which is why the app passes `window.location.origin` (the
  success page is `/allorders` and the cancel page is `/cart`, both routes exist).

**Search.** The API's `keyword` parameter returns no results on this deployment, so the
search fetches the whole catalogue (56 products, two pages) once and filters it in the
browser by title, description, brand, category and subcategory. Brand and category
filters still go through the API.

**Orders.** `GET /orders` returns every order on the server, so the page passes
`?user=<logged user id>` to get only the signed-in user's orders, newest first, with
pagination. `GET /orders/:id` shows one order with its items, address and totals.

---

## 5. Notes about the API

- **Base URL:** `https://ecommerce.routemisr.com/api/v1`. This is the host that serves the
  Route Academy FreshCart API today (the older `route-ecommerce.onrender.com` host is
  suspended). It is defined once in `src/api/client.js`.
- **`limit` is capped at 50** per request, so the full catalogue is collected page by page.
- **Coupons** (`/coupons/applyCoupon`) answer 403 for normal users on this deployment, so
  the cart has no coupon field rather than a button that always fails.
- **`GET /users/profile`** returns 400 on this deployment, so there is no profile page;
  changing the password uses `PUT /users/changeMyPassword`, which works.
- **Online payment** requires the Stripe test page; use the card `4242 4242 4242 4242` with
  any future date and any CVC when testing the online flow.
- The demo database is shared by everyone using the course API, so product names repeat
  and orders from other students exist. The orders page filters by the logged-in user.

---

## 6. Manual test checklist

1. `npm install && npm start`, open http://localhost:3000 - homepage loads with categories,
   best sellers and brands.
2. Register a new account, or log in with an existing one.
3. Products page: search, sort, filter by category and brand, change page.
4. Open a product: gallery, price, rating, add to cart, add to wishlist, write a review.
5. Cart: change quantity, remove an item, clear the cart, go to checkout.
6. Checkout with **cash** - order is created and appears on the orders page.
7. Checkout with **online** - Stripe test page opens; pay with 4242 4242 4242 4242.
8. Wishlist page shows the saved products and can remove them.
9. Change password, then log in again with the new password.
10. Forgot password: request a code, verify it, set a new password.

---

## 7. Design

Bootstrap 5 grid and components plus a small custom stylesheet: a green FreshCart theme,
product cards with hover states, sticky order summary, toasts for feedback, loading and
empty states everywhere, and a responsive layout down to phone widths.

---

## 8. Publishing it as a repository (GitHub)

The folder already contains a `.git` repository with one commit, so all that is left is to
create an empty repository on GitHub and push:

```bash
git remote add origin https://github.com/<your-username>/<repo-name>.git
git branch -M main
git push -u origin main
```

`node_modules` and `build` are ignored by `.gitignore`, so only the source is pushed.
