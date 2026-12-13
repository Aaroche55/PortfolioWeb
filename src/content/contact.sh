#!/usr/bin/env bash
# contact.sh: get in touch with Aaron.
# Fill in the fields and press "Run", or type `contact` in the terminal.

NAME=""
EMAIL=""
TOPIC="general" # general | job | collaboration | research | other
MESSAGE=""

LOCATION="Wexford, Ireland"
LINKEDIN="https://www.linkedin.com/in/roche-aaron/"
GITHUB="https://github.com/Aaroche55"
ENDPOINT="https://formspree.io/f/xzzjvwdj"

send_message "$NAME" "$EMAIL" "$TOPIC" "$MESSAGE"
echo "Thanks! Aaron usually replies within a couple of days."
