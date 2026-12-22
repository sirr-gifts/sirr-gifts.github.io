/* love gate - القفل بكلمة السر اتشال، الهدية بتفتح على طول */
(function () {
  document.documentElement.classList.add('unlocked');
  function drop() {
    var g = document.getElementById('sirr-gate');
    if (g && g.parentNode) g.parentNode.removeChild(g);
  }
  drop();
  document.addEventListener('DOMContentLoaded', drop);
})();
