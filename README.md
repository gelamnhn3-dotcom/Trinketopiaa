# Trinketopia V3 — Artfully Made for You

Custom bouquet keychain order-request website. HTML/CSS/JS UI, Node HTTP API, GnuCOBOL calculations. Original branding supplied by user; AI concept images and color-responsive SVG illustrations are not actual product photos.

## Run in GitHub Codespaces

Upload the contents of this folder into a fresh repository, then Code > Codespaces > Create codespace on main. In bash:

```bash
sudo apt-get update && sudo apt-get install -y gnucobol
npm install
npm run build
npm start
```

Open forwarded port 3000. Keep it private while testing. The server creates `orders.json` and `store-data.json` automatically; do not commit them. If the web uploader skips `.gitignore`, create it manually with the contents in this project.

## Pricing and checkout
First eight stems cost PHP 130; further small stems/fillers PHP 10, big stems PHP 15. Optional name is PHP 5 per letter, spaces free, up to 12 ASCII letters/spaces. One bouquet per request. The frontend calls `/api/orders/calculate` and `/api/orders/place`; Node executes `backend/order` compiled from `backend/order.cob`. Node validates and deducts stock and saves the request, with status Awaiting confirmation. No shipping form, payment collection or courier integration. Customers must message the shop on its social accounts with the reference to confirm. Social links are inferred from supplied handles; verify before publication.

## Test
Select eight flowers, then one extra small and one extra big, enter ANNA, choose a ribbon. Expected total PHP 175. Checkout should save an order and deduct stock; refresh to check. In a second terminal, inspect `orders.json` and `store-data.json`. Use a private demo environment: this app is not production-ready, has no owner authentication, no payment, no automatic social notifications, and requests reserve inventory immediately. Starting inventory is demonstration data. For a fresh test, stop server, remove both JSON files, restart (this erases all orders).
