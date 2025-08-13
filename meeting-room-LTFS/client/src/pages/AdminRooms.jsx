import React, { useEffect, useState } from 'react';
import api from '../api';

export default function AdminRooms(){
  const [rooms,setRooms] = useState([]);
  const [form,setForm] = useState({ name:'', location:'', capacity:4, amenities:'["TV","Whiteboard"]', image_url:'' });

  const load = async()=>{
    const { data } = await api.get('/api/rooms');
    setRooms(data);
  };
  useEffect(()=>{ load(); }, []);

  const create = async(e)=>{
    e.preventDefault();
    await api.post('/api/rooms', form);
    setForm({ name:'', location:'', capacity:4, amenities:'[]', image_url:'' });
    load();
  };

  const del = async(id)=>{
    await api.delete('/api/rooms/'+id);
    load();
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Admin: Manage Rooms</h1>
      <form onSubmit={create} className="bg-white p-4 rounded shadow grid md:grid-cols-6 gap-2 mb-4">
        <input className="border p-2 rounded" placeholder="Name" value={form.name} onChange={e=>setForm(f=>({...f, name:e.target.value}))}/>
        <input className="border p-2 rounded" placeholder="Location" value={form.location} onChange={e=>setForm(f=>({...f, location:e.target.value}))}/>
        <input className="border p-2 rounded" type="number" placeholder="Capacity" value={form.capacity} onChange={e=>setForm(f=>({...f, capacity:e.target.value}))}/>
        <input className="border p-2 rounded" placeholder='Amenities JSON or CSV' value={form.amenities} onChange={e=>setForm(f=>({...f, amenities:e.target.value}))}/>
        <input className="border p-2 rounded col-span-2" placeholder="Image URL" value={form.image_url} onChange={e=>setForm(f=>({...f, image_url:e.target.value}))}/>
        <button className="bg-blue-600 text-white p-2 rounded md:col-span-6">Add Room</button>
      </form>

      <div className="grid gap-3">
        {rooms.map(r=>(
          <div key={r.id} className="bg-white p-4 rounded shadow flex justify-between">
            <div>
              <div className="font-semibold">{r.name} — {r.location}</div>
              <div className="text-sm">Capacity: {r.capacity} | Amenities: {r.amenities}</div>
            </div>
            <button onClick={()=>del(r.id)} className="bg-red-600 text-white px-3 py-1 rounded h-fit">Delete</button>
          </div>
        ))}
      </div>
    </div>
  )
}
