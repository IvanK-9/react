import { useState, useEffect, useReducer, useCallback, useMemo } from 'react';

// hash based routing, no react-router needed for this
function useHash() {
  const [hash, setHash] = useState(window.location.hash || '#/states')
  useEffect(() => {
    const onHash = () => setHash(window.location.hash || "#/states");
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return hash
}

const palette = {
  bg: "#f8f7f4",
  surface: '#ffffff',
  border: "#e2e0da",
  text: '#1c1b18',
  muted: "#6b6960",
  accent: '#3b6fd4',
  accentBg: "#eef2fb",
  success: '#1d6f42',
  successBg: "#eaf5ef",
  danger: '#c0392b',
  dangerBg: "#fdf0ee",
  warning: '#8a5c00',
  warningBg: "#fef7e8",
};

function Badge({ color = 'gray', children }) {
  const colors = {
    green: { bg: palette.successBg, text: palette.success },
    red: { bg: palette.dangerBg, text: palette.danger },
    blue: { bg: palette.accentBg, text: palette.accent },
    amber: { bg: palette.warningBg, text: palette.warning },
    gray: { bg: "#f0ede8", text: palette.muted },
  };
  const c = colors[color] || colors.gray;
  return (
    <span style={{
      background: c.bg, color: c.text,
      fontSize: 12, fontWeight: 500, padding: "3px 10px",
      borderRadius: 20, display: "inline-block",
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
      ...style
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
    }}>{children}</h2>
  );
}

// had to add style prop here, forgot it the first time and the checkout button looked broken
function Btn({ onClick, children, variant = "secondary", disabled, style }) {
  const base = {
    padding: "8px 18px", borderRadius: 8, fontWeight: 500,
    fontSize: 14, cursor: disabled ? "not-allowed" : "pointer",
    transition: "all 0.15s", border: "1px solid",
    opacity: disabled ? 0.45 : 1,
  };
  const variants = {
    primary: { background: palette.accent, color: "#fff", borderColor: palette.accent },
    secondary: { background: "#fff", color: palette.text, borderColor: palette.border },
    danger: { background: palette.dangerBg, color: palette.danger, borderColor: "#f5bfba" },
    success: { background: palette.successBg, color: palette.success, borderColor: "#a8d9bc" },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{ ...base, ...(variants[variant] || variants.secondary), ...style }}>
      {children}
    </button>
  );
}

// ============ PAGE 1 - STATES ============
// just a bunch of different useState examples on one page

const MOODS = [
  { emoji: "😄", label: "Happy", color: "green" },
  { emoji: "😐", label: "Neutral", color: "gray" },
  { emoji: "😔", label: "Sad", color: "blue" },
  { emoji: "🤩", label: "Excited", color: "amber" },
  { emoji: "😤", label: "Frustrated", color: "red" },
];

function StatesPage() {
  const [count, setCount] = useState(0);
  const [isOn, setIsOn] = useState(false);
  const [mood, setMood] = useState(null)
  const [name, setName] = useState("");
  const [greeting, setGreeting] = useState('')
  const [color, setColor] = useState("#3b6fd4");

  // wrapped this in useCallback so it doesnt get recreated every render
  const handleGreet = useCallback(() => {
    const trimmed = name.trim();
    if (trimmed) {
      setGreeting(`Hello, ${trimmed}! 👋`)
    }
  }, [name]);

  return (
    <div style={{ display: "grid", gap: "1rem" }}>

      {/* counter */}
      <Card>
        <SectionTitle>Counter state</SectionTitle>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Btn onClick={() => setCount(c => c - 1)}>−</Btn>
          <span style={{ fontSize: 32, fontWeight: 500, minWidth: 60, textAlign: "center" }}>
            {count}
          </span>
          <Btn onClick={() => setCount(c => c + 1)}>+</Btn>
          <Btn onClick={() => setCount(0)} variant="danger">Reset</Btn>
        </div>
        {count !== 0 && (
          <p style={{ marginTop: 8, fontSize: 13, color: palette.muted }}>
            {count > 0 ? `${count} above zero` : `${Math.abs(count)} below zero`}
          </p>
        )}
      </Card>

      {/* toggle */}
      <Card>
        <SectionTitle>Toggle state</SectionTitle>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            onClick={() => setIsOn(v => !v)}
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
          <Badge color={isOn ? "green" : "gray"}>{isOn ? "On" : "Off"}</Badge>
          <span style={{ fontSize: 14, color: palette.muted }}>
            {isOn ? "The light is on 💡" : "The light is off 🌑"}
          </span>
        </div>
      </Card>

      {/* mood picker - object state */}
      <Card>
        <SectionTitle>Object state — mood tracker</SectionTitle>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {MOODS.map((m) => (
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
            <Badge color={mood.color}>Current mood: {mood.emoji} {mood.label}</Badge>
          </div>
        )}
      </Card>

      {/* input + greeting */}
      <Card>
        <SectionTitle>Input state</SectionTitle>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-end", flexWrap: "wrap" }}>
          <div>
            <label style={{ fontSize: 13, color: palette.muted, display: "block", marginBottom: 4 }}>
              Your name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleGreet()}
              placeholder="Type your name…"
              style={{
                padding: "8px 12px", borderRadius: 8, fontSize: 14,
                border: `1px solid ${palette.border}`, outline: "none",
                background: "#fff", width: 180,
              }}
            />
          </div>
          <Btn variant="primary" onClick={handleGreet}>
            Greet
          </Btn>
          {greeting && (
            <p style={{ fontSize: 16, fontWeight: 500, margin: 0 }}>{greeting}</p>
          )}
        </div>
      </Card>

      {/* color */}
      <Card>
        <SectionTitle>Color state</SectionTitle>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <input
            type="color" value={color}
            onChange={(e) => setColor(e.target.value)}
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

// ============ PAGE 2 - EMPLOYEES ============

const INITIAL_EMPLOYEES = [
  { id: 1, name: "Anna Lindqvist", dept: "Engineering", role: "Senior Developer", active: true },
  { id: 2, name: "Marcus Björk", dept: "Design", role: "UX Designer", active: true },
  { id: 3, name: "Sara Nylund", dept: "Marketing", role: "Content Lead", active: false },
  { id: 4, name: "Erik Johansson", dept: "Engineering", role: "DevOps Engineer", active: true },
  { id: 5, name: "Maja Eriksson", dept: "Finance", role: "Financial Analyst", active: true },
];

const DEPTS = ["All", "Engineering", "Design", "Marketing", "Finance"];

function initials(name) {
  return name.split(" ").map(w => w[0]).join("").toUpperCase();
}

// quick hack to get a "random" but consistent color per employee
function avatarColor(name) {
  const bgs = [palette.accentBg, palette.successBg, palette.warningBg, "#f0ede8", "#fce8f5"]
  const texts = [palette.accent, palette.success, palette.warning, palette.muted, "#8b3a8b"]
  const i = name.charCodeAt(0) % bgs.length
  return { bg: bgs[i], text: texts[i] }
}

function EmployeesPage() {
  const [employees, setEmployees] = useState(INITIAL_EMPLOYEES);
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", dept: "Engineering", role: "" });

  const visible = useMemo(() => {
    return employees.filter(e => filter === "All" ? true : e.dept === filter)
  }, [employees, filter]);

  function addEmployee() {
    if (!form.name.trim() || !form.role.trim()) {
      return;
    }
    setEmployees(prev => [...prev, {
      id: Date.now(), name: form.name.trim(),
      dept: form.dept, role: form.role.trim(), active: true,
    }]);
    setForm({ name: "", dept: "Engineering", role: "" });
    setShowForm(false);
  }

  function toggleActive(id) {
    setEmployees(prev => prev.map(e => e.id === id ? { ...e, active: !e.active } : e));
  }

  function removeEmployee(id) {
    setEmployees(prev => prev.filter(e => e.id !== id));
  }

  return (
    <div style={{ display: "grid", gap: "1rem" }}>

      {/* filters + add button */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 6 }}>
          {DEPTS.map(d => (
            <button
              key={d}
              onClick={() => setFilter(d)}
              style={{
                padding: "6px 14px", borderRadius: 20, fontSize: 13,
                border: `1px solid ${filter === d ? palette.accent : palette.border}`,
                background: filter === d ? palette.accentBg : "#fff",
                color: filter === d ? palette.accent : palette.text,
                cursor: "pointer", fontWeight: 500,
              }}
            >
              {d}
            </button>
          ))}
        </div>
        <div style={{ marginLeft: "auto" }}>
          <Btn variant="primary" onClick={() => setShowForm(v => !v)}>
            {showForm ? "Cancel" : "+ Add employee"}
          </Btn>
        </div>
      </div>

      {/* add form */}
      {showForm && (
        <Card style={{ background: palette.accentBg, borderColor: "#c5d8f7" }}>
          <SectionTitle>New employee</SectionTitle>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}>
            {[
              { key: "name", placeholder: "Full name", label: "Name" },
              { key: "role", placeholder: "e.g. Developer", label: "Role" },
            ].map(f => (
              <div key={f.key}>
                <label style={{ fontSize: 12, color: palette.muted, display: "block", marginBottom: 4 }}>
                  {f.label}
                </label>
                <input
                  value={form[f.key]}
                  onChange={(e) => setForm(p => ({ ...p, [f.key]: e.target.value }))}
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
                Department
              </label>
              <select
                value={form.dept}
                onChange={(e) => setForm(p => ({ ...p, dept: e.target.value }))}
                style={{
                  padding: "7px 12px", borderRadius: 8, fontSize: 14,
                  border: `1px solid ${palette.border}`, background: "#fff",
                  outline: "none", cursor: "pointer",
                }}
              >
                {DEPTS.slice(1).map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <Btn variant="success" onClick={addEmployee}>Save</Btn>
          </div>
        </Card>
      )}

      {/* list */}
      <div style={{ display: "grid", gap: 8 }}>
        {visible.length === 0 && (
          <p style={{ textAlign: "center", color: palette.muted, padding: "2rem 0" }}>
            No employees in this department.
          </p>
        )}
        {visible.map((e) => {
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
              <Badge color={e.active ? "green" : "gray"}>{e.active ? "Active" : "Inactive"}</Badge>
              <div style={{ display: "flex", gap: 8 }}>
                <Btn onClick={() => toggleActive(e.id)}>
                  {e.active ? "Deactivate" : "Activate"}
                </Btn>
                <Btn variant="danger" onClick={() => removeEmployee(e.id)}>Remove</Btn>
              </div>
            </Card>
          )
        })}
      </div>

      <p style={{ fontSize: 12, color: palette.muted }}>
        Showing {visible.length} of {employees.length} employees
      </p>
    </div>
  );
}

// ============ PAGE 3 - SHOPPING CART ============
// using useReducer here instead of useState, cart logic was getting messy
// with plain useState so figured this was a good place to show it off

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD": {
      const exists = state.cart.find(i => i.id === action.product.id);
      if (exists) {
        return {
          ...state,
          cart: state.cart.map(i => i.id === action.product.id ? { ...i, qty: i.qty + 1 } : i)
        };
      }
      return { ...state, cart: [...state.cart, { ...action.product, qty: 1 }] };
    }
    case "CHANGE_QTY":
      return {
        ...state,
        cart: state.cart.map(i => i.id === action.id ? { ...i, qty: Math.max(0, i.qty + action.delta) } : i).filter(i => i.qty > 0)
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
  { id: 1, name: "Mechanical keyboard", price: 129, emoji: "⌨️" },
  { id: 2, name: "USB-C hub", price: 49, emoji: "🔌" },
  { id: 3, name: "Webcam HD", price: 89, emoji: "📷" },
  { id: 4, name: "Desk lamp", price: 35, emoji: "💡" },
  { id: 5, name: "Mouse pad XL", price: 22, emoji: "🖱️" },
  { id: 6, name: "Headphones", price: 199, emoji: "🎧" },
];

const INITIAL_CART_STATE = { cart: [], applied: false, coupon: "" };

function CartPage() {
  const [state, dispatch] = useReducer(cartReducer, INITIAL_CART_STATE);
  const { cart, applied, coupon } = state;

  const totals = useMemo(() => {
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const discount = applied ? subtotal * 0.1 : 0;
    const total = subtotal - discount;
    const totalQty = cart.reduce((s, i) => s + i.qty, 0)
    return { subtotal, discount, total, totalQty };
  }, [cart, applied]);

  function handleCheckout() {
    dispatch({ type: "CLEAR" });
    alert("Order placed! 🎉");
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "1rem", alignItems: "start" }}>

      {/* products */}
      <div>
        <SectionTitle>Products</SectionTitle>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {PRODUCTS.map((p) => {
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
                  {inCart ? `In cart (${inCart.qty})` : "Add"}
                </Btn>
              </Card>
            );
          })}
        </div>
      </div>

      {/* cart panel */}
      <div>
        <SectionTitle>Cart {totals.totalQty > 0 ? `(${totals.totalQty} items)` : ""}</SectionTitle>
        <Card>
          {cart.length === 0 ? (
            <p style={{ textAlign: "center", color: palette.muted, padding: "1rem 0", margin: 0 }}>
              Cart is empty
            </p>
          ) : (
            <>
              <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
                {cart.map((item) => (
                  <div key={item.id} style={{
                    display: "flex", alignItems: "center", gap: 10,
                    paddingBottom: 12, borderBottom: `1px solid ${palette.border}`,
                  }}>
                    <span style={{ fontSize: 20 }}>{item.emoji}</span>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontSize: 13, fontWeight: 500 }}>{item.name}</p>
                      <p style={{ margin: 0, fontSize: 12, color: palette.muted }}>{item.price} € each</p>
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

              {/* coupon code, only one that works is SAVE10 lol */}
              <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                <input
                  value={coupon}
                  onChange={(e) => dispatch({ type: "SET_COUPON", value: e.target.value })}
                  placeholder="Coupon code"
                  style={{
                    flex: 1, padding: "6px 10px", borderRadius: 8, fontSize: 13,
                    border: `1px solid ${palette.border}`, outline: "none",
                  }}
                />
                <Btn
                  onClick={() => {
                    if (coupon.toUpperCase() === "SAVE10") {
                      dispatch({ type: "APPLY_COUPON" })
                    } else {
                      alert('Invalid code — try "SAVE10"')
                    }
                  }}
                  disabled={applied}
                >
                  {applied ? "Applied ✓" : "Apply"}
                </Btn>
              </div>

              {/* totals */}
              <div style={{ borderTop: `1px solid ${palette.border}`, paddingTop: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                  <span style={{ color: palette.muted }}>Subtotal</span>
                  <span>{totals.subtotal.toFixed(2)} €</span>
                </div>
                {applied && (
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                    <span style={{ color: palette.success }}>Discount (10%)</span>
                    <span style={{ color: palette.success }}>−{totals.discount.toFixed(2)} €</span>
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 600, fontSize: 16, marginTop: 8 }}>
                  <span>Total</span>
                  <span>{totals.total.toFixed(2)} €</span>
                </div>
              </div>

              <Btn variant="primary" onClick={handleCheckout} style={{ marginTop: 12, width: "100%" }}>
                Checkout
              </Btn>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

// ============ PAGE 4 - API FETCH ============

function ApiFetchPage() {
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [filterUser, setFilterUser] = useState("All");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSelected(null);
    try {
      const [postsRes, usersRes] = await Promise.all([
        fetch("https://jsonplaceholder.typicode.com/posts?_limit=20"),
        fetch("https://jsonplaceholder.typicode.com/users"),
      ]);
      if (!postsRes.ok || !usersRes.ok) throw new Error("fetch failed")
      const [postsData, usersData] = await Promise.all([postsRes.json(), usersRes.json()]);
      console.log("got posts:", postsData.length, "users:", usersData.length); // debug, remove later
      setPosts(postsData);
      setUsers(usersData);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // auto load on mount
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const userMap = useMemo(() => new Map(users.map(u => [u.id, u.name])), [users]);
  const userName = (userId) => userMap.get(userId) ?? `User ${userId}`;

  const visiblePosts = useMemo(() => {
    if (filterUser === "All") return posts;
    return posts.filter(p => String(p.userId) === filterUser);
  }, [posts, filterUser]);

  return (
    <div style={{ display: "grid", gap: "1rem" }}>

      {/* controls */}
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <Btn variant="primary" onClick={fetchData} disabled={loading}>
          {loading ? "Loading…" : "Refresh"}
        </Btn>
        {users.length > 0 && (
          <select
            value={filterUser}
            onChange={(e) => setFilterUser(e.target.value)}
            style={{
              padding: "8px 12px", borderRadius: 8, fontSize: 14,
              border: `1px solid ${palette.border}`, background: "#fff", outline: "none",
            }}
          >
            <option value="All">All authors</option>
            {users.map(u => <option key={u.id} value={String(u.id)}>{u.name}</option>)}
          </select>
        )}
        {posts.length > 0 && (
          <span style={{ fontSize: 13, color: palette.muted }}>
            {visiblePosts.length} post{visiblePosts.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {error && (
        <Card style={{ background: palette.dangerBg, borderColor: "#f5bfba" }}>
          <p style={{ margin: 0, color: palette.danger }}>Error: {error}</p>
        </Card>
      )}

      {/* loading skeleton */}
      {loading && (
        <div style={{ display: "grid", gap: 8 }}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} style={{
              height: 72, borderRadius: 12, background: palette.border,
              animation: "pulse 1.4s ease-in-out infinite",
            }} />
          ))}
          <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.45} }`}</style>
        </div>
      )}

      {/* posts + detail panel */}
      {!loading && posts.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "1rem", alignItems: "start" }}>
          <div style={{ display: "grid", gap: 8 }}>
            {visiblePosts.map((post) => (
              <Card
                key={post.id}
                onClick={() => setSelected(post)}
                style={{
                  cursor: "pointer",
                  border: selected?.id === post.id ? `2px solid ${palette.accent}` : `1px solid ${palette.border}`,
                  background: selected?.id === post.id ? palette.accentBg : palette.surface,
                  transition: "all 0.15s",
                }}
              >
                <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <span style={{
                    fontSize: 11, fontWeight: 600, color: palette.muted,
                    background: "#f0ede8", padding: "2px 7px", borderRadius: 20, flexShrink: 0, marginTop: 2,
                  }}>
                    #{post.id}
                  </span>
                  <div>
                    <p style={{ margin: "0 0 2px", fontWeight: 500, fontSize: 14, lineHeight: 1.4 }}>
                      {post.title}
                    </p>
                    <p style={{ margin: 0, fontSize: 12, color: palette.muted }}>
                      by {userName(post.userId)}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* detail */}
          <div>
            <SectionTitle>Post detail</SectionTitle>
            {selected ? (
              <Card>
                <p style={{ margin: "0 0 4px", fontSize: 11, color: palette.muted }}>
                  Post #{selected.id} · by {userName(selected.userId)}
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
                <p style={{ margin: 0, color: palette.muted, fontSize: 14 }}>Select a post to read it</p>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ============ NAV + APP ============

const PAGES = [
  { hash: "#/states", label: "States", icon: "⚡" },
  { hash: "#/employees", label: "Employees", icon: "👥" },
  { hash: "#/cart", label: "Cart", icon: "🛒" },
  { hash: "#/api", label: "API fetch", icon: "🌐" },
];

export default function App() {
  const hash = useHash();
  const activePage = PAGES.find(p => p.hash === hash) ?? PAGES[0];

  return (
    <div style={{ minHeight: "100vh", background: palette.bg, fontFamily: "'Inter', system-ui, sans-serif", color: palette.text }}>

      <header style={{
        background: palette.surface,
        borderBottom: `1px solid ${palette.border}`,
        position: "sticky", top: 0, zIndex: 10,
      }}>
        <div style={{ maxWidth: 1080, margin: "0 auto", padding: "0 1.5rem", display: "flex", alignItems: "center", gap: "1rem", height: 56 }}>
          <span style={{ fontWeight: 700, fontSize: 15, color: palette.accent, marginRight: 8 }}>
            React SPA
          </span>
          <nav style={{ display: "flex", gap: 4 }}>
            {PAGES.map((p) => {
              const active = p.hash === activePage.hash;
              return (
                <a
                  key={p.hash}
                  href={p.hash}
                  style={{
                    padding: "6px 14px", borderRadius: 8,
                    textDecoration: "none", fontSize: 14, fontWeight: 500,
                    background: active ? palette.accentBg : "transparent",
                    color: active ? palette.accent : palette.muted,
                    transition: "all 0.15s",
                  }}
                >
                  {p.icon} {p.label}
                </a>
              );
            })}
          </nav>
          <span style={{ marginLeft: "auto", fontSize: 12, color: palette.muted }}>
            Instructor: Tapani Lehtinen
          </span>
        </div>
      </header>

      <main style={{ maxWidth: 1080, margin: "0 auto", padding: "1.5rem" }}>
        <h1 style={{ fontSize: 22, fontWeight: 600, margin: "0 0 1.25rem" }}>
          {activePage.icon} {activePage.label}
        </h1>

        {activePage.hash === "#/states" && <StatesPage />}
        {activePage.hash === "#/employees" && <EmployeesPage />}
        {activePage.hash === "#/cart" && <CartPage />}
        {activePage.hash === "#/api" && <ApiFetchPage />}
      </main>
    </div>
  );
}