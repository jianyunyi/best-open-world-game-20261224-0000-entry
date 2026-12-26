import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../game/src/main.js', import.meta.url), 'utf8');
function world(seed = 1, storage = new Map()) {
  const noop = () => {};
  const context = new Proxy({}, {
    get(target, key) {
      if (key === 'createLinearGradient' || key === 'createRadialGradient') {
        return () => ({ addColorStop: noop });
      }
      return target[key] ?? noop;
    },
  });
  const canvas = { getContext: () => context };
  const scope = vm.createContext({
    URLSearchParams, performance, window: {}, location: { search: `?seed=${seed}` },
    document: { querySelector: () => canvas, createElement: () => canvas },
    Path2D: class { ellipse() {} closePath() {} lineTo() {} },
    innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1,
    requestAnimationFrame: noop, addEventListener: noop,
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    },
  });
  vm.runInContext(source, scope);
  assert.equal(scope.window.__ashfall.ready, true);
  return code => vm.runInContext(code, scope);
}

test('seeded resources, landings and dry routes across both bridges', () => {
  const run = world();
  assert.equal(run(`loot.filter(item=>item.type==='shard').length`), 30);
  assert.equal(run(`loot.filter(item=>item.type==='herb').length`), 12);
  assert.equal(run(`loot.every(item=>walkable(item.x,item.y))`), true);
  assert.equal(run(`vehicles.every(item=>water(item.x,item.y)===(item.type==='boat'))`), true);
  for (let index = 0; index < 5; index++) {
    run(`stage=${index}`);
    assert.equal(run('route().at(-1)===beacons[stage]'), true);
    assert.equal(run('route().every((item,index,path)=>!index||clearTrail(path[index-1],item))'), true);
    run('Object.assign(player,point(beacons[stage].x,beacons[stage].y))');
  }
});

test('sprint drains stamina, cart moves, skiff cannot unload in deep water', () => {
  const run = world();
  run(`start();keys.add('shift');keys.add('d');update(.05)`);
  assert.equal(run('player.energy<100 && player.x>1610'), true);
  run('Object.assign(player,point(1718,3285));interact(true);update(.05)');
  assert.equal(run('ride.type==="cart" && ride.x===player.x && ride.x>1718'), true);
  run('interact(true);Object.assign(player,point(vehicles[3].x,vehicles[3].y));interact(true)');
  assert.equal(run('ride.type'), 'boat');
  run('Object.assign(ride,point(2680,2300));interact(true)');
  assert.equal(run('ride.type'), 'boat');
  run('Object.assign(ride,point(3320,2390));interact(true)');
  assert.equal(run('!ride && walkable(player.x,player.y)'), true);
});

test('combat, chest rewards, knockout and checkpoint recovery', () => {
  const run = world();
  run(`start();Object.assign(player,point(1335,3180));interact();interact()`);
  assert.equal(run('coins'), 12);
  run('Object.assign(enemies[0],point(player.x+30,player.y));for(let hit=0;hit<3;hit++){cooldown=0;strike()}');
  assert.equal(run('slain===1 && coins===17'), true);
  run('Object.assign(enemies[1],point(player.x,player.y));player.hp=1;update(.02)');
  assert.equal(run('mode==="fallen" && player.hp===5 && dist(player,towns[0])===0'), true);
});

test('ordered flames, journal, save and ending', () => {
  const storage = new Map();
  const run = world(7, storage);
  run(`start();Object.assign(player,point(760,2040));interact()`);
  assert.equal(run('stage'), 0);
  for (let index = 0; index < 5; index++) {
    run('Object.assign(player,point(beacons[stage].x,beacons[stage].y));interact()');
    assert.equal(run('stage'), index + 1);
  }
  run('flash=.01;update(.02)');
  assert.equal(run('mode'), 'ending');
  const restored = world(7, storage);
  assert.equal(restored('resume && stage===5 && maxLife()===8 && capacity()===150'), true);
  assert.equal(restored('beacons.every(site=>visited.has(site.name))'), true);
});

test('an incomplete local save does not prevent a fresh start', () => {
  const storage = new Map([['ashfall.road.2.1', '{"player":{"x":30,"y":40}}']]);
  const run = world(1, storage);
  assert.equal(run('!resume && stage===0 && dist(player,towns[0])===0'), true);
});
