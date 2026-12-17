// Browser records that follow a signed-in account. Device settings, preview sign-in records
// and design review notes stay in the browser.
const deviceOnly=['kamso-preview-','kamso-demo-unlocked','kamso-chat-scenario','kamso-mic-check','kamso-account-sync'];
export const syncedKey=key=>typeof key==='string'&&/^kamso-[\w:.+%@-]{1,160}$/.test(key)&&!deviceOnly.some(prefix=>key.startsWith(prefix));
