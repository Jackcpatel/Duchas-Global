/* ------------------------------------------------------------------
   The only file to edit when the website moves to another server.
   ------------------------------------------------------------------ */
window.SITE = {
  /* Where the enquiry form is sent.
     - Server with PHP (most shared hosting):  "enquiry.php"
     - Any other server or form service:       "https://your-address-here"
       It receives a POST with JSON and must answer with status 200.
     - No server at all:                       ""
       Buyers then get the "send by email" option with everything filled in. */
  formEndpoint: "enquiry.php",

  email: "jay@duchasglobal.com",
  phone: "+91 7878284545",

  /* Add a number in the form "917878284545" to show a WhatsApp button. Leave "" to hide it. */
  whatsapp: "",

  brochure: "Duchas-Global-Brochure.pdf"
};
