const shareButton = document.querySelector('#share-game');
const message = document.querySelector('#share-message');
const link = document.querySelector('#share-link');
const url = new URL('./', window.location.href).href;

shareButton.addEventListener('click', async () => {
    message.textContent = '';
    link.hidden = true;
    if (navigator.share) {
        try {
            await navigator.share({ title: 'Parkur Sandry', text: 'Zagraj ze mną w Parkur Sandry!', url });
            return;
        } catch (error) {
            if (error.name === 'AbortError') return;
        }
    }
    try {
        await navigator.clipboard.writeText(url);
        message.textContent = 'Link skopiowany. Wyślij go znajomym.';
    } catch {
        message.textContent = 'Skopiuj link i wyślij go znajomym.';
        link.value = url;
        link.hidden = false;
        link.focus();
        link.select();
    }
});
