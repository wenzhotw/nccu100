import { scene } from '../../../core/engine.js';
import { colliders } from '../../../core/collision.js';
import { roomScene } from '../../../core/rooms.js';
import { late } from '../../../core/late.js';
import { state } from '../../../core/state.js';
import { model } from '../../../campus65/coords.js';
import { floorHeight, libraryBounds } from './interior.js';
import { buildHall, loadInk } from './hall.js';
import { createLibraryCamera } from './camera.js';
import { installReaders } from './readers.js';
import { prepareVisibility } from './visibility.js';

function stopMotion() {
  late.resetHeldInput?.();
  state.vy=0;
  state.grounded=true;
}

// 在開始轉場前備妥模型。只借用同步建模工具，若建模失敗也不留下校園碰撞。
export async function prepareLibrary() {
  await loadInk();
  const view=createLibraryCamera(), room=roomScene('library');
  const n=scene.children.length, c=colliders.length;
  let walls, updateReaders;
  try {
    const yard=buildHall(model);
    for(const object of scene.children.slice(n)) room.add(object);
    walls=colliders.slice(c);
    prepareVisibility(room,yard,view.plane);
    view.mount(room);
  } finally {
    for(const object of scene.children.slice(n)) scene.remove(object);
    colliders.length=c;
  }
  return {
    bounds:libraryBounds, background:'#bfe4f6',
    camera:{...libraryBounds,follow:view.follow},
    walk:{speed:2.7,run:4.4,enclosed:true,headroom:()=>.85},
    heightAt:floorHeight,
    build(){
      colliders.push(...walls);
      updateReaders=installReaders(room);
    },
    onEnter(){ stopMotion(); view.enter(); },
    onExit(){ stopMotion(); view.exit(); },
    update(dt){ updateReaders(dt); },
  };
}
