# Contact Form Setup

The contact form is `contact.sh` in the portfolio. Visitors fill in its variables and press
**Run**, or type `contact` in the terminal. Messages are sent through
[Formspree](https://formspree.io/).

## Where the settings live

Everything is in `src/content/contact.sh`:

```sh
TOPIC="general" # general | job | collaboration | research | other

LOCATION="Wexford, Ireland"
LINKEDIN="https://www.linkedin.com/in/roche-aaron/"
GITHUB="https://github.com/Aaroche55"
ENDPOINT="https://formspree.io/f/xzzjvwdj"
```

- **`ENDPOINT`** is the Formspree form that receives messages.
- **The comment after `TOPIC`** lists the topics visitors can choose from.
- **`LOCATION`, `LINKEDIN` and `GITHUB`** are shown on the contact page, in menus and in the terminal.

## Changing the Formspree form

1. Sign in at [formspree.io](https://formspree.io/) and create a form, or open the existing one.
2. Copy its endpoint, which looks like `https://formspree.io/f/abcdwxyz`.
3. Paste it as `ENDPOINT` in `src/content/contact.sh`.
4. In the Formspree dashboard, set the email address that messages are forwarded to.
5. Rebuild and deploy (`npm run deploy`).

## What gets sent

Each message is a JSON `POST` with these fields:

- `name`
- `email` (Formspree uses it as the reply-to address)
- `topic`
- `message`
- `_subject` (e.g. "Portfolio message from Jane")

There is also a hidden "honeypot" field. Spam bots fill it in, and those messages are quietly dropped.

## Testing

Send a test message from the live site, then check the configured inbox. The **Output** panel in
the site shows each step, along with any error Formspree returns.
