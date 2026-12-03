/* Tideholm — buildings/buildMenu.js
 * The build menu's selection state and hit-testing. The menu is always
 * open over the map edge (criterion 1: a build menu open over the map),
 * and the selected card drives the ghost preview on the island. */
'use strict';

/* Menu card geometry — must match ui/sidebarPanels.js exactly. */
const MENU = { x0: SIDE.x + 8, y0: SIDE.y + 42, w: SIDE.w - 16, h: 40, step: 44 };

function selectBuild(name) {
  state.selectedBuild = name;
  addLog('Planned: ' + name + ' (' + menuItem(name).cost + ') — Day ' + state.day);
}

/* Returns the menu item under point (x, y), or null. */
function menuItemAt(x, y) {
  if (x < MENU.x0 || x > MENU.x0 + MENU.w) return null;
  for (let i = 0; i < BUILD_MENU.length; i++) {
    const top = MENU.y0 + i * MENU.step;
    if (y >= top && y <= top + MENU.h) return BUILD_MENU[i];
  }
  return null;
}
