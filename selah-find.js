const form = document.querySelector('.selah-resource-search');
const input = document.getElementById('resource-query');
const status = document.getElementById('resource-status');
const categoryLinks = document.querySelector('.selah-resource-jumps');
const groups = [...document.querySelectorAll('[data-resource-group]')].map(group => ({
  section: group,
  entries: [...group.querySelectorAll('li[data-topics]')].map(item => ({
    item,
    text: normalize(group.querySelector('h2').textContent + ' ' + item.textContent + ' ' + item.dataset.topics)
  }))
}));

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function filterResources() {
  const query = normalize(input.value);
  const words = query ? query.split(' ') : [];
  let total = 0;

  for (const { section, entries } of groups) {
    let count = 0;
    for (const { item, text } of entries) {
      const matches = words.every(word => text.includes(word));
      item.hidden = !matches;
      if (matches) count++;
    }
    section.hidden = count === 0;
    total += count;
  }

  categoryLinks.hidden = words.length > 0;
  status.textContent = !words.length ? '' : total
    ? `${total} ${total === 1 ? 'resource' : 'resources'} found.`
    : 'No resources match. Try a shorter word or clear the search to browse.';
}

form.hidden = false;
input.value = new URLSearchParams(location.search).get('q') || '';
input.addEventListener('input', filterResources);
form.addEventListener('submit', event => event.preventDefault());
filterResources();
