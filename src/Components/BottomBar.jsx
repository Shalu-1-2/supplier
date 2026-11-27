import React from 'react'
import "../Components/CSS/BottomBar.css"
import { NavLink } from 'react-router-dom';
import { MdProductionQuantityLimits } from "react-icons/md";
import { FaUsers } from "react-icons/fa";
import { FaCircleUser } from "react-icons/fa6";
import { IoCartOutline } from "react-icons/io5";
import { IoHome } from "react-icons/io5";

const BottomBar = () => {
  return (
    <div className="bottom-bar-section">
      <div className="bottom-bar-menu">
        <ul>
          <NavLink to='/home' className={({ isActive }) => `navLink ${isActive ? "active" : ""}`}>
            <span className="nav-icon"><IoHome /></span>
            <span className="nav-text">Home</span>
          </NavLink>
          <NavLink to='/products' className={({ isActive }) => `navLink ${isActive ? "active" : ""}`}>
            <span className="nav-icon"><MdProductionQuantityLimits /></span>
            <span className="nav-text">Products</span>
          </NavLink>
          <NavLink to='/orders' className={({ isActive }) => `navLink ${isActive ? "active" : ""}`}>
            <span className="nav-icon"><IoCartOutline /></span>
            <span className="nav-text">Orders</span>
          </NavLink>
          <NavLink to='/users' className={({ isActive }) => `navLink ${isActive ? "active" : ""}`}>
            <span className="nav-icon"><FaUsers /></span>
            <span className="nav-text">Customers</span>
          </NavLink>
          <NavLink to='/profile' className={({ isActive }) => `navLink ${isActive ? "active" : ""}`}>
            <span className="nav-icon"><FaCircleUser /></span>
            <span className="nav-text">Profile</span>
          </NavLink>
        </ul>
      </div>
    </div>
  )
}

export default BottomBar
