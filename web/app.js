const paths = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  home: '<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
  store: '<path d="M3 9h18l-2-6H5zM4 9v11h16V9M9 20v-6h6v6"/><path d="M3 9c0 3 4 3 4.5 0 .5 3 4 3 4.5 0 .5 3 4 3 4.5 0 .5 3 4.5 3 4.5 0"/>',
  box: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="M3 8v9l9 5 9-5V8M12 13v9M7.5 5.5l9 5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  truck: '<path d="M2 5h13v12H2zM15 9h4l3 4v4h-7z"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  link: '<path d="m9 15 6-6M8 17l-1 1a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0M16 7l1-1a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0" transform="translate(1 0) scale(.92 1)"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-2a7 7 0 0 1 14 0v2zM16 5a3.5 3.5 0 0 1 0 7m2 2a6 6 0 0 1 4 6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2z"/>',
  cart: '<path d="M2 3h3l3 13h11l3-9H6M9 20h.1M18 20h.1"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
  inventory: '<path d="M3 9 12 3l9 6v12H3zM7 21V11h10v10M7 15h10M7 18h10"/>',
  receipt: '<path d="M5 3h14v18l-3-2-4 2-4-2-3 2zM8 8h8M8 12h8M8 16h5"/>',
  chart: '<path d="M3 3v18h18M7 16l4-5 4 3 6-8"/>',
  bars: '<path d="M3 21h18M6 17V9h3v8m3 0V4h3v13m3 0v-6h3v6"/>',
  badge: '<path d="m12 3 7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/><path d="m9 12 2 2 4-5"/>',
  wallet: '<path d="M3 6h16a2 2 0 0 1 2 2v11H5a2 2 0 0 1-2-2V6Zm0 0 13-3v3M21 12h-6a2 2 0 0 0 0 4h6"/>',
  alert: '<path d="m12 3 10 18H2zM12 9v5m0 3h.01"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  up: '<path d="M6 17 18 5M8 5h10v10"/>',
  down: '<path d="M6 5l12 12M8 17h10V7"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  edit: '<path d="m4 16 12-12 4 4L8 20H4zM13 7l4 4"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  sliders: '<path d="M4 7h10m4 0h2M4 17h2m4 0h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'
};
const icon = name => '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' + (paths[name] || paths.box) + '</svg>';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = cents => '¥' + (Number(cents || 0) / 100).toLocaleString('zh-CN', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const compactMoney = cents => {
  const n = Number(cents || 0) / 100;
  return n >= 10000 ? '¥' + (n / 10000).toFixed(1) + '万' : '¥' + Math.round(n).toLocaleString('zh-CN');
};
const num = n => Number(n || 0).toLocaleString('zh-CN');
const localDate = () => {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
};
const orderCode = (kind, id) => (kind === 'sales' ? 'XS' : 'CG') + String(id).padStart(6,'0');
const shortTime = value => !value ? '—' : (value.slice(0,10) === localDate() ? '今天 ' + value.slice(11,16) : value.slice(5,16));
const navGroups = [
  ['工作台', [['overview','经营总览','grid']]],
  ['基础资料', [['stores','门店管理','store'],['products','商品管理','box'],['categories','商品分类','layers'],
    ['suppliers','供应商管理','truck'],['supplies','供货关系','link'],['staff','员工管理','users'],['members','会员管理','user']]],
  ['业务管理', [['purchases','采购管理','receipt'],['inventory','库存管理','inventory'],['sales','销售管理','cart']]],
  ['数据与系统', [['reports','经营报表','bars'],['roles','岗位角色','badge']]]
];
const navInfo = Object.fromEntries(navGroups.flatMap(g => g[1]).map(x => [x[0], {label:x[1], icon:x[2]}]));
const descriptions = {
  overview:'实时掌握门店经营表现与库存动态',
  stores:'维护连锁门店的基本信息与营业状态',
  products:'维护商品资料、分类与销售采购价格',
  categories:'管理商品分类及其上下级关系',
  suppliers:'维护供应商及联系信息',
  supplies:'维护商品与供应商之间的供货价格',
  staff:'维护门店员工与岗位资料',
  members:'查询会员资料、等级与积分',
  roles:'维护员工岗位角色资料',
  purchases:'创建采购订单，完成后同步增加门店库存',
  inventory:'查看各门店库存与库存变动记录',
  sales:'记录销售订单，自动扣减库存并累计会员积分',
  reports:'按时间与门店分析销售和采购表现'
};
const state = {page:'overview', store:'', config:{}, lookups:{}, rows:[], search:'', pageNo:1,
  chartDays:7, reportDays:30, inventoryTab:'stock', lowOnly:false, renderId:0, draft:null};
const main = document.getElementById('main');
let toastTimer;
function toast(message, error=false) {
  const el = document.getElementById('toast');
  el.textContent = message; el.className = 'toast' + (error ? ' error' : ''); el.style.display = 'block';
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.style.display = 'none', 3500);
}
async function api(path, options={}) {
  const response = await fetch('/api' + path, {headers:{'Content-Type':'application/json'}, ...options});
  const data = await response.json();
  if (!response.ok) throw new Error(typeof data.detail === 'string' ? data.detail : '请求未完成，请检查填写内容');
  const connection = document.getElementById('connection');
  connection.classList.remove('offline'); connection.innerHTML = '<i></i> 数据库已连接';
  return data;
}
const post = (path, data) => api(path, {method:'POST', body:JSON.stringify(data)});
async function refreshLookups() { state.lookups = await api('/lookups'); }
function renderNav() {
  document.getElementById('navigation').innerHTML = navGroups.map(([label, items]) =>
    '<div class="nav-group"><div class="nav-label">' + label + '</div>' + items.map(([key, name, glyph]) =>
      '<button class="nav-item' + (state.page === key ? ' active' : '') + '" data-go="' + key + '" title="' + name + '" aria-label="' + name + '"' +
      (state.page === key ? ' aria-current="page"' : '') + '>' + icon(glyph) + '<span>' + name + '</span></button>').join('') + '</div>').join('');
  document.getElementById('crumb-home').innerHTML = icon('home') + ' 工作台';
  document.getElementById('crumb-divider').innerHTML = icon('right');
  document.getElementById('crumb-current').textContent = navInfo[state.page].label;
}
function storeSelect() {
  return '<label class="select-wrap">' + icon('store') + '<select id="store-filter" aria-label="筛选门店">' +
    '<option value="">全部门店</option>' + (state.lookups.stores || []).map(s =>
      '<option value="' + s.id + '"' + (String(s.id) === state.store ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') +
    '</select>' + icon('chevron') + '</label>';
}
function dateLabel() {
  return new Intl.DateTimeFormat('zh-CN', {year:'numeric', month:'long', day:'numeric', weekday:'short'}).format(new Date());
}
function heading(title, subtitle, actions='') {
  return '<div class="page-heading"><div><h1>' + esc(title) + '</h1><p class="page-subtitle">' + esc(subtitle) +
    '</p></div><div class="heading-actions">' + actions + '</div></div>';
}
function scopeQuery() { return state.store ? '?store_id=' + encodeURIComponent(state.store) : ''; }
function navigate(page, changeHash=true) {
  if (!navInfo[page]) page = 'overview';
  state.page = page; state.search = ''; state.pageNo = 1; state.lowOnly = false; state.inventoryTab = 'stock';
  closeSidebar();
  if (changeHash && location.hash !== '#' + page) history.pushState(null, '', '#' + page);
  render();
}
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-shade').classList.remove('open');
}
function metric(glyph, color, label, value, badge, badgeClass, foot) {
  return '<div class="metric"><div class="metric-top"><span class="metric-icon ' + color + '">' + icon(glyph) +
    '</span><span class="metric-badge ' + badgeClass + '">' + badge + '</span></div><div class="metric-label">' + label +
    '</div><div class="metric-value">' + value + '</div><div class="metric-foot">' + foot + '</div></div>';
}
function cardHead(title, sub='', action='') {
  return '<div class="card-header"><div><h2 class="card-title">' + esc(title) + '</h2>' +
    (sub ? '<p class="card-subtitle">' + esc(sub) + '</p>' : '') + '</div>' + action + '</div>';
}
function linkTo(page, label='查看全部') {
  return '<button class="text-link" data-go="' + page + '">' + label + icon('arrow') + '</button>';
}
function segments(values, selected, attr) {
  return '<div class="segmented">' + values.map(v => '<button class="' + (v === selected ? 'selected' : '') +
    '" ' + attr + '="' + v + '">近 ' + v + ' 天</button>').join('') + '</div>';
}
function chart(daily, field='sales_cents') {
  const W=window.innerWidth <= 800 ? 390 : window.innerWidth <= 1100 ? 540 : 700;
  const H=230, L=W < 500 ? 42 : 55, R=16, T=16, B=30, w=W-L-R, h=H-T-B;
  const vals = daily.map(d => Number(d[field] || 0)/100);
  const max = Math.max(1, ...vals);
  const raw = max / 4, power = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1,2,5,10].find(n => n*power >= raw)*power, ceiling = step*4;
  const points = vals.map((v,i) => [L + w*i/Math.max(1,vals.length-1), T+h-h*v/ceiling]);
  let line = points.length ? 'M' + points[0][0] + ' ' + points[0][1] : '';
  for (let i=1;i<points.length;i++) {
    const [x0,y0]=points[i-1], [x,y]=points[i], mid=(x+x0)/2;
    line += ' C' + mid + ' ' + y0 + ' ' + mid + ' ' + y + ' ' + x + ' ' + y;
  }
  const area = points.length ? line + ' L' + points[points.length-1][0] + ' ' + (T+h) + ' L' + L + ' ' + (T+h) + ' Z' : '';
  let grid = '';
  for (let i=0;i<=4;i++) {
    const y=T+h-h*i/4, v=step*i;
    const label = v >= 10000 ? (v/10000).toFixed(v%10000 ? 1 : 0)+'万' : v.toLocaleString('zh-CN', {maximumFractionDigits:1});
    grid += '<line class="chart-grid" x1="' + L + '" x2="' + (W-R) + '" y1="' + y + '" y2="' + y +
      '"/><text class="chart-text" x="' + (L-9) + '" y="' + (y+4) + '" text-anchor="end">' + label + '</text>';
  }
  const tickEvery = daily.length <= 8 ? 1 : Math.ceil((daily.length-1)/6);
  let ticks = '', targets = '';
  points.forEach(([x,y],i) => {
    if (i%tickEvery === 0 || i === points.length-1) ticks += '<text class="chart-text" x="' + x + '" y="' + (H-7) +
      '" text-anchor="' + (i===0?'start':i===points.length-1?'end':'middle') + '">' + daily[i].date.slice(5).replace('-','/') + '</text>';
    const next = i === points.length-1 ? W-R : (x+points[i+1][0])/2;
    const prev = i === 0 ? L : (x+points[i-1][0])/2;
    targets += '<rect data-chart-value="' + esc(daily[i].date + '  ' + money(daily[i][field])) +
      '" x="' + prev + '" y="' + T + '" width="' + Math.max(1,next-prev) + '" height="' + h + '" fill="transparent"/>';
  });
  const last = points[points.length-1];
  return '<div class="chart-area"><svg class="line-chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="销售额趋势图">' +
    '<defs><linearGradient id="area-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5ca576" stop-opacity=".27"/><stop offset="100%" stop-color="#5ca576" stop-opacity=".025"/></linearGradient></defs>' +
    grid + '<path d="' + area + '" fill="url(#area-fill)"/><path d="' + line + '" fill="none" stroke="#28784b" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linecap="round"/>' +
    (last ? '<circle cx="' + last[0] + '" cy="' + last[1] + '" r="4.5" fill="#28784b" stroke="#fff" stroke-width="2"/>' : '') +
    ticks + targets + '</svg><div class="chart-tooltip"></div></div>';
}
const palette = ['#327b50','#83a975','#dfb35f','#79a6b8','#a791b7','#dc9275','#6f8d80'];
function donut(categories) {
  const total = categories.reduce((n,c) => n+Number(c.amount),0);
  let acc=0;
  const stops = categories.map((c,i) => {
    const start=acc; acc += total ? c.amount/total*100 : 0;
    return palette[i%palette.length] + ' ' + start + '% ' + acc + '%';
  });
  const background = total ? 'conic-gradient(' + stops.join(',') + ')' : '#e9eee7';
  return '<div class="donut-wrap"><div class="donut" style="background:' + background + '"><div class="donut-center"><span>销售金额</span><strong>' +
    compactMoney(total) + '</strong></div></div></div><div class="legend">' + categories.map((c,i) =>
      '<div class="legend-row" title="' + esc(c.name + ' ' + money(c.amount)) + '"><i class="legend-dot" style="background:' + palette[i%palette.length] +
      '"></i><span>' + esc(c.name) + '</span><b>' + (total ? Math.round(c.amount/total*100) : 0) + '%</b></div>').join('') + '</div>';
}
function status(text, cls='') { return '<span class="status ' + cls + '">' + esc(text) + '</span>'; }
function dashboardHTML(d, trend) {
  const change = d.yesterday.sales_cents ? (d.today.sales_cents/d.yesterday.sales_cents-1)*100 : null;
  const changeText = change === null ? '暂无对比' : (change >= 0 ? '+' : '') + change.toFixed(1) + '%';
  const average = d.today.orders ? Math.round(d.today.sales_cents/d.today.orders) : 0;
  const cards = [
    metric('wallet','','今日销售额',money(d.today.sales_cents), (change === null ? '' : icon(change >= 0 ? 'up' : 'down')) + changeText,
      change !== null && change < 0 ? 'warn' : '', '较昨日全天销售额'),
    metric('receipt','blue','今日销售订单',num(d.today.orders),'今日','neutral','平均客单 ' + money(average)),
    metric('alert','amber','库存预警',num(d.low_count),'需关注','warn','库存数量低于 20 的记录'),
    metric('users','purple','在册会员',num(d.members),'+' + num(d.new_members) + ' 今日','neutral','启用中的会员总数')
  ].join('');
  const recent = d.recent.map(r => '<tr><td><button class="text-link id-text" data-detail="sales:' + r.id + '">' + orderCode('sales',r.id) +
    '</button></td><td>' + esc(r.store_name) + '</td><td>' + esc(shortTime(r.created_at)) + '</td><td class="money-text">' + money(r.paid_cents) +
    '</td><td>' + status(r.status) + '</td></tr>').join('');
  const low = d.low_stock.map(r => '<div class="stock-row"><span class="stock-symbol">' + icon('box') + '</span><div><div class="stock-name">' +
    esc(r.product_name) + '</div><div class="stock-meta">' + esc(r.store_name) + '</div></div><span class="stock-qty">' + num(r.quantity) +
    ' ' + esc(r.unit) + '</span></div>').join('');
  return heading('经营总览', descriptions.overview, '<span class="date-chip">' + icon('calendar') + esc(dateLabel()) + '</span>' + storeSelect()) +
    '<section class="metrics">' + cards + '</section><section class="dashboard-grid"><article class="card">' +
    cardHead('销售趋势','实付销售额随时间变化',segments([7,30],state.chartDays,'data-trend')) + chart(trend.daily) +
    '</article><article class="card">' + cardHead('品类销售分布','近 7 日商品销售金额占比') + donut(d.analytics.categories) +
    '</article></section><section class="dashboard-grid"><article class="card">' + cardHead('最近销售订单','最新完成的销售记录',linkTo('sales')) +
    '<div class="table-scroll"><table class="dashboard-table"><thead><tr><th>订单编号</th><th>门店</th><th>时间</th><th>实付金额</th><th>状态</th></tr></thead><tbody>' +
    (recent || '<tr><td colspan="5" class="empty">暂无销售订单</td></tr>') + '</tbody></table></div></article><article class="card">' +
    cardHead('库存预警','数量低于 20 的商品',linkTo('inventory','查看库存')) + '<div class="stock-list">' +
    (low || '<div class="empty">暂无库存预警</div>') + '</div></article></section>';
}

const specialColumns = {
  sales: [
    {key:'id', label:'订单编号', type:'sale-id'}, {key:'store_name', label:'门店'},
    {key:'member_name', label:'会员'}, {key:'staff_name', label:'经办员工'},
    {key:'paid_cents', label:'实付金额', type:'money'}, {key:'created_at', label:'销售时间'},
    {key:'status', label:'状态', type:'status'}],
  purchases: [
    {key:'id', label:'订单编号', type:'purchase-id'}, {key:'store_name', label:'门店'},
    {key:'supplier_name', label:'供应商'}, {key:'staff_name', label:'经办员工'},
    {key:'total_cents', label:'采购金额', type:'money'}, {key:'created_at', label:'采购时间'},
    {key:'status', label:'状态', type:'status'}],
  stock: [
    {key:'store_name', label:'门店'}, {key:'product_name', label:'商品'}, {key:'category_name', label:'分类'},
    {key:'quantity', label:'库存数量', type:'quantity'}, {key:'unit', label:'单位'},
    {key:'updated_at', label:'更新时间'}],
  movements: [
    {key:'store_name', label:'门店'}, {key:'product_name', label:'商品'},
    {key:'quantity_change', label:'变动数量', type:'delta'}, {key:'source_type', label:'业务类型'},
    {key:'note', label:'说明'}, {key:'created_at', label:'变动时间'}]
};
function columns() {
  if (state.page === 'inventory') return specialColumns[state.inventoryTab];
  if (specialColumns[state.page]) return specialColumns[state.page];
  const spec = state.config[state.page];
  return spec.columns.map(key => spec.fields.find(f => f.key === key));
}
function lookupName(ref, id) {
  if (id === null || id === undefined || id === '') return '—';
  return (state.lookups[ref] || []).find(r => String(r.id) === String(id))?.name || '—';
}
function cell(row, col) {
  const v = row[col.key];
  if (col.type === 'ref') return esc(lookupName(col.ref, v));
  if (col.type === 'money') return '<span class="money-text">' + money(v) + '</span>';
  if (col.type === 'active') return status(v ? '启用' : '停用', v ? '' : 'inactive');
  if (col.type === 'status') return status(v);
  if (col.type === 'sale-id' || col.type === 'purchase-id') return '<button class="text-link id-text" data-detail="' +
    (col.type === 'sale-id' ? 'sales' : 'purchases') + ':' + v + '">' +
    orderCode(col.type === 'sale-id' ? 'sales' : 'purchases',v) + '</button>';
  if (col.type === 'quantity') return '<span class="money-text">' + num(v) + '</span> ' +
    (v < 20 ? status('预警','warn') : '');
  if (col.type === 'delta') return '<span class="' + (v < 0 ? 'negative' : 'positive') + '">' + (v > 0 ? '+' : '') + num(v) + '</span>';
  if (col.type === 'number') return num(v);
  if (v === null || v === undefined || v === '') return state.page === 'sales' && col.key === 'member_name' ? '散客' : '—';
  return esc(v);
}
function matches(row, cols) {
  if (!state.search) return true;
  const haystack = cols.map(c => c.type === 'ref' ? lookupName(c.ref,row[c.key]) : row[c.key]).join(' ') + ' ' + (row.id || '');
  return haystack.toLocaleLowerCase().includes(state.search.toLocaleLowerCase());
}
function listActions() {
  if (state.config[state.page]) return '<button class="button primary" data-add="' + state.page + '">' + icon('plus') +
    ' 新增' + esc(state.config[state.page].singular) + '</button>';
  if (state.page === 'sales' || state.page === 'purchases') return '<button class="button primary" data-new-order="' +
    state.page + '">' + icon('plus') + ' 新建' + (state.page === 'sales' ? '销售' : '采购') + '订单</button>';
  if (state.page === 'inventory') return '<button class="button primary" data-adjust>' + icon('sliders') + ' 调整库存</button>';
  return '';
}
function listShell() {
  const scoped = ['staff','sales','purchases','inventory'].includes(state.page);
  const tabs = state.page === 'inventory' ? '<div class="inventory-tabs">' +
    [['stock','门店库存'],['movements','库存流水']].map(([key,label]) => '<button class="' +
    (state.inventoryTab === key ? 'selected' : '') + '" data-inventory-tab="' + key + '">' + label + '</button>').join('') + '</div>' : '';
  const filter = state.page === 'inventory' && state.inventoryTab === 'stock' ?
    '<label class="check-label"><input type="checkbox" id="low-only" ' + (state.lowOnly ? 'checked' : '') + '> 仅看预警</label>' : '';
  return heading(navInfo[state.page].label, descriptions[state.page], (scoped ? storeSelect() : '') + listActions()) +
    '<section class="card content-card">' + tabs + '<div class="toolbar"><label class="search-wrap">' + icon('search') +
    '<input id="list-search" type="search" placeholder="搜索当前列表" value="' + esc(state.search) + '" aria-label="搜索当前列表"></label>' +
    '<div class="toolbar-actions">' + filter + '</div></div><div id="list-data"></div></section>';
}
function renderTable() {
  const container = document.getElementById('list-data');
  if (!container) return;
  const cols = columns();
  let rows = state.rows.filter(r => matches(r,cols));
  if (state.page === 'staff' && state.store) rows = rows.filter(r => String(r.store_id) === state.store);
  if (state.page === 'inventory' && state.inventoryTab === 'stock' && state.lowOnly) rows = rows.filter(r => r.quantity < 20);
  const size=12, pages=Math.max(1, Math.ceil(rows.length/size));
  state.pageNo = Math.min(state.pageNo,pages);
  const part = rows.slice((state.pageNo-1)*size,state.pageNo*size);
  const editable = !!state.config[state.page];
  const orders = ['sales','purchases'].includes(state.page);
  const actionCol = editable || orders;
  const body = part.map(r => '<tr>' + cols.map(c => '<td>' + cell(r,c) + '</td>').join('') +
    (editable ? '<td><div class="row-actions"><button class="text-link" data-edit="' + state.page + ':' + r.id + '">编辑</button>' +
      '<button class="text-link delete-link" data-delete="' + state.page + ':' + r.id + '">删除</button></div></td>' :
     orders ? '<td><button class="text-link" data-detail="' + state.page + ':' + r.id + '">查看明细</button></td>' : '') + '</tr>').join('');
  container.innerHTML = '<div class="table-scroll"><table class="list-table"><thead><tr>' + cols.map(c => '<th>' + esc(c.label) + '</th>').join('') +
    (actionCol ? '<th>操作</th>' : '') + '</tr></thead><tbody>' +
    (body || '<tr><td class="empty" colspan="' + (cols.length+(actionCol?1:0)) + '">没有符合条件的记录</td></tr>') +
    '</tbody></table></div><div class="pagination"><span>共 ' + num(rows.length) + ' 条记录</span><div>' +
    '<button class="button small" data-page-no="' + (state.pageNo-1) + '" ' + (state.pageNo===1?'disabled':'') + '>' + icon('left') + ' 上一页</button>' +
    '<span>' + state.pageNo + ' / ' + pages + '</span><button class="button small" data-page-no="' + (state.pageNo+1) + '" ' +
    (state.pageNo===pages?'disabled':'') + '>下一页 ' + icon('right') + '</button></div></div>';
}
function barList(rows, labelKey, valueKey, formatter=money) {
  const max = Math.max(1,...rows.map(r => Number(r[valueKey])));
  return '<div class="bar-list">' + (rows.length ? rows.map(r => '<div class="bar-row"><div class="bar-label"><span>' +
    esc(r[labelKey]) + '</span><b>' + formatter(r[valueKey]) + '</b></div><div class="bar-track"><div class="bar-fill" style="width:' +
    (r[valueKey]/max*100).toFixed(2) + '%"></div></div></div>').join('') : '<div class="empty">暂无数据</div>') + '</div>';
}
function reportHTML(d) {
  const avg = d.orders ? Math.round(d.sales_cents/d.orders) : 0;
  return heading('经营报表',descriptions.reports,storeSelect() + segments([7,30,90],state.reportDays,'data-report-days')) +
    '<section class="metrics">' +
    metric('wallet','','实付销售额',money(d.sales_cents),'统计期','neutral','所选门店销售合计') +
    metric('receipt','blue','销售订单',num(d.orders),'统计期','neutral','已完成订单') +
    metric('truck','amber','采购金额',money(d.purchase_cents),'统计期','neutral','已入库采购合计') +
    metric('chart','purple','平均客单价',money(avg),'统计期','neutral','实付销售额 ÷ 订单数') +
    '</section><article class="card">' + cardHead('销售趋势','近 ' + state.reportDays + ' 日实付销售额') + chart(d.daily) +
    '</article><section class="report-grid"><article class="card">' + cardHead('门店销售对比','按实付销售额统计') +
    barList(d.stores,'name','sales_cents') + '</article><article class="card">' + cardHead('畅销商品','按商品销售金额排序') +
    barList(d.top_products,'name','amount') + '</article></section>';
}
async function render() {
  const id = ++state.renderId, page = state.page;
  renderNav();
  main.innerHTML = '<div class="loading">正在加载数据…</div>';
  try {
    if (page === 'overview') {
      const d = await api('/dashboard' + scopeQuery());
      const trend = state.chartDays === 7 ? d.analytics : await api('/reports?days=30' + (state.store ? '&store_id=' + state.store : ''));
      if (id !== state.renderId) return;
      main.innerHTML = dashboardHTML(d,trend);
    } else if (page === 'reports') {
      const d = await api('/reports?days=' + state.reportDays + (state.store ? '&store_id=' + state.store : ''));
      if (id !== state.renderId) return;
      main.innerHTML = reportHTML(d);
    } else {
      let rows;
      if (state.config[page]) rows = await api('/entities/' + page);
      else if (page === 'inventory') rows = await api((state.inventoryTab === 'stock' ? '/inventory' : '/movements') + scopeQuery());
      else rows = await api('/orders/' + page + scopeQuery());
      if (id !== state.renderId) return;
      state.rows = rows; main.innerHTML = listShell(); renderTable();
    }
  } catch (e) {
    if (id !== state.renderId) return;
    main.innerHTML = '<div class="card empty">数据加载失败，' + esc(e.message) + ' <button class="button" data-retry>重试</button></div>';
    document.getElementById('connection').classList.add('offline');
    document.getElementById('connection').innerHTML = '<i></i> 连接异常';
  }
}

const modalRoot = document.getElementById('modal-root');
let modalSubmit = null;
function showModal(title, body, onSubmit=null, wide=false, submitText='保存') {
  modalSubmit = onSubmit;
  modalRoot.innerHTML = '<div class="overlay"><section class="modal' + (wide ? ' wide' : '') +
    '" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="modal-head"><h2>' + esc(title) +
    '</h2><button type="button" class="icon-button" data-close aria-label="关闭">' + icon('close') + '</button></div>' +
    '<form id="modal-form"><div class="modal-body">' + body + '<div class="form-error" id="form-error" role="alert"></div></div>' +
    '<div class="modal-foot"><button type="button" class="button" data-close>' + (onSubmit ? '取消' : '关闭') + '</button>' +
    (onSubmit ? '<button type="submit" class="button primary">' + esc(submitText) + '</button>' : '') + '</div></form></section></div>';
  const first = modalRoot.querySelector('.modal-body input, .modal-body select') || modalRoot.querySelector('.modal-head button');
  if (first) first.focus();
}
function closeModal() { modalRoot.innerHTML=''; modalSubmit=null; state.draft=null; }
function option(value, label, selected) {
  return '<option value="' + esc(value) + '"' + (String(value) === String(selected ?? '') ? ' selected' : '') + '>' + esc(label) + '</option>';
}
function fieldBlock(label, input, full=false) {
  const name = input.match(/name="([^"]+)"/)?.[1];
  if (name) input = input.replace(/^<(input|select|textarea)/, '<$1 id="field-' + name + '"');
  return '<div class="form-field' + (full ? ' full' : '') + '"><label' +
    (name ? ' for="field-' + name + '"' : '') + '>' + esc(label) + '</label>' + input + '</div>';
}
function entityInput(f, row={}) {
  let value = row[f.key] ?? f.default ?? (f.type === 'date' ? localDate() : '');
  const required = f.optional ? '' : ' required';
  let input;
  if (f.type === 'ref' || f.type === 'choice' || f.type === 'active') {
    let options;
    if (f.type === 'ref') {
      options = (state.lookups[f.ref] || []).filter(r => !(f.ref === 'categories' && state.editingCategory === r.id));
      input = '<select name="' + f.key + '"' + required + '>' +
        option('',f.optional ? '无上级分类' : '请选择',value) +
        options.map(r => option(r.id,r.name,value)).join('') + '</select>';
    } else {
      options = f.type === 'active' ? [[1,'启用'],[0,'停用']] : f.options.map(x => [x,x]);
      input = '<select name="' + f.key + '"' + required + '>' +
        (value === '' ? option('','请选择',value) : '') + options.map(([v,l]) => option(v,l,value)).join('') + '</select>';
    }
  } else {
    const type = f.type === 'date' ? 'date' : ['number','money'].includes(f.type) ? 'number' : 'text';
    if (f.type === 'money' && value !== '') value = (Number(value)/100).toFixed(2);
    const limits = f.type === 'money' ? ' min="0" max="100000" step="0.01"' :
      f.type === 'number' ? ' min="0" max="10000000" step="1"' : type === 'text' ? ' maxlength="200"' : '';
    input = '<input name="' + f.key + '" type="' + type + '" value="' + esc(value) + '"' + required + limits + '>';
  }
  return fieldBlock(f.label,input, f.key === 'address' || f.key === 'description');
}
function openEntity(kind, id=null) {
  const spec = state.config[kind];
  const row = id ? (state.lookups[kind] || []).find(r => r.id === id) : {};
  if (!spec || !row) return;
  state.editingCategory = kind === 'categories' ? id : null;
  const body = '<div class="form-grid">' + spec.fields.map(f => entityInput(f,row)).join('') + '</div>';
  showModal((id ? '编辑' : '新增') + spec.singular, body, async form => {
    const data = {};
    for (const f of spec.fields) {
      const v = form.get(f.key);
      if (f.optional && !v) data[f.key] = null;
      else if (f.type === 'money') data[f.key] = Math.round(Number(v)*100);
      else if (['number','ref','active'].includes(f.type)) data[f.key] = Number(v);
      else data[f.key] = v;
    }
    await api('/entities/' + kind + (id ? '/' + id : ''), {method:id ? 'PUT' : 'POST', body:JSON.stringify(data)});
    await refreshLookups(); closeModal(); toast('资料已保存'); await render();
  });
}
function deleteEntity(kind,id) {
  const row = (state.lookups[kind] || []).find(r => r.id === id);
  showModal('删除' + state.config[kind].singular, '<p>确定删除这条记录？已被业务记录引用的资料无法删除。</p>',
    async () => {
      await api('/entities/' + kind + '/' + id, {method:'DELETE'});
      await refreshLookups(); closeModal(); toast('记录已删除'); await render();
    }, false, '确认删除');
}
function selectInput(name, rows, selected, placeholder='', labelKey='name', attr='') {
  return '<select name="' + name + '" ' + attr + (placeholder ? '' : ' required') + '>' +
    (placeholder ? option('',placeholder,selected) : '') + rows.map(r => option(r.id,r[labelKey],selected)).join('') + '</select>';
}
const activeRows = key => (state.lookups[key] || []).filter(r => r.active === undefined || r.active);
function orderProducts(draft) {
  let products = activeRows('products');
  if (draft.kind === 'purchases') {
    const ids = new Set((state.lookups.supplies || []).filter(r => r.supplier_id === draft.supplier_id).map(r => r.product_id));
    products = products.filter(p => ids.has(p.id));
  }
  return products;
}
function linePrice(draft,productId) {
  if (draft.kind === 'sales') return (state.lookups.products || []).find(p => p.id === productId)?.sale_price_cents || 0;
  return (state.lookups.supplies || []).find(r => r.product_id === productId && r.supplier_id === draft.supplier_id)?.supply_price_cents || 0;
}
function newLine(draft) {
  const p = orderProducts(draft).find(p => !draft.lines.some(l => l.product_id === p.id));
  return p ? {product_id:p.id, quantity:1, unit_price_cents:linePrice(draft,p.id)} : null;
}
function orderContext(d) {
  const stores = activeRows('stores'), staff = activeRows('staff').filter(s => s.store_id === d.store_id);
  return '<div class="form-grid">' +
    fieldBlock('门店',selectInput('store_id',stores,d.store_id,'','name','data-order-field')) +
    fieldBlock('经办员工',selectInput('staff_id',staff,d.staff_id,'','name','data-order-field')) +
    (d.kind === 'purchases' ? fieldBlock('供应商',selectInput('supplier_id',activeRows('suppliers'),d.supplier_id,'','name','data-order-field')) :
      fieldBlock('会员',selectInput('member_id',activeRows('members'),d.member_id,'散客','name','data-order-field')) +
      fieldBlock('折扣金额（元）','<input type="number" name="discount_cents" data-order-field min="0" step="0.01" value="' +
        (d.discount_cents/100).toFixed(2) + '">')) + '</div>';
}
function orderLines(d) {
  const products = orderProducts(d);
  return d.lines.map((l,i) => {
    const options = products.filter(p => p.id === l.product_id || !d.lines.some(x => x.product_id === p.id));
    return '<div class="order-line"><div class="form-field"><label>商品</label><select required data-line-field="product_id" data-index="' + i + '">' +
      option('','请选择商品',l.product_id) + options.map(p => option(p.id,p.name,l.product_id)).join('') + '</select></div>' +
      '<div class="form-field"><label>数量</label><input required type="number" min="1" max="100000" step="1" data-line-field="quantity" data-index="' +
      i + '" value="' + esc(l.quantity) + '"></div><div class="form-field"><label>单价（元）</label><input type="number" min="0" max="100000" step="0.01" ' +
      'data-line-field="unit_price_cents" data-index="' + i + '" value="' + (l.unit_price_cents/100).toFixed(2) + '"' +
      (d.kind === 'sales' ? ' readonly' : ' required') + '></div><button type="button" class="icon-button" data-remove-line="' + i +
      '" aria-label="移除明细" ' + (d.lines.length === 1 ? 'disabled' : '') + '>' + icon('close') + '</button></div>';
  }).join('');
}
function updateOrderSummary() {
  const d = state.draft, el = document.getElementById('order-total');
  if (!d || !el) return;
  const total = d.lines.reduce((n,l) => n+(Number(l.quantity)||0)*l.unit_price_cents,0);
  el.textContent = money(Math.max(0,total-(d.kind === 'sales' ? d.discount_cents : 0)));
}
function refreshOrderLines() {
  const el = document.getElementById('order-lines');
  if (el && state.draft) el.innerHTML = orderLines(state.draft);
  updateOrderSummary();
}
function openOrder(kind) {
  const store = Number(state.store) || activeRows('stores')[0]?.id;
  const d = {kind, store_id:store, staff_id:activeRows('staff').find(s => s.store_id === store)?.id,
    supplier_id:activeRows('suppliers')[0]?.id, member_id:null, discount_cents:0, lines:[]};
  if (!d.store_id || !d.staff_id || (kind === 'purchases' && !d.supplier_id)) {
    toast('请先维护门店、员工和供应商资料',true); return;
  }
  const first = newLine(d);
  if (!first) { toast('暂无可选商品，请先维护商品与供货关系',true); return; }
  d.lines.push(first); state.draft=d;
  const body = '<div id="order-context">' + orderContext(d) + '</div><div class="order-lines"><div class="field-label">商品明细</div>' +
    '<div id="order-lines">' + orderLines(d) + '</div><button type="button" class="button small" data-add-line>' + icon('plus') +
    ' 添加商品</button></div><div class="order-summary"><span>' + (kind === 'sales' ? '实付金额' : '采购金额') +
    '</span><strong id="order-total"></strong></div>';
  showModal(kind === 'sales' ? '新建销售订单' : '新建采购入库', body, async () => {
    if (d.lines.some(l => !l.product_id || !Number.isInteger(Number(l.quantity)) || Number(l.quantity)<1)) throw new Error('请检查商品和数量');
    const payload = {store_id:d.store_id, staff_id:d.staff_id, items:d.lines.map(l => ({
      product_id:l.product_id, quantity:Number(l.quantity), unit_price_cents:l.unit_price_cents
    }))};
    if (kind === 'sales') { payload.member_id=d.member_id; payload.discount_cents=d.discount_cents; }
    else payload.supplier_id=d.supplier_id;
    const result = await post('/orders/' + kind,payload);
    closeModal(); toast('订单 ' + orderCode(kind,result.id) + ' 已完成'); await render();
  }, true, kind === 'sales' ? '确认销售' : '确认入库');
  updateOrderSummary();
}
function syncOrderField(target) {
  const d = state.draft;
  if (!d) return;
  if (target.dataset.lineField) {
    const line = d.lines[Number(target.dataset.index)], key = target.dataset.lineField;
    if (!line) return;
    if (key === 'unit_price_cents') line[key] = Math.round(Number(target.value)*100);
    else line[key] = Number(target.value);
    if (key === 'product_id') {
      line.unit_price_cents=linePrice(d,line.product_id); refreshOrderLines();
    } else updateOrderSummary();
  } else if (target.hasAttribute('data-order-field')) {
    const key=target.name;
    d[key] = key === 'discount_cents' ? Math.round(Number(target.value)*100) : Number(target.value) || null;
    if (key === 'store_id') {
      d.staff_id=activeRows('staff').find(s => s.store_id === d.store_id)?.id || null;
      document.getElementById('order-context').innerHTML=orderContext(d);
    }
    if (key === 'supplier_id') {
      d.lines=[]; const line=newLine(d); if (line) d.lines.push(line);
      refreshOrderLines();
    }
    updateOrderSummary();
  }
}

async function openAdjust() {
  const rows = await api('/inventory');
  const store = Number(state.store) || activeRows('stores')[0]?.id;
  const product = activeRows('products')[0]?.id;
  if (!store || !product) { toast('请先维护门店和商品资料',true); return; }
  const current = (s,p) => rows.find(r => r.store_id === s && r.product_id === p)?.quantity || 0;
  const body = '<div class="form-grid">' +
    fieldBlock('门店',selectInput('store_id',activeRows('stores'),store,'','name','data-adjust-field')) +
    fieldBlock('商品',selectInput('product_id',activeRows('products'),product,'','name','data-adjust-field')) +
    fieldBlock('调整后库存', '<input name="quantity" type="number" min="0" max="1000000" step="1" required value="' + current(store,product) + '">') +
    fieldBlock('调整原因', '<input name="note" maxlength="200" placeholder="例如：盘点调整" required>',true) + '</div>';
  showModal('调整门店库存',body,async form => {
    await post('/inventory/adjust',{store_id:Number(form.get('store_id')),product_id:Number(form.get('product_id')),
      quantity:Number(form.get('quantity')),note:form.get('note')});
    closeModal(); toast('库存已调整'); await render();
  },false,'确认调整');
  const form = document.getElementById('modal-form');
  form.querySelectorAll('[data-adjust-field]').forEach(el => el.addEventListener('change', () => {
    form.elements.quantity.value = current(Number(form.elements.store_id.value),Number(form.elements.product_id.value));
  }));
}
async function openDetail(kind,id) {
  const d = await api('/orders/' + kind + '/' + id), h=d.header;
  const fields = [['订单编号',orderCode(kind,id)],['状态',h.status],['门店',h.store_name],['经办员工',h.staff_name],
    [kind === 'sales' ? '会员' : '供应商',kind === 'sales' ? (h.member_name || '散客') : h.supplier_name],
    ['订单时间',h.created_at]];
  const body = '<div class="detail-grid">' + fields.map(([k,v]) => '<div><span>' + esc(k) + '</span><b>' + esc(v) + '</b></div>').join('') +
    '</div><div class="table-scroll"><table><thead><tr><th>商品</th><th>数量</th><th>单价</th><th>小计</th></tr></thead><tbody>' +
    d.items.map(i => '<tr><td>' + esc(i.product_name) + '</td><td>' + num(i.quantity) + ' ' + esc(i.unit) + '</td><td>' +
      money(i.unit_price_cents) + '</td><td class="money-text">' + money(i.subtotal_cents) + '</td></tr>').join('') +
    '</tbody></table></div><div class="order-summary"><span>' + (kind === 'sales' ? '实付金额' : '采购金额') + '</span><strong>' +
    money(kind === 'sales' ? h.paid_cents : h.total_cents) + '</strong></div>' +
    (kind === 'sales' ? '<p class="card-subtitle">折扣 ' + money(h.discount_cents) + ' · 获得积分 ' + num(h.earned_points) + '</p>' : '');
  showModal(kind === 'sales' ? '销售订单明细' : '采购订单明细',body,null,true);
}
document.addEventListener('click', async event => {
  const el = event.target.closest('button');
  if (!el) {
    if (event.target.classList.contains('overlay')) closeModal();
    return;
  }
  const a = el.dataset;
  try {
    if (a.go) navigate(a.go);
    else if ('close' in a) closeModal();
    else if (el.id === 'menu-toggle') {
      document.getElementById('sidebar').classList.add('open');
      document.getElementById('sidebar-shade').classList.add('open');
    } else if (a.retry !== undefined) render();
    else if (a.trend) { state.chartDays=Number(a.trend); render(); }
    else if (a.reportDays) { state.reportDays=Number(a.reportDays); render(); }
    else if (a.inventoryTab) { state.inventoryTab=a.inventoryTab; state.pageNo=1; state.search=''; render(); }
    else if (a.pageNo) { state.pageNo=Number(a.pageNo); renderTable(); }
    else if (a.add) openEntity(a.add);
    else if (a.edit) { const [kind,id]=a.edit.split(':'); openEntity(kind,Number(id)); }
    else if (a.delete) { const [kind,id]=a.delete.split(':'); deleteEntity(kind,Number(id)); }
    else if (a.newOrder) openOrder(a.newOrder);
    else if ('adjust' in a) await openAdjust();
    else if (a.detail) { const [kind,id]=a.detail.split(':'); await openDetail(kind,Number(id)); }
    else if ('addLine' in a && state.draft) {
      const line=newLine(state.draft);
      if (line) { state.draft.lines.push(line); refreshOrderLines(); } else toast('没有更多可选商品',true);
    } else if (a.removeLine !== undefined && state.draft && state.draft.lines.length > 1) {
      state.draft.lines.splice(Number(a.removeLine),1); refreshOrderLines();
    }
  } catch (e) { toast(e.message,true); }
});
document.getElementById('sidebar-shade').addEventListener('click',closeSidebar);
document.addEventListener('input', event => {
  const el=event.target;
  if (el.id === 'list-search') { state.search=el.value; state.pageNo=1; renderTable(); }
  if (el.tagName === 'INPUT' && modalRoot.contains(el)) syncOrderField(el);
});
document.addEventListener('change', event => {
  const el=event.target;
  if (el.id === 'store-filter') { state.store=el.value; state.pageNo=1; render(); }
  else if (el.id === 'low-only') { state.lowOnly=el.checked; state.pageNo=1; renderTable(); }
  else if (el.tagName === 'SELECT' && modalRoot.contains(el)) syncOrderField(el);
});
modalRoot.addEventListener('submit', async event => {
  event.preventDefault();
  if (!modalSubmit) return;
  const form=event.target, button=form.querySelector('[type="submit"]'), error=form.querySelector('#form-error');
  if (button) button.disabled=true;
  error.style.display='none';
  try { await modalSubmit(new FormData(form)); }
  catch (e) { error.textContent=e.message; error.style.display='block'; if (button) button.disabled=false; }
});
document.addEventListener('keydown', event => { if (event.key === 'Escape') { closeModal(); closeSidebar(); } });
main.addEventListener('pointermove', event => {
  const el=event.target.closest('[data-chart-value]');
  main.querySelectorAll('.chart-tooltip').forEach(t => t.style.display='none');
  if (!el) return;
  const area=el.closest('.chart-area'), tip=area.querySelector('.chart-tooltip'), rect=area.getBoundingClientRect();
  tip.textContent=el.dataset.chartValue; tip.style.display='block';
  tip.style.left=Math.max(4,Math.min(rect.width-tip.offsetWidth-4,event.clientX-rect.left+10))+'px';
  tip.style.top=Math.max(0,event.clientY-rect.top-35)+'px';
});
main.addEventListener('pointerleave', () => main.querySelectorAll('.chart-tooltip').forEach(t => t.style.display='none'));
window.addEventListener('popstate', () => navigate(location.hash.slice(1) || 'overview',false));
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer=setTimeout(() => {
    if (['overview','reports'].includes(state.page) && !modalRoot.firstChild) render();
  }, 250);
});
document.getElementById('menu-toggle').innerHTML=icon('menu');
async function start() {
  try {
    const [config,lookups] = await Promise.all([api('/config'),api('/lookups')]);
    state.config=config; state.lookups=lookups;
    navigate(location.hash.slice(1) || 'overview',false);
  } catch (e) {
    main.innerHTML='<div class="card empty">无法连接后台，' + esc(e.message) + ' <button class="button" data-start>重试</button></div>';
    document.getElementById('connection').classList.add('offline');
    document.getElementById('connection').innerHTML='<i></i> 连接异常';
  }
}
document.addEventListener('click', event => { if (event.target.closest('[data-start]')) start(); });
start();
