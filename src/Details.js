import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CiHeart } from "react-icons/ci";
import { FaCartArrowDown } from "react-icons/fa";
import "./Details.css";

export default function Details() {
  const getStoredData = () => {
    try {
      return JSON.parse(localStorage.getItem("userdata") || "{}");
    } catch (error) {
      return {};
    }
  };

  const storedData = getStoredData();
  const [inheart, setinheart] = useState(storedData.inheart || []);
  const [incart, setincart] = useState(storedData.incart || []);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const mergedIds = useMemo(() => {
    const all = [...inheart, ...incart];
    return Array.from(new Set(all));
  }, [inheart, incart]);

  useEffect(() => {
    let array = getStoredData();
    const countFavorite = inheart.length;
    const countcart = incart.length;
    localStorage.setItem(
      "userdata",
      JSON.stringify({
        ...array,
        countFavorite,
        countcart,
        inheart,
        incart,
      }),
    );
  }, [inheart, incart]);

  useEffect(() => {
    if (mergedIds.length === 0) {
      setLoading(false);
      return;
    }

    const existingIds = new Set(products.map((item) => item.id));
    const missingIds = mergedIds.filter((id) => !existingIds.has(id));
    if (missingIds.length === 0) return;

    let isMounted = true;
    const controller = new AbortController();
    setLoading(true);
    setError("");

    Promise.all(
      missingIds.map((id) =>
        fetch(`https://dummyjson.com/products/${id}`, {
          signal: controller.signal,
        }).then((res) => {
          if (!res.ok) {
            throw new Error("Failed to load product");
          }
          return res.json();
        }),
      ),
    )
      .then((data) => {
        if (!isMounted) return;
        setProducts((prev) => {
          const byId = new Map(prev.map((item) => [item.id, item]));
          data.forEach((item) => byId.set(item.id, item));
          return Array.from(byId.values());
        });
      })
      .catch((err) => {
        if (!isMounted || err.name === "AbortError") return;
        setError("Could not load product details.");
      })
      .finally(() => {
        if (!isMounted) return;
        setLoading(false);
      });

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [mergedIds, products]);

  function heartclick(id) {
    if (inheart.includes(id)) {
      setinheart(inheart.filter((fid) => fid !== id));
    } else {
      setinheart([...inheart, id]);
    }
  }

  function cartclick(id) {
    if (incart.includes(id)) {
      setincart(incart.filter((fid) => fid !== id));
    } else {
      setincart([...incart, id]);
    }
  }

  return (
    <div className="details_page">
      <div className="details_header">
        <div className="details_title">Your Favorites and Cart</div>
        <div className="details_header_actions">
          <div className="details_counts">
            <div className="details_count_item">
              <CiHeart className="details_count_icon" />
              <span className="details_count_num">{inheart.length}</span>
            </div>
            <div className="details_count_item">
              <FaCartArrowDown className="details_count_icon" />
              <span className="details_count_num">{incart.length}</span>
            </div>
          </div>
          <Link className="details_back" to="/Home">
            Back to Home
          </Link>
        </div>
      </div>
      {error && <div className="details_error">{error}</div>}
      {mergedIds.length === 0 && products.length === 0 && !loading && (
        <div className="details_empty">No items yet.</div>
      )}
      {loading && <div className="details_loading">Loading...</div>}
      <div className="details_grid">
        {products.map((product) => (
          <div className="details_card" key={product.id}>
            <img
              className="details_image"
              src={product.thumbnail}
              alt={product.title}
            />
            <div className="details_info">
              <div className="details_name">{product.title}</div>
              <div className="details_desc">{product.description}</div>
              <div className="details_price">${product.price}</div>
            </div>
            <div className="details_actions">
              <button
                type="button"
                className={
                  inheart.includes(product.id)
                    ? "details_btn heart active"
                    : "details_btn heart"
                }
                onClick={() => heartclick(product.id)}
                aria-pressed={inheart.includes(product.id)}
              >
                <CiHeart className="details_icon" />
                <span>Favorite</span>
              </button>
              <button
                type="button"
                className={
                  incart.includes(product.id)
                    ? "details_btn cart active"
                    : "details_btn cart"
                }
                onClick={() => cartclick(product.id)}
                aria-pressed={incart.includes(product.id)}
              >
                <FaCartArrowDown className="details_icon" />
                <span>Cart</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}