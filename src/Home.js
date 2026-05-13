import { useState, useEffect, useRef } from "react";
import "./Home.css";
import { Link } from "react-router-dom";
import { IoIosMenu } from "react-icons/io";
import { CiHeart } from "react-icons/ci";
import { FaCartArrowDown } from "react-icons/fa";

export default function Home() {
  const getStoredData = () => {
    try {
      return JSON.parse(localStorage.getItem("userdata") || "{}");
    } catch (error) {
      return {};
    }
  };

  const storedData = getStoredData();
  const hasRestoredScroll = useRef(false);
  let [currentUser, setcurrentUser] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(
    storedData.selectedCategory || "",
  );
  const [products, setProducts] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [error, setError] = useState("");
  let [countFavorite, setcountFavorite] = useState(
    storedData.countFavorite ??
      (Array.isArray(storedData.inheart) ? storedData.inheart.length : 0),
  );
  let [countcart, setcountcart] = useState(
    storedData.countcart ??
      (Array.isArray(storedData.incart) ? storedData.incart.length : 0),
  );
  let [incart, setincart] = useState(storedData.incart || []);
  let [inheart, setinheart] = useState(storedData.inheart || []);

  useEffect(() => {
    let array = {
      countFavorite,
      countcart,
      incart,
      inheart,
      selectedCategory,
      scrollY: window.scrollY,
    };
    localStorage.setItem("userdata", JSON.stringify(array));
  }, [countFavorite, countcart, incart, inheart, selectedCategory]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      let saved = getStoredData();
      saved.scrollY = window.scrollY;
      localStorage.setItem("userdata", JSON.stringify(saved));
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  useEffect(() => {
    if (hasRestoredScroll.current || loadingProducts) return;
    const savedY = Number(storedData.scrollY || 0);
    if (savedY > 0) {
      window.scrollTo(0, savedY);
    }
    hasRestoredScroll.current = true;
  }, [loadingProducts, storedData.scrollY]);

  function heartclick(id) {
    if (inheart.includes(id)) {
      setinheart(inheart.filter((fid) => fid !== id));
      setcountFavorite((prev) => prev - 1);
    } else {
      setinheart([...inheart, id]);
      setcountFavorite((prev) => prev + 1);
    }
  }

  function cartclick(id) {
    if (incart.includes(id)) {
      setincart(incart.filter((fid) => fid !== id));
      setcountcart((prev) => prev - 1);
    } else {
      setincart([...incart, id]);
      setcountcart((prev) => prev + 1);
    }
  }

  useEffect(() => {
    let user = localStorage.getItem("currentuser");
    setcurrentUser(user);
  }, []);

  useEffect(() => {
    let ismon = true;
    setError("");
    let controler = new AbortController();
    setLoadingCategories(true);
    fetch("https://dummyjson.com/products/categories", {
      signal: controler.signal,
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("error");
        }
        return res.json();
      })
      .then((data) => {
        if (!ismon) return;
        let nor = (Array.isArray(data) ? data : []).map((item) => {
          if (typeof item === "string") {
            return { key: item, label: item };
          }
          if (item && typeof item === "object") {
            let key = item.slug || item.name || "";
            let label = item.name || item.slug || key;
            return key ? { key, label } : null;
          }
          return null;
        });
        setCategories(nor.filter(Boolean));
      })
      .catch((err) => {
        if (!ismon || err.name === "AbortError") return;
        setError("error");
      })
      .finally(() => {
        if (!ismon) return;
        setLoadingCategories(false);
      });
    return () => {
      controler.abort();
      ismon = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedCategory) return;
    let isMounted = true;
    const controller = new AbortController();
    setLoadingProducts(true);
    setError("");

    fetch(
      `https://dummyjson.com/products/category/${encodeURIComponent(
        selectedCategory,
      )}`,
      { signal: controller.signal },
    )
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to load products");
        }
        return res.json();
      })
      .then((data) => {
        if (!isMounted) return;
        setProducts(Array.isArray(data?.products) ? data.products : []);
      })
      .catch((err) => {
        if (!isMounted || err.name === "AbortError") return;
        setError("Could not load products. Try again.");
      })
      .finally(() => {
        if (!isMounted) return;
        setLoadingProducts(false);
      });

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [selectedCategory]);

  return (
    <div className="main">
      <div className="con">
        <div className="img_con">
          <img alt="" className="imag" src="/logo.png" />
        </div>
        <div className="heart_cart_con">
          <div className="heart_cart">
            <Link className="heart_con" to="/Details">
              <CiHeart className="heart" />
              <span className="num">{countFavorite}</span>
            </Link>
            <Link className="cart_con" to="/Details">
              <FaCartArrowDown className="cart" />
              <span className="num">{countcart}</span>
            </Link>
          </div>
        </div>
        <div className="bar_con">
          <div className="bar">
            <div className="menu_wrap">
              <button
                className="menu_main"
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                aria-label="Toggle product types"
              >
                <IoIosMenu className="menu" />
              </button>
              {menuOpen && (
                <div className="menu_panel">
                  {loadingCategories && (
                    <div className="menu_status">Loading types...</div>
                  )}
                  {!loadingCategories && categories.length === 0 && (
                    <div className="menu_status">No types found.</div>
                  )}
                  {categories.length > 0 && (
                    <ul className="category_list">
                      {categories.map((cat) => (
                        <li key={cat.key}>
                          <button
                            className={
                              selectedCategory === cat.key
                                ? "category_button active"
                                : "category_button"
                            }
                            type="button"
                            onClick={() => {
                              setSelectedCategory(cat.key);
                              setMenuOpen(false);
                            }}
                          >
                            {cat.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
            <Link className="Home" to="/Home">
              Home
            </Link>
            <Link className="About" to="/About">
              About
            </Link>
            <Link className="LogIn" to="/">
              use another account
            </Link>
            <div className="hi_name">Hi : {currentUser}</div>
          </div>
        </div>
      </div>
      <div className="products_section">
        {error && <div className="error_text">{error}</div>}
        {selectedCategory && (
          <div className="products_header">
            Showing: <span>{selectedCategory}</span>
          </div>
        )}
        {loadingProducts && (
          <div className="products_status">Loading products...</div>
        )}
        {!loadingProducts && selectedCategory && products.length === 0 && (
          <div className="products_status">No products found.</div>
        )}
        <div className="products_grid">
          {products.map((product) => (
            <div className="product_card" key={product.id}>
              <img
                className="product_image"
                src={product.thumbnail}
                alt={product.title}
              />
              <div className="product_title">{product.title}</div>
              <div className="product_price">${product.price}</div>
              <div className="btns">
                <CiHeart
                  onClick={() => heartclick(product.id)}
                  className={
                    inheart.includes(product.id) ? "heart_p_c" : "heart_p"
                  }
                />
                <FaCartArrowDown
                  onClick={() => cartclick(product.id)}
                  className={incart.includes(product.id) ? "cart_p_c" : "cart_p"}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}