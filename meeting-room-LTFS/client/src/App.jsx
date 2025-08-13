import React from 'react';
import { Routes, Route, Link, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Rooms from './pages/Rooms.jsx';
import MyBookings from './pages/MyBookings.jsx';
import AdminRooms from './pages/AdminRooms.jsx';

const isAuthed = () => !!localStorage.getItem('token');
const role = () => localStorage.getItem('role');

function Nav(){
  const authed = isAuthed();
  const r = role();
  return (
    <nav className="bg-white shadow px-4 py-3 flex justify-between">
      <div className="font-bold"><Link to="/">Meeting Rooms</Link></div>
      <div className="space-x-4">
        <Link to="/rooms">Rooms</Link>
        {authed && <Link to="/bookings">My Bookings</Link>}
        {authed && r==='ADMIN' && <Link to="/admin/rooms">Admin</Link>}
        {!authed ? <Link to="/login">Login</Link> :
          <button onClick={()=>{localStorage.clear(); location.href='/';}}>Logout</button>}
      </div>
    </nav>
  )
}

function Protected({children}){
  return isAuthed() ? children : <Navigate to="/login" />;
}
function AdminOnly({children}){
  return (isAuthed() && role()==='ADMIN') ? children : <Navigate to="/" />;
}

export default function App(){
  return (
    <div>
      <Nav/>
      <div className="max-w-4xl mx-auto p-4">
        <Routes>
          <Route path="/" element={<Rooms/>} />
          <Route path="/login" element={<Login/>} />
          <Route path="/register" element={<Register/>} />
          <Route path="/rooms" element={<Rooms/>} />
          <Route path="/bookings" element={<Protected><MyBookings/></Protected>} />
          <Route path="/admin/rooms" element={<AdminOnly><AdminRooms/></AdminOnly>} />
        </Routes>
      </div>
    </div>
  )
}
