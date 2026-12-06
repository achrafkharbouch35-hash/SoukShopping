
import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import {
  Store, Package, ShoppingBag, Plus,
  LogOut, LayoutDashboard, Menu
} from "lucide-react";

export default function SellerDashboard() {
  const [user, setUser] = useState(null);
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");

  const [product, setProduct] = useState({
    name: "",
    category: "Femme",
    price: "",
    stock: "",
    description: "",
    image: null
  });

  useEffect(() => {
    initialize();

    const { data: listener } = supabase.auth.onAuthStateChange(
      () => initialize()
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  async function initialize() {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      window.location.href = "/";
      return;
    }

    setUser(user);
    await loadStore(user.id);
  }

  async function loadStore(userId) {
    const { data, error } = await supabase
      .from("stores")
      .select("*")
      .eq("seller_id", userId)
      .maybeSingle();

    if (error) {
      setMessage(error.message);
      setLoading(false);
      return;
    }

    setStore(data);

    if (data) {
      await loadProducts(userId);
    }

    setLoading(false);
  }

  async function loadProducts(userId) {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("seller_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    setProducts(data || []);
  }

  async function createStore(e) {
    e.preventDefault();
    setMessage("");

    const { data, error } = await supabase
      .from("stores")
      .insert({
        seller_id: user.id,
        name,
        description,
        city
      })
      .select()
      .single();

    if (error) {
      setMessage(error.message);
      return;
    }

    setStore(data);
    setMessage("Demande de boutique envoyée avec succès !");
  }

  async function addProduct(e) {
    e.preventDefault();
    setMessage("");

    if (!product.image) {
      setMessage("Choisis une photo pour ton produit.");
      return;
    }

    if (Number(product.price) <= 0 || Number(product.stock) < 0) {
      setMessage("Vérifie le prix et le stock.");
      return;
    }

    const extension = product.image.name.split(".").pop();
    const path = `${user.id}/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(path, product.image);

    if (uploadError) {
      setMessage(uploadError.message);
      return;
    }

    const { data: imageData } = supabase.storage
      .from("product-images")
      .getPublicUrl(path);

    const { error } = await supabase
      .from("products")
      .insert({
        seller_id: user.id,
        store_id: store.id,
        name: product.name,
        category: product.category,
        price: Number(product.price),
        stock: Number(product.stock),
        description: product.description,
        image_urls: [imageData.publicUrl],
        status: "pending"
      });

    if (error) {
      setMessage(error.message);
      return;
    }

    setProduct({
      name: "",
      category: "Femme",
      price: "",
      stock: "",
      description: "",
      image: null
    });

    setShowForm(false);
    setMessage("Produit envoyé pour validation !");
    await loadProducts(user.id);
  }

  async function logout() {
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  if (loading) return <div className="dashboard-loading">Chargement...</div>;

  if (!store) {
    return (
      <main className="store-setup">
        <div className="setup-card">
          <Store size={35} />
          <h1>Créer ma boutique</h1>
          <p>Rejoins SoukShopping et commence à vendre au Maroc.</p>

          <form onSubmit={createStore}>
            <input
              required
              placeholder="Nom de la boutique"
              value={name}
              onChange={e => setName(e.target.value)}
            />

            <textarea
              placeholder="Description de la boutique"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />

            <input
              required
              placeholder="Ville"
              value={city}
              onChange={e => setCity(e.target.value)}
            />

            <button className="seller-primary">Envoyer ma demande</button>
          </form>

          {message && <p className="seller-message">{message}</p>}
          <button className="logout-link" onClick={logout}>
            <LogOut size={16} /> Déconnexion
          </button>
        </div>
      </main>
    );
  }

  return (
    <div className="seller-layout">
      <aside className="seller-sidebar">
        <h2>Souk<span>Shopping.</span></h2>

        <div className="seller-nav active">
          <LayoutDashboard size={19} /> Tableau de bord
        </div>

        <div className="seller-nav">
          <Package size={19} /> Mes produits
        </div>

        <div className="seller-nav">
          <ShoppingBag size={19} /> Mes commandes
        </div>

        <button className="logout-link" onClick={logout}>
          <LogOut size={18} /> Déconnexion
        </button>
      </aside>

      <main className="seller-main">
        <header className="seller-topbar">
          <div>
            <h1>Tableau de bord</h1>
            <p>Bienvenue dans votre espace vendeur.</p>
          </div>
          <span className={`store-status ${store.status}`}>
            {store.status === "active" ? "Boutique active" : "En attente de validation"}
          </span>
        </header>

        <section className="seller-welcome">
          <span>VOTRE BOUTIQUE</span>
          <h2>{store.name}</h2>
          <p>{store.city}</p>
        </section>

        <section className="seller-stats">
          <div>
            <Package />
            <span>Produits</span>
            <strong>{products.length}</strong>
          </div>

          <div>
            <ShoppingBag />
            <span>Commandes</span>
            <strong>0</strong>
          </div>

          <div>
            <Store />
            <span>Commission</span>
            <strong>10%</strong>
          </div>
        </section>

        <section className="seller-products">
          <div className="seller-section-heading">
            <div>
              <h2>Mes produits</h2>
              <p>Gérez votre catalogue.</p>
            </div>

            <button
              className="seller-primary"
              onClick={() => setShowForm(!showForm)}
              disabled={store.status !== "active"}
            >
              <Plus size={18} /> Ajouter un produit
            </button>
          </div>

          {store.status !== "active" && (
            <p className="seller-message">
              Votre boutique doit être approuvée avant de publier des produits.
            </p>
          )}

          {showForm && (
            <form className="product-form" onSubmit={addProduct}>
              <h3>Nouveau produit</h3>

              <input
                required
                placeholder="Nom du produit"
                value={product.name}
                onChange={e => setProduct({...product, name:e.target.value})}
              />

              <select
                value={product.category}
                onChange={e => setProduct({...product, category:e.target.value})}
              >
                <option>Femme</option>
                <option>Homme</option>
                <option>Enfant</option>
                <option>Chaussures</option>
                <option>Accessoires</option>
              </select>

              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Prix en DH"
                value={product.price}
                onChange={e => setProduct({...product, price:e.target.value})}
              />

              <input
                required
                type="number"
                min="0"
                placeholder="Quantité en stock"
                value={product.stock}
                onChange={e => setProduct({...product, stock:e.target.value})}
              />

              <textarea
                placeholder="Description"
                value={product.description}
                onChange={e => setProduct({...product, description:e.target.value})}
              />

              <label>Photo du produit</label>
              <input
                required
                type="file"
                accept="image/*"
                onChange={e => setProduct({...product, image:e.target.files?.[0] || null})}
              />

              <button className="seller-primary">Enregistrer le produit</button>
            </form>
          )}

          {message && <p className="seller-message">{message}</p>}

          <div className="seller-product-grid">
            {products.map(item => (
              <article key={item.id} className="seller-product-card">
                <img
                  src={item.image_urls?.[0]}
                  alt={item.name}
                />
                <div>
                  <h3>{item.name}</h3>
                  <p>{item.category}</p>
                  <strong>{item.price} DH</strong>
                  <span className={`product-status ${item.status}`}>
                    {item.status === "active" ? "Publié" : item.status === "pending" ? "En attente" : "Refusé"}
                  </span>
                  <small>Stock : {item.stock}</small>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
