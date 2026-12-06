const challenge = location.hash.slice(1);
history.replaceState(null, '', location.pathname);
const approve = document.getElementById('approve');
const status = document.getElementById('status');

if (!/^[a-f0-9]{64}$/.test(challenge)) {
  status.textContent = 'Open this page from the Android companion to start a new link.';
} else {
  document.getElementById('label').textContent = challenge.slice(0, 8).toUpperCase();
  approve.disabled = false;
  approve.onclick = async () => {
    approve.disabled = true;
    try {
      const res = await fetch('/api/remote/me/companion', {
        method: 'POST', credentials: 'same-origin', cache: 'no-store',
        headers: { 'content-type': 'application/json', 'x-dotpals': '1' }, body: JSON.stringify({ challenge }),
      });
      if (res.status === 401) status.textContent = 'Open the link in the browser already paired to this bridge, then try again.';
      else if (!res.ok) status.textContent = 'Could not approve this link. Start again in Android and check the paired device limit.';
      else {
        status.textContent = 'Approved. Return to the Android companion and tap Finish linking within five minutes.';
        return;
      }
    } catch {
      status.textContent = 'Could not reach the bridge. Try again.';
    }
    approve.disabled = false;
  };
}