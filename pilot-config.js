/* Pilot settings. Edit these before you publish the pilot. */
window.SJ_PILOT = {
  version: 'pilot-1',
  // Where testers send feedback. Leave empty to let the phone's share sheet choose (WhatsApp, Mail, etc.).
  feedbackEmail: '',          // for example 'name@example.com'
  // WhatsApp numbers: international, digits only. One number opens WhatsApp directly; with two or more, testers choose.
  // ar / en are the names testers see (optional). Example: { number: '9627XXXXXXXX', ar: 'هادي', en: 'Hadi' }
  feedbackWhatsApp: [
    { number: '962791466585', ar: 'هادي', en: 'Hadi' },
    { number: '962792315610', ar: 'أماني', en: 'Amani' }
  ],
  // Minutes in the background before the app locks again (only when an app PIN is set)
  autoLockMinutes: 5
};
