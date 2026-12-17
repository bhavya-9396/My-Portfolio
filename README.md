# Bhavya Guduri portfolio v2

## Deploy with email delivery

1. Create a Resend account and verify a sending domain. Create a sending-only API key. Keep it private.
2. Import the project root into Netlify from a private Git repository. Include public, netlify/functions and netlify.toml. No build command is needed. Uploading public alone omits the function.
3. In Netlify site environment variables set RESEND_API_KEY to the private key and CONTACT_FROM to a sender address on the verified domain. Make both available to Functions in production. Redeploy after changes. No Netlify Forms setup is required.
4. Send a unique test message from the deployed page. Confirm Resend reports delivery and check bhavyasaisreeguduri@gmail.com including spam. Reply should address the sender. The website only reports acceptance after Resend returns a message ID. Identical requests share an idempotency key.
5. Review the phone number in public/Bhavya-Guduri.pdf before publishing. Set og:image to the absolute preview.png URL once the site has a domain.

## Local checks

Open public/index.html for layout only. Use Netlify Dev from the project root for function testing with configured credentials. Never commit keys or put them in public.

With Python 3.10+, Playwright and Edge installed, run python check.py. It regenerates the preview, checks project click targets and layout at six widths, mobile navigation, details, theme persistence, PDF download, invalid input and failure handling. The static test server returns HTTP 501 on purpose and sends no email.

Fonts are local with included licenses. Icons are from Devicon v2.16.0.
