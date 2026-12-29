/**
 * Public contact form. `auth: false` makes it work without any setup in
 * Users & Permissions. Keep every Contact permission OFF for the Public role:
 * the standard /contacts routes would let visitors read other people's messages.
 */
export default {
  routes: [
    {
      method: 'POST',
      path: '/contact/submit',
      handler: 'contact.submit',
      config: { auth: false },
    },
  ],
};
