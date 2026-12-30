// 只登記門口，第一次進館才載入展廳、人物和字型。新版校園會換算入口及回程座標。
export const libraryRoom = {
  id: 'library', name: '中正圖書館一樓', avoidGoal: true,
  entrance: { x: -46, z: -103, r: 2.6, label: '進入中正圖書館' },
  returnTo: { x: -46, z: -100.2, face: 0, yaw: Math.PI, pitch: .3 },
  spawn: { x: .85, z: 21.1, face: Math.PI - .074, yaw: -.074, pitch: .263 },
  exit: { x: 0, z: 23.8, r: 2.25, label: '離開中正圖書館' },
  async prepare() { return (await import('./visit.js')).prepareLibrary(); },
};
