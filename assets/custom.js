/*
* Broadcast Theme
*
* Use this file to add custom Javascript to Broadcast.  Keeping your custom
* Javascript in this fill will make it easier to update Broadcast. In order
* to use this file you will need to open layout/theme.liquid and uncomment
* the custom.js script import line near the bottom of the file.
*/


(function() {
  // Add custom code below this line

  // Stop auto-rotating sliders once focus moves into them (keyboard or screen reader),
  // and don't auto-rotate at all for visitors who prefer reduced motion.
  const stopSlider = (slider) => {
    if (slider && slider.flkty && typeof slider.flkty.stopPlayer === 'function') {
      slider.flkty.stopPlayer();
    }
  };

  document.addEventListener('focusin', (event) => {
    stopSlider(event.target.closest && event.target.closest('slider-component'));
  });

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('load', () => {
      document.querySelectorAll('slider-component').forEach(stopSlider);
    });
  }

  // Collection filters re-render the sidebar after every change, which drops keyboard focus.
  // Put focus back on the control that was changed and announce the updated product count.
  document.addEventListener('change', (event) => {
    const sidebar = event.target.closest && event.target.closest('[data-collection-sidebar]');
    if (!sidebar || !event.target.id) return;

    const focusId = event.target.id;
    const section = sidebar.closest('[data-section-id]') || document;
    const observer = new MutationObserver(() => {
      observer.disconnect();
      const control = document.getElementById(focusId);
      if (control) {
        // The re-rendered filter group comes back collapsed; reopen it so the control can take focus.
        const group = control.closest('details');
        if (group && !group.open) group.open = true;
        control.focus();
      }

      const status = section.querySelector('[data-filter-status]');
      const results = section.querySelector('[data-filter-results-text]');
      if (status && results) {
        status.textContent = results.textContent.trim();
      }
    });

    observer.observe(sidebar, {childList: true});
    setTimeout(() => observer.disconnect(), 10000);
  });

  // Cart quantity buttons re-render the line items, which drops keyboard focus.
  // Return focus to the same button on the same line and announce the new quantity and total.
  let lastCartControl = null;

  document.addEventListener('click', (event) => {
    const control = event.target.closest && event.target.closest('.cart__quantity-plus, .cart__quantity-minus');
    const item = control && control.closest('[data-item]');
    lastCartControl = item ? {key: item.dataset.item, name: control.name, at: Date.now()} : null;
  });

  document.addEventListener('theme:cart:change', () => {
    if (!lastCartControl || Date.now() - lastCartControl.at > 10000) return;
    const {key, name} = lastCartControl;
    lastCartControl = null;

    const row = [...document.querySelectorAll('[data-items-holder] [data-item]')].find((el) => el.dataset.item === key);
    if (!row) return;

    const button = row.querySelector(`button[name="${name}"]`);
    if (button) {
      button.focus();
    }

    const scope = row.closest('cart-drawer') || document;
    const status = scope.querySelector('[data-cart-status]');
    const field = row.querySelector('.cart__quantity-field');
    const total = scope.querySelector('[data-cart-total]');
    if (status && field) {
      status.textContent = [`${field.title}: ${field.value}`, total ? total.textContent.trim() : ''].filter(Boolean).join('. ');
    }
  });

  // Return focus to the search toggle when the search popdown is closed from the keyboard.
  const focusSearchToggle = (popdown) => {
    const toggle = popdown && popdown.querySelector('summary');
    if (toggle) {
      requestAnimationFrame(() => toggle.focus());
    }
  };

  document.addEventListener('keyup', (event) => {
    if (event.key !== 'Escape') return;
    focusSearchToggle(event.target.closest && event.target.closest('header-search-popdown'));
  });

  document.addEventListener('click', (event) => {
    const close = event.target.closest && event.target.closest('header-search-popdown [data-popdown-close]');
    if (close) focusSearchToggle(close.closest('header-search-popdown'));
  });

  // The login page swaps between the sign-in and password-reset forms; keep focus with the form being shown
  // (after the fade starts, since hidden fields can't take focus).
  document.addEventListener('click', (event) => {
    const loginForm = event.target.closest && event.target.closest('login-form');
    if (!loginForm) return;

    if (event.target.closest('[data-show-reset]')) {
      setTimeout(() => loginForm.querySelector('#recover-email')?.focus(), 100);
    } else if (event.target.closest('[data-hide-reset]')) {
      setTimeout(() => loginForm.querySelector('[data-show-reset]')?.focus(), 100);
    }
  });


  




  // ^^ Keep your scripts inside this IIFE function call to 
  // avoid leaking your variables into the global scope.
})();
