import { useState,useEffect } from "react";
import { Link } from "react-router-dom";
import "./About.css";
import { IoIosMenu } from "react-icons/io";
export default function About() {
  let [currentUser, setcurrentUser] = useState("");
    useEffect(() => {
      let user = localStorage.getItem("currentuser");
        setcurrentUser(user);
    }, []);
  return (
    <div className="main">
      <div className="con">
        <div className="img_con">
          <img alt="" className="imag" src="/logo.png" />
        </div>
        <div className="bar_con">
          <div className="bar">
            <Link className="menu_main">
                          <IoIosMenu className="menu" />
                        </Link>
<Link className="Home" to="/Home">Home</Link>
<Link className="About" to="/About">About</Link>
<Link className="LogIn" to="/">use another account</Link>
<div className="hi_name">Hi : {currentUser}</div>
          </div>
        </div>
        <div className="talk">
          <h1>store</h1>
          <p>
            this store to buy any kind of products you want and you can add it
            to cart or favorite!
          </p>
        </div>
      </div>
    </div>
  );
}