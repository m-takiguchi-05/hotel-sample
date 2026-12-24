// ホテル予約サンプル（テスト練習用サイト）
const PLANS = [
  { id: 1, name: 'スタンダードツイン', price: 7000, desc: '駅から徒歩5分。ビジネスにも観光にも使いやすい定番のお部屋です。' },
  { id: 2, name: '和室でゆったり', price: 9000, desc: '畳のお部屋で足をのばしてくつろげます。ご家族連れにおすすめ。' },
  { id: 3, name: '眺望スイート', price: 15000, desc: '最上階から街を一望。記念日の旅行にどうぞ。' },
];
const BREAKFAST_PRICE = 1000; // 1人1泊あたり

function yen(n) { return n.toLocaleString('ja-JP') + '円'; }
function findPlan(id) { return PLANS.find(p => p.id === Number(id)); }

function calcTotal(r) {
  const plan = findPlan(r.planId);
  let total = plan.price * r.nights * r.people;
  if (r.breakfast) total += BREAKFAST_PRICE * r.nights * r.people;
  return total;
}

// ---- プラン一覧 ----
function initPlans() {
  const list = document.getElementById('plan-list');
  list.innerHTML = PLANS.map(p => `
    <div class="plan" data-testid="plan-${p.id}">
      <h2>${p.name}</h2>
      <p>${p.desc}</p>
      <div class="price">1人1泊 ${yen(p.price)}〜</div>
      <a class="btn" id="reserve-plan-${p.id}" data-testid="reserve-plan-${p.id}" href="reserve.html?plan=${p.id}">このプランで予約</a>
    </div>`).join('');
}

// ---- 予約フォーム ----
function initReserve() {
  const plan = findPlan(new URLSearchParams(location.search).get('plan')) || PLANS[0];
  document.getElementById('plan-name').textContent = plan.name;
  const date = document.getElementById('date');
  const t = new Date(); t.setDate(t.getDate() + 1);
  date.value = t.toISOString().slice(0, 10);

  const contact = document.getElementById('contact');
  const emailField = document.getElementById('email-field');
  contact.addEventListener('change', () => emailField.classList.toggle('hidden', contact.value !== 'email'));

  document.getElementById('reserve-form').addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    const setErr = (id, msg) => { document.getElementById(id + '-error').textContent = msg; if (msg) ok = false; };
    const name = document.getElementById('username').value.trim();
    const nights = Number(document.getElementById('nights').value);
    const people = Number(document.getElementById('people').value);
    const email = document.getElementById('email').value.trim();
    setErr('date', date.value ? '' : '宿泊日を入力してください。');
    setErr('nights', nights >= 1 && nights <= 9 ? '' : '1〜9泊で入力してください。');
    setErr('people', people >= 1 && people <= 9 ? '' : '1〜9名で入力してください。');
    setErr('username', name ? '' : '氏名を入力してください。');
    setErr('email', contact.value !== 'email' || /^[^@\s]+@[^@\s]+$/.test(email) ? '' : 'メールアドレスを正しく入力してください。');
    const phone = document.getElementById('phone').value.replace(/[-\s]/g, '');
    setErr('phone', /^0\d{9,10}$/.test(phone) ? '' : '電話番号を入力してください。');
    if (!ok) return;
    sessionStorage.setItem('reservation', JSON.stringify({
      planId: plan.id, date: date.value, nights, people,
      breakfast: document.getElementById('breakfast').checked,
      name, contact: contact.value, email,
    }));
    location.href = 'confirm.html';
  });
}

// ---- 確認画面 ----
function initConfirm() {
  const r = JSON.parse(sessionStorage.getItem('reservation') || 'null');
  if (!r) { location.href = 'index.html'; return; }
  const contactLabel = { none: '希望しない', email: 'メール：' + r.email, tel: '電話' }[r.contact];
  document.getElementById('c-plan').textContent = findPlan(r.planId).name;
  document.getElementById('c-date').textContent = r.date + ' から ' + r.nights + '泊';
  document.getElementById('c-people').textContent = r.people + '名';
  document.getElementById('c-breakfast').textContent = r.breakfast ? 'あり' : 'なし';
  document.getElementById('c-name').textContent = r.name + ' 様';
  document.getElementById('c-contact').textContent = contactLabel;
  document.getElementById('total-price').textContent = yen(calcTotal(r));
  document.getElementById('complete-button').addEventListener('click', () => {
    document.getElementById('done-message').classList.remove('hidden');
    document.getElementById('complete-button').disabled = true;
    sessionStorage.removeItem('reservation');
  });
}
