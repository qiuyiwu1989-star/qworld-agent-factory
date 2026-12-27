export const designs = [
  ['领航员', '双足步行', '短檐头盔与两侧耳机，行走时双臂交替摆动。'],
  ['机械狐', '轻步快走', '尖耳会回应招呼，白尖尾巴随步伐轻摆。'],
  ['探路者', '履带行驶', '双侧履带，转动的光圈和独眼扫描仪。'],
  ['夜航鸮', '展翼悬浮', '双镜头独立眨眼，移动时展开机械羽翼。'],
  ['跳跳兔', '弹跳前进', '长耳随弹跳回摆，双脚同时离地。'],
  ['轨道星', '喷口漂浮', '环绕的卫星与尾焰，行动时双推进器转向。'],
  ['熊猫匠', '左右摇步', '圆耳和带围巾的机身，工作时点头核对。'],
  ['巡游鲸', '摆尾悬游', '双涡轮配合尾鳍转向，招手时会抬起侧翼，喷出三束信号光。'],
  ['铆钉蟹', '六足交替', '六条支腿交替抬起，两只机械钳独立开合，双目探头可转向。'],
]
export const defaults = [
  0x02aceb, 0xff701a, 0x245fd8, 0x06bca2, 0x8740f5, 0xff495a, 0xffb407, 0x02aceb, 0xff701a,
]
const valid = (f) => Number.isInteger(f) && f >= 0 && f < designs.length
export const formFor = (f, i) => (valid(f) ? f : i)
export function look(i) {
  return { form: formFor(i, 0), paint: defaults[i] }
}
