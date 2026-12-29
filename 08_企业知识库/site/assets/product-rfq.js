// Only on the contact page. Pre-fill model, never submit or send.
(function () {
  "use strict";
  var form = document.querySelector('form.rfq:not([role="search"])');
  if (!form) return;
    // Product-specific inquiry uses only the model identifier, never customer data in the URL.
    var model = new URLSearchParams(window.location.search).get("model");
    var message = form.querySelector('textarea[name="message"]');
    if (model && /^[A-Za-z0-9 ._-]{1,64}$/.test(model) && message && !message.value.trim()) {
      message.value = "Product reference: " + model + "\nQuantity: \nEquipment / application: \n";
    }
})();
