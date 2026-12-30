// 四維道望向入口時，負 X 是階梯與綠籬，正 X 是斜坡旁的小樹。
export function garden(k, percent) {
  const stone = '#c8cbc8', rim = '#e7e3d8', iron = '#34425a';
  const small = percent === 55;
  const x = -18.31, z = -29.36, length = 7.84;
  const slope = .088, tilt = -Math.atan(slope);
  const ground = dz => .61 + slope * dz;
  // 把斜向的矮牆下緣收到地面下，保留上方與平台相接的緩坡。
  const strip = (dz, y, w, h, d, color, out, r) => {
    k.box(x, ground(dz) + y, z + dz, w, h, d, color, out, r).rotation.x = tilt;
  };
  strip(0, -.54, 2.48, 1.07, length, stone, .018, .07);
  strip(0, .026, 2.56, .13, length + .05, rim, .012, .05);
  strip(0, .093, 2.28, .06, length - .23, '#4c9a47', 0, .027);
  k.wall(x, z, 2.56, length + .05);
  for (let i = 0; i < 5; i++) {
    const dz = (i - 2) * 1.46;
    strip(dz, .278, 2.17, .53, 1.58, i % 2 ? '#6bc35b' : '#71bb54', .016, .26);
    const side = i % 2 ? -1 : 1;
    k.ball(x + .46 * side, ground(dz) + .47, z + dz, .59, .28, .56, '#93ce56', .019);
    k.ball(x - .76 * side, ground(dz) + .38, z + dz - .37, .45, .26, .5, '#5cb150');
  }
  // 只在近景繪製花瓣與花心，斜向四維道。
  k.near(36, () => {
    for (const [dx, dz, color] of [[.68,-3.27,'#fff6dc'],[.18,-3.31,'#ffa38c'],
        [-.43,-1.86,'#fff6dc'],[.53,-.38,'#ffa38c'],[-.65,1.1,'#fff6dc']]) {
      const y = ground(dz) + .67;
      k.cyl(x + dx, y, z + dz, .147, .096, .085, color, 0, 5).rotation.x = -.76;
      k.cyl(x + dx, y + .045, z + dz - .047, .06, .067, .06, '#f2c84b', 0, 6).rotation.x = -.76;
    }
  });

  const tx = 17.52, tz = -31.72;
  k.box(tx, .12, tz, 1.72, .22, 1.72, rim, .016, .09);
  k.box(tx, .231, tz, 1.49, .036, 1.49, '#8c715a', 0, .017);
  k.tree(tx, tz, small ? .53 : .59, .24);
  k.wall(tx, tz, 1.72, 1.72);
  k.near(46, () => {
    for (const sign of [-1, 1]) {
      k.cyl(tx + sign * .36, .904, tz, .045, .056, 1.44, '#a57a4f', .007, 6).rotation.z = sign * .37;
    }
    k.cyl(tx, 1.49, tz, .195, .195, .116, iron, .009, 8);
  });

  const lx = 15.86, lz = -35.25, h = small ? 3.26 : 3.55;
  k.wall(lx, lz, .36, .36);
  k.cyl(lx, .28, lz, .137, .192, .53, iron, .016, 8);
  k.cyl(lx, h / 2 + .2, lz, .067, .093, h - .4, '#3c505f', .012, 8);
  k.cyl(lx, h - .055, lz, .168, .132, .096, iron, .008, 8);
  k.cyl(lx, h + .112, lz, .323, .16, .245, '#fff6dc', .012, 12);
  k.cyl(lx, h + .294, lz, .144, .427, .158, iron, .014, 12);
}
