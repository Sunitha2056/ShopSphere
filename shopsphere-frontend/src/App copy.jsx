import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  LayoutDashboard, Package, Boxes, ShoppingCart, CreditCard,
  ShieldCheck, Search, Plus, Pencil, Trash2, LogOut, Menu, X,
  TrendingUp, AlertTriangle, CheckCircle, DollarSign, Eye, EyeOff,
  FileText, Bell, UserRound, Building2, Mail
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, PieChart, Pie, Cell
} from "recharts";
import Registration from "./Registration.jsx";
import "./index.css";

const API = "http://localhost:8080/api/v1";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Products", icon: Package },
  { name: "Inventory", icon: Boxes },
  { name: "Orders", icon: ShoppingCart },
  { name: "Payments", icon: CreditCard },
  { name: "Reports", icon: FileText },
  { name: "Business Verification", icon: ShieldCheck }
];

const salesData = [
  { month: "Jan", sales: 12000 },
  { month: "Feb", sales: 18000 },
  { month: "Mar", sales: 15000 },
  { month: "Apr", sales: 26000 },
  { month: "May", sales: 22000 },
  { month: "Jun", sales: 32000 },
  { month: "Jul", sales: 38000 }
];

const COLORS = ["#9875ed", "#b69af5", "#d0bdf9", "#e4dafa"];

export default function App() {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("shopsphere_admin") || "null");
    } catch {
      return null;
    }
  });

  const [authPage, setAuthPage] = useState("login");
  const [active, setActive] = useState("Dashboard");
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const [registeredBusiness] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("shopsphere_business_profile") || "null"
      );
    } catch {
      return null;
    }
  });

  const [productForm, setProductForm] = useState({
    name: "",
    price: "",
    quantity: ""
  });

  const [stockForm, setStockForm] = useState({
    productId: "",
    quantity: "",
    mode: "set"
  });
  const [stockFormOpen, setStockFormOpen] = useState(false);
  const [stockSaving, setStockSaving] = useState(false);

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: ""
  });

  const isAdmin =
    String(session?.role || "").toLowerCase() === "admin";

  // Restore the saved JWT before any protected API requests are made.
  useEffect(() => {
    const token = localStorage.getItem("shopsphere_token");
    if (token) {
      axios.defaults.headers.common.Authorization = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common.Authorization;
    }
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      // Business Owners can manage products. Other endpoints are requested
      // only for Admin sessions according to the current backend permissions.
      const requests = isAdmin
        ? [
            axios.get(`${API}/products`),
            axios.get(`${API}/inventory`),
            axios.get(`${API}/orders`),
            axios.get(`${API}/payments`),
            axios.get(`${API}/businesses/pending`)
          ]
        : [axios.get(`${API}/products`)];

      const results = await Promise.allSettled(requests);

      if (results[0]?.status === "fulfilled") {
        setProducts(results[0].value.data || []);
      }

      if (isAdmin) {
        if (results[1]?.status === "fulfilled") {
          setInventory(results[1].value.data || []);
        }
        if (results[2]?.status === "fulfilled") {
          setOrders(results[2].value.data || []);
        }
        if (results[3]?.status === "fulfilled") {
          setPayments(results[3].value.data || []);
        }
        if (results[4]?.status === "fulfilled") {
          setBusinesses(results[4].value.data || []);
        }
      } else {
        setInventory([]);
        setOrders([]);
        setPayments([]);
        setBusinesses([]);
      }

      if (results[0]?.status === "rejected") {
        const status = results[0].reason?.response?.status;
        setError(
          status === 401 || status === 403
            ? "Your session is not authorized. Please sign in again."
            : "Unable to load products. Please check that Spring Boot is running."
        );
      }
    } catch {
      setError("Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session) loadData();
  }, [session]);

  const handleLogin = async event => {
    event.preventDefault();
    setError("");

    try {
      const response = await axios.post(`${API}/auth/login`, loginForm);
      const user = response.data;

      if (!user?.token) {
        setError(
          "Login response did not include an access token. Please check the backend login response."
        );
        return;
      }

      localStorage.setItem("shopsphere_token", user.token);
      axios.defaults.headers.common.Authorization = `Bearer ${user.token}`;
      localStorage.setItem("shopsphere_admin", JSON.stringify(user));
      setSession(user);
    } catch (requestError) {
      const status = requestError?.response?.status;
      setError(
        status === 401
          ? "Invalid email or password. Please try again."
          : "Login failed. Please check your credentials and backend connection."
      );
    }
  };

  const logout = () => {
    localStorage.removeItem("shopsphere_token");
    delete axios.defaults.headers.common.Authorization;
    localStorage.removeItem("shopsphere_admin");
    setSession(null);
    setActive("Dashboard");
    setShowProfile(false);
    setShowNotifications(false);
  };

  const profileName =
    session?.ownerName ||
    session?.name ||
    session?.fullName ||
    registeredBusiness?.ownerName ||
    "ShopSphere Owner";

  const profileEmail =
    session?.email ||
    registeredBusiness?.email ||
    "Email not available";

  const businessName =
    session?.businessName ||
    session?.business?.businessName ||
    registeredBusiness?.businessName ||
    "Business details not available";

  const resetProductForm = () => {
    setProductForm({ name: "", price: "", quantity: "" });
    setEditingId(null);
    setShowForm(false);
  };

  const saveProduct = async event => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const payload = {
      name: productForm.name.trim(),
      price: Number(productForm.price),
      quantity: Number(productForm.quantity)
    };

    if (
      !payload.name ||
      !Number.isFinite(payload.price) ||
      !Number.isFinite(payload.quantity) ||
      payload.price < 0 ||
      payload.quantity < 0 ||
      !Number.isInteger(payload.quantity)
    ) {
      setError(
        "Enter a product name, a valid non-negative price, and a whole-number quantity."
      );
      return;
    }

    try {
      if (editingId !== null) {
        await axios.put(`${API}/products/${editingId}`, payload);
        setSuccess("Product updated successfully.");
      } else {
        await axios.post(`${API}/products`, payload);
        setSuccess("Product added successfully.");
      }

      resetProductForm();
      await loadData();
    } catch (requestError) {
      const status = requestError?.response?.status;
      setError(
        status === 401
          ? "Your session has expired. Please sign in again."
          : status === 403
            ? "Your account does not have permission to manage products. Please check the assigned role."
            : "Unable to save product. Check that the backend is running and the product data is valid."
      );
    }
  };

  const editProduct = product => {
    setEditingId(product.id);
    setProductForm({
      name: product.name || "",
      price: product.price ?? "",
      quantity: product.quantity ?? ""
    });
    setShowForm(true);
  };

  const deleteProduct = async id => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      await axios.delete(`${API}/products/${id}`);
      setSuccess("Product deleted successfully.");
      await loadData();
    } catch {
      setError("Unable to delete product.");
    }
  };

  const openStockForm = (item, mode = "set") => {
    setStockForm({ productId: String(item.productId), quantity: "", mode });
    setStockFormOpen(true);
    setError("");
    setSuccess("");
  };

  const saveStock = async event => {
    event.preventDefault();
    setError("");
    setSuccess("");
    const productId = Number(stockForm.productId);
    const quantity = Number(stockForm.quantity);

    if (!Number.isInteger(productId) || productId <= 0 ||
        !Number.isInteger(quantity) || quantity < 0 ||
        (stockForm.mode === "restock" && quantity <= 0)) {
      setError(stockForm.mode === "restock"
        ? "Enter a whole-number restock quantity greater than zero."
        : "Enter a valid whole-number stock quantity (zero or more).");
      return;
    }

    setStockSaving(true);
    try {
      if (stockForm.mode === "restock") {
        await axios.post(`${API}/inventory/${productId}/restock`, null, { params: { quantity } });
        setSuccess(`Successfully added ${quantity} units to stock.`);
      } else {
        await axios.put(`${API}/inventory/${productId}`, null, { params: { quantity } });
        setSuccess("Available stock updated successfully.");
      }
      setStockFormOpen(false);
      setStockForm({ productId: "", quantity: "", mode: "set" });
      await loadData();
    } catch (requestError) {
      const status = requestError?.response?.status;
      setError(status === 401
        ? "Your session has expired. Please sign in again."
        : status === 403
          ? "Your account does not have permission to manage inventory."
          : requestError?.response?.data?.message || "Unable to update inventory. Please check the backend.");
    } finally {
      setStockSaving(false);
    }
  };

  const approveRestock = async (productId, quantity) => {
    if (!isAdmin) return;
    setError("");
    setSuccess("");
    try {
      await axios.post(`${API}/inventory/${productId}/restock`, null, { params: { quantity } });
      setSuccess(`Restock recommendation approved. ${quantity} units added to ${getProductName(productId)}.`);
      await loadData();
    } catch (requestError) {
      setError(requestError?.response?.status === 403
        ? "Your account does not have permission to manage inventory."
        : "Unable to apply the restock recommendation.");
    }
  };

  const updateBusiness = async (id, status) => {
    try {
      await axios.put(`${API}/businesses/${id}/status`, { status });
      setSuccess(`Business ${status.toLowerCase()} successfully.`);
      await loadData();
    } catch {
      setError("Unable to update business verification.");
    }
  };

  const totalRevenue = useMemo(
    () => payments.reduce(
      (sum, payment) => sum + Number(
        payment.amount || payment.totalAmount || 0
      ), 0
    ),
    [payments]
  );

  const totalStock = useMemo(
    () => inventory.reduce(
      (sum, item) => sum + Number(item.quantity || 0), 0
    ),
    [inventory]
  );

  const lowStock = inventory.filter(
    item => Number(item.quantity || 0) < 10
  );

  const filteredProducts = products.filter(product =>
    String(product.name || "").toLowerCase().includes(search.toLowerCase())
  );

  const getProductName = id =>
    products.find(product => Number(product.id) === Number(id))?.name ||
    `Product #${id}`;

  const notificationItems = [
    ...lowStock.map(item => ({
      id: `stock-${item.productId}`,
      title: `${getProductName(item.productId)} is running low`,
      detail: `${item.quantity} units available`,
      type: "stock"
    })),
    ...businesses
      .filter(item =>
        String(item.status || "PENDING").toUpperCase() === "PENDING"
      )
      .map(item => ({
        id: `business-${item.id}`,
        title: `${item.businessName || item.name || "Business"} needs review`,
        detail: "Business verification is pending",
        type: "business"
      }))
  ];

  if (!session) {
    if (authPage === "register") {
      return <Registration onBack={() => setAuthPage("login")} />;
    }

    return (
      <div className="auth-container">
        <form className="auth-card" onSubmit={handleLogin}>
          <div className="auth-logo">S</div>
          <h1>ShopSphere</h1>
          <p>Admin Management Portal</p>

          {error && <div className="error-banner">{error}</div>}

          <label>Email Address</label>
          <input
            type="email"
            required
            placeholder="Enter your email"
            value={loginForm.email}
            onChange={event =>
              setLoginForm({ ...loginForm, email: event.target.value })
            }
          />

          <label>Password</label>
          <input
            type="password"
            required
            placeholder="Enter your password"
            value={loginForm.password}
            onChange={event =>
              setLoginForm({ ...loginForm, password: event.target.value })
            }
          />

          <button className="primary-button" type="submit">
            Sign In
          </button>

          <p className="auth-register">
            Don't have an account?{" "}
            <button type="button" onClick={() => setAuthPage("register")}>
              Register
            </button>
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-logo">S</div>
          <div>
            <h2>ShopSphere</h2>
            <span>Commerce Management</span>
          </div>
          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
          >
            <X size={20} />
          </button>
        </div>

        <nav>
          {navigation
            .filter(item =>
              item.name !== "Business Verification" || isAdmin
            )
            .map(item => {
              const Icon = item.icon;

              return (
                <button
                  key={item.name}
                  className={`nav-item ${active === item.name ? "active" : ""}`}
                  onClick={() => {
                    setActive(item.name);
                    setMobileMenu(false);
                  }}
                >
                  <Icon size={19} />
                  <span>{item.name}</span>
                </button>
              );
            })}
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item" onClick={logout}>
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-button"
              onClick={() => setMobileMenu(true)}
            >
              <Menu size={21} />
            </button>
            <div>
              <h2>{active}</h2>
              <p>ShopSphere Admin Dashboard</p>
            </div>
          </div>

          <div
            className="topbar-actions"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12
            }}
          >
            {/* NOTIFICATION BUTTON */}
            <div style={{ position: "relative" }}>
              <button
                type="button"
                className="icon-button"
                aria-label="Notifications"
                title="Notifications"
                onClick={() => {
                  setShowNotifications(value => !value);
                  setShowProfile(false);
                }}
                style={{
                  position: "relative",
                  display: "grid",
                  placeItems: "center"
                }}
              >
                <Bell size={19} />
                {notificationItems.length > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      top: 5,
                      right: 5,
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: "#ef476f",
                      border: "1px solid white"
                    }}
                  />
                )}
              </button>

              {showNotifications && (
                <div
                  role="dialog"
                  aria-label="Notifications"
                  style={{
                    position: "absolute",
                    top: "calc(100% + 12px)",
                    right: 0,
                    width: 320,
                    maxWidth: "min(320px, calc(100vw - 32px))",
                    padding: 16,
                    background: "#fff",
                    color: "#30264a",
                    border: "1px solid #e8def7",
                    borderRadius: 14,
                    boxShadow: "0 16px 40px rgba(55, 35, 90, .18)",
                    zIndex: 1000
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 12
                    }}
                  >
                    <strong style={{ fontSize: 15 }}>Notifications</strong>
                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      aria-label="Close notifications"
                      style={{
                        border: 0,
                        background: "transparent",
                        color: "#75658f",
                        cursor: "pointer",
                        fontSize: 20
                      }}
                    >
                      ×
                    </button>
                  </div>

                  {notificationItems.length ? (
                    <div
                      style={{
                        display: "grid",
                        gap: 10,
                        maxHeight: 280,
                        overflowY: "auto"
                      }}
                    >
                      {notificationItems.map(item => (
                        <div
                          key={item.id}
                          style={{
                            display: "flex",
                            gap: 10,
                            padding: 10,
                            borderRadius: 10,
                            background: "#f8f4ff"
                          }}
                        >
                          <span style={{ color: "#8055c7", paddingTop: 2 }}>
                            {item.type === "stock" ? (
                              <AlertTriangle size={17} />
                            ) : (
                              <Building2 size={17} />
                            )}
                          </span>
                          <div>
                            <strong
                              style={{ display: "block", fontSize: 12 }}
                            >
                              {item.title}
                            </strong>
                            <span
                              style={{
                                display: "block",
                                marginTop: 3,
                                color: "#81758f",
                                fontSize: 11
                              }}
                            >
                              {item.detail}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div
                      style={{
                        textAlign: "center",
                        padding: "22px 8px",
                        color: "#81758f"
                      }}
                    >
                      <Bell
                        size={23}
                        style={{ marginBottom: 8, color: "#9b7bd0" }}
                      />
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: "#514268"
                        }}
                      >
                        You're all caught up!
                      </div>
                      <div style={{ fontSize: 11, marginTop: 4 }}>
                        No new notifications.
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* PROFILE BUTTON */}
            <div style={{ position: "relative" }}>
              <button
                type="button"
                aria-label="Open profile"
                title="Account profile"
                onClick={() => {
                  setShowProfile(value => !value);
                  setShowNotifications(false);
                }}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: "50%",
                  border: "none",
                  background: "linear-gradient(135deg, #8b5cc7, #6840a8)",
                  color: "#fff",
                  fontSize: 19,
                  fontWeight: 800,
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                  boxShadow: "0 4px 12px rgba(104,64,168,.25)"
                }}
              >
                S
              </button>

              {showProfile && (
                <div
                  role="dialog"
                  aria-label="Account details"
                  style={{
                    position: "absolute",
                    top: "calc(100% + 12px)",
                    right: 0,
                    width: 290,
                    maxWidth: "min(290px, calc(100vw - 32px))",
                    padding: 18,
                    background: "#fff",
                    color: "#30264a",
                    border: "1px solid #e8def7",
                    borderRadius: 14,
                    boxShadow: "0 16px 40px rgba(55, 35, 90, .18)",
                    zIndex: 1000
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 11,
                      paddingBottom: 14,
                      borderBottom: "1px solid #eee8f6"
                    }}
                  >
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        flexShrink: 0,
                        borderRadius: "50%",
                        background: "#eee5fb",
                        color: "#8055c7",
                        display: "grid",
                        placeItems: "center",
                        fontWeight: 800,
                        fontSize: 18
                      }}
                    >
                      S
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ display: "block", fontSize: 14 }}>
                        {profileName}
                      </strong>
                      <span style={{ fontSize: 11, color: "#8b7c9d" }}>
                        {String(session?.role || "User").replace(/([a-z])([A-Z])/g, "$1 $2")}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: "grid", gap: 13, padding: "15px 0" }}>
                    <div style={{ display: "flex", gap: 10 }}>
                      <Building2 size={17} color="#8055c7" />
                      <div style={{ minWidth: 0 }}>
                        <span
                          style={{
                            display: "block",
                            fontSize: 10,
                            color: "#9487a5",
                            marginBottom: 3
                          }}
                        >
                          BUSINESS
                        </span>
                        <strong
                          style={{ fontSize: 12, overflowWrap: "anywhere" }}
                        >
                          {businessName}
                        </strong>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 10 }}>
                      <UserRound size={17} color="#8055c7" />
                      <div>
                        <span
                          style={{
                            display: "block",
                            fontSize: 10,
                            color: "#9487a5",
                            marginBottom: 3
                          }}
                        >
                          ROLE
                        </span>
                        <strong style={{ fontSize: 12 }}>
                          {String(session?.role || "User").replace(/([a-z])([A-Z])/g, "$1 $2")}
                        </strong>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 10 }}>
                      <Mail size={17} color="#8055c7" />
                      <div style={{ minWidth: 0 }}>
                        <span
                          style={{
                            display: "block",
                            fontSize: 10,
                            color: "#9487a5",
                            marginBottom: 3
                          }}
                        >
                          EMAIL
                        </span>
                        <strong
                          style={{ fontSize: 12, overflowWrap: "anywhere" }}
                        >
                          {profileEmail}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={logout}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      padding: "10px 12px",
                      border: "1px solid #eadcf5",
                      borderRadius: 9,
                      background: "#f7f1ff",
                      color: "#7545ad",
                      fontWeight: 700,
                      cursor: "pointer",
                      fontSize: 13
                    }}
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <section className="page-content">
          {error && (
            <div className="error-banner">
              <AlertTriangle size={17} />
              {error}
              <button onClick={() => setError("")}>×</button>
            </div>
          )}

          {success && (
            <div className="success-banner">
              <CheckCircle size={17} />
              {success}
              <button onClick={() => setSuccess("")}>×</button>
            </div>
          )}

          {loading && (
            <div className="loading-message">Loading dashboard data...</div>
          )}

          {active === "Dashboard" && (
            <Dashboard
              products={products}
              orders={orders}
              payments={payments}
              inventory={inventory}
              totalRevenue={totalRevenue}
              totalStock={totalStock}
              lowStock={lowStock}
              salesData={salesData}
              getProductName={getProductName}
              onNavigate={setActive}
            />
          )}

          {active === "Products" && (
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Product Management</h2>
                  <p>Add, update and manage your products.</p>
                </div>

                <button
                  className="primary-button"
                  onClick={() => {
                    resetProductForm();
                    setShowForm(true);
                  }}
                >
                  <Plus size={17} /> Add Product
                </button>
              </div>

              {showForm && (
                <form className="product-form" onSubmit={saveProduct}>
                  <h3>
                    {editingId !== null ? "Edit Product" : "Add New Product"}
                  </h3>

                  <div className="form-grid">
                    <label>
                      Product Name
                      <input
                        required
                        value={productForm.name}
                        onChange={event =>
                          setProductForm({
                            ...productForm,
                            name: event.target.value
                          })
                        }
                        placeholder="Product name"
                      />
                    </label>

                    <label>
                      Price
                      <input
                        required
                        type="number"
                        min="0"
                        value={productForm.price}
                        onChange={event =>
                          setProductForm({
                            ...productForm,
                            price: event.target.value
                          })
                        }
                        placeholder="Price"
                      />
                    </label>

                    <label>
                      Quantity
                      <input
                        required
                        type="number"
                        min="0"
                        value={productForm.quantity}
                        onChange={event =>
                          setProductForm({
                            ...productForm,
                            quantity: event.target.value
                          })
                        }
                        placeholder="Quantity"
                      />
                    </label>
                  </div>

                  <div className="form-actions">
                    <button className="primary-button" type="submit">
                      {editingId !== null ? "Update Product" : "Save Product"}
                    </button>
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={resetProductForm}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="table-toolbar">
                <div className="search-input">
                  <Search size={17} />
                  <input
                    placeholder="Search products..."
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                  />
                </div>
                <span>{filteredProducts.length} products</span>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Product Name</th>
                      <th>Price</th>
                      <th>Quantity</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map(product => (
                      <tr key={product.id}>
                        <td>#{product.id}</td>
                        <td>{product.name}</td>
                        <td>
                          ₹{Number(product.price || 0).toLocaleString("en-IN")}
                        </td>
                        <td>{product.quantity}</td>
                        <td className="action-cell">
                          <button onClick={() => editProduct(product)}>
                            <Pencil size={16} />
                          </button>
                          <button onClick={() => deleteProduct(product.id)}>
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}

                    {!filteredProducts.length && (
                      <tr>
                        <td colSpan="5" className="empty-state">
                          No products found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {active === "Inventory" && (
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Inventory Management</h2>
                  <p>Update available stock, restock products and review stock alerts.</p>
                </div>
                <span className="status warning">{lowStock.length} Low Stock</span>
              </div>

              {stockFormOpen && (
                <form className="product-form" onSubmit={saveStock} style={{ marginBottom: 22 }}>
                  <h3>{stockForm.mode === "restock" ? "Restock Product" : "Update Available Stock"}</h3>
                  <div className="form-grid">
                    <label>
                      Product
                      <select required value={stockForm.productId}
                        onChange={event => setStockForm({ ...stockForm, productId: event.target.value })}>
                        <option value="">Select a product</option>
                        {products.map(product => <option key={product.id} value={product.id}>{product.name} (#{product.id})</option>)}
                      </select>
                    </label>
                    <label>
                      {stockForm.mode === "restock" ? "Units to Add" : "New Total Quantity"}
                      <input required type="number" min={stockForm.mode === "restock" ? "1" : "0"} step="1"
                        value={stockForm.quantity}
                        onChange={event => setStockForm({ ...stockForm, quantity: event.target.value })}
                        placeholder={stockForm.mode === "restock" ? "Enter units to add" : "Enter total stock"} />
                    </label>
                  </div>
                  <div className="form-actions">
                    <button className="primary-button" type="submit" disabled={stockSaving}>
                      {stockSaving ? "Saving..." : stockForm.mode === "restock" ? "Add Stock" : "Save Stock"}
                    </button>
                    <button className="secondary-button" type="button" onClick={() => setStockFormOpen(false)} disabled={stockSaving}>Cancel</button>
                  </div>
                </form>
              )}

              <div className="table-wrap">
                <table>
                  <thead><tr><th>Product</th><th>Product ID</th><th>Available Stock</th><th>Stock Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {inventory.map(item => {
                      const quantity = Number(item.quantity || 0);
                      const status = quantity < 5 ? "Critical" : quantity < 10 ? "Low Stock" : "Healthy";
                      return (
                        <tr key={item.productId}>
                          <td>{getProductName(item.productId)}</td>
                          <td>#{item.productId}</td>
                          <td>{quantity}</td>
                          <td><span className={`status ${quantity < 5 ? "danger" : quantity < 10 ? "warning" : "success"}`}>{status}</span></td>
                          <td className="action-cell">
                            <button type="button" title="Set total stock" onClick={() => openStockForm(item, "set")}><Pencil size={16} /></button>
                            <button type="button" title="Restock" onClick={() => openStockForm(item, "restock")}><Plus size={17} /></button>
                          </td>
                        </tr>
                      );
                    })}
                    {!inventory.length && <tr><td colSpan="5" className="empty-state">No inventory records found. Add a product first, then refresh this page.</td></tr>}
                  </tbody>
                </table>
              </div>

              <div className="insight-panel">
                <h3><AlertTriangle size={18} /> Smart Inventory Insights</h3>
                <p style={{ marginBottom: 12, fontSize: 12, color: "#81758f" }}>
                  Rule-based suggestions from current stock levels. Review and approve before any stock is changed.
                </p>
                {lowStock.length ? lowStock.map(item => {
                  const quantity = Number(item.quantity || 0);
                  const suggestedQuantity = Math.max(10 - quantity, 5);
                  return (
                    <div key={item.productId} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, flexWrap: "wrap", padding: "10px 0", borderBottom: "1px solid #eee8f6" }}>
                      <p style={{ margin: 0 }}><strong>{getProductName(item.productId)}</strong> has {quantity} units. Suggested restock: {suggestedQuantity} units.</p>
                      <button className="secondary-button" type="button" onClick={() => approveRestock(item.productId, suggestedQuantity)}>Approve &amp; Restock</button>
                    </div>
                  );
                }) : <p>All inventory items currently have healthy stock levels.</p>}
              </div>
            </section>
          )}

          {active === "Orders" && (
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Order Management</h2>
                  <p>View and monitor customer orders.</p>
                </div>
                <span>{orders.length} Orders</span>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Product</th>
                      <th>Quantity</th>
                      <th>Total Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(order => (
                      <tr key={order.orderId}>
                        <td>#{order.orderId}</td>
                        <td>{order.customerName || "N/A"}</td>
                        <td>{getProductName(order.productId)}</td>
                        <td>{order.quantity}</td>
                        <td>
                          ₹{Number(order.totalPrice || 0).toLocaleString("en-IN")}
                        </td>
                        <td>
                          <span className="status success">
                            {order.status || "Recorded"}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {!orders.length && (
                      <tr>
                        <td colSpan="6" className="empty-state">
                          No orders found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {active === "Payments" && (
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Payment Management</h2>
                  <p>Monitor payment transactions and revenue.</p>
                </div>
                <strong>
                  Total: ₹{totalRevenue.toLocaleString("en-IN")}
                </strong>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Payment ID</th>
                      <th>Order ID</th>
                      <th>Amount</th>
                      <th>Payment Method</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((payment, index) => (
                      <tr key={payment.id || payment.paymentId || index}>
                        <td>
                          #{payment.id || payment.paymentId || index + 1}
                        </td>
                        <td>#{payment.orderId ?? "N/A"}</td>
                        <td>
                          ₹{Number(
                            payment.amount || payment.totalAmount || 0
                          ).toLocaleString("en-IN")}
                        </td>
                        <td>
                          {payment.paymentMethod || payment.method || "N/A"}
                        </td>
                        <td>
                          <span className="status success">
                            {payment.status || "Recorded"}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {!payments.length && (
                      <tr>
                        <td colSpan="5" className="empty-state">
                          No payment records found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {active === "Reports" && (
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Business Reports</h2>
                  <p>Overview of sales, orders and inventory.</p>
                </div>
              </div>

              <div className="stats-grid">
                <StatCard title="Products" value={products.length} />
                <StatCard title="Orders" value={orders.length} />
                <StatCard
                  title="Revenue"
                  value={`₹${totalRevenue.toLocaleString("en-IN")}`}
                />
                <StatCard title="Stock Units" value={totalStock} />
              </div>

              <div className="chart-panel">
                <h3>Monthly Sales Report</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={salesData}>
                    <defs>
                      <linearGradient
                        id="salesGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#9875ed" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="#9875ed" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ded7ef" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="sales"
                      stroke="#9875ed"
                      fill="url(#salesGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          {active === "Business Verification" && (
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Business Verification</h2>
                  <p>Review pending business verification requests.</p>
                </div>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Business</th>
                      <th>Owner</th>
                      <th>Email</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {businesses.map(business => (
                      <tr key={business.id}>
                        <td>
                          {business.businessName || business.name || "N/A"}
                        </td>
                        <td>{business.ownerName || "N/A"}</td>
                        <td>{business.email || "N/A"}</td>
                        <td>{business.status || "Pending"}</td>
                        <td className="action-cell">
                          <button
                            onClick={() =>
                              updateBusiness(business.id, "APPROVED")
                            }
                          >
                            <CheckCircle size={17} />
                          </button>
                          <button
                            onClick={() =>
                              updateBusiness(business.id, "REJECTED")
                            }
                          >
                            <X size={17} />
                          </button>
                        </td>
                      </tr>
                    ))}

                    {!businesses.length && (
                      <tr>
                        <td colSpan="5" className="empty-state">
                          No pending verification requests.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </section>
      </main>
    </div>
  );
}

function Dashboard({
  products, orders, payments, inventory, totalRevenue,
  totalStock, lowStock, salesData, getProductName, onNavigate
}) {
  const stats = [
    {
      title: "Total Products",
      value: products.length,
      icon: Package,
      color: "purple"
    },
    {
      title: "Total Orders",
      value: orders.length,
      icon: ShoppingCart,
      color: "pink"
    },
    {
      title: "Total Revenue",
      value: `₹${totalRevenue.toLocaleString("en-IN")}`,
      icon: DollarSign,
      color: "green"
    },
    {
      title: "Inventory Stock",
      value: totalStock,
      icon: Boxes,
      color: "orange"
    }
  ];

  const stockData = [
    {
      name: "Healthy",
      value: inventory.filter(item => item.quantity >= 10).length
    },
    {
      name: "Low",
      value: inventory.filter(
        item => item.quantity < 10 && item.quantity >= 5
      ).length
    },
    {
      name: "Critical",
      value: inventory.filter(item => item.quantity < 5).length
    }
  ];

  return (
    <div className="dashboard">
      <div className="welcome-section">
        <div>
          <span className="eyebrow">ADMIN OVERVIEW</span>
          <h1>Welcome to <span>ShopSphere</span></h1>
          <p>Here's what's happening with your store today.</p>
        </div>
        <button
          className="secondary-button"
          onClick={() => onNavigate("Reports")}
        >
          <FileText size={17} /> View Reports
        </button>
      </div>

      <div className="stats-grid">
        {stats.map(item => {
          const Icon = item.icon;

          return (
            <div className={`stat-card ${item.color}`} key={item.title}>
              <div className="stat-card-top">
                <span>{item.title}</span>
                <Icon size={21} />
              </div>
              <h2>{item.value}</h2>
              <small>Updated dashboard information</small>
            </div>
          );
        })}
      </div>

      <div className="dashboard-grid">
        <div className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Sales Overview</h2>
              <p>Monthly sales performance</p>
            </div>
            <TrendingUp size={20} />
          </div>

          <ResponsiveContainer width="100%" height={270}>
            <AreaChart data={salesData}>
              <defs>
                <linearGradient
                  id="dashboardSales"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#9875ed" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#9875ed" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ded7ef" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="sales"
                stroke="#9875ed"
                strokeWidth={3}
                fill="url(#dashboardSales)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Inventory Health</h2>
              <p>Current stock distribution</p>
            </div>
            <Boxes size={20} />
          </div>

          <ResponsiveContainer width="100%" height={210}>
            <PieChart>
              <Pie
                data={stockData}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={4}
              >
                {stockData.map((item, index) => (
                  <Cell key={item.name} fill={COLORS[index]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>

          <div className="legend-list">
            {stockData.map((item, index) => (
              <div key={item.name}>
                <span>
                  <i style={{ background: COLORS[index] }} />
                  {item.name}
                </span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Recent Orders</h2>
              <p>Latest customer orders</p>
            </div>
            <button
              className="text-button"
              onClick={() => onNavigate("Orders")}
            >
              View All
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 5).map(order => (
                  <tr key={order.orderId}>
                    <td>#{order.orderId}</td>
                    <td>{order.customerName || "N/A"}</td>
                    <td>{getProductName(order.productId)}</td>
                    <td>
                      ₹{Number(order.totalPrice || 0).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
                {!orders.length && (
                  <tr>
                    <td colSpan="4" className="empty-state">
                      No orders available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Low Stock Alerts</h2>
              <p>Products requiring attention</p>
            </div>
            <AlertTriangle size={20} />
          </div>

          {lowStock.length ? (
            <div className="alert-list">
              {lowStock.slice(0, 6).map(item => (
                <div className="alert-item" key={item.productId}>
                  <div>
                    <strong>{getProductName(item.productId)}</strong>
                    <small>Available quantity: {item.quantity}</small>
                  </div>
                  <span>{item.quantity < 5 ? "Critical" : "Low"}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="good-state">
              <CheckCircle size={19} />
              All products have healthy stock levels.
            </div>
          )}
        </div>
      </div>

      <div className="panel">
        <div className="panel-heading">
          <div>
            <h2>AI Inventory Recommendations</h2>
            <p>Suggested actions based on current stock levels.</p>
          </div>
          <TrendingUp size={20} />
        </div>

        {inventory.length ? (
          <div className="recommendation-list">
            {inventory
              .filter(item => Number(item.quantity || 0) < 10)
              .map(item => (
                <div key={item.productId}>
                  <AlertTriangle size={17} />
                  <span>
                    Consider restocking{" "}
                    <strong>{getProductName(item.productId)}</strong>.
                    Current stock: {item.quantity}.
                  </span>
                </div>
              ))}

            {!lowStock.length && (
              <p className="good-state">
                <CheckCircle size={18} /> No urgent restocking recommendations.
              </p>
            )}
          </div>
        ) : (
          <p>No inventory data available for recommendations.</p>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value }) {
  return (
    <div className="stat-card purple">
      <span>{title}</span>
      <h2>{value}</h2>
    </div>
  );
}