DUCHAS GLOBAL WEBSITE

WHERE IT RUNS
The live site runs on GitHub Pages from this repository. Every change saved
to the "main" branch goes live by itself in a few minutes
(.github/workflows/publish.yml). duchasglobal.com already points to GitHub.
Do NOT change the nameservers: the email for this domain would stop working.

THE ENQUIRY FORM
GitHub Pages has no server, so the form uses Web3Forms to send the email.
- Open js/config.js and paste the Web3Forms access key in formKey.
  The key only works for sending to the email address it was made for,
  and it is public by design.
- While formKey is empty, buyers see a ready email to send themselves.
- Then send one test enquiry and check the inbox and the spam folder.
- Moving to a server with PHP later: enquiry.php does the same job.
  Leave formKey empty and keep formEndpoint as "enquiry.php".

CHANGE CONTENT
- index.html       pigments, resins and paints (the colourful page)
- sourcing.html    other products (the box page)
- pigments.html, resins.html, paints.html, about.html, guides/
- js/data.js       pigments and resins used by the home page and its form
- js/sourcing.js   categories and form fields of the sourcing page
- js/config.js     email, phone, WhatsApp, brochure file, form address
- Duchas-Global-Brochure.pdf   replace with a file of the same name
If you change a pigment or resin, change it in js/data.js AND in
pigments.html or resins.html.

GET FOUND ON GOOGLE
1. Open Google Search Console, add duchasglobal.com, and submit
   https://duchasglobal.com/sitemap.xml. Do the same in Bing Webmaster Tools.
2. Use exactly the same company name, address and phone number everywhere:
   LinkedIn, export directories and Google Business Profile.
3. Add one useful guide a month and update the date on guides you improve.
