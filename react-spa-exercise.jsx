import { useState, useEffect, useReducer, useCallback, useMemo } from "react";

// ─── ROUTER ──────────────────────────────────────────────────────────────────
// Хук для hash-роутинга без внешних библиотек.
// useEffect здесь вешает слушатель события и убирает его при размонтировании.

function useHash() {
  const [hash, setHash] = useState(window.location.hash || "#/states");
  useEffect(() => {
    const onHash = () => setHash(window.location.hash || "#/states");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash); // cleanup
  }, []); // [] = запустить один раз при монтировании
  return hash;
}

// ─── ПАЛИТРА ─────────────────────────────────────────────────────────────────

const palette = {
  bg: "#f8f7f4",
  surface: "#ffffff",
  border: "#e2e0da",
  text: "#1c1b18",
  muted: "#6b6960",
  accent: "#3b6fd4",
  accentBg: "#eef2fb",
  success: "#1d6f42",
  successBg: "#eaf5ef",
  danger: "#c0392b",
  dangerBg: "#fdf0ee",
  warning: "#8a5c00",
  warningBg: "#fef7e8",
};

// ─── ПЕРЕИСПОЛЬЗУЕМЫЕ КОМПОНЕНТЫ ─────────────────────────────────────────────

function Badge({ color = "gray", children }) {
  const colors = {
    green: { bg: palette.successBg, text: palette.success },
    red:   { bg: palette.dangerBg,  text: palette.danger  },
    blue:  { bg: palette.accentBg,  text: palette.accent  },
    amber: { bg: palette.warningBg, text: palette.warning },
    gray:  { bg: "#f0ede8",         text: palette.muted   },
  };
  const c = colors[color] ?? colors.gray;
  return (
    <span style={{
      background: c.bg, color: c.text,
      fontSize: 12, fontWeight: 500,
      padding: "3px 10px", borderRadius: 20, display: "inline-block",
    }}>
      {children}
    </span>
  );
}

function Card({ children, style, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: palette.surface,
      border: `1px solid ${palette.border}`,
      borderRadius: 12, padding: "1.25rem 1.5rem",
      ...style,
    }}>
      {children}
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <h2 style={{
      fontSize: 13, fontWeight: 500, letterSpacing: "0.08em",
      textTransform: "uppercase", color: palette.muted,
      margin: "0 0 1rem", paddingBottom: "0.5rem",
      borderBottom: `1px solid ${palette.border}`,
    }}>
      {children}
    </h2>
  );
}

// Исправлено: теперь Btn принимает и применяет проп style
function Btn({ onClick, children, variant = "secondary", disabled, style }) {
  const base = {
    padding: "8px 18px", borderRadius: 8, fontWeight: 500,
    fontSize: 14, cursor: disabled ? "not-allowed" : "pointer",
    transition: "all 0.15s", border: "1px solid",
    opacity: disabled ? 0.45 : 1,
  };
  const variants = {
    primary:   { background: palette.accent,    color: "#fff",          borderColor: palette.accent   },
    secondary: { background: "#fff",            color: palette.text,    borderColor: palette.border   },
    danger:    { background: palette.dangerBg,  color: palette.danger,  borderColor: "#f5bfba"        },
    success:   { background: palette.successBg, color: palette.success, borderColor: "#a8d9bc"        },
  };
  return (
    <button onClick={onClick} disabled={disabled}
      style={{ ...base, ...(variants[variant] ?? variants.secondary), ...style }}>
      {children}
    </button>
  );
}

// ─── СТРАНИЦА 1: СОСТОЯНИЯ ───────────────────────────────────────────────────
// Демонстрирует разные типы useState: число, булево, объект, строка, цвет.

const MOODS = [
  { emoji: "😄", label: "Happy",      color: "green" },
  { emoji: "😐", label: "Neutral",    color: "gray"  },
  { emoji: "😔", label: "Sad",        color: "blue"  },
  { emoji: "🤩", label: "Excited",    color: "amber" },
  { emoji: "😤", label: "Frustrated", color: "red"   },
];

function StatesPage() {
  // useState с примитивами
  const [count, setCount]       = useState(0);
  const [isOn, setIsOn]         = useState(false);
  const [name, setName]         = useState("");
  const [greeting, setGreeting] = useState("");
  const [color, setColor]       = useState("#3b6fd4");

  // useState с объектом
  const [mood, setMood] = useState(null);

  // useCallback: мемоизируем функцию, чтобы она не пересоздавалась каждый рендер.
  // Зависимость [name] — функция обновится только когда изменится name.
  const handleGreet = useCallback(() => {
    const trimmed = name.trim();
    if (trimmed) setGreeting(`Привет, ${trimmed}! 👋`);
  }, [name]);

  return (
    <div style={{ display: "grid", gap: "1rem" }}>

      {/* Числовое состояние */}
      <Card>
        <SectionTitle>Числовое состояние — счётчик</SectionTitle>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Btn onClick={() => setCount(c => c - 1)}>−</Btn>
          <span style={{ fontSize: 32, fontWeight: 500, minWidth: 60, textAlign: "center" }}>
            {count}
          </span>
          <Btn onClick={() => setCount(c => c + 1)}>+</Btn>
          <Btn onClick={() => setCount(0)} variant="danger">Сброс</Btn>
        </div>
        {count !== 0 && (
          <p style={{ marginTop: 8, fontSize: 13, color: palette.muted }}>
            {count > 0 ? `${count} выше нуля` : `${Math.abs(count)} ниже нуля`}
          </p>
        )}
      </Card>

      {/* Булевое состояние */}
      <Card>
        <SectionTitle>Булевое состояние — переключатель</SectionTitle>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            onClick={() => setIsOn(v => !v)}
            role="switch"
            aria-checked={isOn}
            style={{
              width: 52, height: 28, borderRadius: 14, cursor: "pointer",
              background: isOn ? palette.accent : palette.border,
              position: "relative", transition: "background 0.2s",
            }}
          >
            <div style={{
              position: "absolute", width: 22, height: 22,
              background: "#fff", borderRadius: "50%",
              top: 3, left: isOn ? 27 : 3,
              transition: "left 0.2s",
            }} />
          </div>
          <Badge color={isOn ? "green" : "gray"}>{isOn ? "Вкл" : "Выкл"}</Badge>
          <span style={{ fontSize: 14, color: palette.muted }}>
            {isOn ? "Свет горит 💡" : "Свет выключен 🌑"}
          </span>
        </div>
      </Card>

      {/* Объектное состояние */}
      <Card>
        <SectionTitle>Объектное состояние — трекер настроения</SectionTitle>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {MOODS.map(m => (
            <button
              key={m.label}
              onClick={() => setMood(m)}
              style={{
                padding: "8px 14px", borderRadius: 20,
                border: `2px solid ${mood?.label === m.label ? palette.accent : palette.border}`,
                background: mood?.label === m.label ? palette.accentBg : "#fff",
                cursor: "pointer", fontSize: 14, fontWeight: 500,
                transition: "all 0.15s",
              }}
            >
              {m.emoji} {m.label}
            </button>
          ))}
        </div>
        {mood && (
          <div style={{ marginTop: 12 }}>
            <Badge color={mood.color}>Сейчас: {mood.emoji} {mood.label}</Badge>
          </div>
        )}
      </Card>

      {/* Строковое состояние + useCallback */}
      <Card>
        <SectionTitle>Строковое состояние + useCallback</SectionTitle>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-end", flexWrap: "wrap" }}>
          <div>
            <label style={{ fontSize: 13, color: palette.muted, display: "block", marginBottom: 4 }}>
              Ваше имя
            </label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleGreet()}
              placeholder="Введите имя…"
              style={{
                padding: "8px 12px", borderRadius: 8, fontSize: 14,
                border: `1px solid ${palette.border}`, outline: "none",
                background: "#fff", width: 180,
              }}
            />
          </div>
          {/* handleGreet мемоизирован через useCallback */}
          <Btn variant="primary" onClick={handleGreet}>Поприветствовать</Btn>
          {greeting && (
            <p style={{ fontSize: 16, fontWeight: 500, margin: 0 }}>{greeting}</p>
          )}
        </div>
      </Card>

      {/* Цвет */}
      <Card>
        <SectionTitle>Состояние цвета</SectionTitle>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <input
            type="color" value={color}
            onChange={e => setColor(e.target.value)}
            style={{ width: 40, height: 40, border: "none", cursor: "pointer", background: "none" }}
          />
          <div style={{
            width: 120, height: 40, borderRadius: 8,
            background: color, transition: "background 0.1s",
          }} />
          <span style={{ fontSize: 14, fontFamily: "monospace", color: palette.muted }}>
            {color}
          </span>
        </div>
      </Card>

    </div>
  );
}

// ─── СТРАНИЦА 2: СОТРУДНИКИ ──────────────────────────────────────────────────
// Демонстрирует useState с массивом объектов: добавление, изменение, удаление.

const INITIAL_EMPLOYEES = [
  { id: 1, name: "Anna Lindqvist", dept: "Engineering", role: "Senior Developer", active: true  },
  { id: 2, name: "Marcus Björk",   dept: "Design",      role: "UX Designer",      active: true  },
  { id: 3, name: "Sara Nylund",    dept: "Marketing",   role: "Content Lead",     active: false },
  { id: 4, name: "Erik Johansson", dept: "Engineering", role: "DevOps Engineer",  active: true  },
  { id: 5, name: "Maja Eriksson",  dept: "Finance",     role: "Financial Analyst",active: true  },
];

const DEPTS = ["All", "Engineering", "Design", "Marketing", "Finance"];

function initials(name) {
  return name.split(" ").map(w => w[0]).join("").toUpperCase();
}

function avatarColor(name) {
  const bgs   = [palette.accentBg, palette.successBg, palette.warningBg, "#f0ede8", "#fce8f5"];
  const texts = [palette.accent,   palette.success,   palette.warning,   palette.muted, "#8b3a8b"];
  const i = name.charCodeAt(0) % bgs.length;
  return { bg: bgs[i], text: texts[i] };
}

function EmployeesPage() {
  const [employees, setEmployees] = useState(INITIAL_EMPLOYEES);
  const [filter, setFilter]       = useState("All");
  const [showForm, setShowForm]   = useState(false);
  const [form, setForm]           = useState({ name: "", dept: "Engineering", role: "" });

  // useMemo: пересчитываем отфильтрованный список только когда меняются employees или filter
  const visible = useMemo(
    () => employees.filter(e => filter === "All" || e.dept === filter),
    [employees, filter]
  );

  // useCallback: эти функции не пересоздаются без необходимости
  const addEmployee = useCallback(() => {
    if (!form.name.trim() || !form.role.trim()) return;
    setEmployees(prev => [...prev, {
      id: Date.now(),
      name: form.name.trim(),
      dept: form.dept,
      role: form.role.trim(),
      active: true,
    }]);
    setForm({ name: "", dept: "Engineering", role: "" });
    setShowForm(false);
  }, [form]);

  const toggleActive = useCallback((id) => {
    setEmployees(prev => prev.map(e => e.id === id ? { ...e, active: !e.active } : e));
  }, []);

  const removeEmployee = useCallback((id) => {
    setEmployees(prev => prev.filter(e => e.id !== id));
  }, []);

  return (
    <div style={{ display: "grid", gap: "1rem" }}>

      {/* Фильтры + кнопка */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 6 }}>
          {DEPTS.map(d => (
            <button key={d} onClick={() => setFilter(d)} style={{
              padding: "6px 14px", borderRadius: 20, fontSize: 13,
              border: `1px solid ${filter === d ? palette.accent : palette.border}`,
              background: filter === d ? palette.accentBg : "#fff",
              color: filter === d ? palette.accent : palette.text,
              cursor: "pointer", fontWeight: 500,
            }}>
              {d}
            </button>
          ))}
        </div>
        <div style={{ marginLeft: "auto" }}>
          <Btn variant="primary" onClick={() => setShowForm(v => !v)}>
            {showForm ? "Отмена" : "+ Добавить"}
          </Btn>
        </div>
      </div>

      {/* Форма добавления */}
      {showForm && (
        <Card style={{ background: palette.accentBg, borderColor: "#c5d8f7" }}>
          <SectionTitle>Новый сотрудник</SectionTitle>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}>
            {[
              { key: "name", placeholder: "Полное имя",   label: "Имя"       },
              { key: "role", placeholder: "напр. Developer", label: "Должность" },
            ].map(f => (
              <div key={f.key}>
                <label style={{ fontSize: 12, color: palette.muted, display: "block", marginBottom: 4 }}>
                  {f.label}
                </label>
                <input
                  value={form[f.key]}
                  onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  placeholder={f.placeholder}
                  style={{
                    padding: "7px 12px", borderRadius: 8, fontSize: 14,
                    border: `1px solid ${palette.border}`, background: "#fff",
                    width: 160, outline: "none",
                  }}
                />
              </div>
            ))}
            <div>
              <label style={{ fontSize: 12, color: palette.muted, display: "block", marginBottom: 4 }}>
                Отдел
              </label>
              <select
                value={form.dept}
                onChange={e => setForm(p => ({ ...p, dept: e.target.value }))}
                style={{
                  padding: "7px 12px", borderRadius: 8, fontSize: 14,
                  border: `1px solid ${palette.border}`, background: "#fff",
                  outline: "none", cursor: "pointer",
                }}
              >
                {DEPTS.slice(1).map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <Btn variant="success" onClick={addEmployee}>Сохранить</Btn>
          </div>
        </Card>
      )}

      {/* Список сотрудников */}
      <div style={{ display: "grid", gap: 8 }}>
        {visible.length === 0 && (
          <p style={{ textAlign: "center", color: palette.muted, padding: "2rem 0" }}>
            Нет сотрудников в этом отделе.
          </p>
        )}
        {visible.map(e => {
          const av = avatarColor(e.name);
          return (
            <Card key={e.id} style={{ display: "flex", alignItems: "center", gap: 16, padding: "1rem 1.25rem" }}>
              <div style={{
                width: 40, height: 40, borderRadius: "50%",
                background: av.bg, color: av.text,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 600, fontSize: 13, flexShrink: 0,
              }}>
                {initials(e.name)}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontWeight: 500 }}>{e.name}</p>
                <p style={{ margin: 0, fontSize: 13, color: palette.muted }}>{e.role} · {e.dept}</p>
              </div>
              <Badge color={e.active ? "green" : "gray"}>{e.active ? "Активен" : "Неактивен"}</Badge>
              <div style={{ display: "flex", gap: 8 }}>
                <Btn onClick={() => toggleActive(e.id)}>
                  {e.active ? "Деактивировать" : "Активировать"}
                </Btn>
                <Btn variant="danger" onClick={() => removeEmployee(e.id)}>Удалить</Btn>
              </div>
            </Card>
          );
        })}
      </div>

      <p style={{ fontSize: 12, color: palette.muted }}>
        Показано {visible.length} из {employees.length} сотрудников
      </p>
    </div>
  );
}

// ─── СТРАНИЦА 3: КОРЗИНА ─────────────────────────────────────────────────────
// Демонстрирует useReducer — альтернативу useState для сложной логики состояния.
// Вся логика изменения состояния собрана в одной функции-редьюсере (cartReducer).

// Тип действия описывает ЧТО нужно сделать, payload — с какими данными.
function cartReducer(state, action) {
  switch (action.type) {

    case "ADD": {
      const exists = state.cart.find(i => i.id === action.product.id);
      if (exists) {
        return {
          ...state,
          cart: state.cart.map(i =>
            i.id === action.product.id ? { ...i, qty: i.qty + 1 } : i
          ),
        };
      }
      return { ...state, cart: [...state.cart, { ...action.product, qty: 1 }] };
    }

    case "CHANGE_QTY":
      return {
        ...state,
        cart: state.cart
          .map(i => i.id === action.id ? { ...i, qty: Math.max(0, i.qty + action.delta) } : i)
          .filter(i => i.qty > 0),
      };

    case "REMOVE":
      return { ...state, cart: state.cart.filter(i => i.id !== action.id) };

    case "APPLY_COUPON":
      return { ...state, applied: true };

    case "CLEAR":
      return { cart: [], applied: false, coupon: "" };

    case "SET_COUPON":
      return { ...state, coupon: action.value };

    default:
      return state;
  }
}

const PRODUCTS = [
  { id: 1, name: "Механическая клавиатура", price: 129, emoji: "⌨️" },
  { id: 2, name: "USB-C хаб",               price:  49, emoji: "🔌" },
  { id: 3, name: "Веб-камера HD",            price:  89, emoji: "📷" },
  { id: 4, name: "Настольная лампа",         price:  35, emoji: "💡" },
  { id: 5, name: "Коврик для мыши XL",       price:  22, emoji: "🖱️" },
  { id: 6, name: "Наушники",                 price: 199, emoji: "🎧" },
];

const INITIAL_CART_STATE = { cart: [], applied: false, coupon: "" };

function CartPage() {
  // useReducer принимает редьюсер и начальное состояние,
  // возвращает [текущее состояние, функцию dispatch для отправки действий]
  const [state, dispatch] = useReducer(cartReducer, INITIAL_CART_STATE);
  const { cart, applied, coupon } = state;

  // useMemo: пересчитываем суммы только при изменении корзины или купона
  const { subtotal, discount, total, totalQty } = useMemo(() => {
    const subtotal  = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const discount  = applied ? subtotal * 0.1 : 0;
    const total     = subtotal - discount;
    const totalQty  = cart.reduce((s, i) => s + i.qty, 0);
    return { subtotal, discount, total, totalQty };
  }, [cart, applied]);

  function handleCheckout() {
    dispatch({ type: "CLEAR" });
    alert("Заказ оформлен! 🎉");
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "1rem", alignItems: "start" }}>

      {/* Каталог товаров */}
      <div>
        <SectionTitle>Товары</SectionTitle>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {PRODUCTS.map(p => {
            const inCart = cart.find(i => i.id === p.id);
            return (
              <Card key={p.id} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <span style={{ fontSize: 28 }}>{p.emoji}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: 500, fontSize: 14 }}>{p.name}</p>
                  <p style={{ margin: 0, color: palette.muted, fontSize: 13 }}>{p.price} €</p>
                </div>
                <Btn
                  variant={inCart ? "success" : "primary"}
                  onClick={() => dispatch({ type: "ADD", product: p })}
                >
                  {inCart ? `В корзине (${inCart.qty})` : "Добавить"}
                </Btn>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Корзина */}
      <div>
        <SectionTitle>Корзина {totalQty > 0 ? `(${totalQty} шт.)` : ""}</SectionTitle>
        <Card>
          {cart.length === 0 ? (
            <p style={{ textAlign: "center", color: palette.muted, padding: "1rem 0", margin: 0 }}>
              Корзина пуста
            </p>
          ) : (
            <>
              <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
                {cart.map(item => (
                  <div key={item.id} style={{
                    display: "flex", alignItems: "center", gap: 10,
                    paddingBottom: 12, borderBottom: `1px solid ${palette.border}`,
                  }}>
                    <span style={{ fontSize: 20 }}>{item.emoji}</span>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontSize: 13, fontWeight: 500 }}>{item.name}</p>
                      <p style={{ margin: 0, fontSize: 12, color: palette.muted }}>{item.price} € за шт.</p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <button
                        onClick={() => dispatch({ type: "CHANGE_QTY", id: item.id, delta: -1 })}
                        style={{ width: 24, height: 24, borderRadius: 6, border: `1px solid ${palette.border}`, cursor: "pointer", background: "#fff", fontSize: 14 }}
                      >−</button>
                      <span style={{ fontSize: 13, minWidth: 16, textAlign: "center" }}>{item.qty}</span>
                      <button
                        onClick={() => dispatch({ type: "CHANGE_QTY", id: item.id, delta: 1 })}
                        style={{ width: 24, height: 24, borderRadius: 6, border: `1px solid ${palette.border}`, cursor: "pointer", background: "#fff", fontSize: 14 }}
                      >+</button>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 500, minWidth: 48, textAlign: "right" }}>
                      {(item.price * item.qty).toFixed(2)} €
                    </span>
                    <button
                      onClick={() => dispatch({ type: "REMOVE", id: item.id })}
                      style={{ background: "none", border: "none", cursor: "pointer", color: palette.danger, fontSize: 16, padding: 0 }}
                    >×</button>
                  </div>
                ))}
              </div>

              {/* Промокод */}
              <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                <input
                  value={coupon}
                  onChange={e => dispatch({ type: "SET_COUPON", value: e.target.value })}
                  placeholder="Промокод"
                  style={{
                    flex: 1, padding: "6px 10px", borderRadius: 8, fontSize: 13,
                    border: `1px solid ${palette.border}`, outline: "none",
                  }}
                />
                <Btn
                  onClick={() => {
                    if (coupon.toUpperCase() === "SAVE10") dispatch({ type: "APPLY_COUPON" });
                    else alert('Неверный код — попробуйте "SAVE10"');
                  }}
                  disabled={applied}
                >
                  {applied ? "Применён ✓" : "Применить"}
                </Btn>
              </div>

              {/* Итог */}
              <div style={{ borderTop: `1px solid ${palette.border}`, paddingTop: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                  <span style={{ color: palette.muted }}>Сумма</span>
                  <span>{subtotal.toFixed(2)} €</span>
                </div>
                {applied && (
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                    <span style={{ color: palette.success }}>Скидка (10%)</span>
                    <span style={{ color: palette.success }}>−{discount.toFixed(2)} €</span>
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 600, fontSize: 16, marginTop: 8 }}>
                  <span>Итого</span>
                  <span>{total.toFixed(2)} €</span>
                </div>
              </div>

              <Btn
                variant="primary"
                onClick={handleCheckout}
                style={{ marginTop: 12, width: "100%" }}
              >
                Оформить заказ
              </Btn>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

// ─── СТРАНИЦА 4: ЗАПРОС К API ─────────────────────────────────────────────────
// Демонстрирует useEffect для автоматической загрузки данных при монтировании,
// async/await, Promise.all, и useMemo для производительного поиска.

function ApiFetchPage() {
  const [posts, setPosts]         = useState([]);
  const [users, setUsers]         = useState([]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);
  const [selected, setSelected]   = useState(null);
  const [filterUser, setFilterUser] = useState("All");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSelected(null);
    try {
      // Promise.all запускает оба запроса параллельно
      const [postsRes, usersRes] = await Promise.all([
        fetch("https://jsonplaceholder.typicode.com/posts?_limit=20"),
        fetch("https://jsonplaceholder.typicode.com/users"),
      ]);
      if (!postsRes.ok || !usersRes.ok) throw new Error("Сервер вернул ошибку");
      const [postsData, usersData] = await Promise.all([postsRes.json(), usersRes.json()]);
      setPosts(postsData);
      setUsers(usersData);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // useEffect: загружаем данные автоматически при монтировании компонента.
  // [] в зависимостях = запустить один раз, как componentDidMount в классах.
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // useMemo: строим Map один раз вместо .find() при каждом рендере каждого поста.
  // O(1) поиск вместо O(n) — важно при больших списках.
  const userMap = useMemo(
    () => new Map(users.map(u => [u.id, u.name])),
    [users]
  );

  const userName = (userId) => userMap.get(userId) ?? `User ${userId}`;

  const visiblePosts = useMemo(
    () => filterUser === "All" ? posts : posts.filter(p => String(p.userId) === filterUser),
    [posts, filterUser]
  );

  return (
    <div style={{ display: "grid", gap: "1rem" }}>

      {/* Управление */}
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <Btn variant="primary" onClick={fetchData} disabled={loading}>
          {loading ? "Загрузка…" : "Обновить"}
        </Btn>
        {users.length > 0 && (
          <select
            value={filterUser}
            onChange={e => setFilterUser(e.target.value)}
            style={{
              padding: "8px 12px", borderRadius: 8, fontSize: 14,
              border: `1px solid ${palette.border}`, background: "#fff", outline: "none",
            }}
          >
            <option value="All">Все авторы</option>
            {users.map(u => <option key={u.id} value={String(u.id)}>{u.name}</option>)}
          </select>
        )}
        {posts.length > 0 && (
          <span style={{ fontSize: 13, color: palette.muted }}>
            {visiblePosts.length} {visiblePosts.length === 1 ? "пост" : "постов"}
          </span>
        )}
      </div>

      {/* Ошибка */}
      {error && (
        <Card style={{ background: palette.dangerBg, borderColor: "#f5bfba" }}>
          <p style={{ margin: 0, color: palette.danger }}>Ошибка: {error}</p>
        </Card>
      )}

      {/* Скелетон загрузки */}
      {loading && (
        <div style={{ display: "grid", gap: 8 }}>
          {[1, 2, 3, 4].map(i => (
            <div key={i} style={{
              height: 72, borderRadius: 12, background: palette.border,
              animation: "pulse 1.4s ease-in-out infinite",
            }} />
          ))}
          <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }`}</style>
        </div>
      )}

      {/* Список постов + детальная панель */}
      {!loading && posts.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "1rem", alignItems: "start" }}>
          <div style={{ display: "grid", gap: 8 }}>
            {visiblePosts.map(post => (
              <Card
                key={post.id}
                onClick={() => setSelected(post)}
                style={{
                  cursor: "pointer",
                  border: selected?.id === post.id
                    ? `2px solid ${palette.accent}`
                    : `1px solid ${palette.border}`,
                  background: selected?.id === post.id ? palette.accentBg : palette.surface,
                  transition: "all 0.15s",
                }}
              >
                <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <span style={{
                    fontSize: 11, fontWeight: 600, color: palette.muted,
                    background: "#f0ede8", padding: "2px 7px", borderRadius: 20,
                    flexShrink: 0, marginTop: 2,
                  }}>
                    #{post.id}
                  </span>
                  <div>
                    <p style={{ margin: "0 0 2px", fontWeight: 500, fontSize: 14, lineHeight: 1.4 }}>
                      {post.title}
                    </p>
                    <p style={{ margin: 0, fontSize: 12, color: palette.muted }}>
                      {/* userName теперь использует Map — O(1) вместо O(n) */}
                      автор: {userName(post.userId)}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Детали поста */}
          <div>
            <SectionTitle>Детали поста</SectionTitle>
            {selected ? (
              <Card>
                <p style={{ margin: "0 0 4px", fontSize: 11, color: palette.muted }}>
                  Пост #{selected.id} · {userName(selected.userId)}
                </p>
                <h3 style={{ margin: "0 0 10px", fontWeight: 600, fontSize: 15, lineHeight: 1.4 }}>
                  {selected.title}
                </h3>
                <p style={{ margin: 0, fontSize: 14, color: palette.muted, lineHeight: 1.6 }}>
                  {selected.body}
                </p>
              </Card>
            ) : (
              <Card style={{ textAlign: "center" }}>
                <p style={{ margin: 0, color: palette.muted, fontSize: 14 }}>
                  Выберите пост для просмотра
                </p>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── НАВИГАЦИЯ И КОРНЕВОЙ КОМПОНЕНТ ──────────────────────────────────────────

const PAGES = [
  { hash: "#/states",    label: "Состояния", icon: "⚡" },
  { hash: "#/employees", label: "Сотрудники",icon: "👥" },
  { hash: "#/cart",      label: "Корзина",   icon: "🛒" },
  { hash: "#/api",       label: "API Fetch", icon: "🌐" },
];

export default function App() {
  const hash = useHash();

  // Исправлено: правильный приоритет операторов (скобки вокруг OR-условия)
  const activePage = PAGES.find(p => p.hash === hash)
    ?? (hash === "#" || hash === "" ? PAGES[0] : PAGES[0]);

  return (
    <div style={{
      minHeight: "100vh", background: palette.bg,
      fontFamily: "'Inter', system-ui, sans-serif", color: palette.text,
    }}>

      {/* Шапка */}
      <header style={{
        background: palette.surface,
        borderBottom: `1px solid ${palette.border}`,
        position: "sticky", top: 0, zIndex: 10,
      }}>
        <div style={{
          maxWidth: 1080, margin: "0 auto", padding: "0 1.5rem",
          display: "flex", alignItems: "center", gap: "1rem", height: 56,
        }}>
          <span style={{ fontWeight: 700, fontSize: 15, color: palette.accent, marginRight: 8 }}>
            React SPA
          </span>
          <nav style={{ display: "flex", gap: 4 }}>
            {PAGES.map(p => {
              // Исправлено: сравниваем с activePage вместо сырого hash
              const isActive = p.hash === activePage.hash;
              return (
                <a key={p.hash} href={p.hash} style={{
                  padding: "6px 14px", borderRadius: 8,
                  textDecoration: "none", fontSize: 14, fontWeight: 500,
                  background: isActive ? palette.accentBg : "transparent",
                  color: isActive ? palette.accent : palette.muted,
                  transition: "all 0.15s",
                }}>
                  {p.icon} {p.label}
                </a>
              );
            })}
          </nav>
          <span style={{ marginLeft: "auto", fontSize: 12, color: palette.muted }}>
            Преподаватель: Tapani Lehtinen
          </span>
        </div>
      </header>

      {/* Контент */}
      <main style={{ maxWidth: 1080, margin: "0 auto", padding: "1.5rem" }}>
        <h1 style={{ fontSize: 22, fontWeight: 600, margin: "0 0 1.25rem" }}>
          {activePage.icon} {activePage.label}
        </h1>

        {activePage.hash === "#/states"    && <StatesPage />}
        {activePage.hash === "#/employees" && <EmployeesPage />}
        {activePage.hash === "#/cart"      && <CartPage />}
        {activePage.hash === "#/api"       && <ApiFetchPage />}
      </main>
    </div>
  );
}
