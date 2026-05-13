import { useEffect, useState } from "react";
import "./LogIn.css";
import { Link, useNavigate } from "react-router-dom";
import { IoMdEye } from "react-icons/io";

export default function LogIn() {
  let [username, setusername] = useState("");
  let [password, setpassword] = useState("");
  let [showPassword, setshowPassword] = useState(false);
  let [error, seterror] = useState("");
  let [names, setnames] = useState([]);
  let navi = useNavigate();

  useEffect(() => {
    let data = JSON.parse(localStorage.getItem("savednames") || "[]");
    if (Array.isArray(data)) {
      setnames(data);
    }
  }, []);

  function Clickname(name) {
    setusername(name);
    localStorage.setItem("currentuser", name);
    navi("/Home");
  }

  function Click(e) {
    if (username.trim() === "" || password.trim() === "") {
      seterror("you should fill both fields!");
      e.preventDefault();
      return;
    }
    seterror("");
    let nextname = names.includes(username) ? names : [...names, username];
    localStorage.setItem("savednames", JSON.stringify(nextname));
    localStorage.setItem("currentuser", username);
    setnames(nextname);
  }

  function deleteName(name, event) {
    event.stopPropagation();
    const nextnames = names.filter((item) => item !== name);
    localStorage.setItem("savednames", JSON.stringify(nextnames));
    if (localStorage.getItem("currentuser") === name) {
      localStorage.removeItem("currentuser");
    }
    setnames(nextnames);
  }

  return (
    <div className="main_login">
      <div className="con_login">
        <div className="inputs_words">
          <h2>any username!</h2>
          <input
            value={username}
            onChange={(event) => {
              setusername(event.target.value);
            }}
            className="username"
            placeholder="username"
          />
          <h2>any password!</h2>
          <div className="password_eye">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => {
                setpassword(event.target.value);
              }}
              className="password"
              placeholder="password"
            />
            <button
              type="button"
              className="eye_button"
              onClick={() => setshowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              <IoMdEye />
            </button>
          </div>
        </div>
        <div className="btn">
          <Link onClick={Click} className="Home_enter" to="/Home">
            Enter
          </Link>
        </div>
        {error && <div className="error">{error}</div>}
        <div className="names">
          {names.map((name, index) => (
            <div
              onClick={() => {
                Clickname(name);
              }}
              key={index}
              className="second_names"
            >
              <span className="saved_name">{name}</span>
              <button
                type="button"
                className="delete_name"
                onClick={(event) => deleteName(name, event)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}