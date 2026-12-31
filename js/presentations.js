/* =============================================
   Automatic file lists
   Any element with  data-auto-folder="folder-name"  is filled with a download
   card for every PDF / PowerPoint / Word / Excel file found in that folder
   of the GitHub repository. Add or remove files there and the page updates.

   Optional attributes on the element:
     data-tag="Presentation"   label shown on each card
     data-icon="..."           emoji shown on each card
     data-empty="hide"         hide the whole section when the folder has no files

   If the GitHub details ever change, edit these three lines only.
   ============================================= */
(function () {
  var OWNER  = 'habtizerihun';
  var REPO   = 'tadesse-woldetsadik';
  var BRANCH = 'main';

  var colors = ['res-green', 'res-teal', 'res-blue', 'res-orange', 'res-purple'];

  function prettyName(file) {
    var base = file.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
    return base.replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  function fileType(file) {
    var ext = (file.split('.').pop() || '').toLowerCase();
    if (ext === 'pdf') return 'PDF';
    if (ext === 'ppt' || ext === 'pptx') return 'PowerPoint';
    if (ext === 'doc' || ext === 'docx') return 'Word';
    if (ext === 'xls' || ext === 'xlsx') return 'Excel';
    return ext.toUpperCase();
  }

  function makeCard(file, index, folder, tagText, iconText) {
    var card = document.createElement('div');
    card.className = 'resource-card';

    var thumb = document.createElement('div');
    thumb.className = 'resource-thumb ' + colors[index % colors.length];
    var icon = document.createElement('div');
    icon.className = 'resource-file-icon';
    icon.textContent = iconText;
    thumb.appendChild(icon);

    var body = document.createElement('div');
    body.className = 'resource-body';

    var row = document.createElement('div');
    row.className = 'resource-header-row';
    var tag = document.createElement('span');
    tag.className = 'resource-tag';
    tag.textContent = tagText;
    var size = document.createElement('span');
    size.className = 'resource-size';
    size.textContent = fileType(file);
    row.appendChild(tag);
    row.appendChild(size);

    var title = document.createElement('h3');
    title.textContent = prettyName(file);

    var link = document.createElement('a');
    link.className = 'btn btn-primary btn-sm';
    link.href = '../' + folder + '/' + encodeURIComponent(file);
    link.setAttribute('download', '');
    link.textContent = 'Download';

    body.appendChild(row);
    body.appendChild(title);
    body.appendChild(link);
    card.appendChild(thumb);
    card.appendChild(body);
    return card;
  }

  function makePhoto(file, folder) {
    var item = document.createElement('div');
    item.className = 'gallery-item';
    var img = document.createElement('img');
    img.src = '../' + folder + '/' + encodeURIComponent(file);
    img.alt = prettyName(file);
    img.loading = 'lazy';
    item.appendChild(img);
    return item;
  }

  function fill(box) {
    var folder   = box.getAttribute('data-auto-folder');
    var tagText  = box.getAttribute('data-tag') || 'Download';
    var iconText = box.getAttribute('data-icon') || '\uD83D\uDCCA';
    var hide     = box.getAttribute('data-empty') === 'hide';
    var section  = box.closest('section');

    if (hide && section) section.style.display = 'none';

    // The message already written in the page is the "check back" message
    var original = box.innerHTML;

    function showEmpty() {
      if (hide) return;
      box.innerHTML = original;
    }

    var api = 'https://api.github.com/repos/' + OWNER + '/' + REPO +
              '/contents/' + folder + '?ref=' + BRANCH;

    fetch(api)
      .then(function (r) { if (!r.ok) throw new Error('not ok'); return r.json(); })
      .then(function (items) {
        var isPhotos = box.getAttribute('data-type') === 'photos';
        var allowed = isPhotos ? /\.(jpe?g|png|gif|webp)$/i : /\.(pdf|pptx?|docx?|xlsx?)$/i;
        var files = items
          .filter(function (i) { return i.type === 'file' && allowed.test(i.name); })
          .map(function (i) { return i.name; })
          .sort();
        if (!files.length) { showEmpty(); return; }
        box.innerHTML = '';
        files.forEach(function (f, n) {
          box.appendChild(isPhotos ? makePhoto(f, folder) : makeCard(f, n, folder, tagText, iconText));
        });
        if (section) section.style.display = '';
      })
      .catch(showEmpty);
  }

  var boxes = document.querySelectorAll('[data-auto-folder]');
  for (var i = 0; i < boxes.length; i++) fill(boxes[i]);
})();
