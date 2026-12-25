DUCHAS GLOBAL WEBSITE

PUT IT ONLINE
1. Add duchasglobal.com (and www) as a site on the server.
2. Upload the ZIP to that site's public folder (often public_html) and
   extract it there. index.html must sit directly in that folder.
3. Send Jay the server's IP address. He points the domain to it.
   Do NOT ask him to change nameservers: his email would stop working.
4. When the domain opens, turn on a free SSL certificate (Let's Encrypt).
5. Send one test enquiry from the website form.
There is nothing to install, no database and nothing to build.
Needs PHP 7.4 or newer with mail() allowed, only for the enquiry form.

THE ENQUIRY FORM
- Server with PHP: enquiry.php emails each enquiry to jay@duchasglobal.com.
  The sender address, website@duchasglobal.com, is an alias of that mailbox. Change both addresses at the top of enquiry.php.
- Server without PHP: open js/config.js and change formEndpoint to the
  address of your own form handler. It receives JSON by POST:
  { name, email, subject, details: [[label, value], ...], trap }
  and must answer with JSON {"ok": true}. "trap" is a hidden box:
  if it is filled in, the enquiry is probably spam.
- No form handler yet: set formEndpoint to "". Buyers get a ready email.
Always send yourself one test enquiry after moving servers. If it does not
arrive, check spam, then ask the host whether PHP mail() is allowed.

CHANGE CONTENT
- index.html       pigments, resins and paints (the colourful page)
- sourcing.html    everything else (the "you name it" page)
- pigments.html, resins.html, paints.html, about.html, guides/
- js/data.js       pigments and resins used by the home page and its form
- js/sourcing.js   categories and form fields of the sourcing page
- js/config.js     email, phone, WhatsApp, brochure file, form address
- Duchas-Global-Brochure.pdf   replace with a file of the same name
If you change a pigment or resin, change it in js/data.js AND in
pigments.html or resins.html.

GET FOUND ON GOOGLE
1. Put the site at https://duchasglobal.com with a free SSL certificate.
2. The .htaccess and robots.txt files must be uploaded too. .htaccess can
   be hidden on your computer. The robots.txt here replaces any old one.
3. Open Google Search Console, add duchasglobal.com, and submit
   https://duchasglobal.com/sitemap.xml. Do the same in Bing Webmaster Tools.
4. Use exactly the same company name, address and phone number everywhere:
   LinkedIn, export directories and Google Business Profile.
5. Add one useful guide a month and update the date on guides you improve.

MAKE IT FASTER
Apache and LiteSpeed servers read .htaccess, which turns on compression and
caching. On nginx, ask the host to do both.
