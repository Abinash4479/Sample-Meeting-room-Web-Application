import React, { useState } from 'react';
import api from '../api';

export default function Login(){
  const [email,setEmail] = useState('admin@company.com');
  const [password,setPassword] = useState('admin123');
  const [error,setError] = useState('');
  const submit = async (e)=>{
    e.preventDefault();
    try{
      const { data } = await api.post('/api/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.user.role);
      location.href = '/';
    }catch(err){
      setError(err.response?.data?.error || 'Login failed');
    }
  }
  return (
    <div className="max-w-sm mx-auto bg-white p-6 rounded shadow">
      <h1 className="text-xl font-semibold mb-4">Login</h1>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      <form onSubmit={submit} className="space-y-3">
        <input className="w-full border p-2 rounded" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="w-full border p-2 rounded" type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button className="w-full bg-blue-600 text-white p-2 rounded">Login</button>
      </form>
      <p className="mt-3 text-sm">No account? <a href="/register">Register</a></p>
    </div>
  )
}
