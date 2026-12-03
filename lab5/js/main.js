'use strict';

(function () {
  // Фільтр маршрутів (routes.html)
  var filter = document.querySelector('[data-filter]');
  var routeList = document.querySelector('[data-routes]');

  if (filter && routeList) {
    var buttons = filter.querySelectorAll('button[data-level]');
    var routes = routeList.querySelectorAll('li[data-level]');
    var status = filter.querySelector('[data-filter-status]');

    var routeWord = function (n) {
      var mod10 = n % 10;
      var mod100 = n % 100;
      if (mod10 === 1 && mod100 !== 11) return 'маршрут';
      if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'маршрути';
      return 'маршрутів';
    };

    var applyFilter = function (level) {
      var shown = 0;
      routes.forEach(function (item) {
        var visible = level === 'all' || item.dataset.level === level;
        item.hidden = !visible;
        if (visible) shown += 1;
      });
      buttons.forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn.dataset.level === level));
      });
      status.textContent = 'Показано ' + shown + ' ' + routeWord(shown) + ' з ' + routes.length + '.';
    };

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFilter(btn.dataset.level);
      });
    });

    filter.hidden = false;
  }

  // Чек-лист спорядження (gear.html)
  var checklist = document.querySelector('[data-checklist]');

  if (checklist) {
    var STORAGE_KEY = 'karpaty-gear';
    var boxes = checklist.querySelectorAll('input[type="checkbox"]');
    var progressWrap = document.querySelector('[data-progress]');
    var progressBar = document.querySelector('[data-progress-bar]');
    var progressText = document.querySelector('[data-progress-text]');

    var load = function () {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
      } catch (e) {
        return {};
      }
    };

    var save = function (state) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {
      }
    };

    var update = function () {
      var state = {};
      var done = 0;
      boxes.forEach(function (box) {
        state[box.name] = box.checked;
        if (box.checked) done += 1;
      });
      progressBar.max = boxes.length;
      progressBar.value = done;
      progressText.textContent = done === boxes.length
        ? 'Рюкзак зібрано! Гарного походу!'
        : 'Зібрано ' + done + ' з ' + boxes.length;
      save(state);
    };

    var saved = load();
    boxes.forEach(function (box) {
      box.checked = Boolean(saved[box.name]);
    });

    checklist.addEventListener('change', update);
    checklist.addEventListener('reset', function () {
      window.setTimeout(update, 0);
    });

    progressWrap.hidden = false;
    update();
  }

  // Калькулятор часу (safety.html)
  var calc = document.querySelector('[data-calc]');

  if (calc) {
    var result = calc.querySelector('[data-calc-result]');

    var formatDuration = function (hours) {
      var totalMinutes = Math.round(hours * 60 / 5) * 5;
      var h = Math.floor(totalMinutes / 60);
      var m = totalMinutes % 60;
      return h + ' год ' + (m < 10 ? '0' : '') + m + ' хв';
    };

    var formatClock = function (minutesOfDay) {
      var mins = ((minutesOfDay % 1440) + 1440) % 1440;
      var h = Math.floor(mins / 60);
      var m = mins % 60;
      return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
    };

    calc.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!calc.reportValidity()) return;

      var distance = parseFloat(calc.elements.distance.value);
      var ascent = parseFloat(calc.elements.ascent.value);
      var pace = parseFloat(calc.elements.pace.value);
      var sunset = calc.elements.sunset.value.split(':');

      /* Правило Нейсміта + 25 % на привали. */
      var hours = (distance / 5 + ascent / 600) * pace * 1.25;
      var sunsetMinutes = parseInt(sunset[0], 10) * 60 + parseInt(sunset[1], 10);
      var latestStart = sunsetMinutes - Math.round(hours * 60) - 60;

      var text = 'Орієнтовний час на маршрут: <strong>' + formatDuration(hours) + '</strong>. ';
      if (latestStart < 6 * 60) {
        text += 'Маршрут не вкладається в світловий день — розбийте його на два дні або оберіть коротший.';
      } else {
        text += 'Вирушайте не пізніше ніж о <strong>' + formatClock(latestStart) + '</strong>, щоб повернутися за годину до заходу сонця.';
      }

      result.innerHTML = text;
      result.hidden = false;
    });
  }
})();
