const directory = document.querySelector('[data-srt-directory]');
if (directory) {
  const query = directory.querySelector('[data-directory-query]');
  const category = directory.querySelector('[data-directory-section]');
  const sort = directory.querySelector('[data-directory-sort]');
  const more = directory.querySelector('[data-directory-more]');
  const list = directory.querySelector('.srt-directory-list');
  const entries = Array.from(list.querySelectorAll('[data-directory-entry]'));
  let limit = 16;

  function render() {
    const term = query.value.trim().toLocaleLowerCase();
    const ordered = entries.slice();
    if (sort.value === 'name') {
      ordered.sort((a, b) => a.dataset.directoryName.localeCompare(b.dataset.directoryName));
    }
    let matches = 0;
    const fragment = document.createDocumentFragment();
    for (const item of ordered) {
      const hit = (!category.value || category.value === item.dataset.directoryCategory) &&
        item.dataset.directorySearch.toLocaleLowerCase().includes(term);
      if (hit) matches++;
      item.hidden = !hit || matches > limit;
      fragment.append(item);
    }
    list.append(fragment);
    directory.querySelector('.srt-directory-status').textContent =
      matches + (matches === 1 ? ' matching profile. ' : ' matching profiles. ') +
      'Showing ' + Math.min(matches, limit) + '.';
    directory.querySelector('.srt-directory-empty').hidden = matches !== 0;
    more.hidden = matches <= limit;
  }

  function resetLimit() { limit = 16; render(); }
  query.addEventListener('input', resetLimit);
  category.addEventListener('change', resetLimit);
  sort.addEventListener('change', resetLimit);
  more.addEventListener('click', () => { limit += 16; render(); });
  directory.querySelector('[data-directory-reset]').addEventListener('click', () => {
    query.value = '';
    category.value = '';
    sort.value = 'original';
    resetLimit();
    query.focus();
  });
  directory.querySelector('.srt-directory-controls').hidden = false;
  render();
}
